import { AnalyzeResponse } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function analyzeDataset(
  file: File,
  userContext: string
): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("user_context", userContext);

  const res = await fetch(`${API_BASE}/api/v1/upload/analyze`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Error desconocido" }));
    throw new Error(error.detail ?? `Error ${res.status}`);
  }

  return res.json() as Promise<AnalyzeResponse>;
}
