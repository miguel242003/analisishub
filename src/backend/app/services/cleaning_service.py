import json
import numpy as np
import pandas as pd
import google.generativeai as genai
from fastapi import HTTPException

from app.core.config import settings
from app.models.cleaning import (
    CleaningDecisions,
    CleaningProfile,
    CleaningResult,
    ColumnTypeInfo,
    NullColumnInfo,
    OutlierColumnInfo,
)
from app.services.prompts.cleaning import build_cleaning_prompt
from app.services.session_store import get_session, update_session

genai.configure(api_key=settings.gemini_api_key)

_model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    generation_config=genai.GenerationConfig(
        response_mime_type="application/json",
        temperature=0.2,
    ),
)

_CATEGORICAL_CARDINALITY_THRESHOLD = 0.5  # unique/total ratio above this → "text"
_OUTLIER_IQR_FACTOR = 1.5
_MIN_OUTLIER_COUNT = 1


def _detect_category(series: pd.Series, total_rows: int) -> str:
    dtype = str(series.dtype)
    if "datetime" in dtype:
        return "datetime"
    if dtype == "bool":
        return "boolean"
    if dtype in ("int64", "float64", "int32", "float32"):
        return "numeric"
    # object → check cardinality
    unique_ratio = series.nunique() / max(total_rows, 1)
    if unique_ratio <= _CATEGORICAL_CARDINALITY_THRESHOLD:
        return "categorical"
    return "text"


def build_column_types(df: pd.DataFrame) -> list[ColumnTypeInfo]:
    total = len(df)
    result = []
    for col in df.columns:
        s = df[col]
        category = _detect_category(s, total)
        samples = s.dropna().head(5).tolist()
        samples = [v.item() if hasattr(v, "item") else v for v in samples]
        result.append(
            ColumnTypeInfo(
                name=col,
                pandas_dtype=str(s.dtype),
                detected_category=category,
                unique_count=int(s.nunique()),
                total_rows=total,
                sample_values=samples,
                can_encode=category == "categorical",
            )
        )
    return result


def build_null_info(df: pd.DataFrame) -> list[NullColumnInfo]:
    total = len(df)
    result = []
    for col in df.columns:
        s = df[col]
        null_count = int(s.isna().sum())
        if null_count == 0:
            continue
        is_numeric = str(s.dtype) in ("int64", "float64", "int32", "float32")
        mean_val = float(s.mean()) if is_numeric else None
        median_val = float(s.median()) if is_numeric else None
        mode_series = s.mode()
        mode_val = mode_series.iloc[0] if len(mode_series) > 0 else None
        if hasattr(mode_val, "item"):
            mode_val = mode_val.item()
        result.append(
            NullColumnInfo(
                column=col,
                null_count=null_count,
                null_percentage=round(null_count / total * 100, 2),
                is_numeric=is_numeric,
                mean_value=mean_val,
                median_value=median_val,
                mode_value=mode_val,
                ai_strategy="median" if is_numeric else "mode",
                ai_reason="",
            )
        )
    return result


def build_outlier_info(df: pd.DataFrame) -> list[OutlierColumnInfo]:
    total = len(df)
    result = []
    numeric_cols = df.select_dtypes(include=["number"]).columns
    for col in numeric_cols:
        s = df[col].dropna()
        if len(s) < 4:
            continue
        q1 = float(s.quantile(0.25))
        q3 = float(s.quantile(0.75))
        iqr = q3 - q1
        if iqr == 0:
            continue
        lower = q1 - _OUTLIER_IQR_FACTOR * iqr
        upper = q3 + _OUTLIER_IQR_FACTOR * iqr
        outliers = s[(s < lower) | (s > upper)]
        count = len(outliers)
        if count < _MIN_OUTLIER_COUNT:
            continue
        sample = sorted(outliers.tolist())
        outlier_values = [round(v, 4) for v in (sample[:5] + sample[-5:] if len(sample) > 10 else sample)]
        result.append(
            OutlierColumnInfo(
                column=col,
                total_rows=total,
                outlier_count=count,
                outlier_percentage=round(count / total * 100, 2),
                q1=round(q1, 4),
                q3=round(q3, 4),
                lower_fence=round(lower, 4),
                upper_fence=round(upper, 4),
                outlier_values=outlier_values,
                ai_recommendation="keep",
                ai_reason="",
            )
        )
    return result


