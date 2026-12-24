"use client";

import { useState } from "react";
import { STATION_SERIES } from "../data";
import { GEAR, RUNNING_COST, START_BUDGET } from "../game/mystery";
import type { GearId } from "../game/mystery";
import type { StationId } from "../types";
import { PortugalMapSvg } from "./PortugalMapSvg";
import { StationScene } from "./StationScene";

const DOSSIER: Record<StationId, string> = {
  porto: "Junto ao Atlântico, na foz do Douro. O ar do mar chega sem obstáculos.",
  braganca: "No canto nordeste, num planalto. Entre ela e o mar há várias serras.",
  "penhas-douradas": "No alto da Serra da Estrela, onde o ar é obrigado a subir.",
  faro: "No extremo sul, à beira-mar, protegida a norte pela serra algarvia.",
};
const GROUPS: readonly { title: string; ids: readonly GearId[] }[] = [
  { title: "Temperatura (escolhe um)", ids: ["termoSimples", "termoAbrigo"] },
  { title: "Precipitação (escolhe um)", ids: ["pluvSimples", "pluvAuto"] },
  { title: "Extras", ids: ["barometro", "anemometro", "manutencao"] },
];
const primary = "w-full rounded-xl bg-emerald-500 px-5 py-3.5 text-lg font-semibold text-stone-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40";

interface LobbyProps {
  gear: readonly GearId[];
  onToggle: (id: GearId) => void;
  onStart: () => void;
  step: LobbyStep;
  onStep: (step: LobbyStep) => void;
}

export type LobbyStep = "missao" | "oficina";

export function Lobby({ gear, onToggle, onStart, step, onStep }: LobbyProps) {
  const [suspectId, setSuspectId] = useState<StationId>("porto");
  const cost = gear.reduce((sum, id) => sum + GEAR[id].cost, 0);
  const left = START_BUDGET - cost;
  const months = Math.max(0, Math.min(12, Math.floor(left / RUNNING_COST)));
  const ready = (["temp", "rain"] as const).every((slot) => gear.some((id) => GEAR[id].slot === slot));

  if (step === "missao") {
    return (
      <div className="grid gap-4 lg:h-[clamp(450px,calc(100vh-200px),720px)] lg:grid-cols-[0.75fr_1.25fr]">
        <div className="relative min-h-[450px] overflow-hidden rounded-2xl border border-stone-800 bg-blue-950/40 lg:min-h-0">
          <PortugalMapSvg stations={STATION_SERIES} selectedStationId={suspectId} onSelectStation={(s) => setSuspectId(s.id)} className="absolute inset-0 h-full w-full" />
        </div>

        <div className="flex min-h-0 flex-col gap-2">
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            {STATION_SERIES.map((s) => (
              <button key={s.id} type="button" aria-pressed={s.id === suspectId} onClick={() => setSuspectId(s.id)} className={`flex flex-col justify-center gap-2 rounded-2xl border p-5 text-left transition ${s.id === suspectId ? "border-emerald-400 bg-emerald-500/15" : "border-stone-800 bg-stone-900 hover:border-stone-600"}`}>
                <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2">
                  <span className="text-3xl font-bold leading-tight">{s.name}</span>
                  <span className="whitespace-nowrap font-mono text-xl text-amber-400">{s.altitudeM} m</span>
                </span>
                <span className="text-xl leading-snug text-stone-300">{DOSSIER[s.id]}</span>
              </button>
            ))}
          </div>
          <div className="grid items-center gap-3 sm:grid-cols-[1fr_1.4fr]">
            <p className="text-sm text-stone-400">
              Arriscas a verba ({START_BUDGET} €) e a credibilidade. Se uma acabar, perdes.
            </p>
            <button type="button" className={primary} onClick={() => onStep("oficina")}>Aceitar a missão</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:h-[clamp(450px,calc(100vh-200px),720px)] lg:grid-cols-2">
      <div className="flex min-h-[360px] flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900">
        <StationScene gear={gear} />
        <div className="space-y-2 p-4">
          <p className="flex justify-between text-lg">
            <span>Verba depois das compras</span>
            <span className={`font-mono ${left < 0 ? "text-amber-400" : "text-emerald-400"}`}>{left} €</span>
          </p>
          <div className="grid grid-cols-12 gap-1" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={`h-3 rounded-sm transition-colors ${i < months ? "bg-emerald-500" : "bg-stone-800"}`} />
            ))}
          </div>
          <p className={months < 12 ? "text-amber-400" : "text-stone-400"}>
            {months < 12 ? `Só consegues pagar ${months} dos 12 meses!` : "Chega para os 12 meses. O que sobra paga verificações."}
          </p>
        </div>
      </div>

      <div className="flex min-h-0 flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">Monta a tua estação</h2>
          <button type="button" onClick={() => onStep("missao")} className="text-sm text-stone-400 underline hover:text-stone-100">Rever o mapa</button>
        </div>
        {GROUPS.map((group) => (
          <fieldset key={group.title} className="flex flex-1 flex-col">
            <legend className="text-sm text-stone-400">{group.title}</legend>
            <div className={`grid flex-1 gap-2 ${group.ids.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {group.ids.map((id) => {
                const on = gear.includes(id);
                return (
                  <button key={id} type="button" aria-pressed={on} onClick={() => onToggle(id)} className={`flex flex-col justify-center rounded-xl border px-3 py-1.5 text-left transition active:scale-[0.97] ${on ? "border-emerald-400 bg-emerald-500/15" : "border-stone-800 bg-stone-900 hover:border-stone-600"}`}>
                    <span className="font-semibold leading-tight">{GEAR[id].name}</span>
                    <span className="font-mono text-amber-400">{GEAR[id].cost} €</span>
                    <span className="text-sm leading-snug text-stone-400">{GEAR[id].note}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <button type="button" className={primary} disabled={!ready || left < 0} onClick={onStart}>
          {!ready ? "Falta um termómetro e um pluviómetro" : left < 0 ? "A verba não chega" : "Abrir a estação"}
        </button>
      </div>
    </div>
  );
}