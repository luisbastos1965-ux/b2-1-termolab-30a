"use client";

import { useState } from "react";

const STEPS = [
  { tab: "1. Missão", text: "Acordaste numa estação meteorológica sem placa na porta. Só os dados te dizem em qual dos quatro locais estás.", hint: "Compara altitude e distância ao mar: que efeito terão na temperatura e na chuva?" },
  { tab: "2. Oficina", text: "Monta a estação sem gastar a verba toda: cada mês de registos também se paga.", hint: "Um instrumento barato falha mais vezes. Verificar um erro também custa dinheiro." },
  { tab: "3. Registos", text: "Valida um ano de normais de 30 anos. Um dado errado que aceites fica no teu gráfico.", hint: "Desconfia de um mês que quebra o ritmo dos meses vizinhos." },
  { tab: "4. Parecer", text: "Marca os meses secos, classifica o clima e prova onde está a estação.", hint: "Um mês é seco quando P ≤ 2T: a barra não passa o ponto da temperatura." },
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
    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 border-b border-stone-800 pb-3">
        <ol className="flex flex-1 flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <li key={s.tab} aria-current={i === step ? "step" : undefined} className={`rounded-xl border px-4 py-2 text-sm ${i === step ? "border-emerald-500 bg-emerald-500 font-semibold text-stone-950" : "border-stone-800 bg-stone-900 text-stone-400"}`}>
              {s.tab}
            </li>
          ))}
        </ol>
        {stats.map((stat) => (
          <p key={stat.label} className="min-w-28 rounded-xl border border-stone-800 bg-stone-900 px-3 py-1">
            <span className="block text-xs uppercase tracking-wide text-stone-400">{stat.label}</span>
            <span className={`text-lg font-bold ${stat.color}`}>{stat.value}</span>
          </p>
        ))}
        <button type="button" onClick={onReset} aria-label="Recomeçar" className="h-12 w-12 rounded-xl border border-stone-800 bg-stone-900 text-2xl text-stone-300 hover:text-stone-100">↺</button>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-l-4 border-stone-800 border-l-emerald-500 bg-stone-900 px-5 py-3">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/15">
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-emerald-400" strokeWidth="2" strokeLinecap="round">
            <path d="M7 15a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.3 1.5A3.3 3.3 0 0 1 17 15ZM8 19l-1 2M13 19l-1 2M18 19l-1 2" />
          </svg>
        </span>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-stone-100">
            Perdidos no Clima <span className="ml-1 text-sm font-normal text-stone-500">Etapa {step + 1}/4</span>
          </h1>
          <p aria-live="polite" className={showHint ? "text-amber-300" : "text-stone-400"}>{showHint ? STEPS[step].hint : STEPS[step].text}</p>
        </div>
        <button type="button" aria-pressed={showHint} onClick={() => setHintStep(showHint ? null : step)} className="shrink-0 rounded-xl border border-stone-700 bg-stone-950 px-4 py-2 text-sm text-amber-400 hover:border-amber-500">
          Dica
        </button>
      </div>
    </header>
  );
}