async def get_cleaning_profile(session_id: str) -> CleaningProfile:
    df = get_session(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Sesión no encontrada. Vuelve a subir el archivo.")

    duplicates_count = int(df.duplicated().sum())
    column_types = build_column_types(df)
    null_columns = build_null_info(df)
    outlier_columns = build_outlier_info(df)
    has_categoricals = any(ct.can_encode for ct in column_types)
    categorical_cols = [ct.name for ct in column_types if ct.can_encode]

    # Single Gemini call for all suggestions
    ai_suggestions = await _get_ai_suggestions(
        df=df,
        null_columns=null_columns,
        outlier_columns=outlier_columns,
        has_categoricals=has_categoricals,
        categorical_cols=categorical_cols,
    )

    # Apply AI suggestions
    null_strats = ai_suggestions.get("null_strategies", {})
    for nc in null_columns:
        if nc.column in null_strats:
            nc.ai_strategy = null_strats[nc.column].get("strategy", nc.ai_strategy)
            nc.ai_reason = null_strats[nc.column].get("reason", "")

    outlier_recs = ai_suggestions.get("outlier_recommendations", {})
    for oc in outlier_columns:
        if oc.column in outlier_recs:
            oc.ai_recommendation = outlier_recs[oc.column].get("recommendation", oc.ai_recommendation)
            oc.ai_reason = outlier_recs[oc.column].get("reason", "")

    return CleaningProfile(
        session_id=session_id,
        duplicates_count=duplicates_count,
        column_types=column_types,
        null_columns=null_columns,
        outlier_columns=outlier_columns,
        has_categoricals=has_categoricals,
    )


async def _get_ai_suggestions(
    df: pd.DataFrame,
    null_columns: list[NullColumnInfo],
    outlier_columns: list[OutlierColumnInfo],
    has_categoricals: bool,
    categorical_cols: list[str],
) -> dict:
    prompt = build_cleaning_prompt(
        filename=getattr(df, "_filename", "dataset"),
        rows=len(df),
        null_columns=[nc.model_dump() for nc in null_columns],
        outlier_columns=[oc.model_dump() for oc in outlier_columns],
        has_categoricals=has_categoricals,
        categorical_columns=categorical_cols,
    )
    try:
        response = _model.generate_content(prompt)
        return json.loads(response.text.strip())
    except Exception:
        return {}


def apply_cleaning(decisions: CleaningDecisions) -> CleaningResult:
    df = get_session(decisions.session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Sesión no encontrada. Vuelve a subir el archivo.")

    df = df.copy()
    rows_before = len(df)
    duplicates_removed = 0
    nulls_handled: dict[str, str] = {}
    outliers_removed: dict[str, int] = {}
    columns_encoded: list[str] = []

    # 1. Remove duplicates
    if decisions.remove_duplicates:
        before = len(df)
        df = df.drop_duplicates()
        duplicates_removed = before - len(df)

    # 2. Handle nulls
    rows_to_drop: set[int] = set()
    for col, strategy in decisions.null_strategies.items():
        if col not in df.columns or strategy == "skip":
            continue
        s = df[col]
        if strategy == "mean" and s.dtype in ("float64", "int64"):
            df[col] = s.fillna(s.mean())
            nulls_handled[col] = "mean"
        elif strategy == "median" and s.dtype in ("float64", "int64"):
            df[col] = s.fillna(s.median())
            nulls_handled[col] = "median"
        elif strategy == "mode":
            mode = s.mode()
            if len(mode) > 0:
                df[col] = s.fillna(mode.iloc[0])
            nulls_handled[col] = "mode"
        elif strategy == "drop":
            rows_to_drop.update(df[df[col].isna()].index.tolist())
            nulls_handled[col] = "drop"

    if rows_to_drop:
        df = df.drop(index=list(rows_to_drop))
        df = df.reset_index(drop=True)

    # 3. Handle outliers
    for col, strategy in decisions.outlier_strategies.items():
        if col not in df.columns or strategy == "keep":
            continue
        s = df[col].dropna()
        if len(s) < 4:
            continue
        q1 = s.quantile(0.25)
        q3 = s.quantile(0.75)
        iqr = q3 - q1
        if iqr == 0:
            continue
        lower = q1 - _OUTLIER_IQR_FACTOR * iqr
        upper = q3 + _OUTLIER_IQR_FACTOR * iqr
        mask = (df[col] < lower) | (df[col] > upper)
        count = int(mask.sum())
        if count > 0:
            df = df[~mask].reset_index(drop=True)
            outliers_removed[col] = count

    # 4. Encode categoricals
    if decisions.encode_categoricals:
        for col in df.columns:
            if df[col].dtype == object:
                unique_ratio = df[col].nunique() / max(len(df), 1)
                if unique_ratio <= _CATEGORICAL_CARDINALITY_THRESHOLD:
                    df[col] = df[col].astype("category").cat.codes
                    columns_encoded.append(col)

    new_session_id = update_session(decisions.session_id, df)

    return CleaningResult(
        rows_before=rows_before,
        rows_after=len(df),
        duplicates_removed=duplicates_removed,
        nulls_handled=nulls_handled,
        outliers_removed=outliers_removed,
        columns_encoded=columns_encoded,
        new_session_id=new_session_id,
    )
