"use client";

import { useState } from "react";
import { StrongCorrelation } from "@/types";

interface CorrelationHeatmapProps {
  matrix: Record<string, Record<string, number>>;
  strongCorrelations: StrongCorrelation[];
}

function corrToColor(value: number): string {
  const abs = Math.abs(value);
  const alpha = Math.round(abs * 90 + 10);
  if (value > 0) return `rgba(139, 92, 246, ${alpha / 100})`;  // violet for positive
  return `rgba(59, 130, 246, ${alpha / 100})`;                 // blue for negative
}

function corrToTextColor(value: number): string {
  const abs = Math.abs(value);
  if (abs > 0.6) return "text-white";
  if (abs > 0.3) return "text-zinc-200";
  return "text-zinc-500";
}

const LEGEND_EXPLANATIONS: Record<string, string> = {
  negative: "Correlación negativa: cuando una variable sube, la otra baja. Por ejemplo: a más horas de ejercicio, menor peso corporal.",
  positive: "Correlación positiva: cuando una variable sube, la otra también sube. Por ejemplo: a más horas de estudio, mayor calificación.",
};

export function CorrelationHeatmap({ matrix, strongCorrelations }: CorrelationHeatmapProps) {
  const cols = Object.keys(matrix);
  const [activeLegend, setActiveLegend] = useState<string | null>(null);
  const [activeCorr, setActiveCorr] = useState<number | null>(null);

  if (cols.length < 2) {
    return (
      <p className="text-xs text-zinc-500 text-center py-4">
        Se necesitan al menos 2 columnas numéricas para calcular correlaciones.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Heatmap grid */}
      <div className="overflow-x-auto">
        <div
          className="inline-grid gap-0.5"
          style={{ gridTemplateColumns: `auto repeat(${cols.length}, minmax(48px, 1fr))` }}
        >
          {/* Top-left empty cell */}
          <div />
          {/* Column headers */}
          {cols.map((col) => (
            <div
              key={col}
              className="flex items-end justify-center pb-1 min-w-12"
              title={col}
            >
              <span
                className="text-xs text-zinc-400 font-mono truncate"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", maxHeight: 80 }}
              >
                {col}
              </span>
            </div>
          ))}

          {/* Rows */}
          {cols.map((rowCol) => (
            <>
              {/* Row label */}
              <div
                key={`label-${rowCol}`}
                className="flex items-center justify-end pr-2"
                title={rowCol}
              >
                <span className="text-xs text-zinc-400 font-mono truncate max-w-24">{rowCol}</span>
              </div>
              {/* Cells */}
              {cols.map((colCol) => {
                const val = matrix[rowCol]?.[colCol] ?? 0;
                const isDiag = rowCol === colCol;
                return (
                  <div
                    key={`${rowCol}-${colCol}`}
                    className={`min-w-12 h-10 flex items-center justify-center rounded-sm text-xs font-mono font-semibold transition-all ${corrToTextColor(val)}`}
                    style={{
                      backgroundColor: isDiag ? "rgba(255,255,255,0.05)" : corrToColor(val),
                    }}
                    title={`${rowCol} ↔ ${colCol}: ${val.toFixed(3)}`}
                  >
                    {isDiag ? "—" : val.toFixed(2)}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-4 text-xs text-zinc-500">
          <button
            onClick={() => setActiveLegend(activeLegend === "negative" ? null : "negative")}
            className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 transition-colors hover:bg-zinc-800 ${activeLegend === "negative" ? "bg-zinc-800 text-blue-400" : ""}`}
          >
            <div className="h-3 w-6 rounded-sm bg-blue-500/70" />
            <span>Negativa</span>
          </button>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-6 rounded-sm bg-zinc-700" />
            <span>Sin correlación</span>
          </div>
          <button
            onClick={() => setActiveLegend(activeLegend === "positive" ? null : "positive")}
            className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 transition-colors hover:bg-zinc-800 ${activeLegend === "positive" ? "bg-zinc-800 text-violet-400" : ""}`}
          >
            <div className="h-3 w-6 rounded-sm bg-violet-600/70" />
            <span>Positiva</span>
          </button>
        </div>
        {activeLegend && (
          <p className={`text-xs text-center rounded-lg border px-3 py-2 ${
            activeLegend === "negative"
              ? "border-blue-800/40 bg-blue-950/30 text-blue-300"
              : "border-violet-800/40 bg-violet-950/30 text-violet-300"
          }`}>
            {LEGEND_EXPLANATIONS[activeLegend]}
          </p>
        )}
      </div>

      {/* Strong correlations list */}
      {strongCorrelations.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Correlaciones destacadas
          </p>
          {strongCorrelations.filter((c) => c.strength === "strong").map((c, i) => (
            <div key={i} className="space-y-1">
              <button
                onClick={() => setActiveCorr(activeCorr === i ? null : i)}
                className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors hover:bg-zinc-800/60 ${
                  activeCorr === i ? "border-zinc-600 bg-zinc-800/60" : "border-zinc-800 bg-zinc-900/40"
                }`}
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-zinc-300">{c.col_a}</span>
                  <span className="text-zinc-600">↔</span>
                  <span className="font-mono text-zinc-300">{c.col_b}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-mono font-bold ${
                      c.direction === "positive" ? "text-violet-400" : "text-blue-400"
                    }`}
                  >
                    {c.value > 0 ? "+" : ""}{c.value.toFixed(3)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      c.strength === "strong"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-zinc-700 text-zinc-400"
                    }`}
                  >
                    {c.strength === "strong" ? "Fuerte" : "Moderada"}
                  </span>
                </div>
              </button>
              {activeCorr === i && (
                <p className={`text-xs rounded-lg border px-3 py-2 ${
                  c.direction === "positive"
                    ? "border-violet-800/40 bg-violet-950/30 text-violet-300"
                    : "border-blue-800/40 bg-blue-950/30 text-blue-300"
                }`}>
                  {c.direction === "positive"
                    ? `Correlación positiva fuerte (${c.value.toFixed(3)}): cuando ${c.col_a} aumenta, ${c.col_b} también tiende a aumentar.`
                    : `Correlación negativa fuerte (${c.value.toFixed(3)}): cuando ${c.col_a} aumenta, ${c.col_b} tiende a disminuir.`
                  }
                  {" "}Un valor cercano a ±1 indica una relación muy consistente entre ambas variables.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
