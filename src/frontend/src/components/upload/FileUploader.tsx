"use client";

import { useCallback, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  disabled?: boolean;
}

const ACCEPTED = ".csv,.xlsx,.xls";
const MAX_MB = 50;

export function FileUploader({ onFileSelect, selectedFile, disabled }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (file: File): string | null => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext ?? ""))
      return "Solo se aceptan archivos CSV o Excel (.csv, .xlsx, .xls)";
    if (file.size > MAX_MB * 1024 * 1024)
      return `El archivo supera los ${MAX_MB}MB permitidos`;
    return null;
  };

  const handleFile = useCallback(
    (file: File) => {
      const err = validate(file);
      if (err) { setError(err); return; }
      setError(null);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  if (selectedFile) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-5 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
          <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-white">{selectedFile.name}</p>
          <p className="text-xs text-zinc-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
        {!disabled && (
          <button
            onClick={() => { setError(null); onFileSelect(null as unknown as File); }}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`
          flex flex-col items-center justify-center gap-4
          rounded-xl border-2 border-dashed px-8 py-12 text-center transition-all
          ${isDragging ? "border-violet-500 bg-violet-500/10" : "border-zinc-700 bg-zinc-900/50"}
          ${disabled ? "opacity-50" : ""}
        `}
      >
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-colors
          ${isDragging ? "bg-violet-500/20" : "bg-zinc-800"}`}>
          <Upload className={`h-6 w-6 ${isDragging ? "text-violet-400" : "text-zinc-400"}`} />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Arrastra tu archivo aquí o selecciona uno</p>
          <p className="mt-1 text-xs text-zinc-500">CSV, XLSX o XLS · Máximo {MAX_MB}MB</p>
        </div>
        <label className="cursor-pointer rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-400 hover:text-white transition-colors">
          Seleccionar archivo
          <input
            type="file"
            accept={ACCEPTED}
            onChange={onInputChange}
            disabled={disabled}
            className="sr-only"
          />
        </label>
      </div>
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <X className="h-3 w-3" /> {error}
        </p>
      )}
    </div>
  );
}
