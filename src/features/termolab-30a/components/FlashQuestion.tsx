"use client";

import { useEffect, useRef, useState } from "react";
import type { PressOption, PressQuestion } from "../game/mystery";

export function FlashQuestion({
  question,
  onDone,
}: {
  question: PressQuestion;
  onDone: (delta: number, reply: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState<PressOption | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="flash-title"
      className="fixed inset-0 !m-auto h-fit max-h-[90dvh] w-[min(94vw,46rem)] overflow-y-auto rounded-2xl border-2 border-amber-400 bg-stone-900 p-4 text-stone-100 shadow-[0_0_80px_rgba(251,191,36,0.35)] backdrop:bg-black/80 backdrop:backdrop-blur-sm sm:rounded-3xl sm:border-4 sm:p-8"
    >
      <p className="inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-black uppercase tracking-widest text-stone-950 motion-safe:animate-pulse sm:px-4 sm:text-sm">
        ⚡ Pergunta relâmpago
      </p>
      <h2 id="flash-title" className="mt-3 text-xl font-bold text-amber-400 sm:mt-4 sm:text-3xl">
        {question.who}
      </h2>
      <p className="mt-2 text-base leading-snug sm:text-2xl">{question.text}</p>
      {picked ? (
        <div className="mt-4 space-y-3 sm:mt-6 sm:space-y-4">
          <p
            className={`rounded-xl border p-3.5 text-sm sm:rounded-2xl sm:p-5 sm:text-xl ${
              picked.delta > 0
                ? "border-emerald-400 bg-emerald-500/15"
                : "border-rose-400 bg-rose-500/15"
            }`}
          >
            {picked.reply}{" "}
            <strong className="whitespace-nowrap">
              {picked.delta > 0 ? "+" : "−"}
              {Math.abs(picked.delta)} de credibilidade
            </strong>
          </p>
          <button
            type="button"
            onClick={() => onDone(picked.delta, picked.reply)}
            className="w-full rounded-xl bg-emerald-500 py-3 text-base font-semibold text-stone-950 hover:bg-emerald-400 sm:rounded-2xl sm:py-4 sm:text-xl"
          >
            Continuar os registos
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
          {question.options.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setPicked(option)}
              className="w-full rounded-xl border border-stone-600 bg-stone-950 p-3 text-left text-sm leading-snug hover:border-amber-400 hover:bg-amber-500/10 sm:rounded-2xl sm:p-4 sm:text-xl"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}
