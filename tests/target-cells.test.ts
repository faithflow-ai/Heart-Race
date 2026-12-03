import { describe, expect, it } from "vitest";
import { aiDecide } from "../src/sim/ai";
import { makeAiFirms, runRound } from "../src/sim/run";
import { cellKey } from "../src/sim/cells";
import { MARKET_REACH_POWER } from "../src/sim/config";
import { ENTRANT_ID, marketView } from "../src/lib/market";
import type { FirmDecision, RoundResult } from "../src/sim/types";
import { checkOp } from "../src/lib/validate";
import { emptyDecision } from "../src/sim/product";

function play(upTo: number, tweak: (d: FirmDecision, round: number) => void, seed = 5) {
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
  return { out, id: me.id, firms };
}

/** The share a firm won in one segment and region, straight from the reports. */
/** Market = buyer-weighted share in the target cells x reach factor (buyers in those cells / all buyers) ^ 0.4. */
function expectMarket(res: RoundResult, id: string, ws: number, w: number) {
  const all = Object.values(res.market.demand).reduce((a, byR) => a + Object.values(byR).reduce((x, y) => x + y, 0), 0);
  const sc = res.scores[id];
  expect(sc.targetShare!).toBeCloseTo(ws / w, 6);
  expect(sc.reachBuyers!).toBeCloseTo(w / all, 6);
  expect(sc.raw.market).toBeCloseTo((ws / w) * Math.pow(w / all, MARKET_REACH_POWER), 6);
  expect(sc.reach!).toBeLessThan(1);
}

function shareIn(res: RoundResult, id: string, s: string, r: string) {
  let mine = 0, all = 0;
  for (const [fid, rep] of Object.entries(res.reports))
    for (const x of rep.rows) if (x.segment === s && x.region === r) { all += x.units; if (fid === id) mine += x.units; }
  const rv = res.market.rival;
  if (rv && rv.segment === s) all += rv.byRegion?.[r as "na"] ?? 0;
  return all ? mine / all : 0;
}

describe("Target cells", () => {
  it("scores Market as the buyer-weighted share in the ticked cells only", () => {
    let cells: string[] = [];
    const g = play(1, (d, r) => {
      if (r === 1) {
        const regs = (Object.keys(d.regions) as (keyof typeof d.regions)[]).filter((x) => d.regions[x].enter);
        cells = [cellKey(d.strategy.targetSegments[0], regs[0])];
        d.strategy.targetCells = cells;
      }
    });
    const res = g.out[1];
    const sc = res.scores[g.id];
    const [s, r] = cells[0].split("_");
    expect(sc.targetShare!).toBeCloseTo(shareIn(res, g.id, s, r), 6);
    expect(sc.raw.market).toBeCloseTo(sc.targetShare! * sc.reach!, 9);
    expect(sc.cellShare?.[cells[0]]).toBeCloseTo(shareIn(res, g.id, s, r), 6);
  });

  it("weights cells by their buyers", () => {
    let cells: string[] = [];
    const g = play(1, (d, r) => {
      if (r === 1) {
        const regs = (Object.keys(d.regions) as (keyof typeof d.regions)[]).filter((x) => d.regions[x].enter);
        cells = regs.slice(0, 2).map((x) => cellKey(d.strategy.targetSegments[0], x));
        d.strategy.targetCells = cells;
      }
    });
    const res = g.out[1];
    let w = 0, ws = 0;
    for (const k of cells) {
      const [s, r] = k.split("_") as ["budget", "na"];
      const b = res.market.demand[s][r];
      w += b;
      ws += b * shareIn(res, g.id, s, r);
    }
    expectMarket(res, g.id, ws, w);
  });

  it("keeps older decisions (no ticked cells) on target segments x target regions", () => {
    const g = play(1, (d, r) => {
      if (r === 1) d.strategy.targetRegions = (Object.keys(d.regions) as (keyof typeof d.regions)[]).filter((x) => d.regions[x].enter).slice(0, 1);
    });
    const res = g.out[1];
    const d = res.decisions[g.id];
    let w = 0, ws = 0;
    for (const s of d.strategy.targetSegments)
      for (const r of d.strategy.targetRegions) {
        w += res.market.demand[s][r];
        ws += res.market.demand[s][r] * shareIn(res, g.id, s, r);
      }
    expectMarket(res, g.id, ws, w);
  });

  it("writes one share goal row per ticked cell", () => {
    let cells: string[] = [];
    const g = play(1, (d, r) => {
      if (r === 1) {
        const regs = (Object.keys(d.regions) as (keyof typeof d.regions)[]).filter((x) => d.regions[x].enter);
        cells = [cellKey(d.strategy.targetSegments[0], regs[0])];
        d.strategy.targetCells = cells;
        d.goals.cellShare = { [cells[0]]: 12 };
      }
    });
    const rows = g.out[1].reports[g.id].goals.filter((x) => x.key.startsWith("share:"));
    expect(rows).toHaveLength(1);
    expect(rows[0].goal).toBe(12);
    expect(rows[0].key).toBe(`share:${cells[0]}`);
  });

  it("refuses unknown cells", () => {
    const ctx = { round: 1, data: emptyDecision(), committed: new Set<string>() };
    expect(() => checkOp({ path: "strategy.targetCells", op: "set", value: ["budget_mars"] }, ctx)).toThrow();
    expect(() => checkOp({ path: "goals.cellShare.budget_mars", op: "set", value: 5 }, ctx)).toThrow();
    expect(() => checkOp({ path: "strategy.targetCells", op: "set", value: ["budget_na", "older_eu"] }, ctx)).not.toThrow();
  });
});

