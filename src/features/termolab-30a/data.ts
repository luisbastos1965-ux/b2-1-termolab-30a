import type { ReasoningQuestion, StationSeries } from "./types";

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] as const;

function buildSeries(temps: readonly number[], precips: readonly number[]) {
  return MONTHS.map((month, idx) => ({
    month,
    tempC: temps[idx],
    precipMm: precips[idx],
  }));
}

// Séries de referência alinhadas com o Módulo B2 (normais de 30 anos e regimes do PDF)
export const STATION_SERIES: readonly StationSeries[] = [
  {
    id: "porto",
    name: "Porto",
    altitudeM: 93,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "mediterraneo-maritimo",
    expectedLabel: "Temperado mediterrânico de influência marítima",
    annualMeanTempC: 14.4,
    annualPrecipMm: 1255,
    series: buildSeries(
      [9.3, 10.2, 11.8, 13.1, 15.6, 18.2, 19.8, 19.7, 18.3, 15.4, 12.1, 10.1],
      [158, 132, 96, 104, 88, 42, 18, 22, 68, 136, 162, 185]
    ),
  },
  {
    id: "braganca",
    name: "Bragança",
    altitudeM: 691,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "mediterraneo-continental",
    expectedLabel: "Temperado mediterrânico de influência continental",
    annualMeanTempC: 12.7,
    annualPrecipMm: 772,
    series: buildSeries(
      [4.2, 6.1, 9.1, 11.0, 14.8, 19.4, 22.2, 21.9, 18.5, 12.9, 7.8, 5.1],
      [94, 72, 54, 62, 58, 36, 15, 14, 38, 78, 102, 119]
    ),
  },
  {
    id: "penhas-douradas",
    name: "Penhas Douradas",
    altitudeM: 1481,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "altitude",
    expectedLabel: "Clima de altitude / montanha",
    annualMeanTempC: 9.1,
    annualPrecipMm: 1714,
    series: buildSeries(
      [3.1, 3.6, 5.5, 7.2, 10.4, 14.8, 17.6, 17.8, 15.1, 10.5, 6.2, 4.0],
      [230, 195, 142, 138, 114, 56, 22, 24, 84, 186, 242, 280]
    ),
  },
    {
    id: "faro",
    name: "Faro",
    altitudeM: 8,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "temperado-mediterraneo",
    expectedLabel: "Temperado mediterrânico",
    annualMeanTempC: 17.8,
    annualPrecipMm: 509,
    series: buildSeries(
      [11.9, 12.7, 14.2, 15.6, 18.1, 21.5, 24.0, 23.8, 21.8, 18.5, 14.9, 12.7],
      [74, 56, 38, 36, 22, 6, 2, 4, 18, 52, 84, 74]
    ),
  },
  // Fonte: IPMA, normais 1971–2000 (Lisboa/Instituto Geofísico e Évora/Cidade)
  {
    id: "lisboa",
    name: "Lisboa",
    altitudeM: 77,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "temperado-mediterraneo",
    expectedLabel: "Temperado mediterrânico",
    annualMeanTempC: 17,
    annualPrecipMm: 726,
    series: buildSeries(
      [11.3, 12.6, 14.3, 15.3, 17.3, 20.3, 22.7, 22.9, 21.7, 18.4, 14.8, 12.4],
      [97, 90, 51, 65, 56, 17, 6, 7, 29, 80, 107, 122]
    ),
  },
  {
    id: "evora",
    name: "Évora",
    altitudeM: 309,
    referencePeriod: "1971–2000 (30 anos)",
    expectedSubtype: "temperado-mediterraneo",
    expectedLabel: "Temperado mediterrânico",
    annualMeanTempC: 15.9,
    annualPrecipMm: 609,
    series: buildSeries(
      [9.3, 10.4, 12.4, 13.5, 16.2, 20.2, 23.2, 23.3, 21.4, 17, 13, 10.4],
      [79, 67, 42, 58, 50, 20, 9, 7, 30, 70, 76, 103]
    ),
  },
];

export const TERMO_QUESTIONS: readonly ReasoningQuestion[] = [
  {
    id: "q-tempo-clima",
    axis: "Tempo vs. Clima",
    prompt: "Qual é o horizonte temporal de referência que distingue a Climatologia da Meteorologia?",
    options: [
      "Observação horária em cartas de superfície",
      "Série longa, habitualmente de 30 anos (mínimo de 10 anos)",
      "Previsão sinótica até 72 horas",
      "Média diária de um único ano hidrológico",
    ],
    correctIndex: 1,
    rationale: "O clima corresponde à sucessão habitual de estados do tempo numa série longa, em geral 30 anos.",
  },
  {
    id: "q-instrumentos",
    axis: "Instrumentos",
    prompt: "Qual o par instrumento–elemento corretamente associado na estação meteorológica?",
    options: [
      "Barómetro — humidade atmosférica",
      "Higrómetro — velocidade do vento",
      "Pluviómetro — quantidade de precipitação (mm)",
      "Anemómetro — pressão atmosférica (hPa)",
    ],
    correctIndex: 2,
    rationale: "O pluviómetro mede precipitação (mm ou l/m²); barómetro mede pressão, higrómetro humidade e anemómetro vento.",
  },
  {
    id: "q-gauss",
    axis: "Critério P ≤ 2T",
    prompt: "Num gráfico termopluviométrico com escala P = 2T, quando se considera um mês seco?",
    options: [
      "Quando P é superior a 2T",
      "Quando P é inferior ou igual a 2T",
      "Apenas quando T < 0 °C",
      "Quando P = 100 mm com nebulosidade nula",
    ],
    correctIndex: 1,
    rationale: "Pelo critério do módulo, um mês é seco quando P ≤ 2T (barra abaixo ou no limiar da linha térmica).",
  },
];