"use client";

import type { ClimateSubtype, StationSeries } from "../types";

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
] as const;

const MONTH_SHORT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] as const;
const FIRST_HALF = [0, 1, 2, 3, 4, 5] as const;
const SECOND_HALF = [6, 7, 8, 9, 10, 11] as const;

export interface VerdictFormPanelProps {
  station: StationSeries;
  dry: readonly number[];
  subtype: ClimateSubtype | null;
  subtypes: readonly StationSeries[];
  onToggleDry: (index: number) => void;
  onSelectSubtype: (subtype: ClimateSubtype) => void;
  onSubmit: () => void;
}

export function VerdictFormPanel({
  station,
  dry,
  subtype,
  subtypes,
  onToggleDry,
  onSelectSubtype,
  onSubmit,
}: VerdictFormPanelProps) {
  const ready = subtype !== null;
  const dryLabels = dry.map((idx) => MONTH_SHORT[idx]).join(" · ");

  const renderMonthRow = (indices: readonly number[]) => (
    <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
      {indices.map((idx) => {
        const active = dry.includes(idx);
        return (
          <button
            key={MONTH_NAMES[idx]}
            type="button"
            aria-pressed={active}
            aria-label={MONTH_NAMES[idx]}
            title={MONTH_NAMES[idx]}
            onClick={() => onToggleDry(idx)}
            className={`group flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 transition sm:py-3 ${
              active
                ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[inset_0_0_0_1px_rgba(251,191,36,0.25)]"
                : "border-stone-800 bg-stone-900 text-stone-200 hover:border-stone-600 hover:text-stone-100"
            }`}
          >
            <span className="font-mono text-base font-bold sm:text-lg">{MONTH_SHORT[idx]}</span>
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                active ? "bg-amber-400" : "bg-stone-700 group-hover:bg-stone-500"
              }`}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-full flex-col gap-4 sm:gap-5">
      <div className="border-b border-stone-800 pb-3">
        <h2 className="text-xl font-bold tracking-tight text-stone-100 sm:text-2xl">
          O teu parecer
        </h2>
      </div>

      <div className="grid flex-1 grid-rows-[auto_1fr] gap-4 sm:gap-5">
        <section className="flex flex-col justify-center rounded-xl border border-stone-800 bg-stone-950/75 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400 sm:text-sm sm:tracking-[0.16em]">
              1. Meses secos (P ≤ 2T)
            </h3>
            <span className="shrink-0 font-mono text-xs text-amber-300/90">
              {dry.length > 0 ? dryLabels : "Nenhum marcado"}
            </span>
          </div>

          <div className="mt-3.5 space-y-2 sm:mt-4 sm:space-y-2.5">
            {renderMonthRow(FIRST_HALF)}
            {renderMonthRow(SECOND_HALF)}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-stone-800 bg-stone-950/75 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400 sm:text-sm sm:tracking-[0.16em]">
              2. Clima de {station.name}
            </h3>
            <span className="shrink-0 text-xs text-stone-400">Escolha única</span>
          </div>

          <div className="my-auto grid grid-cols-1 gap-2.5 pt-3.5 sm:grid-cols-2 sm:gap-3 sm:pt-4">
            {subtypes.map((s) => {
              const active = subtype === s.expectedSubtype;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectSubtype(s.expectedSubtype)}
                  className={`flex min-h-[4.25rem] items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-base font-semibold leading-snug transition sm:min-h-[5.5rem] sm:gap-3.5 sm:px-4 sm:py-3.5 sm:text-lg ${
                    active
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-100 shadow-[0_0_0_1px_rgba(52,211,153,0.3)]"
                      : "border-stone-800 bg-stone-900 text-stone-100 hover:border-stone-600 hover:bg-stone-900/90"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 shrink-0 rounded-full border ${
                      active
                        ? "border-emerald-300 bg-emerald-400"
                        : "border-stone-600 bg-stone-950"
                    }`}
                  />
                  <span>{s.expectedLabel}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={onSubmit}
        className={`w-full rounded-xl px-4 py-3 text-base font-semibold transition sm:px-5 sm:py-3.5 sm:text-lg ${
          ready
            ? "bg-emerald-500 text-stone-950 hover:bg-emerald-400 active:scale-[0.99]"
            : "cursor-not-allowed border border-stone-800 bg-stone-900 text-stone-400"
        }`}
      >
        {ready ? "Entregar o parecer" : "Escolhe o tipo de clima para entregar"}
      </button>
    </div>
  );
}

export { VerdictFormPanel as VerdictPanel };
