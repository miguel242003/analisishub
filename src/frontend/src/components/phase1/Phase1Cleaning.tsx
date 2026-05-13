"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { getCleaningProfile, applyCleaningDecisions } from "@/lib/api";
import {
  CleaningProfile,
  CleaningResult,
  NullStrategy,
  OutlierStrategy,
} from "@/types";
import { TypesCard } from "./TypesCard";
import { NullsCard } from "./NullsCard";
import { OutliersCard } from "./OutliersCard";
import { CleaningSummary } from "./CleaningSummary";

type Step = "loading" | "types" | "nulls" | "outliers" | "summary" | "error";

const STEP_LABELS = ["Tipos", "Nulos", "Outliers"];
const STEP_KEYS: Step[] = ["types", "nulls", "outliers"];

interface Phase1CleaningProps {
  sessionId: string;
  onRestart: () => void;
  onPhaseDone: (newSessionId: string) => void;
}

export function Phase1Cleaning({ sessionId, onRestart, onPhaseDone }: Phase1CleaningProps) {
  const [step, setStep] = useState<Step>("loading");
  const [profile, setProfile] = useState<CleaningProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cleaningResult, setCleaningResult] = useState<CleaningResult | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  // User decisions
  const [encodeChoice, setEncodeChoice] = useState<boolean | null>(null);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [nullStrategies, setNullStrategies] = useState<Record<string, NullStrategy>>({});
  const [outlierStrategies, setOutlierStrategies] = useState<Record<string, OutlierStrategy>>({});

  const loadProfile = useCallback(async () => {
    setStep("loading");
    setErrorMsg(null);
    try {
      const p = await getCleaningProfile(sessionId);
      setProfile(p);

      // Pre-fill strategies with AI suggestions
      const nullDefaults: Record<string, NullStrategy> = {};
      for (const nc of p.null_columns) {
        nullDefaults[nc.column] = nc.ai_strategy as NullStrategy;
      }
      setNullStrategies(nullDefaults);

      const outlierDefaults: Record<string, OutlierStrategy> = {};
      for (const oc of p.outlier_columns) {
        outlierDefaults[oc.column] = oc.ai_recommendation as OutlierStrategy;
      }
      setOutlierStrategies(outlierDefaults);

      setStep("types");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error inesperado");
      setStep("error");
    }
  }, [sessionId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleApply = async () => {
    if (!profile) return;
    setIsApplying(true);
    try {
      const result = await applyCleaningDecisions({
        session_id: sessionId,
        encode_categoricals: encodeChoice ?? false,
        null_strategies: nullStrategies,
        outlier_strategies: outlierStrategies,
        remove_duplicates: removeDuplicates,
      });
      setCleaningResult(result);
      setStep("summary");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al aplicar limpieza");
      setStep("error");
    } finally {
      setIsApplying(false);
    }
  };

  const currentStepIndex = STEP_KEYS.indexOf(step);

  return (
    <div className="space-y-6">
      {/* Phase header */}
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
          <Sparkles className="h-3 w-3" />
          Fase 1 · Limpieza de Datos
        </div>
        {step !== "summary" && step !== "loading" && step !== "error" && (
          <div className="flex items-center justify-center gap-2">
            {STEP_LABELS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div
                  className={`flex h-6 items-center rounded-full px-3 text-xs font-medium transition-all ${
                    i === currentStepIndex
                      ? "bg-violet-600 text-white"
                      : i < currentStepIndex
                      ? "bg-violet-900/50 text-violet-400"
                      : "text-zinc-600"
                  }`}
                >
                  {i < currentStepIndex ? "✓ " : ""}
                  {label}
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div className={`h-px w-3 ${i < currentStepIndex ? "bg-violet-700" : "bg-zinc-800"}`} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {step === "loading" && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center space-y-3">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
          <p className="text-sm text-zinc-400">Analizando tu dataset con IA...</p>
        </div>
      )}

      {/* Error */}
      {step === "error" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-5 py-4 text-sm text-red-400">
            {errorMsg}
          </div>
          <button onClick={onRestart} className="w-full rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
            Volver al inicio
          </button>
        </div>
      )}

      {/* Card: Types */}
      {step === "types" && profile && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-base font-semibold text-white mb-4">Tipos de datos</h2>
          <TypesCard
            columns={profile.column_types}
            hasCategoricals={profile.has_categoricals}
            encodeChoice={encodeChoice}
            onEncodeChoice={setEncodeChoice}
            onNext={() => setStep("nulls")}
          />
        </div>
      )}

      {/* Card: Nulls */}
      {step === "nulls" && profile && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-base font-semibold text-white mb-4">Valores nulos y duplicados</h2>
          <NullsCard
            nullColumns={profile.null_columns}
            strategies={nullStrategies}
            removeDuplicates={removeDuplicates}
            duplicatesCount={profile.duplicates_count}
            onStrategyChange={(col, strat) =>
              setNullStrategies((prev) => ({ ...prev, [col]: strat }))
            }
            onRemoveDuplicatesChange={setRemoveDuplicates}
            onNext={() => setStep("outliers")}
            onBack={() => setStep("types")}
          />
        </div>
      )}

      {/* Card: Outliers */}
      {step === "outliers" && profile && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-base font-semibold text-white mb-4">Valores extremos</h2>
          <OutliersCard
            outlierColumns={profile.outlier_columns}
            strategies={outlierStrategies}
            onStrategyChange={(col, strat) =>
              setOutlierStrategies((prev) => ({ ...prev, [col]: strat }))
            }
            onApply={handleApply}
            onBack={() => setStep("nulls")}
            isApplying={isApplying}
          />
        </div>
      )}

      {/* Summary */}
      {step === "summary" && cleaningResult && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <CleaningSummary
            result={cleaningResult}
            onContinue={onPhaseDone}
            onRestart={onRestart}
          />
        </div>
      )}
    </div>
  );
}
