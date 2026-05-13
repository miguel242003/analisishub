import { AnalyzeResponse, CleaningDecisions, CleaningProfile, CleaningResult, EDAProfile } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Error desconocido" }));
    throw new Error(error.detail ?? `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function analyzeDataset(
  file: File,
  userContext: string
): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("user_context", userContext);
  return apiFetch<AnalyzeResponse>("/api/v1/upload/analyze", { method: "POST", body: form });
}

export async function getCleaningProfile(sessionId: string): Promise<CleaningProfile> {
  return apiFetch<CleaningProfile>(
    `/api/v1/cleaning/profile?session_id=${encodeURIComponent(sessionId)}`
  );
}

export async function applyCleaningDecisions(decisions: CleaningDecisions): Promise<CleaningResult> {
  return apiFetch<CleaningResult>("/api/v1/cleaning/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(decisions),
  });
}

export async function getEDAProfile(sessionId: string, context = ""): Promise<EDAProfile> {
  const params = new URLSearchParams({ session_id: sessionId, context });
  return apiFetch<EDAProfile>(`/api/v1/eda/profile?${params}`);
}
