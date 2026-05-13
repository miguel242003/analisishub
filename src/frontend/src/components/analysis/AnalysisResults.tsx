"use client";

import { useState } from "react";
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
  Pencil,
  Plus,
  X,
  Check,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import { AnalyzeResponse, AIAnalysis } from "@/types";
import { SuggestionCard, BulletList } from "./SuggestionCard";

// --- ML model options ---
const ML_MODELS = [
  "Regresión Lineal",
  "Regresión Logística",
  "Random Forest",
  "Gradient Boosting (XGBoost)",
  "Árbol de Decisión",
  "SVM (Support Vector Machine)",
  "K-Nearest Neighbors (KNN)",
  "Red Neuronal (MLP)",
  "K-Means (Clustering)",
  "DBSCAN (Clustering)",
  "PCA (Reducción de dimensionalidad)",
  "Naive Bayes",
];

// --- Shared primitives ---
function ModifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-400">
      <Pencil className="h-2.5 w-2.5" />
      Modificado
    </span>
  );
}

function ActionBtn({
  onClick,
  variant = "default",
  children,
}: {
  onClick: () => void;
  variant?: "default" | "primary" | "danger" | "ghost";
  children: React.ReactNode;
}) {
  const styles = {
    default: "border border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white",
    primary: "bg-violet-600 text-white hover:bg-violet-500",
    danger: "border border-red-500/30 text-red-400 hover:border-red-500/60 hover:text-red-300",
    ghost: "text-zinc-400 hover:text-white",
  };
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

// --- Editable Objective ---
function EditableObjective({
  initial,
  onSave,
}: {
  initial: string;
  onSave: (v: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initial);
  const modified = value !== initial;

  const save = () => {
    setValue(draft);
    setEditing(false);
    onSave(draft);
  };
  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };
  const restore = () => setDraft(initial);

  if (editing) {
    return (
      <div className="space-y-3">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none resize-none"
        />
        <div className="flex flex-wrap gap-2">
          <ActionBtn onClick={save} variant="primary">
            Guardar
          </ActionBtn>
          <ActionBtn onClick={cancel}>Cancelar</ActionBtn>
          <ActionBtn onClick={restore} variant="ghost">
            <RotateCcw className="inline h-3 w-3 mr-1" />
            Restablecer original
          </ActionBtn>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-300 leading-relaxed">{value}</p>
      <div className="flex items-center gap-2 flex-wrap">
        {modified && <ModifiedBadge />}
        <ActionBtn
          onClick={() => {
            setDraft(value);
            setEditing(true);
          }}
        >
          <Pencil className="inline h-3 w-3 mr-1" />
          Editar
        </ActionBtn>
        {modified && (
          <ActionBtn
            onClick={() => {
              setValue(initial);
              onSave(initial);
            }}
            variant="ghost"
          >
            <RotateCcw className="inline h-3 w-3 mr-1" />
            Aceptar sugerencia original
          </ActionBtn>
        )}
      </div>
    </div>
  );
}

// --- Editable KPIs ---
function EditableKPIs({
  initial,
  onSave,
}: {
  initial: string[];
  onSave: (v: string[]) => void;
}) {
  const [kpis, setKpis] = useState(initial);
  const [newKpi, setNewKpi] = useState("");
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const modified = JSON.stringify(kpis) !== JSON.stringify(initial);

  const update = (next: string[]) => {
    setKpis(next);
    onSave(next);
  };

  const removeKpi = (i: number) => update(kpis.filter((_, idx) => idx !== i));

  const startEdit = (i: number) => {
    setEditIdx(i);
    setEditDraft(kpis[i]);
  };
  const saveEdit = () => {
    if (editIdx === null) return;
    const next = [...kpis];
    next[editIdx] = editDraft.trim() || kpis[editIdx];
    update(next);
    setEditIdx(null);
  };
  const cancelEdit = () => setEditIdx(null);

  const addKpi = () => {
    const trimmed = newKpi.trim();
    if (!trimmed) return;
    update([...kpis, trimmed]);
    setNewKpi("");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {kpis.map((kpi, i) =>
          editIdx === i ? (
            <span
              key={i}
              className="flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/40 pl-3 pr-1.5 py-1"
            >
              <input
                autoFocus
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveEdit();
                  if (e.key === "Escape") cancelEdit();
                }}
                className="bg-transparent text-xs text-emerald-200 outline-none w-32"
              />
              <button
                onClick={saveEdit}
                className="text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Check className="h-3 w-3" />
              </button>
              <button
                onClick={cancelEdit}
                className="text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ) : (
            <span
              key={i}
              className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300"
            >
              <button
                onClick={() => startEdit(i)}
                className="hover:text-white transition-colors"
                title="Editar"
              >
                {kpi}
              </button>
              <button
                onClick={() => removeKpi(i)}
                className="ml-1 text-emerald-600 hover:text-red-400 transition-colors"
                title="Eliminar"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )
        )}
      </div>
      <div className="flex gap-2">
        <input
          value={newKpi}
          onChange={(e) => setNewKpi(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addKpi()}
          placeholder="Nuevo KPI..."
          className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500/50 focus:outline-none"
        />
        <button
          onClick={addKpi}
          className="flex items-center gap-1 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-600/30 transition-colors"
        >
          <Plus className="h-3 w-3" />
          Agregar
        </button>
      </div>
      {modified && <ModifiedBadge />}
    </div>
  );
}

// --- Editable ML Model ---
function EditableMLModel({
  initial,
  explanation,
  onSave,
}: {
  initial: string;
  explanation: string;
  onSave: (model: string, accepted: boolean) => void;
}) {
  const allModels = ML_MODELS.includes(initial) ? ML_MODELS : [initial, ...ML_MODELS];
  const [status, setStatus] = useState<"accepted" | "selecting" | "rejected">("accepted");
  const [selectedModel, setSelectedModel] = useState(initial);
  const [selectDraft, setSelectDraft] = useState(initial);
  const modified = selectedModel !== initial || status === "rejected";

  const confirmSelect = () => {
    setSelectedModel(selectDraft);
    setStatus("accepted");
    onSave(selectDraft, true);
  };
  const cancelSelect = () => {
    setSelectDraft(selectedModel);
    setStatus("accepted");
  };
  const reject = () => {
    setStatus("rejected");
    onSave("", false);
  };
  const restore = () => {
    setSelectedModel(initial);
    setStatus("accepted");
    onSave(initial, true);
  };

  return (
    <div className="space-y-3">
      {status === "accepted" && (
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-violet-300">{selectedModel}</p>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
              ✓ Aceptado
            </span>
            {modified && <ModifiedBadge />}
          </div>
          <p className="text-sm text-zinc-400">{explanation}</p>
          <div className="flex gap-2 flex-wrap">
            <ActionBtn
              onClick={() => {
                setSelectDraft(selectedModel);
                setStatus("selecting");
              }}
            >
              <ChevronDown className="inline h-3 w-3 mr-1" />
              Cambiar modelo
            </ActionBtn>
            <ActionBtn onClick={reject} variant="danger">
              Rechazar
            </ActionBtn>
            {modified && (
              <ActionBtn onClick={restore} variant="ghost">
                <RotateCcw className="inline h-3 w-3 mr-1" />
                Restablecer
              </ActionBtn>
            )}
          </div>
        </>
      )}

      {status === "selecting" && (
        <>
          <select
            value={selectDraft}
            onChange={(e) => setSelectDraft(e.target.value)}
            className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none"
          >
            {allModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <ActionBtn onClick={confirmSelect} variant="primary">
              Confirmar
            </ActionBtn>
            <ActionBtn onClick={cancelSelect}>Cancelar</ActionBtn>
          </div>
        </>
      )}

      {status === "rejected" && (
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm text-zinc-500 italic">Sin modelo seleccionado</p>
            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
              ✗ Rechazado
            </span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <ActionBtn
              onClick={() => {
                setSelectDraft(selectedModel || initial);
                setStatus("selecting");
              }}
            >
              Seleccionar modelo
            </ActionBtn>
            <ActionBtn onClick={restore} variant="ghost">
              <RotateCcw className="inline h-3 w-3 mr-1" />
              Restablecer original
            </ActionBtn>
          </div>
        </>
      )}
    </div>
  );
}

// --- Editable Questions ---
function EditableQuestions({
  initial,
  onSave,
}: {
  initial: string[];
  onSave: (v: string[]) => void;
}) {
  const [questions, setQuestions] = useState(initial);
  const [newQ, setNewQ] = useState("");
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const modified = JSON.stringify(questions) !== JSON.stringify(initial);

  const update = (next: string[]) => {
    setQuestions(next);
    onSave(next);
  };

  const removeQ = (i: number) => update(questions.filter((_, idx) => idx !== i));

  const startEdit = (i: number) => {
    setEditIdx(i);
    setEditDraft(questions[i]);
  };
  const saveEdit = () => {
    if (editIdx === null) return;
    const next = [...questions];
    next[editIdx] = editDraft.trim() || questions[editIdx];
    update(next);
    setEditIdx(null);
  };
  const cancelEdit = () => setEditIdx(null);

  const addQ = () => {
    const trimmed = newQ.trim();
    if (!trimmed) return;
    update([...questions, trimmed]);
    setNewQ("");
  };

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {questions.map((q, i) =>
          editIdx === i ? (
            <li key={i} className="flex items-start gap-2">
              <input
                autoFocus
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveEdit();
                  if (e.key === "Escape") cancelEdit();
                }}
                className="flex-1 rounded-lg bg-zinc-800 border border-amber-500/40 px-3 py-1.5 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                onClick={saveEdit}
                className="mt-1 text-amber-400 hover:text-amber-300 transition-colors"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={cancelEdit}
                className="mt-1 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ) : (
            <li key={i} className="flex items-start gap-2 group">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500/60" />
              <span className="flex-1 text-sm text-zinc-300">{q}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => startEdit(i)}
                  className="text-zinc-500 hover:text-zinc-300 transition-colors"
                  title="Editar"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeQ(i)}
                  className="text-zinc-500 hover:text-red-400 transition-colors"
                  title="Eliminar"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          )
        )}
      </ul>
      <div className="flex gap-2">
        <input
          value={newQ}
          onChange={(e) => setNewQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addQ()}
          placeholder="Nueva pregunta..."
          className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-amber-500/50 focus:outline-none"
        />
        <button
          onClick={addQ}
          className="flex items-center gap-1 rounded-lg bg-amber-600/20 border border-amber-500/30 px-3 py-1.5 text-xs font-medium text-amber-400 hover:bg-amber-600/30 transition-colors"
        >
          <Plus className="h-3 w-3" />
          Agregar
        </button>
      </div>
      {modified && <ModifiedBadge />}
    </div>
  );
}

