"use client";

import { Sparkles, ScanLine, Wand2, AlertTriangle, ArrowLeft } from "lucide-react";

interface Phase1TransitionProps {
  onRestart: () => void;
}

export function Phase1Transition({ onRestart }: Phase1TransitionProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
          <Sparkles className="h-3 w-3" />
          Fase 1 · Limpieza de Datos
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Contexto actualizado
        </h1>
        <p className="text-zinc-400 text-sm leading-relaxed max-w-md mx-auto">
          La IA confirmó tu configuración. En esta fase detectaremos nulos,
          duplicados y outliers — y te guiaremos para limpiarlos.
        </p>
      </div>

      {/* What's coming */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Qué incluirá esta fase
        </p>
        <div className="space-y-4">
          {[
            {
              icon: ScanLine,
              label: "Detección de valores nulos",
              desc: "Por columna, con porcentajes y sugerencias de imputación",
            },
            {
              icon: Wand2,
              label: "Duplicados y registros inconsistentes",
              desc: "Identificación automática y decisión guiada por la IA",
            },
            {
              icon: AlertTriangle,
              label: "Outliers estadísticos",
              desc: "Z-score, IQR y visualización de la distribución de cada columna",
            },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                <Icon className="h-4 w-4 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coming soon notice */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 px-5 py-4 text-center">
        <p className="text-sm font-semibold text-amber-300">Próximamente</p>
        <p className="text-xs text-zinc-500 mt-1">
          Esta fase está en desarrollo. Tu análisis y configuración quedaron
          guardados y continuarán desde aquí cuando esté lista.
        </p>
      </div>

      {/* Back */}
      <button
        onClick={onRestart}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 px-6 py-3.5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </button>
    </div>
  );
}
