"use client";

import { useState } from "react";

const STEPS = [
  { tab: "1. Local", text: "Escolhe onde instalar a tua estação. A altitude e a distância ao mar vão decidir o que faz sentido medir.", hint: "Pensa no que muda com a altitude, a latitude e a proximidade do oceano." },
  { tab: "2. Oficina", text: "Monta a estação sem gastar a verba toda: cada mês de registos também se paga.", hint: "Um sensor melhor deixa menos valores em dúvida." },
  { tab: "3. Registos", text: "Os sensores discordam. Escolhe os valores que o teu local pode mesmo ter em cada mês.", hint: "Mais altitude, menos temperatura. Perto do mar, menos variação. No verão chove pouco, sobretudo a sul." },
  { tab: "4. Parecer", text: "Marca os meses secos e classifica o clima com base no gráfico que construíste.", hint: "Um mês é seco quando P ≤ 2T: a barra não passa o ponto da temperatura." },
] as const;

interface GameHeaderProps {
  step: 0 | 1 | 2 | 3;
  budget: number;
  credibility: number;
  records: number;
  onReset: () => void;
}

export function GameHeader({ step, budget, credibility, records, onReset }: GameHeaderProps) {
  const [hintStep, setHintStep] = useState<number | null>(null);
  const showHint = hintStep === step;
  const stats = [
    { label: "Verba", value: `${budget} €`, color: "text-amber-400" },
    { label: "Credibilidade", value: `${credibility}%`, color: credibility < 50 ? "text-rose-400" : "text-emerald-400" },
    { label: "Registos", value: `${records}/12`, color: "text-blue-400" },
  ];

  return (
    <header className="space-y-2.5">
      <div className="flex flex-col gap-2 border-b border-stone-800 pb-2.5 xl:flex-row xl:items-center">
        <ol className="grid grid-cols-4 gap-1.5 xl:flex xl:flex-1 xl:flex-wrap xl:gap-2">
          {STEPS.map((s, i) => (
            <li
              key={s.tab}
              aria-current={i === step ? "step" : undefined}
              className={`truncate rounded-lg border px-2 py-1.5 text-center text-xs sm:px-3 sm:text-sm xl:rounded-xl xl:px-4 xl:py-2 xl:text-left ${
                i === step
                  ? "border-emerald-500 bg-emerald-500 font-semibold text-stone-950"
                  : "border-stone-800 bg-stone-900 text-stone-400"
              }`}
            >
              {s.tab}
            </li>
          ))}
        </ol>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {stats.map((stat) => (
            <p
              key={stat.label}
              className="flex-1 rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1 sm:min-w-24 sm:flex-none xl:min-w-28 xl:rounded-xl xl:px-3"
            >
              <span className="block truncate text-[10px] uppercase tracking-wide text-stone-400 sm:text-xs">
                {stat.label}
              </span>
              <span className={`text-sm font-bold sm:text-lg ${stat.color}`}>{stat.value}</span>
            </p>
          ))}
          <button
            type="button"
            onClick={onReset}
            aria-label="Recomeçar"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-stone-800 bg-stone-900 text-lg text-stone-300 hover:text-stone-100 sm:h-12 sm:w-12 sm:rounded-xl sm:text-2xl"
          >
            ↺
          </button>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-l-4 border-stone-800 border-l-emerald-500 bg-stone-900 px-3.5 py-2.5 sm:items-center sm:gap-4 sm:px-5 sm:py-3">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/15 sm:h-11 sm:w-11">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-emerald-400 sm:h-7 sm:w-7" strokeWidth="2" strokeLinecap="round">
            <path d="M7 15a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.3 1.5A3.3 3.3 0 0 1 17 15ZM8 19l-1 2M13 19l-1 2M18 19l-1 2" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold text-stone-100 sm:text-xl">
            Perdidos no Clima <span className="ml-1 text-xs font-normal text-stone-500 sm:text-sm">Etapa {step + 1}/4</span>
          </h1>
          <p aria-live="polite" className={`text-sm leading-snug sm:text-base ${showHint ? "text-amber-300" : "text-stone-400"}`}>
            {showHint ? STEPS[step].hint : STEPS[step].text}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={showHint}
          onClick={() => setHintStep(showHint ? null : step)}
          className="shrink-0 rounded-xl border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-amber-400 hover:border-amber-500 sm:px-4 sm:py-2 sm:text-sm"
        >
          Dica
        </button>
      </div>
    </header>
  );
}
