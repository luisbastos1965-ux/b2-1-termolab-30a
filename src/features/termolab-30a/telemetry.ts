import type { ClimateSubtype, StationSeries, TermoTelemetry } from "./types";

export function computeTermoTelemetry(
  station: StationSeries,
  scaleFactor: 1 | 2
): TermoTelemetry {
  const dryMonths = station.series
    .filter((m) => m.precipMm <= scaleFactor * m.tempC)
    .map((m) => m.month);

  const temps = station.series.map((m) => m.tempC);
  const maxTempC = Math.max(...temps);
  const minTempC = Math.min(...temps);
  const amplitudeC = Number((maxTempC - minTempC).toFixed(1));

  let inferredSubtype: ClimateSubtype = "temperado-mediterraneo";
  if (station.altitudeM >= 1200) {
    inferredSubtype = "altitude";
  } else if (amplitudeC <= 10.5 && station.annualPrecipMm >= 1000) {
    inferredSubtype = "mediterraneo-maritimo";
  } else if (amplitudeC >= 14 && station.annualPrecipMm < 900) {
    inferredSubtype = "mediterraneo-continental";
  }

  return {
    dryMonthsCount: dryMonths.length,
    dryMonths,
    amplitudeC,
    maxTempC,
    minTempC,
    inferredSubtype,
  };
}
