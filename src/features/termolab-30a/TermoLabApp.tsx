"use client";

import { useMemo, useState } from "react";
import { STATION_SERIES, TERMO_QUESTIONS } from "./data";
import { TermoLabBench } from "./components/TermoLabBench";
import { computeTermoTelemetry } from "./telemetry";
import type { ClimateSubtype, FlowStage, StationSeries, VerdictEntry } from "./types";

export function TermoLabApp() {
  const [stage, setStage] = useState<FlowStage>("lobby");
  const [selectedStationId, setSelectedStationId] = useState<StationSeries["id"]>("porto");
  const [confirmed, setConfirmed] = useState(false);
  const [scaleFactor, setScaleFactor] = useState<1 | 2>(2);
  const [showDryBand, setShowDryBand] = useState(true);
  const [chosenSubtype, setChosenSubtype] = useState<ClimateSubtype>("mediterraneo-maritimo");
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const station = useMemo(
    () => STATION_SERIES.find((s) => s.id === selectedStationId) ?? STATION_SERIES[0],
    [selectedStationId]
  );

  const telemetry = useMemo(
    () => computeTermoTelemetry(station, scaleFactor),
    [station, scaleFactor]
  );

  const verdict = useMemo<VerdictEntry[]>(() => {
    const entries: VerdictEntry[] = [
      {
        id: "scale-check",
        title: "Escala termopluviométrica (P ≤ 2T)",
        detail:
          scaleFactor === 2
            ? "Limiar padrão aplicado corretamente sobre a série de 30 anos."
            : "Limiar alterado para 1T: a contagem de meses secos fica subestimada.",
        status: scaleFactor === 2 ? "certo" : "rever",
      },
      {
        id: "subtype-check",
        title: `Classificação — ${station.name}`,
        detail:
          chosenSubtype === station.expectedSubtype
            ? `Alinhado com ${station.expectedLabel}.`
            : `Esperado: ${station.expectedLabel} (amplitude ${telemetry.amplitudeC} °C).`,
        status: chosenSubtype === station.expectedSubtype ? "certo" : "rever",
      },
    ];

    for (const q of TERMO_QUESTIONS) {
      const ok = answers[q.id] === q.correctIndex;
      entries.push({
        id: q.id,
        title: q.axis,
        detail: ok ? q.rationale : `Rever: ${q.rationale}`,
        status: ok ? "certo" : "rever",
      });
    }

    return entries;
  }, [scaleFactor, station, chosenSubtype, telemetry.amplitudeC, answers]);

  const currentQuestion = TERMO_QUESTIONS[qIdx];
  const selectedOption = answers[currentQuestion.id];
  const progressPct = Math.round(
    ((qIdx + (selectedOption !== undefined ? 1 : 0)) / TERMO_QUESTIONS.length) * 100
  );

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 text-stone-900">
      <header className="border-b-2 border-stone-900 pb-3">
        <p className="text-xs uppercase tracking-widest text-stone-600">
          Módulo B2 · B2.1 TermoLab 30A
        </p>
        <h1 className="font-serif text-3xl font-semibold">Elementos, Regimes e Aridez</h1>
      </header>

      {stage === "lobby" && (
        <section className="space-y-5 border border-stone-900 bg-[#faf8f3] p-6">
          <p className="text-sm text-stone-800">
            Bancada de análise climatológica sem ligação ao turismo. Seleciona a estação de arranque
            e avança para o ritual de confirmação.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {STATION_SERIES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setSelectedStationId(st.id);
                  setChosenSubtype(st.expectedSubtype);
                }}
                className={`border p-4 text-left ${
                  st.id === selectedStationId
                    ? "border-stone-900 bg-stone-900 text-stone-50"
                    : "border-stone-300 bg-white text-stone-900"
                }`}
              >
                <p className="font-serif text-lg font-semibold">{st.name}</p>
                <p className="text-xs opacity-80">
                  Altitude {st.altitudeM} m · T̄ {st.annualMeanTempC} °C · P {st.annualPrecipMm} mm
                </p>
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setConfirmed(false);
                setStage("confirm");
              }}
              className="border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50"
            >
              Confirmar estação
            </button>
          </div>
        </section>
      )}

      {stage === "confirm" && (
        <section className="mx-auto max-w-xl space-y-5 border border-stone-900 bg-[#faf8f3] p-6">
          <p className="text-xs uppercase tracking-widest text-stone-600">Ritual de confirmação</p>
          <h2 className="font-serif text-2xl">Bancada {station.name}</h2>
          <p className="text-sm text-stone-800">
            Vais trabalhar com normais de 30 anos ({station.referencePeriod}) e aplicar o limiar
            P ≤ 2T antes da verificação de raciocínio.
          </p>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 accent-stone-900"
            />
            <span>Confirmo a leitura rigorosa de escalas e unidades (mm, °C, hPa).</span>
          </label>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStage("lobby")}
              className="border border-stone-400 px-4 py-2 text-sm"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={!confirmed}
              onClick={() => setStage("bench")}
              className="border border-stone-900 bg-stone-900 px-5 py-2 text-sm font-medium text-stone-50 disabled:opacity-40"
            >
              Entrar na bancada
            </button>
          </div>
        </section>
      )}

      {stage === "bench" && (
        <TermoLabBench
          stations={STATION_SERIES}
          selectedStationId={selectedStationId}
          onSelectStation={setSelectedStationId}
          scaleFactor={scaleFactor}
          onChangeScale={setScaleFactor}
          showDryBand={showDryBand}
          onToggleDryBand={() => setShowDryBand((v) => !v)}
          chosenSubtype={chosenSubtype}
          onChooseSubtype={setChosenSubtype}
          onContinue={() => {
            setQIdx(0);
            setStage("verify");
          }}
        />
      )}

      {stage === "verify" && (
        <section className="mx-auto max-w-2xl space-y-5 border border-stone-900 bg-[#faf8f3] p-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs uppercase tracking-widest text-stone-600">
              <span>Verificação · {currentQuestion.axis}</span>
              <span className="font-mono">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-stone-200">
              <div className="h-full bg-stone-900" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <h2 className="font-serif text-xl">{currentQuestion.prompt}</h2>
          <div className="space-y-2">
            {currentQuestion.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                className={`w-full border p-3 text-left text-sm ${
                  selectedOption === idx
                    ? "border-stone-900 bg-stone-900 text-stone-50"
                    : "border-stone-300 bg-white text-stone-900"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={selectedOption === undefined}
              onClick={() => {
                if (qIdx + 1 < TERMO_QUESTIONS.length) {
                  setQIdx((i) => i + 1);
                } else {
                  setStage("verdict");
                }
              }}
              className="border border-stone-900 bg-stone-900 px-5 py-2 text-sm font-medium text-stone-50 disabled:opacity-40"
            >
              {qIdx + 1 < TERMO_QUESTIONS.length ? "Seguinte" : "Parecer final"}
            </button>
          </div>
        </section>
      )}

      {stage === "verdict" && (
        <section className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="border border-emerald-800 bg-[#faf8f3] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-emerald-900">
                O que está certo ({verdict.filter((v) => v.status === "certo").length})
              </h2>
              <ul className="mt-3 space-y-3 text-sm">
                {verdict
                  .filter((v) => v.status === "certo")
                  .map((v) => (
                    <li key={v.id} className="border-t border-stone-200 pt-2">
                      <p className="font-medium">{v.title}</p>
                      <p className="text-stone-700">{v.detail}</p>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="border border-amber-800 bg-[#faf8f3] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-900">
                O que há a rever ({verdict.filter((v) => v.status === "rever").length})
              </h2>
              <ul className="mt-3 space-y-3 text-sm">
                {verdict
                  .filter((v) => v.status === "rever")
                  .map((v) => (
                    <li key={v.id} className="border-t border-stone-200 pt-2">
                      <p className="font-medium">{v.title}</p>
                      <p className="text-stone-700">{v.detail}</p>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setQIdx(0);
                setConfirmed(false);
                setStage("lobby");
              }}
              className="border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50"
            >
              Reiniciar no lobby
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
