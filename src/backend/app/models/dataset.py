from pydantic import BaseModel
from typing import Any


class ColumnInfo(BaseModel):
    name: str
    dtype: str
    null_count: int
    null_percentage: float
    unique_count: int
    sample_values: list[Any]


class DatasetSummary(BaseModel):
    filename: str
    rows: int
    columns: int
    column_info: list[ColumnInfo]
    sample_rows: list[dict[str, Any]]


class AIAnalysis(BaseModel):
    project_objective: str
    domain: str
    kpis_suggested: list[str]
    ml_model_type: str
    ml_model_explanation: str
    risks: list[str]
    questions_to_explore: list[str]
    data_quality_score: int
    next_steps: list[str]


class AnalyzeResponse(BaseModel):
    dataset_summary: DatasetSummary
    ai_analysis: AIAnalysis
    session_id: str
