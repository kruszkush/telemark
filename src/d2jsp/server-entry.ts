/**
 * Wejście pliku symulacji dla serwera (lotnik/serwer/telemark.js, Node 22): budowanie
 * `vite build -c vite.d2jsp-sim.config.ts`. Serwer bierze stąd skocznie dnia i liczy skoki tym samym kodem co gra.
 */
import { OWN_HILLS } from "../game/hill-choice";
import { startTrainingJump, stepTrainingJump, waitsOnGate } from "../game/training-session";
import { ownHill } from "./jump-check";

export { dailyHillIds, dayOf, HILL_GROUPS } from "./daily";
export { checkJump, FRAMES_PER_S, MAX_JUMP_FRAMES } from "./jump-check";
export { windSeedJump } from "./wind-points";
export { decodeInputs } from "../storage/input-codec";

/** Wersja gry, z której zbudowano plik (package.json); skok zapisuje ją jako `sim`. */
export const SIM_VERSION: string = import.meta.env.GAME_VERSION;

/** Nazwa i punkt K skoczni do tabel i biletu. */
export function hillInfo(id: string): { id: string; name: string; kPointM: number } | null {
  const hill = OWN_HILLS.find((h) => h.id === id);
  return hill ? { id: hill.id, name: hill.name, kPointM: hill.kPointM } : null;
}

/** Wiatr na belce wzdłuż skoczni (m/s, + w plecy) dla ziarna skoku; mapa „Szczytowanie tygodnia” dobiera nim ziarna. */
export function windAtGate(id: string, seed: number): number | null {
  const hill = ownHill(id);
  return hill ? startTrainingJump(hill, seed >>> 0).state.wind.xMPerS : null;
}

/**
 * Wiatr z okienka gry, gdy skoczek czeka na belce (drawWindBox): liczba `v` (m/s, cały wiatr razem z bocznym) i kierunek
 * strzałki `kat` (radiany). Karta skoczni na mapie pokazuje dokładnie to (Mateusz 27.12).
 */
export function windShownOnGate(id: string, seed: number): { v: number; kat: number } | null {
  const hill = ownHill(id);
  if (!hill) return null;
  const input = { left: false, right: false, dy: 0 };
  let jump = startTrainingJump(hill, seed >>> 0);
  while (!waitsOnGate(jump, input)) jump = stepTrainingJump(jump, input);
  const { speedMPerS, indicatorDirectionRad } = jump.state.wind;
  return { v: Number(speedMPerS.toFixed(1)), kat: indicatorDirectionRad };
}
