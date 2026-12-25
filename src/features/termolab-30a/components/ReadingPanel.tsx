import type { Point, Reading } from "../game/mystery";

export const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"] as const;

interface ReadingPanelProps {
  index: number;
  reading: Reading;
  previous: Point | undefined;
  temp: number | null;
  rain: number | null;
  verified: boolean;
  verifyCost: number;
  canVerify: boolean;
  onTemp: (value: number) => void;
  onRain: (value: number) => void;
  onVerify: () => void;
  onRecord: () => void;
}

export function ReadingPanel({ index, reading, previous, temp, rain, verified, verifyCost, canVerify, onTemp, onRain, onVerify, onRecord }: ReadingPanelProps) {
  const format = (value: number) => value.toLocaleString("pt-PT");
  const groups = [
    { title: "Temperatura média", unit: "°C", values: reading.temps, chosen: temp, pick: onTemp, before: previous?.temp, title_: "text-blue-400", on: "border-blue-400 bg-blue-500/20 text-blue-200" },
    { title: "Precipitação", unit: "mm", values: reading.rains, chosen: rain, pick: onRain, before: previous?.rain, title_: "text-emerald-400", on: "border-emerald-400 bg-emerald-500/20 text-emerald-200" },
  ];
  return (
    <>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-2xl font-black sm:text-4xl">{MONTH_NAMES[index]}</h2>
          <span className="font-mono text-sm text-stone-400 sm:text-lg">{index + 1}/12</span>
        </div>
        <div aria-hidden="true" className="mt-2 grid grid-cols-12 gap-1">
          {MONTH_NAMES.map((name, i) => (
            <span key={name} className={`h-2 rounded-full ${i < index ? "bg-emerald-500" : i === index ? "bg-white motion-safe:animate-pulse" : "bg-stone-700"}`} />
          ))}
        </div>
      </div>
      {groups.map((group) => (
        <fieldset key={group.title} className="flex min-h-0 flex-1 flex-col">
          <legend className="mb-1.5 flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <span className={`text-base font-semibold sm:text-lg ${group.title_}`}>{group.title}</span>
            {group.before !== undefined && <span className="text-xs text-stone-400 sm:text-sm">mês anterior: {format(group.before)} {group.unit}</span>}
          </legend>
          <div className={`grid flex-1 gap-2 sm:gap-3 ${group.values.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
            {group.values.map((value) => (
              <button key={value} type="button" aria-pressed={group.chosen === value} onClick={() => group.pick(value)} className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 px-1 font-mono transition active:scale-95 sm:min-h-16 sm:rounded-2xl ${group.chosen === value ? group.on : "border-stone-700 bg-stone-950 text-stone-100 hover:border-stone-500"}`}>
                <span className="text-xl font-bold sm:text-3xl 2xl:text-5xl">{format(value)}</span>
                <span className="text-xs text-stone-400 sm:text-sm">{group.unit}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1.6fr] sm:gap-3">
        <button type="button" onClick={onVerify} disabled={verified || !canVerify} className="rounded-xl border border-stone-700 bg-stone-950 px-3 py-3 text-sm font-semibold hover:border-amber-400 disabled:opacity-40 sm:rounded-2xl sm:py-3.5 sm:text-base">
          {verified ? "Verificado ✓" : `Verificar · ${verifyCost} €`}
        </button>
        <button type="button" onClick={onRecord} disabled={temp === null || rain === null} className="rounded-xl bg-emerald-500 px-3 py-3 text-sm font-bold text-stone-950 hover:bg-emerald-400 disabled:opacity-40 sm:rounded-2xl sm:py-3.5 sm:text-base">
          Registar no gráfico →
        </button>
      </div>
    </>
  );
}
