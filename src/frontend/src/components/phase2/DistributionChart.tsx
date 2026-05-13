"use client";

import { useState } from "react";
import { NumericColumnEDA } from "@/types";

interface DistributionChartProps {
  col: NumericColumnEDA;
}

type StatKey = "mean" | "median" | "std" | "skew" | "kurt";

function fmt(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const CHART_HEIGHT = 120;

function kurtosisLabel(k: number): string {
  if (k > 1) return "Leptocúrtica";
  if (k < -1) return "Platicúrtica";
  return "Mesocúrtica";
}

function buildExplanations(col: NumericColumnEDA): Record<StatKey, string> {
  const meanVsMedian = Math.abs(col.mean - col.median);
  const relDiff = col.median !== 0 ? (meanVsMedian / Math.abs(col.median)) * 100 : 0;

  const meanExpl = relDiff > 10
    ? `El promedio de "${col.column}" es ${fmt(col.mean)}, pero se aleja un ${relDiff.toFixed(0)}% de la mediana (${fmt(col.median)}). Hay valores extremos que "tiran" del promedio. En estos casos la mediana representa mejor al dato típico.`
    : `El promedio de "${col.column}" es ${fmt(col.mean)}. Como está muy cerca de la mediana (${fmt(col.median)}), la distribución es bastante equilibrada y el promedio representa bien al dato típico.`;

  const medianExpl = `La mediana de "${col.column}" es ${fmt(col.median)}. Exactamente la mitad de los registros tienen un valor menor y la otra mitad mayor. A diferencia de la media, no le afectan los valores extremos.`;

  const cvPct = col.mean !== 0 ? ((col.std / Math.abs(col.mean)) * 100).toFixed(0) : "–";
  const stdExpl = `La desviación estándar de "${col.column}" es ${fmt(col.std)}. En promedio, cada valor se aleja ${fmt(col.std)} unidades del promedio (${fmt(col.mean)}), es decir, una variabilidad de ~${cvPct}%. ${Number(cvPct) > 50 ? "Variabilidad alta: datos muy dispersos." : Number(cvPct) > 20 ? "Variabilidad moderada." : "Variabilidad baja: datos concentrados cerca del promedio."}`;

  let skewExpl = "";
  if (Math.abs(col.skewness) < 0.5) {
    skewExpl = `El sesgo de "${col.column}" es ${col.skewness.toFixed(2)}, cercano a 0. La distribución es simétrica: los valores se reparten de forma equilibrada a ambos lados del promedio, como una campana de Gauss.`;
  } else if (col.skew_direction === "right") {
    skewExpl = `Sesgo positivo (${col.skewness.toFixed(2)}): la "cola" de "${col.column}" se alarga hacia la derecha. La mayoría de los valores son bajos, pero algunos registros tienen valores muy altos que estiran la distribución.${col.suggests_log_transform ? " Se recomienda aplicar logaritmo para normalizar antes de modelar." : ""}`;
  } else {
    skewExpl = `Sesgo negativo (${col.skewness.toFixed(2)}): la "cola" de "${col.column}" se alarga hacia la izquierda. La mayoría de los valores son altos, pero algunos registros tienen valores muy bajos que estiran la distribución.`;
  }

  const k = col.kurtosis;
  let kurtExpl = "";
  if (Math.abs(k) < 0.5) {
    kurtExpl = `La curtosis de "${col.column}" es ${k.toFixed(2)} (mesocúrtica). La curva es similar a una distribución normal: ni muy puntiaguda ni muy plana. Los datos tienen una dispersión típica.`;
  } else if (k > 0) {
    const intensity = k > 3 ? "muy " : "";
    kurtExpl = `La curtosis de "${col.column}" es ${k.toFixed(2)} (${intensity}leptocúrtica). La curva es ${intensity}puntiaguda: la mayoría de los valores se concentran cerca del promedio, pero las colas tienen valores extremos más frecuentes que en una normal. Esto puede indicar outliers.`;
  } else {
    kurtExpl = `La curtosis de "${col.column}" es ${k.toFixed(2)} (platicúrtica). La curva es más achatada y ancha que la normal: los valores están dispersos sin un pico marcado, lo que indica una distribución más uniforme.`;
  }

  return { mean: meanExpl, median: medianExpl, std: stdExpl, skew: skewExpl, kurt: kurtExpl };
}

function SkewIcon({ direction }: { direction: "right" | "left" | null }) {
  if (!direction) {
    return (
      <svg width="20" height="12" viewBox="0 0 20 12">
        <path d="M2 10 Q5 2 10 2 Q15 2 18 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (direction === "right") {
    return (
      <svg width="20" height="12" viewBox="0 0 20 12">
        <path d="M2 10 Q4 3 7 2 Q10 1 18 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="16" y1="6" x2="19" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="19" y1="9" x2="16" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="12" viewBox="0 0 20 12">
      <path d="M18 10 Q16 3 13 2 Q10 1 2 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="4" y1="6" x2="1" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="1" y1="9" x2="4" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function KurtIcon({ kurtosis }: { kurtosis: number }) {
  if (kurtosis > 1) {
    return (
      <svg width="20" height="12" viewBox="0 0 20 12">
        <path d="M2 10 Q7 10 9 2 Q10 0 11 2 Q13 10 18 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kurtosis < -1) {
    return (
      <svg width="20" height="12" viewBox="0 0 20 12">
        <path d="M2 10 Q5 10 7 5 Q10 2 13 5 Q15 10 18 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="12" viewBox="0 0 20 12">
      <path d="M2 10 Q5 9 8 3 Q10 1 12 3 Q15 9 18 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function DistributionChart({ col }: DistributionChartProps) {
  const [activeStat, setActiveStat] = useState<StatKey | null>(null);
  const maxCount = Math.max(...col.histogram.map((b) => b.count), 1);
  const totalRows = col.histogram.reduce((s, b) => s + b.count, 0);

  const gridLines = [0.25, 0.5, 0.75, 1].map((pct) => ({
    pct,
    count: Math.round(maxCount * pct),
    bottom: pct * 100,
  }));

  const range = col.max - col.min;
  const meanPct   = range > 0 ? ((col.mean   - col.min) / range) * 100 : 50;
  const medianPct = range > 0 ? ((col.median - col.min) / range) * 100 : 50;
  const stdLeftPct  = range > 0 ? Math.max(((col.mean - col.std - col.min) / range) * 100, 0)   : 0;
  const stdRightPct = range > 0 ? Math.min(((col.mean + col.std - col.min) / range) * 100, 100) : 100;

  const normalCurvePath = (() => {
    if (range <= 0 || col.std <= 0 || col.histogram.length === 0) return "";
    const binWidth = range / col.histogram.length;
    const pts: string[] = [];
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const xVal = col.min + (range * i) / N;
      const xSvg = (i / N) * 100;
      const z = (xVal - col.mean) / col.std;
      const density = Math.exp(-0.5 * z * z) / (col.std * Math.sqrt(2 * Math.PI));
      const count = density * binWidth * totalRows;
      const ySvg = Math.max(0, 100 - (count / maxCount) * 100);
      pts.push(`${i === 0 ? "M" : "L"} ${xSvg.toFixed(2)} ${ySvg.toFixed(2)}`);
    }
    return `${pts.join(" ")} L 100 100 L 0 100 Z`;
  })();

  const skewBadge = col.is_skewed
    ? col.skew_direction === "right"
      ? { label: "Sesgo →", cls: "bg-amber-500/20 text-amber-300" }
      : { label: "← Sesgo", cls: "bg-blue-500/20 text-blue-300" }
    : null;

  const xLabels = [
    { pct: 0,   label: fmt(col.min) },
    { pct: 50,  label: fmt((col.min + col.max) / 2) },
    { pct: 100, label: fmt(col.max) },
  ];

  const explanations = buildExplanations(col);

  type PillDef = { key: StatKey; label: string; value: string; icon?: React.ReactNode; color: string; activeColor: string };
  const pills: PillDef[] = [
    {
      key: "mean",
      label: "Media",
      value: fmt(col.mean),
      color: "border-zinc-700 text-zinc-400 hover:border-emerald-500/50 hover:text-emerald-300",
      activeColor: "border-emerald-500 bg-emerald-950/30 text-emerald-300",
    },
    {
      key: "median",
      label: "Mediana",
      value: fmt(col.median),
      color: "border-zinc-700 text-zinc-400 hover:border-amber-400/50 hover:text-amber-300",
      activeColor: "border-amber-400 bg-amber-950/30 text-amber-300",
    },
    {
      key: "std",
      label: "Desv. Est.",
      value: fmt(col.std),
      color: "border-zinc-700 text-zinc-400 hover:border-sky-500/50 hover:text-sky-300",
      activeColor: "border-sky-500 bg-sky-950/30 text-sky-300",
    },
    {
      key: "skew",
      label: "Sesgo",
      value: col.skewness.toFixed(2),
      icon: <SkewIcon direction={col.skew_direction} />,
      color: "border-zinc-700 text-zinc-400 hover:border-orange-500/50 hover:text-orange-300",
      activeColor: "border-orange-500 bg-orange-950/30 text-orange-300",
    },
    {
      key: "kurt",
      label: "Curtosis",
      value: col.kurtosis.toFixed(2),
      icon: <KurtIcon kurtosis={col.kurtosis} />,
      color: "border-zinc-700 text-zinc-400 hover:border-violet-500/50 hover:text-violet-300",
      activeColor: "border-violet-500 bg-violet-950/30 text-violet-300",
    },
  ];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-sm font-semibold font-mono text-white">{col.column}</p>
        <div className="flex items-center gap-1.5 flex-wrap">
          {skewBadge && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${skewBadge.cls}`}>
              {skewBadge.label}
            </span>
          )}
          {col.kurtosis > 1 && (
            <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-violet-500/20 text-violet-300">
              {kurtosisLabel(col.kurtosis)}
            </span>
          )}
          {col.kurtosis < -1 && (
            <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-zinc-600/40 text-zinc-300">
              {kurtosisLabel(col.kurtosis)}
            </span>
          )}
          {col.suggests_log_transform && (
            <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-500/20 text-amber-300">
              log recomendado
            </span>
          )}
        </div>
      </div>

      {/* Chart area */}
      <div className="flex gap-2">
        {/* Y-axis labels */}
        <div className="relative shrink-0 w-8 flex flex-col justify-between items-end" style={{ height: CHART_HEIGHT }}>
          {[...gridLines].reverse().map((g) => (
            <span key={g.pct} className="text-xs font-mono text-zinc-600 leading-none">
              {g.count >= 1000 ? fmt(g.count) : g.count}
            </span>
          ))}
        </div>

        {/* Histogram + grid */}
        <div className="flex-1 relative" style={{ height: CHART_HEIGHT }}>
          {/* Horizontal grid lines */}
          {gridLines.map((g) => (
            <div key={g.pct} className="absolute inset-x-0 border-t border-zinc-800" style={{ bottom: `${g.bottom}%` }} />
          ))}

          {/* Std deviation band (mean ± 1σ) */}
          <div
            className="absolute top-0 bottom-0 bg-sky-500/10 border-l border-r border-sky-400/40 border-dashed"
            style={{ left: `${stdLeftPct}%`, width: `${stdRightPct - stdLeftPct}%` }}
            title={`Desv. Estándar: ${fmt(col.mean)} ± ${fmt(col.std)}`}
          />

          {/* Mean line */}
          {(() => {
            const pct = Math.min(Math.max(meanPct, 0), 99.5);
            return (
              <div
                className="absolute top-0 bottom-0 z-10 flex flex-col items-center"
                style={{ left: `${pct}%`, transform: "translateX(-50%)" }}
                title={`Media: ${fmt(col.mean)}`}
              >
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-emerald-500" />
                <div className="flex-1 w-0.5 bg-emerald-500/80" />
              </div>
            );
          })()}

          {/* Median line */}
          {(() => {
            const pct = Math.min(Math.max(medianPct, 0), 99.5);
            const sameAsMean = Math.abs(medianPct - meanPct) < 1;
            return (
              <div
                className="absolute bottom-0 z-10 flex flex-col items-center"
                style={{ left: `${pct}%`, transform: "translateX(-50%)", top: sameAsMean ? "6px" : "0px" }}
                title={`Mediana: ${fmt(col.median)}`}
              >
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-amber-400" />
                <div className="flex-1 w-0.5 bg-amber-400/80" />
              </div>
            );
          })()}

          {/* Normal distribution curve overlay */}
          {normalCurvePath && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ zIndex: 5 }}
            >
              <path
                d={normalCurvePath}
                fill="rgba(167,139,250,0.12)"
                stroke="rgba(167,139,250,0.7)"
                strokeWidth="0.6"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}

          {/* Bars */}
          <div className="absolute inset-0 flex items-end gap-px">
            {col.histogram.map((bin, i) => {
              const heightPct = (bin.count / maxCount) * 100;
              const pct = totalRows > 0 ? ((bin.count / totalRows) * 100).toFixed(1) : "0";
              return (
                <div key={i} className="group relative flex-1 h-full flex flex-col justify-end">
                  <div
                    className="w-full rounded-t-sm bg-sky-500/60 group-hover:bg-sky-400 transition-colors"
                    style={{ height: `${Math.max(heightPct, 1.5)}%` }}
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:flex flex-col items-center z-20 pointer-events-none">
                    <div className="rounded-lg bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-xs whitespace-nowrap space-y-0.5 shadow-xl">
                      <p className="text-zinc-400">{bin.label}</p>
                      <p className="font-semibold text-white">
                        {bin.count} <span className="font-normal text-zinc-400">({pct}%)</span>
                      </p>
                    </div>
                    <div className="w-1.5 h-1.5 rotate-45 bg-zinc-800 border-r border-b border-zinc-700 -mt-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Line legend */}
      <div className="ml-10 flex items-center gap-3 text-xs text-zinc-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-emerald-500" />
          <span>Media</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-amber-400" />
          <span>Mediana</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-sm bg-sky-500/20 border border-sky-400/50 border-dashed" />
          <span>±1σ</span>
        </div>
        <div className="flex items-center gap-1">
          <svg width="14" height="10" viewBox="0 0 14 10">
            <path d="M0 9 Q3 9 5 2 Q7 -2 9 2 Q11 9 14 9" fill="rgba(167,139,250,0.2)" stroke="rgba(167,139,250,0.7)" strokeWidth="1.2" />
          </svg>
          <span>Curva normal</span>
        </div>
      </div>

      {/* X-axis labels */}
      <div className="relative ml-10 flex justify-between text-xs text-zinc-600 font-mono">
        {xLabels.map((l) => (
          <span key={l.pct}>{l.label}</span>
        ))}
      </div>

      {/* Clickable stat pills */}
      <div className="ml-10 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {pills.map((p) => {
            const isActive = activeStat === p.key;
            return (
              <button
                key={p.key}
                onClick={() => setActiveStat(isActive ? null : p.key)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${isActive ? p.activeColor : p.color}`}
              >
                <span className="text-zinc-500 font-normal">{p.label}</span>
                {p.icon && <span className="opacity-70">{p.icon}</span>}
                <span className="font-mono font-semibold">{p.value}</span>
                <span className="text-zinc-600">{isActive ? "▲" : "?"}</span>
              </button>
            );
          })}
        </div>

        {activeStat && (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2.5 text-xs text-zinc-300 leading-relaxed">
            {explanations[activeStat]}
          </div>
        )}
      </div>

      {/* Skew interpretation note */}
      {col.is_skewed && (
        <div className="ml-10 rounded-lg bg-zinc-800/50 border border-zinc-700/50 px-3 py-2 text-xs text-zinc-400 leading-relaxed">
          {col.skew_direction === "right"
            ? `La media (${fmt(col.mean)}) es mayor que la mediana (${fmt(col.median)}): valores altos "jalan" el promedio hacia arriba.${col.suggests_log_transform ? " Transformación logarítmica recomendada." : ""}`
            : `La media (${fmt(col.mean)}) es menor que la mediana (${fmt(col.median)}): valores bajos "jalan" el promedio hacia abajo.`}
        </div>
      )}
    </div>
  );
}
