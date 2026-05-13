from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.core.config import settings
from app.models.dataset import AnalyzeResponse
from app.services.ai_service import analyze_dataset
from app.services.data_service import parse_dataset, read_dataframe
from app.services.session_store import save_session

router = APIRouter(prefix="/upload", tags=["upload"])

MAX_BYTES = settings.max_upload_size_mb * 1024 * 1024


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    file: UploadFile = File(...),
    user_context: str = Form(default=""),
):
    content = await file.read()

    if len(content) > MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Archivo demasiado grande. Máximo: {settings.max_upload_size_mb}MB",
        )

    if not file.filename:
        raise HTTPException(status_code=400, detail="Nombre de archivo inválido.")

    dataset_summary = parse_dataset(content, file.filename)
    ai_analysis = await analyze_dataset(dataset_summary, user_context)

    df = read_dataframe(content, file.filename)
    session_id = save_session(df)

    return AnalyzeResponse(
        dataset_summary=dataset_summary,
        ai_analysis=ai_analysis,
        session_id=session_id,
    )
