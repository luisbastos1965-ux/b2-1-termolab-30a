export type FlowStage = "lobby" | "confirm" | "bench" | "verify" | "verdict";

export type StationId = "porto" | "braganca" | "penhas-douradas" | "faro" | "lisboa" | "evora";

export type ClimateSubtype =
  | "mediterraneo-maritimo"
  | "mediterraneo-continental"
  | "altitude"
  | "temperado-mediterraneo";

export interface MonthlyRecord {
  month: string;
  tempC: number;
  precipMm: number;
}

export interface StationSeries {
  id: StationId;
  name: string;
  altitudeM: number;
  referencePeriod: "1971–2000 (30 anos)";
  expectedSubtype: ClimateSubtype;
  expectedLabel: string;
  annualMeanTempC: number;
  annualPrecipMm: number;
  series: readonly MonthlyRecord[];
}

export interface TermoTelemetry {
  dryMonthsCount: number;
  dryMonths: readonly string[];
  amplitudeC: number;
  maxTempC: number;
  minTempC: number;
  inferredSubtype: ClimateSubtype;
}

export interface ReasoningQuestion {
  id: string;
  axis: "Tempo vs. Clima" | "Instrumentos" | "Critério P ≤ 2T";
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: number;
  rationale: string;
}

export interface VerdictEntry {
  id: string;
  title: string;
  detail: string;
  status: "certo" | "rever";
}