describe("Market view", () => {
  it("adds up to 100% in every cell and matches the reports", () => {
    const g = play(5, () => {});
    const res = g.out[5];
    const firms = g.firms.map((f) => ({ id: f.id, name: f.name, is_ai: f.isAi, slot: f.slot }));
    const v = marketView(res, g.out[4], firms);
    for (const [k, cell] of Object.entries(v.cells)) {
      if (!cell.entries.length) continue;
      const sum = cell.entries.reduce((a, e) => a + e.share, 0);
      expect(sum, k).toBeCloseTo(1, 2);
      expect(cell.entries[0].rank).toBe(1);
    }
    const me = v.cells["budget_na"].entries.find((e) => e.id === g.id);
    if (me) expect(me.share).toBeCloseTo(shareIn(res, g.id, "budget", "na"), 2);
    expect(v.standings).toHaveLength(8);
    expect(v.financials).toHaveLength(8);
  });

  it("shows the market-event entrant by region when it sells", () => {
    const g = play(5, () => {});
    const res = g.out[5];
    const rv = res.market.rival;
    if (!rv) return; // no entrant in this seed
    const v = marketView(res, null, g.firms.map((f) => ({ id: f.id, name: f.name, is_ai: f.isAi, slot: f.slot })));
    expect(v.firms.some((f) => f.id === ENTRANT_ID && f.entrant)).toBe(true);
    const all = v.cells[`${rv.segment}_all`].entries.find((e) => e.id === ENTRANT_ID);
    expect(all?.units).toBe(rv.units);
    const byReg = Object.values(rv.byRegion ?? {}).reduce((a, b) => a + (b ?? 0), 0);
    expect(Math.abs(byReg - rv.units)).toBeLessThanOrEqual(4);
  });
});

describe("Scorecard rules 1.1", () => {
  it("uses the new default weights and records them on each score", () => {
    const g = play(1, () => {});
    const sc = g.out[1].scores[g.id];
    expect(sc.weights).toEqual({ market: 0.3, customer: 0.15, financial: 0.3, channel: 0.15, goals: 0.1 });
    const total = (Object.keys(sc.weights!) as (keyof typeof sc.weights)[]).reduce((a, k) => a + sc.weights![k] * sc.points[k], 0);
    expect(sc.total).toBeCloseTo(total, 0);
  });
});
