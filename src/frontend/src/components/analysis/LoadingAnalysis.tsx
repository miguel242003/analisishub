"use client";

const STEPS = [
  "Leyendo estructura del archivo...",
  "Analizando tipos de datos...",
  "Detectando valores nulos...",
  "Enviando resumen a Gemini IA...",
  "Generando insights del dataset...",
  "Preparando recomendaciones...",
];

export function LoadingAnalysis() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-16">
      {/* Spinner animado */}
      <div className="relative h-20 w-20">
        <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-t-violet-500 animate-spin" />
        <div className="absolute inset-3 rounded-full border-2 border-t-violet-400/50 animate-spin [animation-duration:1.5s]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg">✦</span>
        </div>
      </div>

      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-white">Analizando tu dataset</p>
        <p className="text-sm text-zinc-400">La IA está procesando tus datos...</p>
      </div>

      {/* Steps skeleton */}
      <div className="w-full max-w-sm space-y-3">
        {STEPS.map((step, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg bg-zinc-900 px-4 py-3 animate-pulse"
            style={{ animationDelay: `${i * 200}ms` }}
          >
            <div className="h-2 w-2 rounded-full bg-violet-500/50" />
            <span className="text-xs text-zinc-500">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
