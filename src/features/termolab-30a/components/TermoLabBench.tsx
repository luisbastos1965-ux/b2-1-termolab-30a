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
      <div className="border border-stone-900 bg-[#faf8f3] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-600">
              {station.referencePeriod} · Alt. {station.altitudeM} m
            </p>
            <h2 className="font-serif text-xl font-semibold text-stone-900">{station.name}</h2>
          </div>
          <div className="flex gap-2 font-mono text-xs text-stone-700">
            <span>T̄ {station.annualMeanTempC} °C</span>
            <span>·</span>
            <span>P {station.annualPrecipMm} mm</span>
            <span>·</span>
            <span>ΔT {telemetry.amplitudeC} °C</span>
          </div>
        </div>

        <svg
          viewBox="0 0 640 260"
          className="mt-3 w-full border border-stone-200 bg-white"
          role="img"
          aria-label={`Gráfico termopluviométrico de ${station.name}`}
        >
          <line x1="48" y1="216" x2="616" y2="216" stroke="#1c1917" strokeWidth="1.5" />
          <line x1="48" y1="24" x2="48" y2="216" stroke="#1c1917" strokeWidth="1.2" />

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
                  fill={isDry ? "#d6d3d1" : "#44403c"}
                  stroke="#1c1917"
                  strokeWidth="0.8"
                />
                <text x={x + 12} y="234" textAnchor="middle" className="fill-stone-800 text-[11px] font-mono">
                  {rec.month}
                </text>
              </g>
            );
          })}

          <polyline
            fill="none"
            stroke="#991b1b"
            strokeWidth="2.2"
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
              stroke="#1c1917"
              strokeWidth="1.4"
              strokeDasharray="4 3"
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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-700">
          <span>
            Meses secos (P ≤ {scaleFactor}T):{" "}
            <strong className="font-mono text-stone-900">{telemetry.dryMonthsCount}</strong>{" "}
            {telemetry.dryMonths.length > 0 ? `(${telemetry.dryMonths.join(", ")})` : "(nenhum)"}
          </span>
          <span className="font-mono">
            Barras claras = défice hídrico no limiar ativo
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between border border-stone-900 bg-[#faf8f3] p-5 space-y-5">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-stone-600">Estação climatológica</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {stations.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStation(st.id)}
                  className={`border px-3 py-2 text-xs font-medium ${
                    st.id === selectedStationId
                      ? "border-stone-900 bg-stone-900 text-stone-50"
                      : "border-stone-300 bg-white text-stone-900"
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-stone-200 pt-3">
            <p className="text-xs uppercase tracking-wider text-stone-600">Escala e limiar</p>
            <div className="flex gap-2">
              {([2, 1] as const).map((factor) => (
                <button
                  key={factor}
                  type="button"
                  onClick={() => onChangeScale(factor)}
                  className={`flex-1 border py-1.5 font-mono text-xs ${
                    scaleFactor === factor
                      ? "border-stone-900 bg-stone-900 text-stone-50"
                      : "border-stone-300 bg-white text-stone-900"
                  }`}
                >
                  Limiar {factor}T
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 pt-1 text-xs text-stone-800">
              <input
                type="checkbox"
                checked={showDryBand}
                onChange={onToggleDryBand}
                className="h-4 w-4 accent-stone-900"
              />
              <span>Traçar linha de referência P = {scaleFactor}T</span>
            </label>
          </div>

          <div className="space-y-2 border-t border-stone-200 pt-3">
            <p className="text-xs uppercase tracking-wider text-stone-600">
              Classificação do subtipo
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {SUBTYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChooseSubtype(opt.id)}
                  className={`border px-3 py-2 text-left text-xs ${
                    chosenSubtype === opt.id
                      ? "border-stone-900 bg-stone-900 text-stone-50"
                      : "border-stone-300 bg-white text-stone-900"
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
          className="w-full border border-stone-900 bg-stone-900 py-2.5 text-sm font-medium text-stone-50 hover:bg-stone-800"
        >
          Verificar raciocínio
        </button>
      </div>
    </section>
  );
}
