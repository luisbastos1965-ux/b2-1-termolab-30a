"use client";

import { STATION_SERIES } from "../data";
import { GEAR, RUNNING_COST, START_BUDGET } from "../game/mystery";
import type { GearId } from "../game/mystery";
import type { StationId } from "../types";
import { PortugalMapSvg } from "./PortugalMapSvg";
import { StationScene } from "./StationScene";

const DOSSIER: Record<StationId, string> = {
  porto: "Foz do Douro; ar atlântico direto.",
  braganca: "Planalto nordeste; abrigada por serras.",
  "penhas-douradas": "Serra da Estrela; ascensão forçada.",
  lisboa: "Foz do Tejo; fachada atlântica sul.",
  evora: "Planície alentejana; interior sem serras altas.",
  faro: "Costa sul; abrigada a norte pela serra.",
};

const GROUPS: readonly { title: string; ids: readonly GearId[] }[] = [
  { title: "Temperatura (escolhe um)", ids: ["termoSimples", "termoAbrigo"] },
  { title: "Precipitação (escolhe um)", ids: ["pluvSimples", "pluvAuto"] },
  { title: "Extras", ids: ["arquivo", "tecnico"] },
];

const TAGS: Record<StationId, readonly [string, string]> = {
  porto: ["Litoral", "Norte"],
  braganca: ["Interior", "Nordeste"],
  "penhas-douradas": ["Montanha", "Centro"],
  faro: ["Litoral", "Sul"],
  lisboa: ["Litoral", "Centro"],
  evora: ["Interior", "Sul"],
};

const MAX_ALTITUDE = Math.max(...STATION_SERIES.map((s) => s.altitudeM));
const primary =
  "w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40 sm:px-5 sm:py-3.5 sm:text-lg";

interface LobbyProps {
  stationId: StationId | null;
  onStation: (id: StationId) => void;
  gear: readonly GearId[];
  onToggle: (id: GearId) => void;
  onStart: () => void;
  step: LobbyStep;
  onStep: (step: LobbyStep) => void;
}

export type LobbyStep = "missao" | "oficina";

export function Lobby({
  stationId,
  onStation,
  gear,
  onToggle,
  onStart,
  step,
  onStep,
}: LobbyProps) {
  const station = STATION_SERIES.find((s) => s.id === stationId);
  const cost = gear.reduce((sum, id) => sum + GEAR[id].cost, 0);
  const left = START_BUDGET - cost;
  const months = Math.max(0, Math.min(12, Math.floor(left / RUNNING_COST)));
  const ready = (["temp", "rain"] as const).every((slot) =>
    gear.some((id) => GEAR[id].slot === slot)
  );

  if (step === "missao") {
    return (
      <div className="grid gap-4 lg:h-[clamp(470px,calc(100vh-195px),760px)] lg:grid-cols-[0.76fr_1.24fr]">
        <div className="relative h-[280px] overflow-hidden rounded-2xl border border-stone-800 bg-blue-950/35 sm:h-[360px] lg:h-auto lg:min-h-0">
          <PortugalMapSvg
            stations={STATION_SERIES}
            selectedStationId={stationId}
            onSelectStation={(s) => onStation(s.id)}
            className="absolute inset-0 h-full w-full"
          />
        </div>

        <div className="grid min-h-0 grid-rows-[1fr_auto_auto] gap-3">
          <div className="grid min-h-0 auto-rows-fr gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {STATION_SERIES.map((s) => {
              const active = s.id === stationId;
              const pct = Math.max(4, Math.round((s.altitudeM / MAX_ALTITUDE) * 100));
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStation(s.id)}
                  className={`flex min-h-0 flex-col justify-between rounded-xl border p-3.5 text-left transition sm:p-4 ${
                    active
                      ? "border-emerald-400 bg-emerald-500/15"
                      : "border-stone-800 bg-stone-900 hover:border-stone-600"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xl font-bold leading-tight tracking-tight text-stone-100 sm:text-[25px]">
                      {s.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-400 sm:px-3 sm:py-1 sm:text-base">
                      {s.altitudeM} m
                    </span>
                  </div>

                  <p className="my-1.5 text-base leading-[1.3] text-stone-200 sm:text-[22px]">
                    {DOSSIER[s.id]}
                  </p>

                  <div className="space-y-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-800 sm:h-2">
                      <div
                        className="h-full rounded-full bg-amber-500/85"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {TAGS[s.id].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-stone-700/80 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-stone-300 sm:px-3 sm:py-1 sm:text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-800 bg-stone-900/90 px-4 py-2.5 text-sm text-stone-200 sm:py-3 sm:text-lg">
            <span>
              {station
                ? `${station.name} · ${station.referencePeriod}`
                : "Nenhuma estação selecionada"}
            </span>
            <span className="font-mono text-xs font-semibold text-amber-400 sm:text-base">
              {station ? `Cota: ${station.altitudeM} m` : "Clica no mapa ou num cartão"}
            </span>
          </div>

          <button
            type="button"
            className={primary}
            disabled={!station}
            onClick={() => onStep("oficina")}
          >
            {station
              ? `Instalar a estação em ${station.name}`
              : "Escolhe onde instalar a estação"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:h-[clamp(470px,calc(100vh-195px),760px)] lg:grid-cols-2">
      <div className="flex min-h-[220px] flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 sm:min-h-[320px]">
        <StationScene gear={gear} />
        <div className="space-y-2 p-3.5 sm:p-4">
          <p className="flex justify-between text-base sm:text-lg">
            <span>Verba depois das compras</span>
            <span className={`font-mono ${left < 0 ? "text-amber-400" : "text-emerald-400"}`}>
              {left} €
            </span>
          </p>
          <div className="grid grid-cols-12 gap-1" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 rounded-sm transition-colors sm:h-3 ${
                  i < months ? "bg-emerald-500" : "bg-stone-800"
                }`}
              />
            ))}
          </div>
          <p className={`text-sm sm:text-base ${months < 12 ? "text-amber-400" : "text-stone-400"}`}>
            {months < 12
              ? `Só consegues pagar ${months} dos 12 meses!`
              : "Chega para os 12 meses. O que sobra paga verificações."}
          </p>
        </div>
      </div>

      <div className="flex min-h-0 flex-col gap-2.5">
        <h2 className="text-xl font-semibold sm:text-2xl">Monta a tua estação</h2>
        {GROUPS.map((group) => (
          <fieldset key={group.title} className="flex flex-1 flex-col">
            <legend className="text-xs text-stone-400 sm:text-sm">{group.title}</legend>
            <div
              className={`grid flex-1 gap-2 ${
                group.ids.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"
              }`}
            >
              {group.ids.map((id) => {
                const on = gear.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(id)}
                    className={`flex flex-col justify-center rounded-xl border px-3 py-2 text-left transition active:scale-[0.97] ${
                      on
                        ? "border-emerald-400 bg-emerald-500/15"
                        : "border-stone-800 bg-stone-900 hover:border-stone-600"
                    }`}
                  >
                    <span className="text-sm font-semibold leading-tight sm:text-base">
                      {GEAR[id].name}
                    </span>
                    <span className="font-mono text-sm text-amber-400">{GEAR[id].cost} €</span>
                    <span className="text-xs leading-snug text-stone-400 sm:text-sm">
                      {GEAR[id].note}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          className={primary}
          disabled={!ready || left < 0}
          onClick={onStart}
        >
          {!ready
            ? "Falta um termómetro e um pluviómetro"
            : left < 0
              ? "A verba não chega"
              : "Abrir a estação"}
        </button>
      </div>
    </div>
  );
}
