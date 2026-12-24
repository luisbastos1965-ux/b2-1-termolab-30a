import { STATION_SERIES } from "../data";
import type { StationSeries } from "../types";

export const START_BUDGET = 1100;
export const RUNNING_COST = 40;
export const REPEAT_COST = 70;

export const GEAR = {
  termoSimples: { name: "Termómetro simples", cost: 100, note: "Sem abrigo: pode apanhar sol.", slot: "temp", risk: 0.3 },
  termoAbrigo: { name: "Termómetro em abrigo", cost: 250, note: "Raramente falha.", slot: "temp", risk: 0.06 },
  pluvSimples: { name: "Pluviómetro manual", cost: 100, note: "Entope com folhas.", slot: "rain", risk: 0.3 },
  pluvAuto: { name: "Pluviómetro automático", cost: 250, note: "Raramente falha.", slot: "rain", risk: 0.06 },
  barometro: { name: "Barómetro", cost: 120, note: "Mede a pressão atmosférica.", slot: "extra", risk: 0 },
  anemometro: { name: "Anemómetro", cost: 120, note: "Mede a velocidade do vento.", slot: "extra", risk: 0 },
  manutencao: { name: "Plano de manutenção", cost: 150, note: "Corta as avarias para metade.", slot: "extra", risk: 0 },
} as const;
export type GearId = keyof typeof GEAR;

export interface Reading {
  month: string;
  trueTemp: number;
  trueRain: number;
  temp: number;
  rain: number;
  faulty: boolean;
  note: string;
}
export interface Point { temp: number; rain: number }

const NEUTRAL_NOTES = ["Sem ocorrências.", "O observador mudou de turno.", "Houve um dia de nevoeiro.", "Aves pousaram no mastro."];

export function createMystery(gear: readonly GearId[], random: () => number = Math.random) {
  const station: StationSeries = STATION_SERIES[Math.floor(random() * STATION_SERIES.length)];
  const factor = gear.includes("manutencao") ? 0.5 : 1;
  const risk = (slot: "temp" | "rain") => gear.reduce((r, id) => (GEAR[id].slot === slot ? GEAR[id].risk * factor : r), 0);
  const readings: Reading[] = station.series.map((m) => {
    let temp = m.tempC;
    let rain = m.precipMm;
    let note = NEUTRAL_NOTES[Math.floor(random() * NEUTRAL_NOTES.length)];
    let faulty = false;
    // As pistas do caderno nem sempre aparecem: às vezes só o gráfico denuncia o erro
    if (random() < risk("temp")) {
      temp = Math.round((temp + 7 + random() * 4) * 10) / 10;
      faulty = true;
      if (random() < 0.5) note = "A porta do abrigo ficou aberta ao sol da tarde.";
    } else if (random() < risk("rain")) {
      const blocked = m.precipMm > 40;
      rain = blocked ? Math.round(m.precipMm * 0.1) : m.precipMm * 5 + 60;
      faulty = true;
      if (random() < 0.5) note = blocked ? "Folhas acumuladas junto ao funil." : "Rega de jardim ligada perto do aparelho.";
    }
    return { month: m.month, trueTemp: m.tempC, trueRain: m.precipMm, temp, rain, faulty, note };
  });
  return { station, readings };
}

export const pressureFor = (altitudeM: number) => Math.round(1016 - altitudeM / 8.5);

export const PRESS: Readonly<Record<number, { who: string; text: string; options: readonly { label: string; delta: number; reply: string }[] }>> = {
  3: {
    who: "Um jornalista telefona",
    text: "Choveu sem parar toda a semana. Pode escrever que o clima daqui está a ficar mais húmido?",
    options: [
      { label: "Confirmar: a semana foi excecional", delta: -25, reply: "Uma semana é estado do tempo. Foste desmentido." },
      { label: "Recusar: só séries de cerca de 30 anos descrevem o clima", delta: 5, reply: "O jornal citou-te como fonte rigorosa." },
      { label: "Dizer que talvez, se chover também para o mês que vem", delta: -15, reply: "Dois meses continuam a não ser clima." },
    ],
  },
  8: {
    who: "A Câmara Municipal pede um parecer",
    text: "Queremos dimensionar o reservatório de água para as próximas décadas. Que dados usamos?",
    options: [
      { label: "A previsão para os próximos dias", delta: -25, reply: "A previsão não serve para planear décadas." },
      { label: "O ano passado, que é o mais recente", delta: -15, reply: "Um só ano pode ser muito seco ou muito húmido." },
      { label: "As normais de 30 anos, com atenção aos meses secos", delta: 5, reply: "O reservatório foi aprovado com o teu parecer." },
    ],
  },
};
