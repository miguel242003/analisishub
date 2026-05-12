import json
import google.generativeai as genai
from fastapi import HTTPException

from app.core.config import settings
from app.models.dataset import AIAnalysis, DatasetSummary
from app.services.prompts.contextualization import build_contextualization_prompt

genai.configure(api_key=settings.gemini_api_key)

_model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    generation_config=genai.GenerationConfig(
        response_mime_type="application/json",
        temperature=0.3,
    ),
)


async def analyze_dataset(summary: DatasetSummary, user_context: str) -> AIAnalysis:
    prompt = build_contextualization_prompt(
        filename=summary.filename,
        rows=summary.rows,
        columns=summary.columns,
        column_details=[c.model_dump() for c in summary.column_info],
        sample_rows=summary.sample_rows,
        user_context=user_context,
    )

    try:
        response = _model.generate_content(prompt)
        raw = response.text.strip()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Error al contactar Gemini: {str(e)}")

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="La IA devolvió una respuesta inválida. Intenta de nuevo.",
        )

    try:
        return AIAnalysis(**data)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"La respuesta de la IA no tiene el formato esperado: {str(e)}",
        )
