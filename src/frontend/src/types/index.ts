export type UploadState = "idle" | "uploading" | "analyzing" | "done" | "error" | "confirming" | "phase1" | "phase2";

export interface ColumnInfo {
  name: string;
  dtype: string;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  sample_values: unknown[];
}

export interface DatasetSummary {
  filename: string;
  rows: number;
  columns: number;
  column_info: ColumnInfo[];
  sample_rows: Record<string, unknown>[];
}

export interface AIAnalysis {
  project_objective: string;
  domain: string;
  kpis_suggested: string[];
  ml_model_type: string;
  ml_model_explanation: string;
  risks: string[];
  questions_to_explore: string[];
  data_quality_score: number;
  next_steps: string[];
}

export interface AnalyzeResponse {
  dataset_summary: DatasetSummary;
  ai_analysis: AIAnalysis;
  session_id: string;
}

// ── Phase 1: Cleaning ────────────────────────────────────────────────────────

export interface ColumnTypeInfo {
  name: string;
  pandas_dtype: string;
  detected_category: "numeric" | "categorical" | "datetime" | "boolean" | "text";
  unique_count: number;
  total_rows: number;
  sample_values: unknown[];
  can_encode: boolean;
}

export interface NullColumnInfo {
  column: string;
  null_count: number;
  null_percentage: number;
  is_numeric: boolean;
  mean_value: number | null;
  median_value: number | null;
  mode_value: unknown;
  ai_strategy: "mean" | "median" | "mode" | "drop";
  ai_reason: string;
}

export interface OutlierColumnInfo {
  column: string;
  total_rows: number;
  outlier_count: number;
  outlier_percentage: number;
  q1: number;
  q3: number;
  lower_fence: number;
  upper_fence: number;
  outlier_values: number[];
  ai_recommendation: "keep" | "remove";
  ai_reason: string;
}

export interface CleaningProfile {
  session_id: string;
  duplicates_count: number;
  column_types: ColumnTypeInfo[];
  null_columns: NullColumnInfo[];
  outlier_columns: OutlierColumnInfo[];
  has_categoricals: boolean;
}

export type NullStrategy = "mean" | "median" | "mode" | "drop" | "skip";
export type OutlierStrategy = "keep" | "remove";

export interface CleaningDecisions {
  session_id: string;
  encode_categoricals: boolean;
  null_strategies: Record<string, NullStrategy>;
  outlier_strategies: Record<string, OutlierStrategy>;
  remove_duplicates: boolean;
}

export interface CleaningResult {
  rows_before: number;
  rows_after: number;
  duplicates_removed: number;
  nulls_handled: Record<string, string>;
  outliers_removed: Record<string, number>;
  columns_encoded: string[];
  new_session_id: string;
}

// ── Phase 2: EDA ─────────────────────────────────────────────────────────────

export interface HistogramBin {
  label: string;
  count: number;
  range_start: number;
  range_end: number;
}

export interface NumericColumnEDA {
  column: string;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  skewness: number;
  kurtosis: number;
  histogram: HistogramBin[];
  is_skewed: boolean;
  skew_direction: "right" | "left" | null;
  suggests_log_transform: boolean;
}

export interface TopValue {
  value: string;
  count: number;
  percentage: number;
}

export interface CategoricalColumnEDA {
  column: string;
  top_values: TopValue[];
  unique_count: number;
  total_rows: number;
}

export interface EDAInsight {
  title: string;
  body: string;
  columns: string[];
  type: "correlation" | "distribution" | "general";
  severity: "info" | "warning" | "positive";
}

export interface DistributionAlert {
  column: string;
  message: string;
  suggestion: string;
  severity: "warning" | "info";
}

export interface StrongCorrelation {
  col_a: string;
  col_b: string;
  value: number;
  direction: "positive" | "negative";
  strength: "strong" | "moderate";
}

export interface EDAProfile {
  session_id: string;
  numeric_columns: NumericColumnEDA[];
  categorical_columns: CategoricalColumnEDA[];
  correlation_matrix: Record<string, Record<string, number>>;
  strong_correlations: StrongCorrelation[];
  insights: EDAInsight[];
  alerts: DistributionAlert[];
}
