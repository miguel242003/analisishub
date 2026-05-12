"use client";

interface ContextInputProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

const PLACEHOLDER = `Ejemplo:
• La columna "ventas" representa el total en USD por mes
• "region" es la zona geográfica de cada representante
• Quiero predecir cuáles clientes tienen riesgo de abandono`;

export function ContextInput({ value, onChange, disabled }: ContextInputProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-zinc-300">
        Explica tus datos{" "}
        <span className="text-zinc-500 font-normal">(opcional pero recomendado)</span>
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={PLACEHOLDER}
        rows={5}
        className={`
          w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900/50
          px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600
          focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50
          disabled:opacity-50 disabled:cursor-not-allowed transition-colors
        `}
      />
      <p className="text-xs text-zinc-600">
        Cuanto más contexto des, más precisos serán los insights de la IA.
      </p>
    </div>
  );
}
