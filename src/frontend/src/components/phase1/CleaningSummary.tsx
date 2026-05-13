"use client";

import { CleaningResult } from "@/types";
import { CheckCircle } from "lucide-react";

interface CleaningSummaryProps {
  result: CleaningResult;
  onContinue: (newSessionId: string) => void;
  onRestart: () => void;
}

export function CleaningSummary({ result, onContinue, onRestart }: CleaningSummaryProps) {
  const rowsRemoved = result.rows_before - result.rows_after;
  const nullsCount = Object.keys(result.nulls_handled).length;
  const outliersCount = Object.values(result.outliers_removed).reduce((a, b) => a + b, 0);

  const stats = [
    { label: "Filas antes", value: result.rows_before, color: "text-zinc-400" },
    { label: "Filas después", value: result.rows_after, color: "text-emerald-400" },
    { label: "Filas eliminadas", value: rowsRemoved, color: rowsRemoved > 0 ? "text-amber-400" : "text-zinc-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <CheckCircle className="h-10 w-10 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Limpieza completada</h2>
        <p className="text-sm text-zinc-400">Así quedó tu dataset después de las transformaciones</p>
      </div>

      {/* Row stats */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
            <p className={`text-2xl font-bold ${color}`}>{value.toLocaleString()}</p>
            <p className="text-xs text-zinc-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Actions taken */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Acciones aplicadas
        </p>
        <div className="space-y-2">
          {result.duplicates_removed > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <span className="text-zinc-300">
                {result.duplicates_removed} filas duplicadas eliminadas
              </span>
            </div>
          )}
          {nullsCount > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
              <span className="text-zinc-300">
                Nulos tratados en {nullsCount} columna{nullsCount > 1 ? "s" : ""}:{" "}
                <span className="font-mono text-xs text-zinc-400">
                  {Object.entries(result.nulls_handled)
                    .map(([col, strat]) => `${col} (${strat})`)
                    .join(", ")}
                </span>
              </span>
            </div>
          )}
          {outliersCount > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
              <span className="text-zinc-300">
                {outliersCount} outliers eliminados en{" "}
                {Object.keys(result.outliers_removed).join(", ")}
              </span>
            </div>
          )}
          {result.columns_encoded.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shrink-0" />
              <span className="text-zinc-300">
                Columnas categóricas codificadas:{" "}
                <span className="font-mono text-xs text-zinc-400">
                  {result.columns_encoded.join(", ")}
                </span>
              </span>
            </div>
          )}
          {rowsRemoved === 0 && result.duplicates_removed === 0 && nullsCount === 0 && outliersCount === 0 && result.columns_encoded.length === 0 && (
            <p className="text-sm text-zinc-500">Sin cambios aplicados — dataset ya estaba limpio.</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onRestart}
          className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
        >
          Reiniciar
        </button>
        <button
          onClick={() => onContinue(result.new_session_id)}
          className="flex-1 rounded-xl bg-violet-600 text-white px-6 py-3 text-sm font-semibold hover:bg-violet-500 transition-colors"
        >
          Continuar a EDA →
        </button>
      </div>
    </div>
  );
}
