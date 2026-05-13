"use client";

import { NullColumnInfo, NullStrategy } from "@/types";

const STRATEGY_LABELS: Record<NullStrategy, string> = {
  mean: "Media",
  median: "Mediana",
  mode: "Moda",
  drop: "Eliminar filas",
  skip: "No hacer nada",
};

interface NullsCardProps {
  nullColumns: NullColumnInfo[];
  strategies: Record<string, NullStrategy>;
  removeDuplicates: boolean;
  duplicatesCount: number;
  onStrategyChange: (column: string, strategy: NullStrategy) => void;
  onRemoveDuplicatesChange: (v: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}

function NullBar({ percentage }: { percentage: number }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all ${
          percentage > 40 ? "bg-red-500" : percentage > 15 ? "bg-amber-500" : "bg-emerald-500"
        }`}
        style={{ width: `${Math.min(percentage, 100)}%` }}
      />
    </div>
  );
}

export function NullsCard({
  nullColumns,
  strategies,
  removeDuplicates,
  duplicatesCount,
  onStrategyChange,
  onRemoveDuplicatesChange,
  onNext,
  onBack,
}: NullsCardProps) {
  const allAssigned = nullColumns.every(
    (nc) => strategies[nc.column] !== undefined
  );

  if (nullColumns.length === 0 && duplicatesCount === 0) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 px-5 py-6 text-center">
          <p className="text-2xl mb-2">✓</p>
          <p className="text-sm font-semibold text-emerald-300">Sin valores nulos ni duplicados</p>
          <p className="text-xs text-zinc-500 mt-1">Tu dataset está limpio en este aspecto.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onBack} className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
            ← Atrás
          </button>
          <button onClick={onNext} className="flex-1 rounded-xl bg-violet-600 text-white px-6 py-3 text-sm font-semibold hover:bg-violet-500 transition-colors">
            Continuar →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {duplicatesCount > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Filas duplicadas</p>
              <p className="text-xs text-zinc-400 mt-0.5">
                Se encontraron {duplicatesCount} filas idénticas
              </p>
            </div>
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400">
              {duplicatesCount}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onRemoveDuplicatesChange(true)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                removeDuplicates
                  ? "border-amber-500 bg-amber-600 text-white"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              Eliminar
            </button>
            <button
              onClick={() => onRemoveDuplicatesChange(false)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                !removeDuplicates
                  ? "border-zinc-500 bg-zinc-700 text-white"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              Mantener
            </button>
          </div>
        </div>
      )}

      {nullColumns.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Columnas con valores nulos
          </p>
          {nullColumns.map((nc) => {
            const selected = strategies[nc.column] ?? nc.ai_strategy;
            const options: NullStrategy[] = nc.is_numeric
              ? ["mean", "median", "mode", "drop", "skip"]
              : ["mode", "drop", "skip"];

            return (
              <div key={nc.column} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-white font-mono truncate">{nc.column}</p>
                    <div className="mt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>{nc.null_count} nulos</span>
                        <span>{nc.null_percentage}%</span>
                      </div>
                      <NullBar percentage={nc.null_percentage} />
                    </div>
                  </div>
                </div>

                {nc.ai_reason && (
                  <div className="flex items-start gap-2 rounded-lg bg-violet-500/5 border border-violet-500/10 px-3 py-2">
                    <span className="text-xs font-bold text-violet-400 shrink-0">IA</span>
                    <p className="text-xs text-zinc-400 leading-relaxed">{nc.ai_reason}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => onStrategyChange(nc.column, opt)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                        selected === opt
                          ? "border-violet-500 bg-violet-600 text-white"
                          : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                      }`}
                    >
                      {opt === nc.ai_strategy && selected !== opt ? `★ ` : ""}
                      {STRATEGY_LABELS[opt]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={onBack} className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
          ← Atrás
        </button>
        <button
          onClick={onNext}
          disabled={!allAssigned}
          className={`flex-1 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${
            allAssigned
              ? "bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
              : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
          }`}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}
