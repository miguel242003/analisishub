def build_eda_prompt(
    rows: int,
    context: str,
    numeric_summaries: list[dict],
    strong_correlations: list[dict],
    alerts: list[dict],
    categorical_summaries: list[dict],
) -> str:
    ctx_section = f"Contexto del usuario: {context}\n" if context else ""

    numeric_section = ""
    if numeric_summaries:
        items = "\n".join(
            f"  - {s['column']}: media={s['mean']:.2f}, mediana={s['median']:.2f}, "
            f"std={s['std']:.2f}, sesgo={s['skewness']:.2f}, curtosis={s['kurtosis']:.2f}"
            for s in numeric_summaries
        )
        numeric_section = f"Columnas numéricas:\n{items}\n"

    corr_section = ""
    if strong_correlations:
        items = "\n".join(
            f"  - {c['col_a']} ↔ {c['col_b']}: r={c['value']:.3f} ({c['direction']}, {c['strength']})"
            for c in strong_correlations
        )
        corr_section = f"Correlaciones significativas:\n{items}\n"

    alert_section = ""
    if alerts:
        items = "\n".join(
            f"  - {a['column']}: {a['message']}"
            for a in alerts
        )
        alert_section = f"Alertas de distribución:\n{items}\n"

    cat_section = ""
    if categorical_summaries:
        items = "\n".join(
            f"  - {s['column']}: {s['unique_count']} categorías, "
            f"top: {', '.join(v['value'] for v in s['top_values'][:3])}"
            for s in categorical_summaries
        )
        cat_section = f"Columnas categóricas:\n{items}\n"

    return f"""Eres un experto en análisis exploratorio de datos (EDA). Analiza las estadísticas y genera insights accionables en español.

Dataset: {rows} filas
{ctx_section}{numeric_section}{corr_section}{alert_section}{cat_section}
Genera entre 3 y 6 insights. Para cada uno explica claramente:
- QUÉ significa el patrón
- POR QUÉ importa para el análisis o el modelo de ML
- Si es bueno, malo o neutral
- Una recomendación práctica si aplica

Responde ÚNICAMENTE con JSON válido:

{{
  "insights": [
    {{
      "title": "<título corto y descriptivo>",
      "body": "<explicación completa en 2-4 oraciones: qué significa, por qué importa, si es bueno/malo, recomendación>",
      "columns": ["<columna1>", "<columna2>"],
      "type": "<correlation|distribution|general>",
      "severity": "<info|warning|positive>"
    }}
  ]
}}

Reglas:
- severity="warning" para patrones problemáticos (sesgo extremo, multicolinealidad, etc.)
- severity="positive" para patrones favorables para el modelado
- severity="info" para observaciones neutras o informativas
- Escribe en español natural, como si explicaras a alguien sin conocimientos técnicos avanzados
- Sé específico: menciona nombres de columnas y valores numéricos concretos
- Si hay correlaciones fuertes, explica su implicación práctica
- Máximo 6 insights, prioriza los más importantes
"""
