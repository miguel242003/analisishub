"use client";

import { useState, useCallback } from "react";
import { Sparkles, Database } from "lucide-react";
import { FileUploader } from "@/components/upload/FileUploader";
import { ContextInput } from "@/components/upload/ContextInput";
import { LoadingAnalysis } from "@/components/analysis/LoadingAnalysis";
import { AnalysisResults } from "@/components/analysis/AnalysisResults";
import { ConfirmingTransition } from "@/components/analysis/ConfirmingTransition";
import { Phase1Cleaning } from "@/components/phase1/Phase1Cleaning";
import { Phase2EDA } from "@/components/phase2/Phase2EDA";
import { analyzeDataset } from "@/lib/api";
import { AIAnalysis, AnalyzeResponse, UploadState } from "@/types";

const PHASES = ["Carga", "Contexto", "Limpieza", "EDA", "Modelado", "Evaluación"];

function PhaseIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1">
      {PHASES.map((phase, i) => (
        <div key={phase} className="flex items-center gap-1">
          <div
            className={`flex h-7 items-center rounded-full px-3 text-xs font-medium transition-all
              ${
                i === current
                  ? "bg-violet-600 text-white"
                  : i < current
                  ? "bg-violet-900/50 text-violet-400"
                  : "text-zinc-600"
              }`}
          >
            {i < current ? "✓ " : ""}
            {phase}
          </div>
          {i < PHASES.length - 1 && (
            <div className={`h-px w-3 ${i < current ? "bg-violet-700" : "bg-zinc-800"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function currentPhaseIndex(state: UploadState): number {
  if (state === "phase2") return 3;
  if (state === "phase1") return 2;
  if (state === "done" || state === "confirming") return 1;
  return 0;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [context, setContext] = useState("");
  const [state, setState] = useState<UploadState>("idle");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasEdits, setHasEdits] = useState(false);
  const [editedAnalysis, setEditedAnalysis] = useState<AIAnalysis | null>(null);
  const [phase1SessionId, setPhase1SessionId] = useState<string | null>(null);

  const isLoading = state === "uploading" || state === "analyzing";

  const handleAnalyze = useCallback(async () => {
    if (!file) return;
    setState("analyzing");
    setErrorMsg(null);

    try {
      const data = await analyzeDataset(file, context);
      setResult(data);
      setState("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error inesperado");
      setState("error");
    }
  }, [file, context]);

  const handleRestart = () => {
    setFile(null);
    setContext("");
    setResult(null);
    setErrorMsg(null);
    setHasEdits(false);
    setEditedAnalysis(null);
    setPhase1SessionId(null);
    setState("idle");
  };

  const handleContinue = (edited: AIAnalysis) => {
    const changed =
      JSON.stringify(result!.ai_analysis) !== JSON.stringify(edited);
    setEditedAnalysis(edited);
    setHasEdits(changed);
    setPhase1SessionId(result!.session_id);
    setState("confirming");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800/50 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600">
              <Database className="h-4 w-4" />
            </div>
            <span className="font-semibold text-white">AnalisisHub</span>
          </div>
          <PhaseIndicator current={currentPhaseIndex(state)} />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-12">
        {/* Upload + idle */}
        {(state === "idle" || state === "error") && (
          <div className="space-y-8">
            <div className="space-y-3 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
                <Sparkles className="h-3 w-3" />
                Fase 0 · Carga y Contextualización
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Sube tu dataset
              </h1>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-md mx-auto">
                Carga tu archivo CSV o Excel. La IA analizará automáticamente la
                estructura, detectará patrones y te guiará paso a paso en el
                análisis.
              </p>
            </div>

            <div className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <FileUploader
                onFileSelect={setFile}
                selectedFile={file}
                disabled={isLoading}
              />
              <ContextInput
                value={context}
                onChange={setContext}
                disabled={isLoading}
              />

              {errorMsg && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-400">
                  {errorMsg}
                </div>
              )}

              <button
                onClick={handleAnalyze}
                disabled={!file || isLoading}
                className={`
                  flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5
                  text-sm font-semibold transition-all
                  ${
                    file && !isLoading
                      ? "bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
                      : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  }
                `}
              >
                <Sparkles className="h-4 w-4" />
                Analizar Dataset con IA
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { emoji: "🔍", label: "Analiza columnas y tipos" },
                { emoji: "🧠", label: "Detecta patrones con IA" },
                { emoji: "🎯", label: "Sugiere modelos y KPIs" },
              ].map(({ emoji, label }) => (
                <div
                  key={label}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <div className="text-2xl mb-1">{emoji}</div>
                  <p className="text-xs text-zinc-400">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analyzing */}
        {state === "analyzing" && <LoadingAnalysis />}

        {/* Results — editable */}
        {state === "done" && result && (
          <AnalysisResults
            result={result}
            onContinue={handleContinue}
            onRestart={handleRestart}
          />
        )}

        {/* Confirming transition */}
        {state === "confirming" && (
          <ConfirmingTransition
            hasEdits={hasEdits}
            onDone={() => setState("phase1")}
          />
        )}

        {/* Phase 1 — interactive cleaning */}
        {state === "phase1" && (
          phase1SessionId ? (
            <Phase1Cleaning
              sessionId={phase1SessionId}
              onRestart={handleRestart}
              onPhaseDone={(newSessionId) => {
                setPhase1SessionId(newSessionId);
                setState("phase2");
              }}
            />
          ) : (
            <div className="space-y-4 text-center">
              <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-5 py-4 text-sm text-red-400">
                Sesión no encontrada. Reinicia el backend y vuelve a subir el archivo.
              </div>
              <button
                onClick={handleRestart}
                className="rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
              >
                Volver al inicio
              </button>
            </div>
          )
        )}

        {/* Phase 2 — EDA */}
        {state === "phase2" && phase1SessionId && (
          <Phase2EDA
            sessionId={phase1SessionId}
            userContext={context}
            onContinue={() => {
              // TODO: advance to Phase 3 (Modelado)
            }}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}
