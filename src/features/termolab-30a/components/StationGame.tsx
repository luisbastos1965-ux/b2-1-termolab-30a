"use client";

import { useState } from "react";
import { STATION_SERIES } from "../data";
import { createMystery, GEAR, PRESS, pressureFor, REPEAT_COST, RUNNING_COST, START_BUDGET } from "../game/mystery";
import type { GearId, Point, Reading } from "../game/mystery";
import type { ClimateSubtype, StationId } from "../types";
import { GameHeader } from "./GameHeader";
import { Lobby } from "./Lobby";
import type { LobbyStep } from "./Lobby";

const card = "rounded-xl border border-stone-800 bg-stone-900 p-4";
const primary = "w-full rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-stone-950 hover:bg-emerald-400 disabled:opacity-40";
const option = (on: boolean) =>
  `rounded-lg border p-2.5 text-left transition-colors disabled:opacity-40 ${on ? "border-emerald-400 bg-emerald-500/15" : "border-stone-700 bg-stone-950 hover:border-stone-500"}`;

function Chart({ points, marked, onToggle }: { points: readonly (Point | null)[]; marked: readonly number[]; onToggle?: (i: number) => void }) {
  const max = Math.max(300, ...points.map((p) => (p ? Math.max(p.rain, p.temp * 2) : 0)));
  const y = (v: number) => 220 - (v / max) * 205;
  const x = (i: number) => 52 + i * 41.5;
  return (
    <svg viewBox="0 0 560 246" className="w-full" role="group" aria-label="Gráfico termopluviométrico em construção">
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1="34" x2="528" y1={y(max * f)} y2={y(max * f)} className="stroke-stone-800" />
          <text x="28" y={y(max * f) + 4} textAnchor="end" className="fill-emerald-400 text-[12px]">{Math.round(max * f)}</text>
          <text x="534" y={y(max * f) + 4} className="fill-blue-400 text-[12px]">{Math.round((max * f) / 2)}</text>
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const p = points[i];
        const on = marked.includes(i);
        return (
          <g key={i} onClick={() => onToggle?.(i)} onKeyDown={(e) => e.key === "Enter" && onToggle?.(i)} tabIndex={onToggle ? 0 : undefined} role={onToggle ? "button" : undefined} aria-pressed={onToggle ? on : undefined} aria-label={`Mês ${i + 1}`} className={onToggle ? "cursor-pointer" : ""}>
            <rect x={x(i) - 19} y="10" width="38" height="234" className={on ? "fill-amber-500/20" : "fill-transparent"} />
            {p && <rect x={x(i) - 13} y={y(p.rain)} width="26" height={220 - y(p.rain)} className={on ? "fill-amber-500" : "fill-emerald-500"} />}
            {p && <circle cx={x(i)} cy={y(p.temp * 2)} r="5" className="fill-blue-400 stroke-stone-950" />}
            <text x={x(i)} y="238" textAnchor="middle" className="fill-stone-300 text-[13px]">{"JFMAMJJASOND"[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function StationGame() {
  const [gear, setGear] = useState<readonly GearId[]>([]);
  const [game, setGame] = useState<ReturnType<typeof createMystery> | null>(null);
  const [points, setPoints] = useState<readonly (Point | null)[]>([]);
  const [budget, setBudget] = useState(START_BUDGET);
  const [cred, setCred] = useState(100);
  const [log, setLog] = useState<readonly string[]>([]);
  const [answered, setAnswered] = useState<readonly number[]>([]);
  const [dry, setDry] = useState<readonly number[]>([]);
  const [subtype, setSubtype] = useState<ClimateSubtype | null>(null);
  const [guess, setGuess] = useState<StationId | null>(null);
  const [reason, setReason] = useState("");
  const [done, setDone] = useState(false);
  const [lobbyStep, setLobbyStep] = useState<LobbyStep>("missao");

  const cost = gear.reduce((sum, id) => sum + GEAR[id].cost, 0);
  const toggleGear = (id: GearId) => {
    const { slot } = GEAR[id];
    setGear(gear.includes(id) ? gear.filter((g) => g !== id) : [...gear.filter((g) => slot === "extra" || GEAR[g].slot !== slot), id]);
  };
  const reset = () => {
    setGame(null); setGear([]); setPoints([]); setBudget(START_BUDGET); setCred(100); setLog([]);
    setAnswered([]); setDry([]); setSubtype(null); setGuess(null); setReason(""); setDone(false); setLobbyStep("missao");
  };

  if (!game) {
    return (
      <>
        <GameHeader step={lobbyStep === "missao" ? 0 : 1} budget={START_BUDGET - cost} credibility={100} records={0} onReset={reset} />
        <Lobby step={lobbyStep} onStep={setLobbyStep} gear={gear} onToggle={toggleGear} onStart={() => { setGuess(null); setBudget(START_BUDGET - cost); setGame(createMystery(gear)); }} />
      </>
    );
  }

  const { station, readings } = game;
  const month = points.length;
  const reading: Reading | undefined = readings[month];
  const press = answered.includes(month) ? undefined : PRESS[month];
  const lost = budget < 0 ? "A estação fechou por falta de verba" : cred <= 0 ? "Perdeste toda a credibilidade" : null;

  const header = (step: 2 | 3) => <GameHeader step={step} budget={budget} credibility={Math.max(0, cred)} records={month} onReset={reset} />;

  const record = (point: Point | null, extra: number, credLoss: number, text: string) => {
    setPoints([...points, point]);
    setBudget(budget - RUNNING_COST - extra);
    setCred(cred - credLoss);
    setLog([...log, text]);
  };

  if (done || lost) {
    const trueDry = station.series.flatMap((m, i) => (m.precipMm <= 2 * m.tempC ? [i] : []));
    const dryErrors = [...Array(12).keys()].filter((i) => trueDry.includes(i) !== dry.includes(i)).length;
    const accepted = readings.filter((r, i) => r.faulty && points[i]?.temp === r.temp && points[i]?.rain === r.rain);
    const score = lost ? 0 : Math.max(0, Math.min(100, cred - dryErrors * 8 - (subtype === station.expectedSubtype ? 0 : 20) - (guess === station.id ? 0 : 30)));
    const title = lost ?? (score >= 70 ? "Parecer aprovado" : score >= 50 ? "Aprovado com reservas" : "Parecer rejeitado: perdeste o cargo");
    return (
      <>
      {header(3)}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${card} space-y-2`}>
          <h2 className={`text-2xl font-semibold ${score >= 70 ? "text-emerald-400" : "text-amber-400"}`}>{title}</h2>
          <p className="font-mono text-lg">Credibilidade final: {score} / 100</p>
          <p>A estação era <strong>{station.name}</strong>: {station.expectedLabel}.</p>
          {!lost && <p className="text-stone-300">{guess === station.id ? "Acertaste no local." : "Falhaste o local."} {subtype === station.expectedSubtype ? "Acertaste no tipo de clima." : "Falhaste o tipo de clima."} Meses secos mal marcados: {dryErrors}.</p>}
          <p className="text-stone-300">Dados errados que aceitaste: {accepted.length ? accepted.map((r) => `mês ${readings.indexOf(r) + 1}`).join(", ") : "nenhum"}.</p>
          {reason && <p className="text-stone-400">A tua justificação: “{reason}”</p>}
          <p>Para debater: que dado mudou mais a tua conclusão, e como o podias ter confirmado?</p>
          <button type="button" className={primary} onClick={reset}>Nova estação misteriosa</button>
        </div>
        <div className={card}>
          <h3 className="font-semibold">O gráfico verdadeiro, com os meses secos (P ≤ 2T)</h3>
          <Chart points={station.series.map((m) => ({ temp: m.tempC, rain: m.precipMm }))} marked={trueDry} />
        </div>
      </div>
      </>
    );
  }

  return (
    <div className="space-y-3">
      {header(reading ? 2 : 3)}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={card}>
          <h3 className="font-semibold">O teu gráfico {!reading && "· clica nos meses secos"}</h3>
          <Chart points={points} marked={dry} onToggle={reading ? undefined : (i) => setDry(dry.includes(i) ? dry.filter((d) => d !== i) : [...dry, i])} />
          {gear.includes("barometro") && <p className="text-sm text-blue-400">Barómetro: pressão média de {pressureFor(station.altitudeM)} hPa (ao nível do mar ronda 1016 hPa).</p>}
          {gear.includes("anemometro") && <p className="text-sm text-stone-400">Anemómetro: vento médio de 11 km/h.</p>}
          {log.length > 0 && <p aria-live="polite" className="mt-2 text-sm text-stone-300">{log[log.length - 1]}</p>}
        </div>
        <div className={`${card} space-y-3`}>
          {press ? (
            <>
              <h2 className="text-xl font-semibold text-amber-400">{press.who}</h2>
              <p>{press.text}</p>
              {press.options.map((o) => (
                <button key={o.label} type="button" className={`w-full ${option(false)}`} onClick={() => { setAnswered([...answered, month]); setCred(Math.min(100, cred + o.delta)); setLog([...log, o.reply]); }}>{o.label}</button>
              ))}
            </>
          ) : reading ? (
            <>
              <h2 className="text-xl font-semibold">Registo do mês {month + 1}</h2>
              <p className="font-mono text-3xl"><span className="text-blue-400">{reading.temp.toLocaleString("pt-PT")} °C</span> · <span className="text-emerald-400">{reading.rain} mm</span></p>
              <p className="text-stone-400">Caderno do observador: {reading.note}</p>
              <button type="button" className={primary} onClick={() => record({ temp: reading.temp, rain: reading.rain }, 0, 0, `Aceitaste o mês ${month + 1}.`)}>Aceitar o registo</button>
              <button type="button" className={`w-full ${option(false)}`} disabled={budget < REPEAT_COST} onClick={() => record({ temp: reading.trueTemp, rain: reading.trueRain }, REPEAT_COST, 0, reading.faulty ? `Fizeste bem: o mês ${month + 1} tinha um erro, já corrigido.` : `O mês ${month + 1} estava certo. Gastaste ${REPEAT_COST} € a confirmar.`)}>Mandar verificar · {REPEAT_COST} €</button>
              <button type="button" className={`w-full ${option(false)}`} onClick={() => record(null, 0, 6, `Descartaste o mês ${month + 1}: a série ficou com uma falha.`)}>Descartar (−6 de credibilidade)</button>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold">O teu parecer</h2>
              <p className="text-sm text-stone-400">Marca os meses secos no gráfico, classifica o clima e indica o local.</p>
              <div className="grid grid-cols-2 gap-2">
                {STATION_SERIES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={subtype === s.expectedSubtype} className={`text-sm ${option(subtype === s.expectedSubtype)}`} onClick={() => setSubtype(s.expectedSubtype)}>{s.expectedLabel}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STATION_SERIES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={guess === s.id} className={option(guess === s.id)} onClick={() => setGuess(s.id)}>{s.name} · {s.altitudeM} m</button>
                ))}
              </div>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Que dados provam a tua conclusão?" className="w-full rounded-lg border border-stone-700 bg-stone-950 p-2.5 text-stone-100" />
              <button type="button" className={primary} disabled={!subtype || !guess || reason.trim().length < 15} onClick={() => setDone(true)}>Entregar o parecer</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}