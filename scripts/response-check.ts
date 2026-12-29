/**
 * Before and after for computer teams that answer student teams (rules 1.3).
 * Plays the same seasons twice: with the answers, and without them.
 * Run: npm run response-check [seasons] [parts, any of 2 4 6 (student teams in the class) and M (one team's move)]
 */
import { aiDecide } from "../src/sim/ai";
import { DEFAULT_SETTINGS, ROUNDS, type AiStyle, type SegmentId } from "../src/sim/config";
import { seasonScore } from "../src/sim/grading";
import { mulberry32 } from "../src/sim/rng";
import { DEFAULT_AI_LEVEL_BY_ROUND, makeAiFirms, runRound } from "../src/sim/run";
import type { FirmDecision, FirmMeta, RoundResult } from "../src/sim/types";

const N = Number(process.argv[2] ?? 200);
const PARTS = process.argv[3] ?? "246M";
const SEGS: SegmentId[] = ["budget", "wellness", "older", "fitness", "business"];
const STYLES: AiStyle[] = ["premium", "lowcost", "follower"];
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const pc = (x: number, d = 0) => (100 * x).toFixed(d) + "%";
const millions = (x: number) => "$" + (x / 1e6).toFixed(2) + "M";

/** What the first student team does on purpose from the given round, on top of its normal play. */
type Move = "none" | "cut";
const MOVE_ROUND = 3;

function season(seed: number, students: number, answers: boolean, move: Move, answersFrom = 0) {
  const rng = mulberry32(seed * 977);
  const firms: FirmMeta[] = Array.from({ length: students }, (_, i) => {
    const a = SEGS[Math.floor(rng() * 5)];
    const b = SEGS.filter((x) => x !== a)[Math.floor(rng() * 4)];
    return { id: "s" + i, name: "S" + i, isAi: false, aiLevel: 5 + Math.floor(rng() * 4), aiStyle: STYLES[Math.floor(rng() * 3)], slot: i, targets: [a, b] };
  });
  firms.push(...makeAiFirms(8 - students, students));
  const slip = mulberry32(seed * 13 + 7);
  let prev: RoundResult | null = null;
  const results: RoundResult[] = [];
  for (let r = 0; r <= ROUNDS.final; r++) {
    for (const f of firms) if (f.isAi) f.aiLevel = DEFAULT_AI_LEVEL_BY_ROUND[r];
    const studentDecisions: Record<string, FirmDecision | null> = {};
    for (const f of firms.filter((x) => !x.isAi)) {
      const d = aiDecide(f, { round: r, seed, state: prev?.state ?? null, prevResult: prev, firms, settings: DEFAULT_SETTINGS });
      const focal = f.id === "s0" && move !== "none";
      for (const regs of Object.values(d.plan))
        for (const c of Object.values(regs)) {
          // Student teams plan unevenly: prices and production drift around a sensible plan.
          c.price = Math.round(c.price * (1 + (slip() * 2 - 1) * 0.08)) - 0.01;
          c.production = Math.round(c.production * (1 + (slip() * 2 - 1) * 0.2));
          if (!focal) continue;
          if (r === MOVE_ROUND && move === "cut") {
            c.price = Math.round(c.price * 0.88) - 0.01;
            c.production = Math.round(c.production * 1.25);
            c.forecast = Math.round(c.forecast * 1.25);
          }
        }
      studentDecisions[f.id] = d;
    }
    prev = runRound({ round: r, seed, firms, prevResult: prev, studentDecisions, settings: DEFAULT_SETTINGS });
    if (!answers || r < answersFrom) prev.market.challenges = [];
    results.push(prev);
  }
  const total: Record<string, number> = {};
  for (const f of firms) total[f.id] = seasonScore(Object.fromEntries(results.slice(1).map((x) => [x.round, x.scores[f.id].total]))).total;
  const winner = firms.reduce((a, b) => (total[b.id] > total[a.id] ? b : a));
  return { firms, results, total, winner };
}
type Season = ReturnType<typeof season>;

const profitOf = (s: Season, id: string) => s.results.filter((x) => x.round >= 1).reduce((a, x) => a + x.reports[id].pnl.operatingProfit, 0);

