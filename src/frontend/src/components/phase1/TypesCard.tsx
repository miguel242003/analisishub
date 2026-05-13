"use client";

import { ColumnTypeInfo } from "@/types";

const CATEGORY_LABEL: Record<string, string> = {
  numeric: "Numérico",
  categorical: "Categórico",
  datetime: "Fecha/Hora",
  boolean: "Booleano",
  text: "Texto libre",
};

const CATEGORY_COLOR: Record<string, string> = {
  numeric: "text-blue-400 bg-blue-500/10",
  categorical: "text-violet-400 bg-violet-500/10",
  datetime: "text-emerald-400 bg-emerald-500/10",
  boolean: "text-amber-400 bg-amber-500/10",
  text: "text-zinc-400 bg-zinc-700/30",
};

interface TypesCardProps {
  columns: ColumnTypeInfo[];
  hasCategoricals: boolean;
  encodeChoice: boolean | null;
  onEncodeChoice: (v: boolean) => void;
  onNext: () => void;
}

export function TypesCard({
  columns,
  hasCategoricals,
  encodeChoice,
  onEncodeChoice,
  onNext,
}: TypesCardProps) {
  const canContinue = !hasCategoricals || encodeChoice !== null;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          Tipos detectados por columna
        </p>
        <div className="rounded-xl border border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900">
                <th className="px-4 py-2.5 text-left font-medium text-zinc-400">Columna</th>
                <th className="px-4 py-2.5 text-left font-medium text-zinc-400">Tipo</th>
                <th className="px-4 py-2.5 text-left font-medium text-zinc-400">Únicos</th>
              </tr>
            </thead>
            <tbody>
              {columns.map((col, i) => (
                <tr
                  key={col.name}
                  className={`border-b border-zinc-800/50 ${i % 2 === 0 ? "bg-zinc-900/30" : ""}`}
                >
                  <td className="px-4 py-2.5 font-mono text-xs text-white">{col.name}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        CATEGORY_COLOR[col.detected_category] ?? "text-zinc-400 bg-zinc-700/30"
                      }`}
                    >
                      {CATEGORY_LABEL[col.detected_category] ?? col.detected_category}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-400 text-xs">{col.unique_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {hasCategoricals && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-950/10 p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 text-sm font-bold">
              IA
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Detecté columnas categóricas. ¿Quieres convertirlas a valores numéricos
              (codificación de etiquetas) para el modelado posterior?
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onEncodeChoice(true)}
              className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                encodeChoice === true
                  ? "border-violet-500 bg-violet-600 text-white"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              Sí, convertir
            </button>
            <button
              onClick={() => onEncodeChoice(false)}
              className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                encodeChoice === false
                  ? "border-zinc-500 bg-zinc-700 text-white"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              No, mantener
            </button>
          </div>
        </div>
      )}

      <button
        onClick={onNext}
        disabled={!canContinue}
        className={`w-full rounded-xl px-6 py-3.5 text-sm font-semibold transition-all ${
          canContinue
            ? "bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
            : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
        }`}
      >
        Continuar →
      </button>
    </div>
  );
}
