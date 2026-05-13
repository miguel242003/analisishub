"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const EDIT_MESSAGES = [
  "Leyendo cambios realizados...",
  "Actualizando contexto...",
  "Reprocesando configuración del proyecto...",
];

const NO_EDIT_MESSAGES = [
  "Preparando módulo de limpieza...",
  "Cargando configuración...",
  "Listo.",
];

const DELAY_PER_MSG = 1200;

export function ConfirmingTransition({
  hasEdits,
  onDone,
}: {
  hasEdits: boolean;
  onDone: () => void;
}) {
  const messages = hasEdits ? EDIT_MESSAGES : NO_EDIT_MESSAGES;
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const timers = messages.map((_, i) =>
      setTimeout(() => setMsgIdx(i), i * DELAY_PER_MSG)
    );
    const doneTimer = setTimeout(onDone, messages.length * DELAY_PER_MSG + 400);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(doneTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/20 border border-violet-500/30">
        <Loader2 className="h-8 w-8 text-violet-400 animate-spin" />
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-white">{messages[msgIdx]}</p>
        <div className="flex justify-center gap-2">
          {messages.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= msgIdx ? "w-6 bg-violet-500" : "w-1.5 bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
