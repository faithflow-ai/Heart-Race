import { describe, expect, it } from "vitest";
import { aiDecide } from "../src/sim/ai";
import { makeAiFirms, runRound } from "../src/sim/run";
import { forecastAccuracy, maxPrice, priceFactor } from "../src/sim/engine";
import { SEGMENTS } from "../src/sim/config";
import { regionIds } from "../src/sim/product";
import type { FirmDecision, FirmReport, RoundResult } from "../src/sim/types";

/** Plays rounds 0..upTo with firm 0 as a "student" whose decision can be tweaked each round. */
function play(upTo: number, tweak: (d: FirmDecision, round: number) => void, seed = 3) {
  const firms = makeAiFirms(8, 0);
  const me = firms[0];
  me.isAi = false;
  let prev: RoundResult | null = null;
  const out: RoundResult[] = [];
  for (let r = 0; r <= upTo; r++) {
    const d = aiDecide({ ...me, isAi: true, aiLevel: 6 }, { round: r, seed, state: prev?.state ?? null, prevResult: prev, firms });
    tweak(d, r);
    prev = runRound({ round: r, seed, firms, prevResult: prev, studentDecisions: { [me.id]: d } });
    out.push(prev);
  }
  return { out, id: me.id };
}

type Row = FirmReport["supply"][number];
const row = (forecast: number, demand: number, sold: number, fromRivals = 0): Row => ({ productId: "p", region: "na", forecast, produced: sold, demand, sold, lost: demand - sold, endInventory: 0, fromRivals });

describe("F4: Channel score uses the trade money actually paid", () => {
  it("scores the same when a bigger request is cut back to the same funded spend", () => {
    // Run A asks for 10x its promotion, so the budget cuts it back. Run B asks for exactly what A was funded.
    const a = play(1, (d, r) => {
      if (r === 1) for (const pid of Object.keys(d.plan)) for (const c of Object.values(d.plan[pid])) if (c) for (const m of Object.keys(c.media) as (keyof typeof c.media)[]) c.media[m] = (c.media[m] ?? 0) * 10;
    });
    const repA = a.out[1].reports[a.id];
    expect(repA.notes.some((n) => n.includes("Promotion was cut"))).toBe(true);
    const funded = new Map(repA.promo!.map((p) => [`${p.productId}|${p.region}`, p.spend]));
    const b = play(1, (d, r) => {
      if (r === 1)
        for (const pid of Object.keys(d.plan))
          for (const [reg, c] of Object.entries(d.plan[pid])) if (c) c.media = { ...c.media, ...(funded.get(`${pid}|${reg}`) ?? {}) };
    });
    const sa = a.out[1].scores[a.id];
    const sb = b.out[1].scores[b.id];
    expect(Math.abs(repA.pnl.promotion - b.out[1].reports[b.id].pnl.promotion)).toBeLessThan(5);
    expect(sa.points.channel).toBeCloseTo(sb.points.channel, 1);
  });

  it("gives no trade credit when no trade money is spent", () => {
    const z = play(1, (d, r) => {
      if (r === 1) for (const pid of Object.keys(d.plan)) for (const c of Object.values(d.plan[pid])) if (c) c.media.trade = 0;
    });
    const base = play(1, () => {});
    expect(z.out[1].scores[z.id].points.channel).toBeLessThanOrEqual(base.out[1].scores[base.id].points.channel);
  });
});

describe("F5: forecast accuracy is graded against demand", () => {
  it("doesn't give full credit for forecasting a self-imposed supply limit", () => {
    expect(forecastAccuracy([row(100, 15_849, 100)])).toBeCloseTo(100 / 15_849, 4);
  });
  it("matches the worked example: forecast 10,000, made 6,000, 12,000 buyers", () => {
    expect(forecastAccuracy([row(10_000, 12_000, 6_000)])).toBeCloseTo(10_000 / 12_000, 4);
  });
  it("leaves out buyers who came over from a rival's stockout", () => {
    expect(forecastAccuracy([row(10_000, 13_000, 13_000, 3_000)])).toBeCloseTo(1, 6);
  });
  it("counts forecast 0 with no buyers as correct, and nothing on sale as 0", () => {
    expect(forecastAccuracy([row(0, 0, 0)])).toBe(1);
    expect(forecastAccuracy([row(0, 0, 0), row(1_000, 1_000, 1_000)])).toBe(1);
    expect(forecastAccuracy([])).toBe(0);
  });
  it("weights bigger markets more", () => {
    // 50% off on 20,000 units and spot on 200 units: close to 50%.
    const acc = forecastAccuracy([row(10_000, 20_000, 10_000), row(200, 200, 200)]);
    expect(acc).toBeGreaterThan(0.5);
    expect(acc).toBeLessThan(0.52);
  });
  it("uses the same number in results that the score uses", () => {
    const { out, id } = play(2, () => {});
    const rep = out[2].reports[id];
    expect(rep.forecastAccuracy).toBeCloseTo(forecastAccuracy(rep.supply), 10);
  });
});

describe("F9: hard price ceiling", () => {
  it("has no demand at or above the ceiling, and some just below it, in every segment and region", () => {
    for (const s of SEGMENTS)
      for (const r of regionIds) {
        const max = maxPrice(s.id, r);
        expect(priceFactor(s.id, r, max * 0.97)).toBeGreaterThan(0);
        expect(priceFactor(s.id, r, max)).toBe(0);
        expect(priceFactor(s.id, r, max * 1.5)).toBe(0);
      }
  });
  it("sells nothing when a product is priced above its ceiling", () => {
    const { out, id } = play(1, (d, r) => {
      if (r === 1) for (const pid of Object.keys(d.plan)) for (const c of Object.values(d.plan[pid])) if (c) c.price = 5_000;
    });
    expect(out[1].reports[id].supply.reduce((a, y) => a + y.sold, 0)).toBe(0);
  });
});
