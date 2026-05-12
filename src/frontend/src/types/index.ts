export type UploadState = "idle" | "uploading" | "analyzing" | "done" | "error";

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
}
