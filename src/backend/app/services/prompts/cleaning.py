from typing import Any


def build_cleaning_prompt(
    filename: str,
    rows: int,
    null_columns: list[dict],
    outlier_columns: list[dict],
    has_categoricals: bool,
    categorical_columns: list[str],
) -> str:
    null_section = ""
    if null_columns:
        items = "\n".join(
            f"  - {c['column']}: {c['null_percentage']}% nulos, "
            f"{'numérica' if c['is_numeric'] else 'categórica'}"
            for c in null_columns
        )
        null_section = f"Columnas con valores nulos:\n{items}\n"

    outlier_section = ""
    if outlier_columns:
        items = "\n".join(
            f"  - {c['column']}: {c['outlier_count']} outliers ({c['outlier_percentage']}%), "
            f"rango normal [{c['lower_fence']:.2f}, {c['upper_fence']:.2f}]"
            for c in outlier_columns
        )
        outlier_section = f"Columnas con outliers (método IQR):\n{items}\n"

    categorical_section = ""
    if has_categoricals:
        categorical_section = f"Columnas categóricas detectadas: {', '.join(categorical_columns)}\n"

    return f"""Eres un experto en limpieza de datos. Analiza el siguiente dataset y proporciona sugerencias de limpieza.

Dataset: {filename}
Filas: {rows}
{null_section}{outlier_section}{categorical_section}
Responde ÚNICAMENTE con JSON válido siguiendo exactamente este esquema:

{{
  "null_strategies": {{
    "<nombre_columna>": {{
      "strategy": "<mean|median|mode|drop>",
      "reason": "<explicación breve en español>"
    }}
  }},
  "outlier_recommendations": {{
    "<nombre_columna>": {{
      "recommendation": "<keep|remove>",
      "reason": "<explicación breve en español>"
    }}
  }},
  "encode_categoricals_recommended": <true|false>,
  "encode_reason": "<explicación breve en español>"
}}

Reglas:
- Para columnas numéricas sesgadas usa "median", para distribuciones normales usa "mean"
- Si null_percentage > 40% sugiere "drop"
- Para columnas categóricas con nulos usa "mode"
- Recomienda "remove" outliers solo si parecen errores de captura
- encode_categoricals_recommended debe ser true si hay columnas categóricas con pocas categorías útiles para modelado
- Solo incluye columnas que aparecen en el dataset
"""
