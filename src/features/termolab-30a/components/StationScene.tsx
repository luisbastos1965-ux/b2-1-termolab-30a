import type { ReactNode } from "react";
import type { GearId } from "../game/mystery";

const CSS = `
@keyframes drift { from { transform: translateX(-220px) } to { transform: translateX(700px) } }
@keyframes pop { 0% { opacity: 0; transform: translateY(-40px) } 70% { opacity: 1; transform: translateY(5px) } 100% { transform: none } }
@keyframes twinkle { 50% { opacity: .25 } }
@media (prefers-reduced-motion: no-preference) {
  .cloud { animation: drift 34s linear infinite }
  .pop { animation: pop .55s ease-out }
  .star { animation: twinkle 3s ease-in-out infinite }
}`;

const STARS = [[40, 40], [120, 90], [190, 20], [260, 70], [330, 35], [410, 100], [530, 60], [80, -60], [300, -90], [480, -40]] as const;

/** Lugar de um instrumento: tracejado enquanto está vazio, com etiqueta por baixo. */
function Slot({ x, label, filled, children }: { x: number; label: string; filled: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 350)`}>
      <ellipse rx="44" ry="10" className="fill-black/30" />
      {filled ? (
        <g className="pop">{children}</g>
      ) : (
        <g>
          <rect x="-34" y="-96" width="68" height="92" rx="12" strokeDasharray="6 6" strokeWidth="2" className="fill-white/5 stroke-white/40" />
          <path d="M-11,-50h22M0,-61v22" strokeWidth="3" strokeLinecap="round" className="stroke-white/50" />
        </g>
      )}
      <rect x="-45" y="17" width="90" height="23" rx="11" className={filled ? "fill-emerald-400" : "fill-black/40"} />
      <text y="33" textAnchor="middle" className={`text-[13px] font-semibold ${filled ? "fill-stone-950" : "fill-stone-300"}`}>{label}</text>
    </g>
  );
}

export function StationScene({ gear }: { gear: readonly GearId[] }) {
  const has = (id: GearId) => gear.includes(id);
  return (
    <svg viewBox="0 0 560 420" preserveAspectRatio="xMidYMax meet" className="min-h-0 w-full flex-1" role="img" aria-label="A tua estação meteorológica">
      <style>{CSS}</style>
      <defs>
        <linearGradient id="sky" x1="0" y1="-80" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0b1026" />
          <stop offset="0.65" stopColor="#1e3a8a" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="-400" y="-700" width="1360" height="1120" fill="url(#sky)" />
      {STARS.map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" className="star fill-white" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      <circle cx="470" cy="150" r="46" className="fill-amber-300/20" />
      <circle cx="470" cy="150" r="28" className="fill-amber-300" />
      {[[60, 0, 1], [130, -18, 0.6], [20, -27, 0.8]].map(([y, delay, scale]) => (
        <g key={y} className="cloud" style={{ animationDelay: `${delay}s` }}>
          <path transform={`translate(0 ${y}) scale(${scale})`} d="M20,40a20,20 0 0 1 8,-38a30,30 0 0 1 55,4a18,18 0 0 1 8,34z" className="fill-white/25" />
        </g>
      ))}

      {/* Serras em três planos */}
      <path d="M-400,270L20,215L110,160L200,235L300,185L390,250L480,200L960,270V420H-400Z" className="fill-indigo-950/70" />
      <path d="M-400,300Q60,200 220,275T520,250T960,300V420H-400Z" className="fill-emerald-900" />
      <path d="M-400,315Q180,282 340,308T960,305V420H-400Z" className="fill-emerald-800" />
      <path d="M-400,345Q280,325 960,348V420H-400Z" className="fill-emerald-950" />
      {[30, 130, 265, 365, 455, 540].map((x) => (
        <path key={x} d={`M${x},392l4,-12l3,12l5,-9l1,9`} className="fill-none stroke-emerald-700" strokeWidth="2" />
      ))}

      {/* Casa do observador */}
      <g transform="translate(14 0)">
        <path d="M10,265h96v85H10Z" className="fill-stone-300" />
        <path d="M-2,268L58,218L118,268Z" className="fill-rose-800" />
        <path d="M84,226h14v30l-14,-12Z" className="fill-stone-500" />
        <path d="M22,305h24v45H22Z" className="fill-amber-900" />
        <path d="M62,282h32v24H62Z" className="fill-amber-200 stroke-stone-600" strokeWidth="3" />
        <path d="M78,282v24M62,294h32" className="stroke-stone-600" strokeWidth="2" />
      </g>

      <Slot x={190} label="Temperatura" filled={has("termoSimples") || has("termoAbrigo")}>
        {has("termoAbrigo") ? (
          <>
            <path d="M-24,0L-16,-56M24,0L16,-56" className="stroke-stone-300" strokeWidth="6" strokeLinecap="round" />
            <rect x="-34" y="-112" width="68" height="58" rx="3" className="fill-white" />
            <path d="M-34,-98h68M-34,-84h68M-34,-70h68" className="stroke-stone-400" strokeWidth="3" />
            <path d="M-42,-110L0,-132L42,-110Z" className="fill-stone-300" />
          </>
        ) : (
          <>
            <path d="M0,0v-40" className="stroke-stone-300" strokeWidth="6" />
            <rect x="-9" y="-110" width="18" height="78" rx="9" className="fill-white" />
            <path d="M0,-42v-42" className="stroke-rose-500" strokeWidth="6" />
            <circle cy="-36" r="13" className="fill-rose-500" />
          </>
        )}
      </Slot>

      <Slot x={292} label="Chuva" filled={has("pluvSimples") || has("pluvAuto")}>
        {has("pluvAuto") ? (
          <>
            <rect x="-25" y="-76" width="50" height="74" rx="6" className="fill-stone-100" />
            <path d="M-31,-76h62" className="stroke-stone-400" strokeWidth="8" strokeLinecap="round" />
            <path d="M25,-48l20,-42" className="stroke-stone-300" strokeWidth="3" />
            <circle cx="45" cy="-91" r="6" className="fill-emerald-400 motion-safe:animate-pulse" />
            <rect x="-14" y="-52" width="28" height="18" rx="3" className="fill-blue-500" />
          </>
        ) : (
          <>
            <path d="M-28,-82h56L10,-52V0h-20v-52Z" className="fill-stone-200" />
            <path d="M-10,-24h20v24h-20Z" className="fill-blue-400" />
          </>
        )}
      </Slot>

      <Slot x={394} label="Arquivo" filled={has("arquivo")}>
        <rect x="-26" y="-92" width="52" height="90" rx="4" className="fill-stone-300" />
        <path d="M-26,-62h52M-26,-32h52" className="stroke-stone-500" strokeWidth="3" />
        <path d="M-9,-78h18M-9,-48h18M-9,-18h18" className="stroke-stone-700" strokeWidth="5" strokeLinecap="round" />
      </Slot>

      <Slot x={496} label="Técnico" filled={has("tecnico")}>
        <path d="M-15,-44v-12h30v12" className="fill-none stroke-stone-200" strokeWidth="6" />
        <rect x="-36" y="-46" width="72" height="44" rx="7" className="fill-amber-500" />
        <path d="M-36,-30h72" className="stroke-amber-700" strokeWidth="4" />
        <rect x="-8" y="-36" width="16" height="13" rx="2" className="fill-stone-100" />
      </Slot>
    </svg>
  );
}