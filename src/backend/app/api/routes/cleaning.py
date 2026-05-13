from fastapi import APIRouter, HTTPException

from app.models.cleaning import CleaningDecisions, CleaningProfile, CleaningResult
from app.services.cleaning_service import apply_cleaning, get_cleaning_profile

router = APIRouter(prefix="/cleaning", tags=["cleaning"])


@router.get("/profile", response_model=CleaningProfile)
async def cleaning_profile(session_id: str):
    return await get_cleaning_profile(session_id)


@router.post("/apply", response_model=CleaningResult)
async def cleaning_apply(decisions: CleaningDecisions):
    return apply_cleaning(decisions)
