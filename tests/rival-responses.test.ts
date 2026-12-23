import { describe, expect, it } from "vitest";
import { aiDecide } from "../src/sim/ai";
import { DEFAULT_SETTINGS } from "../src/sim/config";
import { RIVAL_RESPONSE, answersTo, findChallenges, headToHead, planAnswers, rivalMoves } from "../src/sim/responses";
import { makeAiFirms, runRound } from "../src/sim/run";
import type { FirmDecision, FirmMeta, RoundResult } from "../src/sim/types";

const NO_EVENTS = { ...DEFAULT_SETTINGS, events: { chip: null, rival: null, tariff: null } };
type Tweak = (d: FirmDecision, round: number) => void;

/** Two student teams (played by the decision script) and 6 computer teams. */
function play(rounds: number, seed: number, tweak: Tweak = () => {}) {
  const firms: FirmMeta[] = [
    { id: "s0", name: "Student 0", isAi: false, aiLevel: 7, aiStyle: "follower", slot: 0, targets: ["wellness", "budget"] },
    { id: "s1", name: "Student 1", isAi: false, aiLevel: 7, aiStyle: "premium", slot: 1, targets: ["older", "fitness"] },
    ...makeAiFirms(6, 2),
  ];
  const results: RoundResult[] = [];
  for (let round = 0; round <= rounds; round++) {
    const prevResult = results[round - 1] ?? null;
    const studentDecisions: Record<string, FirmDecision> = {};
    for (const f of firms.filter((x) => !x.isAi)) {
      studentDecisions[f.id] = aiDecide(f, { round, seed, state: prevResult?.state ?? null, prevResult, firms, settings: NO_EVENTS });
      if (f.id === "s0") tweak(studentDecisions[f.id], round);
    }
    results.push(runRound({ round, seed, firms, prevResult, studentDecisions, settings: NO_EVENTS }));
  }
  return { firms, results };
}

const scale = (k: number, at: number): Tweak => (d, round) => {
  if (round === at) for (const regs of Object.values(d.plan)) for (const c of Object.values(regs)) c.price = Math.round(c.price * k) - 0.01;
};
const seeds = [1, 2, 3, 4, 5, 6];
const priceOf = (res: RoundResult, id: string, pid: string, r: string) => res.market.pricesByFirm[id].find((x) => x.productId === pid && x.region === r)!.price;

describe("computer teams answer student teams (rules 1.3)", () => {
  it("answers a price cut one round later, never in the same round", () => {
    let matched = 0;
    for (const seed of seeds) {
      const plain = play(4, seed);
      const cut = play(4, seed, scale(0.85, 3));
      // The round of the cut: computer teams decide exactly as they would have without it.
      for (const f of plain.firms.filter((x) => x.isAi)) expect(cut.results[3].decisions[f.id]).toEqual(plain.results[3].decisions[f.id]);
      for (const [id, d] of Object.entries(cut.results[4].decisions)) {
        if (d.answer?.kind !== "price") continue;
        const { productId, region } = d.answer;
        const now = priceOf(cut.results[4], id, productId, region);
        const before = priceOf(cut.results[3], id, productId, region);
        expect(now).toBeGreaterThanOrEqual(before * (1 - RIVAL_RESPONSE.maxCut) * 0.93 - 1);
        if (now < before) matched++;
      }
    }
    expect(matched).toBeGreaterThan(0);
  });

  it("at most two computer teams answer the same student team, and only student teams are answered", () => {
    for (const seed of seeds) {
      const { firms, results } = play(7, seed, scale(0.85, 3));
      for (const res of results) {
        const per: Record<string, number> = {};
        for (const [id, d] of Object.entries(res.decisions)) {
          if (!d.answer) continue;
          expect(firms.find((f) => f.id === id)!.isAi).toBe(true);
          expect(firms.find((f) => f.id === d.answer!.firmId)!.isAi).toBe(false);
          per[d.answer.firmId] = (per[d.answer.firmId] ?? 0) + 1;
        }
        for (const n of Object.values(per)) expect(n).toBeLessThanOrEqual(2);
      }
    }
  });

  it("premium computer teams hold their price; they answer with promotion", () => {
    for (const seed of seeds) {
      const { firms, results } = play(7, seed, scale(0.85, 3));
      for (const res of results) for (const f of firms.filter((x) => x.isAi && x.aiStyle === "premium")) expect(res.decisions[f.id].answer?.kind).not.toBe("price");
    }
  });

  it("a matched price goes back up after the student team's price does", () => {
    let recovered = 0;
    for (const seed of seeds) {
      const { results } = play(7, seed, (d, r) => { scale(0.85, 3)(d, r); scale(1.25, 5)(d, r); });
      for (const [id, d] of Object.entries(results[4].decisions)) {
        const a = d.answer;
        if (a?.kind !== "price" || a.firmId !== "s0" || !d.matched) continue;
        if (priceOf(results[6], id, a.productId, a.region) > priceOf(results[4], id, a.productId, a.region)) recovered++;
      }
    }
    expect(recovered).toBeGreaterThan(0);
  });

  it("presses only the answered team, only where the answer is, and never past the limit", () => {
    const answer = { firmId: "s0", cause: "growth" as const, segment: "wellness" as const, region: "eu" as const, productId: "p1" };
    const k = headToHead({ a: { answer: { ...answer, kind: "attack" } } as FirmDecision, b: { answer: { ...answer, kind: "promotion" } } as FirmDecision });
    expect(Object.keys(k)).toEqual(["s0|wellness|eu"]);
    expect(k["s0|wellness|eu"]).toBeLessThan(1);
    expect(k["s0|wellness|eu"]).toBeGreaterThanOrEqual(RIVAL_RESPONSE.headToHead.minAppeal);
  });

  it("does nothing in a class with no computer teams, in Round 1, or with results saved before rules 1.3", () => {
    const { firms, results } = play(3, 1);
    expect(findChallenges(results[1], results[0], firms)).toEqual([]);
    expect(findChallenges(results[3], results[2], firms.map((f) => ({ ...f, isAi: false })))).toEqual([]);
    expect(planAnswers({ ...results[2], market: { ...results[2].market, challenges: undefined } }, firms)).toEqual({});
  });

  it("tells students what changed, never why or by how much; the instructor sees both", () => {
    let moves = 0;
    let notes = 0;
    for (const seed of seeds) {
      const { firms, results } = play(5, seed, scale(0.85, 3));
      const rows = firms.map((f) => ({ id: f.id, name: f.name, is_ai: f.isAi }));
      for (const m of rivalMoves(results[4], results[3], "s0", rows)) {
        moves++;
        expect(Object.keys(m).sort()).toEqual(["firm", "kind", "product", "regions", "segment"]);
        expect(m.firm).not.toMatch(/^Student/);
      }
      notes += answersTo("s0", Object.fromEntries(results.map((r) => [r.round, r])), Object.fromEntries(rows.map((r) => [r.id, r.name]))).length;
      // A student's own decision and report never carry the computer teams' plans.
      for (const res of results) {
        expect(res.decisions.s0.answer).toBeUndefined();
        expect(res.decisions.s0.matched).toBeUndefined();
      }
    }
    expect(moves).toBeGreaterThan(0);
    expect(notes).toBeGreaterThan(0);
  });
});
