"use client";

import { useState } from "react";
import { STATION_SERIES } from "../data";
import {
  createReadings,
  GEAR,
  pickPressSchedule,
  PRESS_BANK,
  REPEAT_COST,
  RUNNING_COST,
  START_BUDGET,
} from "../game/mystery";
import type { GearId, Point, PressQuestion, Reading } from "../game/mystery";
import type { ClimateSubtype, StationId } from "../types";
import { Climograph } from "./Climograph";
import { FlashQuestion } from "./FlashQuestion";
import { GameHeader } from "./GameHeader";
import { Lobby } from "./Lobby";
import type { LobbyStep } from "./Lobby";
import { MONTH_NAMES, ReadingPanel } from "./ReadingPanel";
import { VerdictFormPanel } from "./VerdictFormPanel";

const card = "rounded-xl border border-stone-800 bg-stone-900 p-4";
const primary =
  "w-full rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-stone-950 hover:bg-emerald-400 disabled:opacity-40";

export function StationGame() {
  const [chosen, setChosen] = useState<StationId | null>(null);
  const [gear, setGear] = useState<readonly GearId[]>([]);
  const [readings, setReadings] = useState<readonly Reading[] | null>(null);
  const [pressSchedule, setPressSchedule] = useState<Record<number, PressQuestion>>({});
  const [points, setPoints] = useState<readonly Point[]>([]);
  const [temp, setTemp] = useState<number | null>(null);
  const [rain, setRain] = useState<number | null>(null);
  const [verified, setVerified] = useState(false);
  const [budget, setBudget] = useState(START_BUDGET);
  const [cred, setCred] = useState(100);
  const [log, setLog] = useState("");
  const [answered, setAnswered] = useState<readonly number[]>([]);
  const [dry, setDry] = useState<readonly number[]>([]);
  const [subtype, setSubtype] = useState<ClimateSubtype | null>(null);
  const [done, setDone] = useState(false);
  const [lobbyStep, setLobbyStep] = useState<LobbyStep>("missao");

  const station = STATION_SERIES.find((s) => s.id === chosen);
  const cost = gear.reduce((sum, id) => sum + GEAR[id].cost, 0);
  const toggleGear = (id: GearId) => {
    const { slot } = GEAR[id];
    setGear(
      gear.includes(id)
        ? gear.filter((g) => g !== id)
        : [...gear.filter((g) => slot === "extra" || GEAR[g].slot !== slot), id]
    );
  };
  const toggleDryMonth = (index: number) => {
    setDry((prev) => (prev.includes(index) ? prev.filter((d) => d !== index) : [...prev, index]));
  };
  const clearMonth = () => {
    setTemp(null);
    setRain(null);
    setVerified(false);
  };
  const reset = () => {
    setChosen(null);
    setGear([]);
    setReadings(null);
    setPressSchedule({});
    setPoints([]);
    clearMonth();
    setBudget(START_BUDGET);
    setCred(100);
    setLog("");
    setAnswered([]);
    setDry([]);
    setSubtype(null);
    setDone(false);
    setLobbyStep("missao");
  };

  if (!readings || !station) {
    return (
      <>
        <GameHeader
          step={lobbyStep === "missao" ? 0 : 1}
          budget={START_BUDGET - cost}
          credibility={100}
          records={0}
          onReset={reset}
        />
        <Lobby
          stationId={chosen}
          onStation={setChosen}
          step={lobbyStep}
          onStep={setLobbyStep}
          gear={gear}
          onToggle={toggleGear}
          onStart={() => {
            if (chosen) {
              setBudget(START_BUDGET - cost);
              setReadings(createReadings(chosen, gear));
              setPressSchedule(pickPressSchedule(PRESS_BANK, chosen));
            }
          }}
        />
      </>
    );
  }

  const month = points.length;
  const reading: Reading | undefined = readings[month];
  const press = answered.includes(month) ? undefined : pressSchedule[month];
  const verifyCost = gear.includes("tecnico") ? REPEAT_COST / 2 : REPEAT_COST;
  const lost =
    budget < 0
      ? "A estação fechou por falta de verba"
      : cred <= 0
        ? "Perdeste toda a credibilidade"
        : null;
  const header = (step: 2 | 3) => (
    <GameHeader
      step={step}
      budget={budget}
      credibility={Math.max(0, cred)}
      records={month}
      onReset={reset}
    />
  );

    if (done || lost) {
    const trueDry = station.series.flatMap((m, i) => (m.precipMm <= 2 * m.tempC ? [i] : []));
    const missedDry = trueDry.filter((i) => !dry.includes(i));
    const extraDry = dry.filter((i) => !trueDry.includes(i));
    const dryErrors = missedDry.length + extraDry.length;

    const wrong = points.flatMap((p, i) =>
      p.temp !== readings[i].temp || p.rain !== readings[i].rain ? [MONTH_NAMES[i]] : []
    );
    const wrongValues = points.reduce(
      (n, p, i) => n + Number(p.temp !== readings[i].temp) + Number(p.rain !== readings[i].rain),
      0
    );
    const subtypeOk = subtype === station.expectedSubtype;
    const score = lost
      ? 0
      : Math.max(0, Math.min(100, cred - wrongValues * 4 - dryErrors * 6 - (subtypeOk ? 0 : 12)));

    const status = lost
      ? "rejected"
      : score >= 70
        ? "approved"
        : score >= 50
          ? "conditional"
          : "rejected";

    const title =
      lost ??
      (status === "approved"
        ? "Parecer aprovado"
        : status === "conditional"
          ? "Aprovado com reservas"
          : "Parecer rejeitado: perdeste o cargo");

    const accent =
      status === "approved"
        ? { text: "text-emerald-400", bar: "bg-emerald-500", border: "border-emerald-500/40" }
        : status === "conditional"
          ? { text: "text-amber-400", bar: "bg-amber-400", border: "border-amber-500/40" }
          : { text: "text-rose-400", bar: "bg-rose-500", border: "border-rose-500/40" };

    const rightItems: { id: string; label: string; detail: string }[] = [];
    const reviewItems: { id: string; label: string; detail: string }[] = [];

    if (!lost) {
      if (subtypeOk) {
        rightItems.push({
          id: "subtype",
          label: "Classificação climática",
          detail: `Identificaste ${station.expectedLabel}.`,
        });
      } else {
        reviewItems.push({
          id: "subtype",
          label: "Classificação climática",
          detail: `Esperado para ${station.name}: ${station.expectedLabel}.`,
        });
      }

      if (dryErrors === 0) {
        rightItems.push({
          id: "dry-months",
          label: "Meses secos (P ≤ 2T)",
          detail: `Marcação exata (${trueDry.map((i) => MONTH_NAMES[i]).join(", ") || "nenhum"}).`,
        });
      } else {
        const parts: string[] = [];
        if (missedDry.length > 0) parts.push(`faltou marcar ${missedDry.map((i) => MONTH_NAMES[i]).join(", ")}`);
        if (extraDry.length > 0) parts.push(`marcaste a mais ${extraDry.map((i) => MONTH_NAMES[i]).join(", ")}`);
        reviewItems.push({
          id: "dry-months",
          label: "Meses secos (P ≤ 2T)",
          detail: parts.join("; ") + ".",
        });
      }
    }

    if (wrong.length === 0 && points.length === 12) {
      rightItems.push({
        id: "readings",
        label: "Série mensal registada",
        detail: "Todos os 12 meses coincidem com as leituras de referência.",
      });
    } else {
      reviewItems.push({
        id: "readings",
        label: "Série mensal registada",
        detail:
          wrong.length > 0
            ? `Divergências em: ${wrong.join(", ")}.`
            : `Série incompleta (${points.length}/12 meses).`,
      });
    }

    if (cred >= 80) {
      rightItems.push({
        id: "credibility",
        label: "Critério científico sob pressão",
        detail: `Credibilidade mantida em ${cred}% nas perguntas relâmpago.`,
      });
    } else {
      reviewItems.push({
        id: "credibility",
        label: "Critério científico sob pressão",
        detail: `Credibilidade final em ${cred}% — rever distinção entre tempo e clima.`,
      });
    }

    const trueAnnualTemp = station.series.reduce((sum, m) => sum + m.tempC, 0) / 12;
    const trueAnnualRain = station.series.reduce((sum, m) => sum + m.precipMm, 0);

    return (
      <>
        {header(3)}
                <div className="grid gap-4 lg:grid-cols-[1.08fr_1.07fr] lg:items-stretch">
          <div className="flex flex-col gap-4">
            <div className={`rounded-xl border ${accent.border} bg-stone-900 p-5`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className={`text-3xl font-bold tracking-tight ${accent.text}`}>{title}</h2>
                  <p className="mt-1.5 text-base font-medium text-stone-200">
                    {station.name} · {station.expectedLabel}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono">
                  <span className={`text-4xl font-black ${accent.text}`}>{score}</span>
                  <span className="text-base text-stone-400"> / 100</span>
                </div>
              </div>

              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-stone-950">
                <div
                  className={`h-full rounded-full transition-all ${accent.bar}`}
                  style={{ width: `${score}%` }}
                />
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-stone-300">
                Para debater: que efeito da altitude ou da distância ao mar te podia ter evitado um erro?
              </p>
            </div>

            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/35 bg-stone-900 p-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                  O que está certo ({rightItems.length})
                </h3>
                <ul className="mt-3 space-y-3.5 text-[15px] leading-snug">
                  {rightItems.length === 0 ? (
                    <li className="text-stone-400">Sem eixos validados nesta ronda.</li>
                  ) : (
                    rightItems.map((item) => (
                      <li key={item.id} className="border-t border-stone-800 pt-3">
                        <p className="text-base font-semibold text-stone-100">{item.label}</p>
                        <p className="mt-1 text-stone-300">{item.detail}</p>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-500/35 bg-stone-900 p-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                  O que há a rever ({reviewItems.length})
                </h3>
                <ul className="mt-3 space-y-3.5 text-[15px] leading-snug">
                  {reviewItems.length === 0 ? (
                    <li className="text-stone-400">Sem divergências registadas.</li>
                  ) : (
                    reviewItems.map((item) => (
                      <li key={item.id} className="border-t border-stone-800 pt-3">
                        <p className="text-base font-semibold text-stone-100">{item.label}</p>
                        <p className="mt-1 text-stone-300">{item.detail}</p>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>

            <button type="button" className={`${primary} py-4 text-xl`} onClick={reset}>
              Jogar com outra estação
            </button>
          </div>

          <div className={`${card} flex flex-col gap-3`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl font-bold text-stone-100">
                Gráfico verdadeiro de {station.name}
              </h3>
              <span className="text-sm font-semibold uppercase tracking-wider text-amber-400">
                Meses secos: P ≤ 2T
              </span>
            </div>

            <div className="min-h-[300px] flex-1">
              <Climograph
                points={station.series.map((m) => ({ temp: m.tempC, rain: m.precipMm }))}
                marked={trueDry}
              />
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5 border-t border-stone-800 pt-3 text-center font-mono">
              <div className="rounded-lg bg-stone-950 px-3 py-2.5">
                <span className="block text-xs uppercase tracking-wider text-stone-400">T. média</span>
                <span className="mt-0.5 block text-base font-bold text-blue-400">
                  {trueAnnualTemp.toFixed(1).replace(".", ",")} °C
                </span>
              </div>
              <div className="rounded-lg bg-stone-950 px-3 py-2.5">
                <span className="block text-xs uppercase tracking-wider text-stone-400">P. anual</span>
                <span className="mt-0.5 block text-base font-bold text-emerald-400">{trueAnnualRain} mm</span>
              </div>
              <div className="rounded-lg bg-stone-950 px-3 py-2.5">
                <span className="block text-xs uppercase tracking-wider text-stone-400">Meses secos</span>
                <span className="mt-0.5 block text-base font-bold text-amber-400">{trueDry.length}</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const annualTemp = station.series.reduce((sum, m) => sum + m.tempC, 0) / 12;
  const annualRain = station.series.reduce((sum, m) => sum + m.precipMm, 0);
  const preview = reading && temp !== null && rain !== null ? { temp, rain } : null;
  const uniqueSubtypes = STATION_SERIES.filter(
    (s, i) => STATION_SERIES.findIndex((o) => o.expectedSubtype === s.expectedSubtype) === i
  );

  return (
    <div className="space-y-3">
      {header(reading ? 2 : 3)}
      {press && (
        <FlashQuestion
          key={press.id}
          question={press}
          onDone={(delta, reply) => {
            setAnswered([...answered, month]);
            setCred(Math.min(100, cred + delta));
            setLog(reply);
          }}
        />
      )}
      <div className="grid gap-3 lg:h-[clamp(430px,calc(100vh-200px),820px)] lg:grid-cols-[1.35fr_1fr]">
        <div className={`${card} flex flex-col`}>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-2xl font-bold">
              {station.name}{" "}
              <span className="text-lg font-normal text-amber-400">{station.altitudeM} m</span>
            </h3>
            {reading && (
              <p aria-live="polite" className="text-stone-400">
                {log}
              </p>
            )}
          </div>
          <div className="min-h-[240px] flex-1">
            <Climograph
              points={points}
              marked={dry}
              preview={preview}
              onToggle={reading ? undefined : toggleDryMonth}
            />
          </div>
          {gear.includes("arquivo") && (
            <p className="text-lg text-blue-400">
              Arquivo: média anual de {annualTemp.toFixed(1).replace(".", ",")} °C e total de{" "}
              {annualRain} mm.
            </p>
          )}
        </div>
        <div className={`${card} flex flex-col justify-center gap-4 2xl:gap-6 2xl:p-6`}>
          {reading ? (
            <ReadingPanel
              index={month}
              reading={reading}
              previous={points[month - 1]}
              temp={temp}
              rain={rain}
              verified={verified}
              verifyCost={verifyCost}
              canVerify={budget >= verifyCost}
              onTemp={setTemp}
              onRain={setRain}
              onVerify={() => {
                setTemp(reading.temp);
                setRain(reading.rain);
                setVerified(true);
                setBudget(budget - verifyCost);
              }}
              onRecord={() => {
                if (temp === null || rain === null) return;
                setPoints([...points, { temp, rain }]);
                setBudget(budget - RUNNING_COST);
                setLog(`${MONTH_NAMES[month]} registado.`);
                clearMonth();
              }}
            />
          ) : (
            <VerdictFormPanel
              station={station}
              dry={dry}
              subtype={subtype}
              subtypes={uniqueSubtypes}
              onToggleDry={toggleDryMonth}
              onSelectSubtype={setSubtype}
              onSubmit={() => setDone(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
