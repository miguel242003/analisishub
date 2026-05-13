"use client";

import { useEffect, useState } from "react";
import { EDAProfile } from "@/types";
import { getEDAProfile } from "@/lib/api";
import { InsightCard } from "./InsightCard";
import { DistributionChart } from "./DistributionChart";
import { CorrelationHeatmap } from "./CorrelationHeatmap";

interface Phase2EDAProps {
  sessionId: string;
  userContext: string;
  onContinue: () => void;
  onRestart: () => void;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{children}</p>
  );
}

function LoadingEDA() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-10 text-center space-y-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-violet-600/20">
          <svg className="h-5 w-5 animate-spin text-violet-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Analizando los datos...</p>
          <p className="text-xs text-zinc-500 mt-1">
            La IA está calculando estadísticas, correlaciones y generando insights
          </p>
        </div>
      </div>
    </div>
  );
}

export function Phase2EDA({ sessionId, userContext, onContinue, onRestart }: Phase2EDAProps) {
  const [profile, setProfile] = useState<EDAProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEDAProfile(sessionId, userContext)
      .then(setProfile)
      .catch((e) => setError(e instanceof Error ? e.message : "Error inesperado"))
      .finally(() => setLoading(false));
  }, [sessionId, userContext]);

  if (loading) return <LoadingEDA />;

  if (error) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-5 py-4 text-sm text-red-400">
          {error}
        </div>
        <button
          onClick={onRestart}
          className="rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const hasNumeric = profile.numeric_columns.length > 0;
  const hasCategorical = profile.categorical_columns.length > 0;
  const hasCorrelation = Object.keys(profile.correlation_matrix).length >= 2;

  return (
    <div className="space-y-8">
      {/* Phase badge */}
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Fase 2 · EDA — La Historia de los Datos
        </div>
      </div>

      {/* Distribution alerts */}
      {profile.alerts.length > 0 && (
        <div className="space-y-2">
          {profile.alerts.map((alert, i) => (
            <div
              key={i}
              className={`flex gap-3 rounded-xl border px-4 py-3 ${
                alert.severity === "warning"
                  ? "border-amber-500/30 bg-amber-950/15"
                  : "border-zinc-700 bg-zinc-900/40"
              }`}
            >
              <span className={`shrink-0 text-sm ${alert.severity === "warning" ? "text-amber-400" : "text-zinc-400"}`}>
                {alert.severity === "warning" ? "⚠" : "ℹ"}
              </span>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  <span className="font-mono">{alert.column}</span>: {alert.message}
                </p>
                <p className="text-xs text-zinc-400">{alert.suggestion}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Insights */}
      {profile.insights.length > 0 && (
        <div className="space-y-3">
          <SectionTitle>Insights generados por IA</SectionTitle>
          {profile.insights.map((insight, i) => (
            <InsightCard key={i} insight={insight} />
          ))}
        </div>
      )}

      {/* Numeric distributions */}
      {hasNumeric && (
        <div className="space-y-3">
          <SectionTitle>Distribuciones numéricas</SectionTitle>
          {profile.numeric_columns.map((col) => (
            <DistributionChart key={col.column} col={col} />
          ))}
        </div>
      )}

      {/* Correlation heatmap */}
      {hasCorrelation && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <SectionTitle>Mapa de correlaciones</SectionTitle>
          <CorrelationHeatmap
            matrix={profile.correlation_matrix}
            strongCorrelations={profile.strong_correlations}
          />
        </div>
      )}

      {/* Categorical top values */}
      {hasCategorical && (
        <div className="space-y-3">
          <SectionTitle>Variables categóricas</SectionTitle>
          {profile.categorical_columns.map((cat) => {
            const maxCount = Math.max(...cat.top_values.map((v) => v.count), 1);
            return (
              <div key={cat.column} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium font-mono text-white">{cat.column}</p>
                  <span className="text-xs text-zinc-500">{cat.unique_count} valores únicos</span>
                </div>
                <div className="space-y-1.5">
                  {cat.top_values.map((tv) => (
                    <div key={tv.value} className="flex items-center gap-2">
                      <span className="w-28 shrink-0 text-xs font-mono text-zinc-400 truncate" title={tv.value}>
                        {tv.value}
                      </span>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-zinc-800">
                          <div
                            className="h-2 rounded-full bg-violet-600/70"
                            style={{ width: `${(tv.count / maxCount) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-right text-xs text-zinc-500 font-mono shrink-0">
                          {tv.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onRestart}
          className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
        >
          ← Reiniciar
        </button>
        <button
          onClick={onContinue}
          className="flex-1 rounded-xl bg-violet-600 text-white px-6 py-3 text-sm font-semibold hover:bg-violet-500 transition-colors"
        >
          Continuar al Modelado →
        </button>
      </div>
    </div>
  );
}