// --- Dataset meta + quality bar (read-only) ---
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
          value: summary.column_info.reduce((a, c) => a + c.null_count, 0).toLocaleString(),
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

// --- Main component ---
interface AnalysisResultsProps {
  result: AnalyzeResponse;
  onContinue: (edited: AIAnalysis) => void;
  onRestart: () => void;
}

export function AnalysisResults({ result, onContinue, onRestart }: AnalysisResultsProps) {
  const { dataset_summary: summary, ai_analysis: ai } = result;

  const [objective, setObjective] = useState(ai.project_objective);
  const [kpis, setKpis] = useState(ai.kpis_suggested);
  const [mlModel, setMlModel] = useState(ai.ml_model_type);
  const [mlAccepted, setMlAccepted] = useState(true);
  const [questions, setQuestions] = useState(ai.questions_to_explore);

  const handleMlSave = (model: string, accepted: boolean) => {
    setMlModel(model);
    setMlAccepted(accepted);
  };

  const editCount = [
    objective !== ai.project_objective,
    JSON.stringify(kpis) !== JSON.stringify(ai.kpis_suggested),
    mlModel !== ai.ml_model_type || !mlAccepted,
    JSON.stringify(questions) !== JSON.stringify(ai.questions_to_explore),
  ].filter(Boolean).length;

  const handleContinue = () => {
    const edited: AIAnalysis = {
      ...ai,
      project_objective: objective,
      kpis_suggested: kpis,
      ml_model_type: mlAccepted ? mlModel : "",
      ml_model_explanation: mlAccepted
        ? ai.ml_model_explanation
        : "Modelo rechazado por el usuario",
      questions_to_explore: questions,
    };
    onContinue(edited);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-5">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold text-white">Análisis completado</p>
          <p className="text-sm text-zinc-400 mt-0.5">
            Gemini analizó{" "}
            <strong className="text-white">{summary.filename}</strong> — revisa y
            ajusta los resultados antes de continuar.
          </p>
        </div>
      </div>

      {/* Dataset meta + quality */}
      <DatasetMeta summary={summary} />
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <QualityBar score={ai.data_quality_score} />
      </div>

      {/* Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <SuggestionCard icon={Target} title="Objetivo del proyecto" accent="violet">
          <EditableObjective initial={ai.project_objective} onSave={setObjective} />
        </SuggestionCard>

        <SuggestionCard icon={Globe} title="Dominio detectado" accent="sky">
          <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-sm font-medium text-sky-300">
            {ai.domain}
          </span>
        </SuggestionCard>

        <SuggestionCard icon={BarChart3} title="KPIs sugeridos" accent="emerald">
          <EditableKPIs initial={ai.kpis_suggested} onSave={setKpis} />
        </SuggestionCard>

        <SuggestionCard icon={Brain} title="Modelo ML recomendado" accent="violet">
          <EditableMLModel
            initial={ai.ml_model_type}
            explanation={ai.ml_model_explanation}
            onSave={handleMlSave}
          />
        </SuggestionCard>

        <SuggestionCard icon={AlertTriangle} title="Riesgos detectados" accent="red">
          <BulletList items={ai.risks} />
        </SuggestionCard>

        <SuggestionCard icon={HelpCircle} title="Preguntas a explorar" accent="amber">
          <EditableQuestions initial={ai.questions_to_explore} onSave={setQuestions} />
        </SuggestionCard>

        <SuggestionCard icon={ListChecks} title="Próximos pasos sugeridos" accent="zinc">
          <BulletList items={ai.next_steps} />
        </SuggestionCard>
      </div>

      {/* Acciones */}
      <div className="space-y-3 pt-2">
        {editCount > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-300">
            <Pencil className="h-3.5 w-3.5 shrink-0" />
            {editCount === 1
              ? "1 sección modificada — se reinyectará al contexto de la IA"
              : `${editCount} secciones modificadas — se reinyectarán al contexto de la IA`}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleContinue}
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
    </div>
  );
}