console.log("BALANCE, " + N + " seasons per line, market events on, normal difficulty ramp");
for (const students of [2, 4, 6].filter((x) => PARTS.includes(String(x))))
  for (const answers of [false, true]) {
    const runs = Array.from({ length: N }, (_, i) => season(i + 1, students, answers, "none"));
    const wins = (f: (x: FirmMeta) => boolean) => runs.filter((r) => f(r.winner)).length / N;
    const per = (f: (x: FirmMeta) => boolean, v: (r: Season, x: FirmMeta) => number) => mean(runs.flatMap((r) => r.firms.filter(f).map((x) => v(r, x))));
    const list = runs.flatMap((r) => r.results.flatMap((x) => Object.values(x.decisions).flatMap((d) => (d.answer ? [d.answer] : []))));
    const style = (ai: boolean) =>
      STYLES.map((s) => {
        const is = (x: FirmMeta) => x.isAi === ai && x.aiStyle === s;
        return s + " " + pc(wins(is)) + " (fair " + pc(mean(runs.map((r) => r.firms.filter(is).length / 8))) + ")";
      }).join(", ");
    const seg = SEGS.map((g) => g + " " + pc(per((x) => !x.isAi && x.targets!.includes(g), (r, x) => (r.winner.id === x.id ? 1 : 0)))).join(", ");
    const isAi = (x: FirmMeta) => x.isAi;
    const isStudent = (x: FirmMeta) => !x.isAi;
    const score = (r: Season, x: FirmMeta) => r.total[x.id];
    const profit = (r: Season, x: FirmMeta) => profitOf(r, x.id);
    console.log("\n" + students + " student teams + " + (8 - students) + " computer teams, answers " + (answers ? "ON" : "OFF"));
    console.log("  a computer team wins " + pc(wins(isAi)) + " (fair " + pc((8 - students) / 8) + ")");
    console.log("  score: students " + per(isStudent, score).toFixed(1) + ", computer " + per(isAi, score).toFixed(1) + "; profit: students " + millions(per(isStudent, profit)) + ", computer " + millions(per(isAi, profit)));
    console.log("  computer wins by style: " + style(true));
    console.log("  student wins by style: " + style(false));
    console.log("  student win rate by target group: " + seg);
    console.log("  answers per season: " + ["price", "promotion", "attack"].map((k) => k + " " + (list.filter((a) => a.kind === k).length / N).toFixed(1)).join(", "));
  }

if (PARTS.includes("M")) {
  // Everything is identical through Round 3; only Round 4 differs, so the gap is the effect of the answers alone.
  console.log("\nONE TEAM CUTS ITS PRICES 12% in Round 3 (4 student + 4 computer teams, " + N + " seasons). Its buyers in Round 4, against the same season with no cut,");
  console.log("in the segments and regions where a computer team answered.");
  const rows: { kind: string; without: number; withAnswer: number; rivalPrice: number }[] = [];
  for (let i = 1; i <= N; i++) {
    const [none, off, on] = [season(i, 4, false, "none"), season(i, 4, false, "cut"), season(i, 4, true, "cut", 3)];
    const buyers = (s: Season, a: { segment: SegmentId; region: string }) => s.results[4].reports.s0.rows.filter((x) => x.segment === a.segment && x.region === a.region).reduce((t, x) => t + x.demandUnits, 0);
    for (const [id, d] of Object.entries(on.results[4].decisions)) {
      const a = d.answer;
      if (!a || a.firmId !== "s0" || a.cause !== "price" || !buyers(none, a)) continue;
      const price = (s: Season, r: number) => s.results[r].market.pricesByFirm[id].find((x) => x.productId === a.productId && x.region === a.region)!.price;
      rows.push({ kind: a.kind, without: buyers(off, a), withAnswer: buyers(on, a), rivalPrice: price(on, 4) / price(off, 4) - 1 });
      rows[rows.length - 1].without /= buyers(none, a);
      rows[rows.length - 1].withAnswer /= buyers(none, a);
    }
  }
  for (const kind of ["price", "promotion", "attack"]) {
    const z = rows.filter((x) => x.kind === kind);
    if (z.length) console.log("  " + kind.padEnd(10) + " " + z.length + " answers: buyers " + pc(mean(z.map((x) => x.without)) - 1, 1) + " if nobody answers, " + pc(mean(z.map((x) => x.withAnswer)) - 1, 1) + " with the answer; computer team's price against no answer " + pc(mean(z.map((x) => x.rivalPrice)), 1));
  }
}
