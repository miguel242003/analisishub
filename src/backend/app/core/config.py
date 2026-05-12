from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "AnalisisHub API"
    api_v1_prefix: str = "/api/v1"
    gemini_api_key: str
    max_upload_size_mb: int = 50
    allowed_origins: list[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
