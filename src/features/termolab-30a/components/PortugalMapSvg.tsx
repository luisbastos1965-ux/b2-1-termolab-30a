import type { KeyboardEvent } from "react";
import type { StationId, StationSeries } from "../types";
import { PORTUGAL_PATH, RIVER_PATHS, SPAIN_PATH } from "./portugalGeo";

type LonLat = readonly [lon: number, lat: number];

/** Projeção equirretangular simples (cos 39,5° ≈ 0,772): 1° de latitude = 100 unidades. */
function project([lon, lat]: LonLat) {
  return { x: (lon + 9.6) * 77.2 + 16, y: (42.2 - lat) * 100 + 14 };
}

const RIVER_LABELS: readonly { name: string; at: LonLat }[] = [
  { name: "Minho", at: [-8.55, 42.13] },
  { name: "Douro", at: [-7.6, 41.23] },
  { name: "Mondego", at: [-8.72, 40.38] },
  { name: "Tejo", at: [-8.3, 39.52] },
  { name: "Sado", at: [-8.35, 38.15] },
  { name: "Guadiana", at: [-7.5, 37.85] },
];

// Símbolos de relevo (posições aproximadas): Gerês, Montesinho, Marão, Estrela e Monchique
const PEAKS: readonly LonLat[] = [
  [-8.1, 41.77], [-6.95, 41.89], [-7.88, 41.27], [-7.75, 40.27], [-7.6, 40.33], [-7.45, 40.46], [-8.6, 37.32],
];

const PINS: Record<StationId, { at: LonLat; dx: number; dy: number; anchor: "start" | "middle" | "end" }> = {
  porto: { at: [-8.61, 41.15], dx: -17, dy: 0, anchor: "end" },
  braganca: { at: [-6.76, 41.81], dx: -4, dy: 28, anchor: "middle" },
  "penhas-douradas": { at: [-7.56, 40.41], dx: 0, dy: 29, anchor: "middle" },
  lisboa: { at: [-9.15, 38.72], dx: -16, dy: -2, anchor: "end" },
  evora: { at: [-7.9, 38.57], dx: 15, dy: 0, anchor: "start" },
  faro: { at: [-7.93, 37.02], dx: 0, dy: -34, anchor: "middle" },
};

interface PortugalMapSvgProps {
  stations: readonly StationSeries[];
  selectedStationId: StationId | null;
  onSelectStation: (station: StationSeries) => void;
  className?: string;
}

export function PortugalMapSvg({ stations, selectedStationId, onSelectStation, className }: PortugalMapSvgProps) {
  const handleKey = (event: KeyboardEvent<SVGGElement>, station: StationSeries) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectStation(station);
    }
  };

  return (
    <svg viewBox="-8 -4 336 562" className={className} role="group" aria-label="Mapa das estações em Portugal Continental">
      <g aria-hidden="true">
        {[42, 40, 38].map((lat) => {
          const { y } = project([-9.6, lat]);
          return (
            <g key={lat}>
              <line x1="-200" x2="520" y1={y} y2={y} className="stroke-blue-400/20" strokeDasharray="3 5" />
              <text x="0" y={y - 4} className="fill-stone-500 text-[11px]">{lat}° N</text>
            </g>
          );
        })}
        <path d={SPAIN_PATH} className="fill-stone-900 stroke-stone-700" />
        <path d={PORTUGAL_PATH} className="fill-stone-700 stroke-stone-300" strokeWidth="1.2" strokeLinejoin="round" />
        {Object.entries(RIVER_PATHS).map(([name, d]) => (
          <path key={name} d={d} className="fill-none stroke-blue-400" strokeWidth="1.4" strokeLinejoin="round" />
        ))}
        {PEAKS.map((peak) => {
          const { x, y } = project(peak);
          return <path key={`${x}-${y}`} d={`M${x - 8},${y + 5}L${x},${y - 7}L${x + 8},${y + 5}Z`} className="fill-amber-500/40 stroke-amber-400" />;
        })}
        {RIVER_LABELS.map(({ name, at }) => {
          const { x, y } = project(at);
          return (
            <text key={name} x={x} y={y} strokeWidth="3" paintOrder="stroke" className="fill-blue-300 stroke-stone-700 text-[11px] italic">
              {name}
            </text>
          );
        })}
        <text transform="translate(12 230) rotate(-90)" textAnchor="middle" className="fill-blue-300/70 text-[13px] italic">
          Oceano Atlântico
        </text>
        <text transform="translate(292 250) rotate(-90)" textAnchor="middle" className="fill-stone-500 text-[13px] tracking-widest">
          Espanha
        </text>
        <g transform="translate(292 470)">
          <circle r="17" className="fill-none stroke-stone-600" />
          <path d="M0,-22L5,0L-5,0Z" className="fill-stone-200" />
          <path d="M0,22L5,0L-5,0Z" className="fill-stone-600" />
          <text y="-27" textAnchor="middle" className="fill-stone-300 text-[12px] font-semibold">N</text>
        </g>
        <path d="M222,532v7h90v-7" className="fill-none stroke-stone-400" />
        <text x="267" y="528" textAnchor="middle" className="fill-stone-400 text-[11px]">100 km</text>
      </g>

      {stations.map((station) => {
        const pin = PINS[station.id];
        const { x, y } = project(pin.at);
        const active = station.id === selectedStationId;
        return (
          <g
            key={station.id}
            role="button"
            tabIndex={0}
            aria-label={station.name}
            aria-pressed={active}
            onClick={() => onSelectStation(station)}
            onKeyDown={(event) => handleKey(event, station)}
            className="group cursor-pointer outline-none"
            transform={`translate(${x} ${y})`}
          >
            <circle r="22" className="fill-transparent stroke-transparent group-focus-visible:stroke-stone-100" />
            {active && (
              <>
                <circle
                  r="11"
                  className="fill-emerald-400/30 motion-safe:animate-ping"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <circle r="12" className="fill-none stroke-emerald-400" strokeWidth="2" />
              </>
            )}
            <circle
              r="6"
              className={active ? "fill-emerald-400" : "fill-stone-300 group-hover:fill-emerald-300"}
            />
            <text
              x={pin.dx}
              y={pin.dy}
              textAnchor={pin.anchor}
              strokeWidth="4"
              paintOrder="stroke"
              className={`stroke-stone-950 text-[14px] font-semibold ${active ? "fill-emerald-300" : "fill-stone-200"}`}
            >
              {station.name}
              <tspan x={pin.dx} dy="16" className="fill-amber-400 text-[12px] font-normal">
                {station.altitudeM} m
              </tspan>
            </text>
          </g>
        );
      })}
    </svg>
  );
}