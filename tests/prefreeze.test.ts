import { describe, expect, it } from "vitest";
import { aiDecide } from "../src/sim/ai";
import { makeAiFirms, runRound } from "../src/sim/run";
import { carryForward } from "../src/lib/game";
import { cellPromo } from "../src/sim/product";
import type { RegionId } from "../src/sim/config";
import type { FirmDecision, FirmState, RoundResult } from "../src/sim/types";

/** One test team (AI-quality decisions, editable) against 7 AI rivals. */
function play(upTo: number, tweak: (d: FirmDecision, round: number, prev: RoundResult | null) => FirmDecision | void, seed = 1) {
  const firms = makeAiFirms(8, 0);
  const me = firms[0];
  me.isAi = false;
  let prev: RoundResult | null = null;
  const out: RoundResult[] = [];
  for (let r = 0; r <= upTo; r++) {
    let d = aiDecide({ ...me, isAi: true, aiLevel: 6 }, { round: r, seed, state: prev?.state ?? null, prevResult: prev, firms });
    d = tweak(d, r, prev) ?? d;
    prev = runRound({ round: r, seed, firms, prevResult: prev, studentDecisions: { [me.id]: d } });
    out.push(prev);
  }
  return { out, id: me.id };
}
const stock = (fs: FirmState) => Object.values(fs.inventory).reduce((a, p) => a + Object.values(p).reduce((b, lots) => b + (lots ?? []).reduce((c, l) => c + l.units, 0), 0), 0);

describe("pre-freeze M1: promotion in a region the team has left", () => {
  it("isn't charged in the exit round or in carried-forward rounds, and is cleared from the plan", () => {
    let ex: RegionId | null = null;
    const { out, id } = play(5, (d, r, prev) => {
      if (r === 3 && prev) {
        ex = (Object.keys(prev.state.firms["ai-0"].regions) as RegionId[])[1];
        d.regions[ex] = { ...d.regions[ex], exit: true };
      }
      if (r >= 4 && prev) return carryForward(structuredClone(prev.decisions["ai-0"]));
    });
    expect(ex).not.toBeNull();
    for (const r of [3, 4, 5]) {
      const res = out[r];
      const inEx = Object.values(res.decisions[id].plan).reduce((a, regs) => a + cellPromo(regs[ex!]), 0);
      expect(inEx).toBe(0);
      expect(res.state.firms[id].regions[ex!]).toBeUndefined();
      // What's charged equals what's planned in the regions the team still sells in.
      const planned = Object.values(res.decisions[id].plan).reduce((a, regs) => a + Object.values(regs).reduce((b, c) => b + cellPromo(c), 0), 0);
      expect(res.reports[id].pnl.promotion).toBeLessThanOrEqual(planned + 1);
    }
    expect(out[3].reports[id].notes.some((n) => n.includes("was not spent"))).toBe(true);
  });
});

describe("pre-freeze M2: stock left after the Final round", () => {
  it("is cleared at the end of the game and the loss is charged to profit", () => {
    const over = (d: FirmDecision, r: number) => {
      if (r === 7) for (const regs of Object.values(d.plan)) for (const c of Object.values(regs)) if (c) c.production = Math.round(c.production * 2.5);
    };
    const { out, id } = play(7, over);
    const fin = out[7];
    const p = fin.reports[id].pnl;
    expect(stock(fin.state.firms[id])).toBe(0);
    expect(p.endOfGameClearance ?? 0).toBeGreaterThan(0);
    expect(fin.reports[id].notes.some((n) => n.startsWith("End of the game"))).toBe(true);
    // The supply table shows the units cleared, not just the empty warehouse.
    const cleared = fin.reports[id].supply.reduce((a, y) => a + (y.clearedAtEnd ?? 0), 0);
    expect(cleared).toBeGreaterThan(0);
    expect(fin.reports[id].supply.every((y) => y.endInventory === 0)).toBe(true);
    expect(out[6].reports[id].supply.every((y) => y.clearedAtEnd === undefined)).toBe(true);
    // Earlier rounds don't clear everything.
    expect(out[6].reports[id].pnl.endOfGameClearance ?? 0).toBe(0);
  });
});
