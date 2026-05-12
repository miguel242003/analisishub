import json


def build_contextualization_prompt(
    filename: str,
    rows: int,
    columns: int,
    column_details: list[dict],
    sample_rows: list[dict],
    user_context: str,
) -> str:
    col_text = "\n".join(
        f"  - {c['name']} ({c['dtype']}): {c['null_count']} nulos ({c['null_percentage']:.1f}%), "
        f"{c['unique_count']} valores únicos. Ejemplos: {c['sample_values']}"
        for c in column_details
    )

    sample_text = json.dumps(sample_rows[:3], ensure_ascii=False, indent=2)

    context_section = (
        f"Contexto adicional del usuario: {user_context}"
        if user_context.strip()
        else "El usuario no proporcionó contexto adicional."
    )

    return f"""Eres un experto en ciencia de datos analizando un dataset para un usuario no técnico.

Dataset: {filename}
Dimensiones: {rows} filas × {columns} columnas

Columnas:
{col_text}

Primeras filas de muestra:
{sample_text}

{context_section}

Analiza este dataset y responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{{
  "project_objective": "descripción clara del objetivo probable del proyecto en 1-2 oraciones",
  "domain": "dominio del dataset (ventas, salud, finanzas, recursos humanos, etc.)",
  "kpis_suggested": ["KPI 1", "KPI 2", "KPI 3"],
  "ml_model_type": "tipo de modelo recomendado (clasificación, regresión, clustering, etc.)",
  "ml_model_explanation": "explicación simple en 1 oración de por qué ese modelo",
  "risks": ["riesgo 1", "riesgo 2", "riesgo 3"],
  "questions_to_explore": ["pregunta 1", "pregunta 2", "pregunta 3"],
  "data_quality_score": 75,
  "next_steps": ["paso 1", "paso 2", "paso 3"]
}}

Reglas:
- Responde SOLO el JSON, sin texto adicional, sin markdown, sin ```
- Usa español
- data_quality_score debe ser un número entero entre 0 y 100
- Sé específico con los nombres de columnas reales del dataset
- Los riesgos deben mencionar problemas concretos de los datos (nulos, desbalance, etc.)
"""
