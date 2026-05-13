from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes.upload import router as upload_router
from app.api.routes.cleaning import router as cleaning_router
from app.api.routes.eda import router as eda_router

app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router, prefix=settings.api_v1_prefix)
app.include_router(cleaning_router, prefix=settings.api_v1_prefix)
app.include_router(eda_router, prefix=settings.api_v1_prefix)


@app.get("/health")
async def health_check():
    return {"status": "ok", "version": "0.1.0"}
