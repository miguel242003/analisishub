import json
import numpy as np
import pandas as pd
import google.generativeai as genai
from fastapi import HTTPException

from app.core.config import settings
from app.models.eda import (
    CategoricalColumnEDA,
    DistributionAlert,
    EDAInsight,
    EDAProfile,
    HistogramBin,
    NumericColumnEDA,
    StrongCorrelation,
    TopValue,
)
from app.services.prompts.eda import build_eda_prompt
from app.services.session_store import get_session

genai.configure(api_key=settings.gemini_api_key)

_model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    generation_config=genai.GenerationConfig(
        response_mime_type="application/json",
        temperature=0.3,
    ),
)

_SKEW_THRESHOLD = 1.0
_STRONG_CORR_THRESHOLD = 0.5
_MODERATE_CORR_THRESHOLD = 0.3
_HISTOGRAM_BINS = 15
_MAX_CATEGORICAL_COLS = 8
_TOP_VALUES_LIMIT = 7


def _build_numeric_eda(df: pd.DataFrame) -> tuple[list[NumericColumnEDA], list[DistributionAlert]]:
    numeric_cols = df.select_dtypes(include=["number"]).columns
    results: list[NumericColumnEDA] = []
    alerts: list[DistributionAlert] = []

    for col in numeric_cols:
        s = df[col].dropna()
        if len(s) < 2:
            continue

        mean = float(s.mean())
        median = float(s.median())
        std = float(s.std())
        min_val = float(s.min())
        max_val = float(s.max())
        skewness = float(s.skew())
        kurtosis = float(s.kurtosis())

        counts, bin_edges = np.histogram(s, bins=_HISTOGRAM_BINS)
        histogram = [
            HistogramBin(
                label=f"{bin_edges[i]:.1f}–{bin_edges[i+1]:.1f}",
                count=int(counts[i]),
                range_start=round(float(bin_edges[i]), 4),
                range_end=round(float(bin_edges[i + 1]), 4),
            )
            for i in range(len(counts))
        ]

        is_skewed = abs(skewness) > _SKEW_THRESHOLD
        skew_direction: str | None = None
        suggests_log = False
        if is_skewed:
            skew_direction = "right" if skewness > 0 else "left"
            suggests_log = skewness > _SKEW_THRESHOLD and min_val >= 0

        results.append(NumericColumnEDA(
            column=col,
            mean=round(mean, 4),
            median=round(median, 4),
            std=round(std, 4),
            min=round(min_val, 4),
            max=round(max_val, 4),
            skewness=round(skewness, 4),
            kurtosis=round(kurtosis, 4),
            histogram=histogram,
            is_skewed=is_skewed,
            skew_direction=skew_direction,
            suggests_log_transform=suggests_log,
        ))

        if abs(skewness) > 2:
            direction_str = "derecha" if skewness > 0 else "izquierda"
            suggestion = (
                "Considera una transformación logarítmica para normalizar la distribución."
                if skewness > 0 and min_val >= 0
                else "Considera una transformación Box-Cox o raíz cuadrada."
            )
            alerts.append(DistributionAlert(
                column=col,
                message=f"Distribución muy sesgada hacia la {direction_str} (sesgo={skewness:.2f})",
                suggestion=suggestion,
                severity="warning",
            ))
        elif is_skewed:
            direction_str = "derecha" if skewness > 0 else "izquierda"
            alerts.append(DistributionAlert(
                column=col,
                message=f"Distribución moderadamente sesgada hacia la {direction_str} (sesgo={skewness:.2f})",
                suggestion="Revisa si los valores extremos son datos válidos o errores de captura.",
                severity="info",
            ))

    return results, alerts


