from pydantic import BaseModel
from typing import Any


class ColumnTypeInfo(BaseModel):
    name: str
    pandas_dtype: str
    detected_category: str  # "numeric", "categorical", "datetime", "boolean", "text"
    unique_count: int
    total_rows: int
    sample_values: list[Any]
    can_encode: bool  # True if categorical with reasonable cardinality


class NullColumnInfo(BaseModel):
    column: str
    null_count: int
    null_percentage: float
    is_numeric: bool
    mean_value: float | None
    median_value: float | None
    mode_value: Any | None
    ai_strategy: str  # "mean", "median", "mode", "drop"
    ai_reason: str


class OutlierColumnInfo(BaseModel):
    column: str
    total_rows: int
    outlier_count: int
    outlier_percentage: float
    q1: float
    q3: float
    lower_fence: float
    upper_fence: float
    outlier_values: list[float]  # muestra hasta 10 valores extremos reales
    ai_recommendation: str  # "keep", "remove"
    ai_reason: str


class CleaningProfile(BaseModel):
    session_id: str
    duplicates_count: int
    column_types: list[ColumnTypeInfo]
    null_columns: list[NullColumnInfo]
    outlier_columns: list[OutlierColumnInfo]
    has_categoricals: bool


class NullStrategy(BaseModel):
    strategy: str  # "mean", "median", "mode", "drop", "skip"


class OutlierStrategy(BaseModel):
    strategy: str  # "keep", "remove"


class CleaningDecisions(BaseModel):
    session_id: str
    encode_categoricals: bool
    null_strategies: dict[str, str]   # column -> strategy
    outlier_strategies: dict[str, str]  # column -> strategy
    remove_duplicates: bool


class CleaningResult(BaseModel):
    rows_before: int
    rows_after: int
    duplicates_removed: int
    nulls_handled: dict[str, str]   # column -> strategy applied
    outliers_removed: dict[str, int]  # column -> count removed
    columns_encoded: list[str]
    new_session_id: str
