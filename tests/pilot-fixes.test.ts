import { describe, expect, it } from "vitest";
import { maxPrice, priceConcerns } from "../src/sim/engine";
import { newProduct } from "../src/sim/product";
import { QUIZ } from "../src/sim/start";
import type { ShareRow } from "../src/sim/types";
import { aiDecide } from "../src/sim/ai";
import { makeAiFirms, runRound } from "../src/sim/run";
import type { RoundResult } from "../src/sim/types";

const p1 = { ...newProduct("p1", 1), name: "Pulse One", targetSegment: "budget" as const };
const p2 = { ...newProduct("p2", 2), name: "Pulse Pro", targetSegment: "fitness" as const };
const cell = { segment: "budget" as const, region: "na" as const };
const row = (x: Partial<ShareRow>): ShareRow => ({ productId: "p1", segment: "budget", region: "na", fit: 0.8, priceFactor: 1, awareness: 0.5, availability: 0.6, claimFactor: 1, satisfactionFactor: 1, attractiveness: 1, demandUnits: 1000, units: 1000, share: 0.4, price: 100, ...x });

describe("Top concerns: price", () => {
  it("names the product, group and region when nobody will pay the price", () => {
    const c = priceConcerns([p1], [cell], [row({ price: 200, priceFactor: 0, share: 0, units: 0, demandUnits: 0 })], [row({})]);
    expect(c).toHaveLength(1);
    expect(`${c[0].title} ${c[0].detail}`).toMatch(/Pulse One.*Budget.*North America/);
  });
  it("flags a price increase that went with a large loss of share", () => {
    const c = priceConcerns([p1], [cell], [row({ price: 130, priceFactor: 0.7, share: 0.22 })], [row({})]);
    expect(c[0].title).toContain("price increase");
    expect(c[0].detail).toContain("40.0% to 22.0%");
  });
  it("stays quiet when price isn't the cause", () => {
    const quiet = (now: Partial<ShareRow>, prev: Partial<ShareRow> = {}) => expect(priceConcerns([p1], [cell], [row(now)], [row(prev)])).toEqual([]);
    quiet({ price: 130, priceFactor: 0.7, share: 0.38 }); // share held
    quiet({ price: 105, priceFactor: 0.97, share: 0.2 }); // small change in appeal
    quiet({ price: 130, priceFactor: 0.7, share: 0.2, awareness: 0.1 }); // awareness fell more
    quiet({ price: 130, priceFactor: 0.7, share: 0.1, units: 300 }); // sold out
    quiet({ price: 115, priceFactor: 0.88, share: 0.1 }); // price explains little of the loss
    quiet({ priceFactor: 0.7, share: 0.2 }); // the team didn't raise the price
    expect(priceConcerns([p1], [], [row({ priceFactor: 0 })], [])).toEqual([]); // not a target
  });
  it("doesn't warn that a premium product is too dear for a group another product serves", () => {
    const now = [row({}), row({ productId: "p2", price: 400, priceFactor: 0, share: 0 })];
    expect(priceConcerns([p1, p2], [cell], now, now)).toEqual([]);
  });
  it("comes first in a real round and never shows the ceiling", () => {
    const firms = makeAiFirms(8, 0);
    const me = firms[0];
    me.isAi = false;
    let prev: RoundResult | null = null;
    for (let r = 0; r <= 3; r++) {
      const d = aiDecide({ ...me, isAi: true, aiLevel: 6 }, { round: r, seed: 3, state: prev?.state ?? null, prevResult: prev, firms });
      if (r === 3) for (const plan of Object.values(d.plan)) for (const c of Object.values(plan)) if (c) c.price = 5000;
      prev = runRound({ round: r, seed: 3, firms, prevResult: prev, studentDecisions: { [me.id]: d } });
    }
    const rep = prev!.reports[me.id];
    expect(rep.concerns[0].title).toContain("too high");
    const text = JSON.stringify(rep.concerns.filter((c) => c.title.includes("price")));
    for (const x of rep.rows) expect(text).not.toContain(String(Math.round(maxPrice(x.segment, x.region))));
  });
});

describe("Quick check", () => {
  it("has right answers in all three positions, never the same one twice in a row", () => {
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBe(3);
    QUIZ.forEach((q, i) => i && expect(q.answer).not.toBe(QUIZ[i - 1].answer));
    expect(QUIZ.map((q) => q.choices[q.answer])).toEqual([
      "Whatever is saved at the deadline is used",
      "Last round's decisions carry forward",
      "Only the segment-and-region boxes you tick as targets",
      "Next round",
      "Company capital",
    ]);
  });
});
