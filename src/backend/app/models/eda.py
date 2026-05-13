from pydantic import BaseModel


class HistogramBin(BaseModel):
    label: str
    count: int
    range_start: float
    range_end: float


class NumericColumnEDA(BaseModel):
    column: str
    mean: float
    median: float
    std: float
    min: float
    max: float
    skewness: float
    kurtosis: float
    histogram: list[HistogramBin]
    is_skewed: bool
    skew_direction: str | None
    suggests_log_transform: bool


class TopValue(BaseModel):
    value: str
    count: int
    percentage: float


class CategoricalColumnEDA(BaseModel):
    column: str
    top_values: list[TopValue]
    unique_count: int
    total_rows: int


class EDAInsight(BaseModel):
    title: str
    body: str
    columns: list[str]
    type: str       # "correlation" | "distribution" | "general"
    severity: str   # "info" | "warning" | "positive"


class DistributionAlert(BaseModel):
    column: str
    message: str
    suggestion: str
    severity: str   # "warning" | "info"


class StrongCorrelation(BaseModel):
    col_a: str
    col_b: str
    value: float
    direction: str  # "positive" | "negative"
    strength: str   # "strong" | "moderate"


class EDAProfile(BaseModel):
    session_id: str
    numeric_columns: list[NumericColumnEDA]
    categorical_columns: list[CategoricalColumnEDA]
    correlation_matrix: dict[str, dict[str, float]]
    strong_correlations: list[StrongCorrelation]
    insights: list[EDAInsight]
    alerts: list[DistributionAlert]
