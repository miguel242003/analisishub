"use client";

import { OutlierColumnInfo, OutlierStrategy } from "@/types";

interface OutliersCardProps {
  outlierColumns: OutlierColumnInfo[];
  strategies: Record<string, OutlierStrategy>;
  onStrategyChange: (column: string, strategy: OutlierStrategy) => void;
  onApply: () => void;
  onBack: () => void;
  isApplying: boolean;
}

function MiniBoxPlot({ col }: { col: OutlierColumnInfo }) {
  const total = col.upper_fence - col.lower_fence;
  const iqrWidth = total > 0 ? ((col.q3 - col.q1) / total) * 100 : 50;
  const q1Pos = total > 0 ? ((col.q1 - col.lower_fence) / total) * 100 : 25;

  return (
    <div className="space-y-1">
      <div className="relative h-4 flex items-center">
        {/* Whisker line */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-600" />
        {/* IQR box */}
        <div
          className="absolute top-0 bottom-0 rounded bg-violet-600/40 border border-violet-500/50"
          style={{ left: `${q1Pos}%`, width: `${iqrWidth}%` }}
        />
        {/* Outlier dots */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-red-500" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-red-500" />
      </div>
      <div className="flex justify-between text-xs text-zinc-600">
        <span>{col.lower_fence.toFixed(1)}</span>
        <span className="text-violet-400">IQR</span>
        <span>{col.upper_fence.toFixed(1)}</span>
      </div>
    </div>
  );
}

export function OutliersCard({
  outlierColumns,
  strategies,
  onStrategyChange,
  onApply,
  onBack,
  isApplying,
}: OutliersCardProps) {
  if (outlierColumns.length === 0) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 px-5 py-6 text-center">
          <p className="text-2xl mb-2">✓</p>
          <p className="text-sm font-semibold text-emerald-300">Sin outliers detectados</p>
          <p className="text-xs text-zinc-500 mt-1">Todas las columnas numéricas están dentro del rango normal.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onBack} className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
            ← Atrás
          </button>
          <button
            onClick={onApply}
            disabled={isApplying}
            className="flex-1 rounded-xl bg-violet-600 text-white px-6 py-3 text-sm font-semibold hover:bg-violet-500 transition-colors disabled:opacity-50"
          >
            {isApplying ? "Aplicando..." : "Aplicar limpieza"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Outliers detectados (método IQR)
      </p>

      {outlierColumns.map((oc) => {
        const selected = strategies[oc.column] ?? oc.ai_recommendation;

        return (
          <div key={oc.column} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white font-mono">{oc.column}</p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {oc.outlier_count} valores extremos ({oc.outlier_percentage}% del total)
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                oc.outlier_percentage > 10
                  ? "bg-red-500/20 text-red-400"
                  : "bg-amber-500/20 text-amber-400"
              }`}>
                {oc.outlier_count}
              </span>
            </div>

            <MiniBoxPlot col={oc} />

            {oc.outlier_values?.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">Valores detectados:</p>
                <div className="flex flex-wrap gap-1.5">
                  {(oc.outlier_values ?? []).map((v, i) => (
                    <span
                      key={i}
                      className={`rounded px-2 py-0.5 font-mono text-xs ${
                        v < oc.lower_fence
                          ? "bg-blue-500/15 text-blue-300"
                          : "bg-red-500/15 text-red-300"
                      }`}
                    >
                      {v.toLocaleString()}
                    </span>
                  ))}
                  {oc.outlier_count > (oc.outlier_values?.length ?? 0) && (
                    <span className="rounded px-2 py-0.5 text-xs text-zinc-600">
                      +{oc.outlier_count - oc.outlier_values.length} más
                    </span>
                  )}
                </div>
              </div>
            )}

            {oc.ai_reason && (
              <div className="flex items-start gap-2 rounded-lg bg-violet-500/5 border border-violet-500/10 px-3 py-2">
                <span className="text-xs font-bold text-violet-400 shrink-0">IA</span>
                <p className="text-xs text-zinc-400 leading-relaxed">{oc.ai_reason}</p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => onStrategyChange(oc.column, "keep")}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                  selected === "keep"
                    ? "border-emerald-500 bg-emerald-700/40 text-emerald-300"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {oc.ai_recommendation === "keep" ? "★ " : ""}Mantener
              </button>
              <button
                onClick={() => onStrategyChange(oc.column, "remove")}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                  selected === "remove"
                    ? "border-red-500 bg-red-700/30 text-red-300"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {oc.ai_recommendation === "remove" ? "★ " : ""}Eliminar
              </button>
            </div>
          </div>
        );
      })}

      <div className="flex gap-2">
        <button onClick={onBack} className="flex-1 rounded-xl border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
          ← Atrás
        </button>
        <button
          onClick={onApply}
          disabled={isApplying}
          className="flex-1 rounded-xl bg-violet-600 text-white px-6 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50 transition-all"
        >
          {isApplying ? "Aplicando..." : "Aplicar limpieza"}
        </button>
      </div>
    </div>
  );
}
