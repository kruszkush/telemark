import { expect, it } from "vitest";
import { startTrainingJump, stepTrainingJump } from "../game/training-session";
import { START_MIN_FRAME } from "../sim/jump-logic";
import { formatDecimal } from "../text/decimal";
import { ownHill } from "./jump-check";
import { windAtGate, windShownOnGate } from "./server-entry";

// Skarga gracza 27.12: karta skoczni pokazywała 1,1 m/s, a okienko na belce 3,7 (sam wiatr wzdłuż skoczni zamiast całego).
it("wiatr na kartę mapy to ten, który stoi w okienku na belce", () => {
  const hill = ownHill("own-16");
  if (!hill) throw new Error("no hill");
  let other = 0;
  for (let seed = 1; seed <= 300; seed++) {
    let jump = startTrainingJump(hill, seed);
    while (jump.state.logic.frame < START_MIN_FRAME)
      jump = stepTrainingJump(jump, { left: false, right: false, dy: 0 });
    const { speedMPerS, indicatorDirectionRad } = jump.state.wind;
    const shown = windShownOnGate("own-16", seed);
    expect([formatDecimal(shown?.v ?? -1, 1), shown?.kat]).toEqual([
      formatDecimal(speedMPerS, 1),
      indicatorDirectionRad,
    ]);
    if (Math.abs(Math.abs(windAtGate("own-16", seed) ?? 0) - speedMPerS) >= 1) other++;
  }
  expect(other).toBeGreaterThan(50);
});