def _build_categorical_eda(df: pd.DataFrame) -> list[CategoricalColumnEDA]:
    results: list[CategoricalColumnEDA] = []
    cat_cols = [c for c in df.columns if df[c].dtype == object or str(df[c].dtype) == "category"]

    for col in cat_cols[:_MAX_CATEGORICAL_COLS]:
        s = df[col].dropna()
        total = len(df)
        counts = s.value_counts()
        top_values = [
            TopValue(
                value=str(v),
                count=int(c),
                percentage=round(c / total * 100, 1),
            )
            for v, c in counts.head(_TOP_VALUES_LIMIT).items()
        ]
        results.append(CategoricalColumnEDA(
            column=col,
            top_values=top_values,
            unique_count=int(s.nunique()),
            total_rows=total,
        ))

    return results


def _build_correlation(
    df: pd.DataFrame,
) -> tuple[dict[str, dict[str, float]], list[StrongCorrelation]]:
    numeric_df = df.select_dtypes(include=["number"])
    if len(numeric_df.columns) < 2:
        return {}, []

    corr = numeric_df.corr().round(3).fillna(0)
    matrix: dict[str, dict[str, float]] = {
        col: {c: float(corr.loc[col, c]) for c in corr.columns}
        for col in corr.columns
    }

    strong: list[StrongCorrelation] = []
    cols = list(corr.columns)
    for i in range(len(cols)):
        for j in range(i + 1, len(cols)):
            val = float(corr.iloc[i, j])
            abs_val = abs(val)
            if abs_val >= _MODERATE_CORR_THRESHOLD:
                strong.append(StrongCorrelation(
                    col_a=cols[i],
                    col_b=cols[j],
                    value=round(val, 3),
                    direction="positive" if val > 0 else "negative",
                    strength="strong" if abs_val >= _STRONG_CORR_THRESHOLD else "moderate",
                ))

    strong.sort(key=lambda x: abs(x.value), reverse=True)
    return matrix, strong[:10]


async def _get_ai_insights(
    rows: int,
    context: str,
    numeric_cols: list[NumericColumnEDA],
    strong_correlations: list[StrongCorrelation],
    alerts: list[DistributionAlert],
    categorical_cols: list[CategoricalColumnEDA],
) -> list[EDAInsight]:
    prompt = build_eda_prompt(
        rows=rows,
        context=context,
        numeric_summaries=[
            {
                "column": nc.column,
                "mean": nc.mean,
                "median": nc.median,
                "std": nc.std,
                "skewness": nc.skewness,
                "kurtosis": nc.kurtosis,
            }
            for nc in numeric_cols
        ],
        strong_correlations=[sc.model_dump() for sc in strong_correlations],
        alerts=[a.model_dump() for a in alerts],
        categorical_summaries=[
            {
                "column": cc.column,
                "unique_count": cc.unique_count,
                "top_values": [tv.model_dump() for tv in cc.top_values],
            }
            for cc in categorical_cols
        ],
    )
    try:
        response = _model.generate_content(prompt)
        data = json.loads(response.text.strip())
        return [
            EDAInsight(
                title=item.get("title", ""),
                body=item.get("body", ""),
                columns=item.get("columns", []),
                type=item.get("type", "general"),
                severity=item.get("severity", "info"),
            )
            for item in data.get("insights", [])
        ]
    except Exception:
        return []


async def get_eda_profile(session_id: str, context: str = "") -> EDAProfile:
    df = get_session(session_id)
    if df is None:
        raise HTTPException(
            status_code=404,
            detail="Sesión no encontrada. Vuelve a subir el archivo.",
        )

    numeric_cols, alerts = _build_numeric_eda(df)
    categorical_cols = _build_categorical_eda(df)
    correlation_matrix, strong_correlations = _build_correlation(df)

    insights = await _get_ai_insights(
        rows=len(df),
        context=context,
        numeric_cols=numeric_cols,
        strong_correlations=strong_correlations,
        alerts=alerts,
        categorical_cols=categorical_cols,
    )

    return EDAProfile(
        session_id=session_id,
        numeric_columns=numeric_cols,
        categorical_columns=categorical_cols,
        correlation_matrix=correlation_matrix,
        strong_correlations=strong_correlations,
        insights=insights,
        alerts=alerts,
    )
