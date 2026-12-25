"use client";

import { StationGame } from "./components/StationGame";

export function TermoLabApp() {
  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <div className="mx-auto max-w-[1600px] space-y-3 px-4 py-3">
        <StationGame />
      </div>
    </main>
  );
}