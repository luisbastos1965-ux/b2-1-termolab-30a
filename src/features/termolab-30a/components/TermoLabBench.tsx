"use client";

import { useMemo } from "react";
import { computeTermoTelemetry } from "../telemetry";
import type { ClimateSubtype, StationSeries } from "../types";

interface Props {
  stations: readonly StationSeries[];
  selectedStationId: StationSeries["id"];
  onSelectStation: (id: StationSeries["id"]) => void;
  scaleFactor: 1 | 2;
  onChangeScale: (factor: 1 | 2) => void;
  showDryBand: boolean;
  onToggleDryBand: () => void;
  chosenSubtype: ClimateSubtype;
  onChooseSubtype: (subtype: ClimateSubtype) => void;
  onContinue: () => void;
}

const SUBTYPE_OPTIONS: readonly { id: ClimateSubtype; label: string }[] = [
  { id: "mediterraneo-maritimo", label: "Mediterrânico marítimo" },
  { id: "mediterraneo-continental", label: "Mediterrânico continental" },
  { id: "temperado-mediterraneo", label: "Temperado mediterrânico" },
  { id: "altitude", label: "Altitude / montanha" },
];

export function TermoLabBench({
  stations,
  selectedStationId,
  onSelectStation,
  scaleFactor,
  onChangeScale,
  showDryBand,
  onToggleDryBand,
  chosenSubtype,
  onChooseSubtype,
  onContinue,
}: Props) {
  const station = useMemo(
    () => stations.find((s) => s.id === selectedStationId) ?? stations[0],
    [stations, selectedStationId]
  );

  const telemetry = useMemo(
    () => computeTermoTelemetry(station, scaleFactor),
    [station, scaleFactor]
  );

  const maxP = 300;
  const maxT = 30;

  return (
    <section className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
      <div className="rounded-xl border border-stone-800 bg-stone-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
              {station.referencePeriod} · Alt. {station.altitudeM} m
            </p>
            <h2 className="mt-0.5 text-xl font-semibold text-stone-100">{station.name}</h2>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            <span className="rounded border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-blue-300">
              T̄ {station.annualMeanTempC} °C
            </span>
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
              P {station.annualPrecipMm} mm
            </span>
            <span className="rounded border border-stone-700 bg-stone-950 px-2.5 py-1 text-stone-300">
              ΔT {telemetry.amplitudeC} °C
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 640 260"
          className="mt-4 w-full rounded-lg border border-stone-800 bg-stone-950"
          role="img"
          aria-label={`Gráfico termopluviométrico de ${station.name}`}
        >
          <line x1="48" y1="216" x2="616" y2="216" stroke="#44403c" strokeWidth="1.5" />
          <line x1="48" y1="24" x2="48" y2="216" stroke="#44403c" strokeWidth="1.2" />

          {station.series.map((rec, i) => {
            const x = 58 + i * 46;
            const barH = Math.min(184, (rec.precipMm / maxP) * 184);
            const isDry = rec.precipMm <= scaleFactor * rec.tempC;

            return (
              <g key={rec.month}>
                <rect
                  x={x}
                  y={216 - barH}
                  width="24"
                  height={barH}
                  rx="2"
                  fill={isDry ? "rgba(245, 158, 11, 0.35)" : "rgba(16, 185, 129, 0.55)"}
                  stroke={isDry ? "#fbbf24" : "#34d399"}
                  strokeWidth="1"
                />
                <text
                  x={x + 12}
                  y="236"
                  textAnchor="middle"
                  className="fill-stone-400 font-mono text-[11px]"
                >
                  {rec.month}
                </text>
              </g>
            );
          })}

          <polyline
            fill="none"
            stroke="#60a5fa"
            strokeWidth="2.4"
            points={station.series
              .map((rec, i) => {
                const x = 70 + i * 46;
                const y = 216 - Math.min(184, (rec.tempC / maxT) * 184);
                return `${x},${y}`;
              })
              .join(" ")}
          />

          {showDryBand && (
            <polyline
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              points={station.series
                .map((rec, i) => {
                  const x = 70 + i * 46;
                  const threshold = scaleFactor * rec.tempC;
                  const y = 216 - Math.min(184, (threshold / maxP) * 184);
                  return `${x},${y}`;
                })
                .join(" ")}
            />
          )}
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
          <span>
            Meses secos (P ≤ {scaleFactor}T):{" "}
            <strong className="font-mono text-amber-400">{telemetry.dryMonthsCount}</strong>{" "}
            {telemetry.dryMonths.length > 0 ? `(${telemetry.dryMonths.join(", ")})` : "(nenhum)"}
          </span>
          <span className="font-mono text-stone-400">
            Âmbar = défice hídrico · Azul = linha térmica
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-5 rounded-xl border border-stone-800 bg-stone-900 p-5">
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
              Estação climatológica
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {stations.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStation(st.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    st.id === selectedStationId
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-stone-800 bg-stone-950 text-stone-300 hover:border-stone-700"
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-stone-800 pt-3">
            <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
              Escala e limiar
            </p>
            <div className="flex gap-2">
              {([2, 1] as const).map((factor) => (
                <button
                  key={factor}
                  type="button"
                  onClick={() => onChangeScale(factor)}
                  className={`flex-1 rounded-lg border py-1.5 font-mono text-xs transition-colors ${
                    scaleFactor === factor
                      ? "border-emerald-500 bg-emerald-600 text-stone-950 font-semibold"
                      : "border-stone-800 bg-stone-950 text-stone-300 hover:border-stone-700"
                  }`}
                >
                  Limiar {factor}T
                </button>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-stone-300">
              <input
                type="checkbox"
                checked={showDryBand}
                onChange={onToggleDryBand}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span>Traçar linha de referência P = {scaleFactor}T</span>
            </label>
          </div>

          <div className="space-y-2 border-t border-stone-800 pt-3">
            <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
              Classificação do subtipo
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {SUBTYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChooseSubtype(opt.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    chosenSubtype === opt.id
                      ? "border-emerald-400 bg-emerald-500/15 font-medium text-emerald-200"
                      : "border-stone-800 bg-stone-950 text-stone-300 hover:border-stone-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-emerald-400"
        >
          Verificar raciocínio
        </button>
      </div>
    </section>
  );
}
