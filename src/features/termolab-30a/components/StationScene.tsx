import type { GearId } from "../game/mystery";

const CSS = `
@keyframes drift { from { transform: translateX(-160px) } to { transform: translateX(660px) } }
@keyframes pop { from { opacity: 0; transform: translateY(-24px) } to { opacity: 1; transform: none } }
@keyframes whirl { from { transform: rotate(0) } to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: no-preference) {
  .cloud { animation: drift 26s linear infinite }
  .pop { animation: pop .45s ease-out }
  .whirl { animation: whirl 1.6s linear infinite }
}`;

export function StationScene({ gear }: { gear: readonly GearId[] }) {
  const has = (id: GearId) => gear.includes(id);
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMax meet" className="min-h-0 w-full flex-1 bg-blue-950" role="img" aria-label="A tua estação meteorológica">
      <style>{CSS}</style>
      {[[30, 0, 1], [70, -13, 0.7], [20, -20, 0.5]].map(([y, delay, scale]) => (
        <g key={y} className="cloud" style={{ animationDelay: `${delay}s` }}>
          <path transform={`translate(0 ${y}) scale(${scale})`} d="M20,40a20,20 0 0 1 8,-38a30,30 0 0 1 55,4a18,18 0 0 1 8,34z" className="fill-stone-300/30" />
        </g>
      ))}
      <path d="M0,250Q140,190 280,240T560,225V320H0Z" className="fill-emerald-900" />
      <path d="M0,278Q200,250 560,272V320H0Z" className="fill-emerald-950" />

      <path d="M40,190h90v80H40Z" className="fill-stone-600" />
      <path d="M30,192L85,150L140,192Z" className="fill-stone-400" />
      <path d="M70,225h26v45H70Z" className="fill-stone-900" />

      {has("barometro") && (
        <g className="pop">
          <circle cx="112" cy="215" r="13" className="fill-stone-100 stroke-amber-500" strokeWidth="4" />
          <path d="M112,215l6,-7" className="stroke-stone-900" strokeWidth="2" />
        </g>
      )}
      {has("termoSimples") && (
        <g className="pop">
          <path d="M195,270v-75" className="stroke-stone-300" strokeWidth="5" />
          <rect x="190" y="185" width="10" height="55" rx="5" className="fill-stone-100" />
          <path d="M195,235v-30" className="stroke-amber-500" strokeWidth="4" />
          <circle cx="195" cy="238" r="8" className="fill-amber-500" />
        </g>
      )}
      {has("termoAbrigo") && (
        <g className="pop">
          <path d="M180,270l10,-55M230,270l-10,-55" className="stroke-stone-300" strokeWidth="5" />
          <rect x="175" y="170" width="60" height="48" className="fill-stone-100" />
          <path d="M175,182h60M175,194h60M175,206h60" className="stroke-stone-500" strokeWidth="3" />
          <path d="M170,172l35,-14l35,14Z" className="fill-stone-300" />
        </g>
      )}
      {has("pluvSimples") && (
        <g className="pop">
          <path d="M280,225h40l-12,20v27h-16v-27Z" className="fill-stone-300" />
          <rect x="294" y="255" width="12" height="15" className="fill-blue-400" />
        </g>
      )}
      {has("pluvAuto") && (
        <g className="pop">
          <rect x="282" y="220" width="36" height="52" rx="4" className="fill-stone-200" />
          <path d="M278,220h44" className="stroke-stone-400" strokeWidth="6" />
          <path d="M318,240l20,-25" className="stroke-stone-300" strokeWidth="2" />
          <circle cx="338" cy="215" r="4" className="fill-emerald-400 motion-safe:animate-pulse" />
        </g>
      )}
      {has("anemometro") && (
        <g className="pop">
          <path d="M420,270V120" className="stroke-stone-300" strokeWidth="5" />
          <g transform="translate(420 120)">
            <g className="whirl">
              {[0, 120, 240].map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                  <path d="M0,0h34" className="stroke-stone-200" strokeWidth="3" />
                  <circle cx="38" r="9" className="fill-amber-400" />
                </g>
              ))}
            </g>
          </g>
        </g>
      )}
      {has("manutencao") && (
        <g className="pop">
          <rect x="475" y="245" width="52" height="28" rx="4" className="fill-amber-500" />
          <path d="M490,245v-9h22v9" className="fill-none stroke-amber-300" strokeWidth="4" />
        </g>
      )}
      {gear.length === 0 && (
        <text x="300" y="150" textAnchor="middle" className="fill-stone-200 text-[20px]">O terreno está vazio. Escolhe os instrumentos.</text>
      )}
    </svg>
  );
}
