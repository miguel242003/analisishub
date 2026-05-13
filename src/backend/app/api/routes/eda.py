from fastapi import APIRouter, Query

from app.models.eda import EDAProfile
from app.services.eda_service import get_eda_profile

router = APIRouter(prefix="/eda", tags=["eda"])


@router.get("/profile", response_model=EDAProfile)
async def eda_profile(
    session_id: str = Query(...),
    context: str = Query(default=""),
):
    return await get_eda_profile(session_id, context)
