"use client";

import { useState } from "react";
import { EDAInsight } from "@/types";

const SEVERITY_STYLES = {
  warning: {
    border: "border-amber-500/30",
    bg: "bg-amber-950/15",
    bgOpen: "bg-amber-950/25",
    badge: "bg-amber-500/20 text-amber-300",
    dot: "bg-amber-400",
    icon: "⚠",
    chevron: "text-amber-500",
  },
  positive: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-950/15",
    bgOpen: "bg-emerald-950/25",
    badge: "bg-emerald-500/20 text-emerald-300",
    dot: "bg-emerald-400",
    icon: "✓",
    chevron: "text-emerald-500",
  },
  info: {
    border: "border-violet-500/20",
    bg: "bg-violet-950/10",
    bgOpen: "bg-violet-950/20",
    badge: "bg-violet-500/20 text-violet-300",
    dot: "bg-violet-400",
    icon: "ℹ",
    chevron: "text-violet-500",
  },
};

const TYPE_LABEL: Record<EDAInsight["type"], string> = {
  correlation: "Correlación",
  distribution: "Distribución",
  general: "General",
};

interface InsightCardProps {
  insight: EDAInsight;
}

export function InsightCard({ insight }: InsightCardProps) {
  const [open, setOpen] = useState(false);
  const s = SEVERITY_STYLES[insight.severity];

  return (
    <div className={`rounded-xl border ${s.border} ${open ? s.bgOpen : s.bg} transition-colors`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.badge}`}>
            {s.icon}
          </span>
          <p className="text-sm font-semibold text-white leading-snug truncate">{insight.title}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
            {TYPE_LABEL[insight.type]}
          </span>
          <svg
            className={`h-3.5 w-3.5 transition-transform ${s.chevron} ${open ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-2.5 pl-11">
          <p className="text-xs text-zinc-300 leading-relaxed">{insight.body}</p>
          {insight.columns.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {insight.columns.map((col) => (
                <span
                  key={col}
                  className="rounded px-2 py-0.5 bg-zinc-800 text-zinc-400 font-mono text-xs"
                >
                  {col}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
