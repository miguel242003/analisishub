"use client";

import {
  Target,
  BarChart3,
  Brain,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  Globe,
  ListChecks,
} from "lucide-react";
import { AnalyzeResponse } from "@/types";
import { SuggestionCard, TagList, BulletList } from "./SuggestionCard";

interface AnalysisResultsProps {
  result: AnalyzeResponse;
  onContinue: () => void;
  onRestart: () => void;
}

function QualityBar({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-amber-500" : "bg-red-500";
  const label =
    score >= 80 ? "Buena calidad" : score >= 60 ? "Calidad moderada" : "Requiere limpieza";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-400">Calidad de datos</span>
        <span className="font-semibold text-white">
          {score}/100 · {label}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-800">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function DatasetMeta({ summary }: { summary: AnalyzeResponse["dataset_summary"] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Filas", value: summary.rows.toLocaleString() },
        { label: "Columnas", value: summary.columns.toString() },
        {
          label: "Nulos totales",
          value: summary.column_info
            .reduce((a, c) => a + c.null_count, 0)
            .toLocaleString(),
        },
      ].map(({ label, value }) => (
        <div key={label} className="rounded-lg bg-zinc-800 p-3 text-center">
          <p className="text-lg font-bold text-white">{value}</p>
          <p className="text-xs text-zinc-500">{label}</p>
        </div>
      ))}
    </div>
  );
}

export function AnalysisResults({ result, onContinue, onRestart }: AnalysisResultsProps) {
  const { dataset_summary: summary, ai_analysis: ai } = result;

  return (
    <div className="space-y-6">
      {/* Header de resultado */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-5">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold text-white">Análisis completado</p>
          <p className="text-sm text-zinc-400 mt-0.5">
            Gemini analizó <strong className="text-white">{summary.filename}</strong> y generó los siguientes insights.
          </p>
        </div>
      </div>

      {/* Métricas del dataset */}
      <DatasetMeta summary={summary} />

      {/* Quality score */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <QualityBar score={ai.data_quality_score} />
      </div>

      {/* Cards de análisis IA */}
      <div className="grid gap-4 sm:grid-cols-2">
        <SuggestionCard icon={Target} title="Objetivo del proyecto" accent="violet">
          <p className="text-sm text-zinc-300 leading-relaxed">{ai.project_objective}</p>
        </SuggestionCard>

        <SuggestionCard icon={Globe} title="Dominio detectado" accent="sky">
          <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-sm font-medium text-sky-300">
            {ai.domain}
          </span>
        </SuggestionCard>

        <SuggestionCard icon={BarChart3} title="KPIs sugeridos" accent="emerald">
          <TagList items={ai.kpis_suggested} accent="emerald" />
        </SuggestionCard>

        <SuggestionCard icon={Brain} title="Modelo ML recomendado" accent="violet">
          <p className="text-sm font-semibold text-violet-300 mb-1">{ai.ml_model_type}</p>
          <p className="text-sm text-zinc-400">{ai.ml_model_explanation}</p>
        </SuggestionCard>

        <SuggestionCard icon={AlertTriangle} title="Riesgos detectados" accent="red">
          <BulletList items={ai.risks} />
        </SuggestionCard>

        <SuggestionCard icon={HelpCircle} title="Preguntas a explorar" accent="amber">
          <BulletList items={ai.questions_to_explore} />
        </SuggestionCard>

        <SuggestionCard icon={ListChecks} title="Próximos pasos sugeridos" accent="zinc">
          <BulletList items={ai.next_steps} />
        </SuggestionCard>
      </div>

      {/* Botones de acción */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          onClick={onContinue}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
        >
          Continuar a Fase 1: Limpieza
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          onClick={onRestart}
          className="rounded-xl border border-zinc-700 px-6 py-3.5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
        >
          Subir otro archivo
        </button>
      </div>
    </div>
  );
}
