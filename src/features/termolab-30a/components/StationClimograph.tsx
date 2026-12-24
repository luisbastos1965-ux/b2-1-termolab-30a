import type { StationSeries } from "../types";

const TICKS_MM = [0, 50, 100, 150, 200, 250, 300];
const BASE = 226;
const yFor = (mm: number) => BASE - mm * 0.66;
const xFor = (index: number) => 52 + index * 41.5;

export function StationClimograph({ station }: { station: StationSeries }) {
  return (
    <figure className="flex min-h-[240px] flex-1 flex-col rounded-xl border border-stone-800 bg-stone-900 p-3">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-stone-100">Gráfico termopluviométrico · {station.name}</span>
        <span className="flex gap-3">
          <span className="text-emerald-400">■ Precipitação (mm)</span>
          <span className="text-blue-400">● Temperatura (°C)</span>
        </span>
      </figcaption>
      <div className="relative min-h-0 flex-1">
        <svg viewBox="0 0 560 250" className="absolute inset-0 h-full w-full" role="img" aria-label={`Precipitação e temperatura mensais em ${station.name}`}>
          {TICKS_MM.map((mm) => (
            <g key={mm}>
              <line x1="34" x2="528" y1={yFor(mm)} y2={yFor(mm)} className="stroke-stone-800" />
              <text x="28" y={yFor(mm) + 4} textAnchor="end" className="fill-emerald-400 text-[12px]">{mm}</text>
              <text x="534" y={yFor(mm) + 4} className="fill-blue-400 text-[12px]">{mm / 2}</text>
            </g>
          ))}
          {station.series.map((record, i) => (
            <g key={i}>
              <rect x={xFor(i) - 13} y={yFor(record.precipMm)} width="26" height={BASE - yFor(record.precipMm)} rx="2" className="fill-emerald-500" />
              <text x={xFor(i)} y="244" textAnchor="middle" className="fill-stone-300 text-[13px]">{record.month}</text>
            </g>
          ))}
          <polyline
            points={station.series.map((r, i) => `${xFor(i)},${yFor(r.tempC * 2)}`).join(" ")}
            className="fill-none stroke-blue-400"
            strokeWidth="3"
          />
          {station.series.map((r, i) => (
            <circle key={i} cx={xFor(i)} cy={yFor(r.tempC * 2)} r="4" className="fill-blue-400 stroke-stone-950" />
          ))}
        </svg>
      </div>
    </figure>
  );
}
