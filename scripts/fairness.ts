/** Strategy fairness test (ChatGPT review V1): 40 seasons per setup, slots rotated, events on and off. Run: npx tsx scripts/fairness.ts [seeds] [setups ABCDEF] */
import { aiDecide, designFor } from "../src/sim/ai";
import { processRound } from "../src/sim/engine";
import { DEFAULT_SETTINGS, ROUNDS, type AiStyle, type SegmentId } from "../src/sim/config";
import { mulberry32 } from "../src/sim/rng";
import { seasonScore } from "../src/sim/grading";
import type { FirmDecision, FirmMeta, RoundResult } from "../src/sim/types";

type Arch = "budget" | "premium" | "specialist" | "follower" | "student";
type Media = "default" | "push" | "pull";
interface Player { meta: FirmMeta; arch: Arch; media: Media; spec?: SegmentId; level: number | "ramp"; sloppy: boolean }

const SEGS: SegmentId[] = ["budget", "wellness", "older", "fitness", "business"];
const TGT: Record<Exclude<Arch, "specialist" | "student">, SegmentId[][]> = {
  budget: [["budget", "business"], ["budget", "wellness"], ["business", "budget"]],
  premium: [["fitness", "older"], ["wellness", "fitness"], ["older", "wellness"]],
  follower: [["wellness", "budget"], ["budget", "older"]],
};
const STYLE: Record<Arch, AiStyle> = { budget: "lowcost", premium: "premium", specialist: "premium", follower: "follower", student: "follower" };
const RAMP = [4, 4, 4, 5, 5.5, 6.5, 7, 7.5];

function mkPlayer(i: number, arch: Arch, variant: number, media: Media, level: number | "ramp", rng: () => number, sloppy = false): Player {
  let targets: SegmentId[] | undefined;
  let spec: SegmentId | undefined;
  let style = STYLE[arch];
  if (arch === "specialist") { spec = (["older", "fitness", "business", "wellness"] as SegmentId[])[variant % 4]; targets = [spec]; }
  else if (arch === "student") {
    const a = SEGS[Math.floor(rng() * 5)]; let b = SEGS[Math.floor(rng() * 5)]; while (b === a) b = SEGS[Math.floor(rng() * 5)];
    targets = [a, b]; style = (["premium", "lowcost", "follower"] as AiStyle[])[Math.floor(rng() * 3)];
  } else { const opts = TGT[arch]; targets = opts[variant % opts.length]; }
  return { meta: { id: `f${i}`, name: `F${i}`, isAi: false, aiLevel: 7, aiStyle: style, slot: i, targets }, arch, media, spec, level, sloppy };
}

function decide(p: Player, round: number, seed: number, prev: RoundResult | null, firms: FirmMeta[], settings: typeof DEFAULT_SETTINGS, rng: () => number): FirmDecision | null {
  p.meta.aiLevel = p.level === "ramp" ? RAMP[round] : p.level;
  if (p.sloppy && round >= 2 && rng() < 0.15) return null; // missed a round: carries forward
  const d = aiDecide(p.meta, { round, seed, state: prev?.state ?? null, prevResult: prev, firms, settings });
  if (p.arch === "specialist" && p.spec) {
    if (round === 0 && d.products.length >= 1) {
      // A good/better ladder inside the one segment: second product is a cheaper build for the same buyers.
      const n = () => 0;
      const lo = designFor(p.spec, "p2", `${p.meta.name} Lite`, 0.7, n, "lowcost");
      lo.briefSent = true; lo.commission = true;
      d.products = [d.products[0], lo];
    }
    d.products = d.products.filter((x) => x.targetSegment === p.spec);
  }
  if (p.sloppy && round >= 1) {
    for (const pid of Object.keys(d.plan)) for (const r of Object.keys(d.plan[pid])) {
      const c = (d.plan[pid] as any)[r];
      const e = 1 + (rng() * 2 - 1) * 0.35;
      c.production = Math.max(0, Math.round(c.production * e));
      c.price = Math.max(29, Math.round(c.price * (1 + (rng() * 2 - 1) * 0.12)) - 0.01);
    }
  }
  if (p.media !== "default" && round >= 1) {
    const trade = p.media === "push" ? 0.6 : 0.05;
    for (const pid of Object.keys(d.plan)) for (const r of Object.keys(d.plan[pid])) {
      const c = (d.plan[pid] as any)[r];
      const m = c.media; if (!m) continue;
      const tot = m.digital + m.search + m.traditional + m.trade; const ads = m.digital + m.search + m.traditional || 1;
      const k = (tot * (1 - trade)) / ads;
      c.media = { digital: Math.round(m.digital * k), search: Math.round(m.search * k), traditional: Math.round(m.traditional * k), trade: Math.round(tot * trade) };
      c.promotion = c.media.digital + c.media.search + c.media.traditional + c.media.trade;
    }
  }
  return d;
}

interface Out { unitsRank: number; bonusRank: number; spec?: string; alt: number; altRank: number; profitRank: number; arch: Arch; media: Media; slot: number; season: number; finalScore: number; seasonRank: number; finalRank: number; rankR3: number; profit: number; cash: number; pts: Record<string, number>; units: number; rev: number; avgPrice: number }

function play(players: Player[], seed: number, eventsOn: boolean): Out[] {
  const settings = { ...DEFAULT_SETTINGS, events: eventsOn ? {} : { chip: null, rival: null, tariff: null } };
  const firms = players.map((p) => p.meta);
  const rng = mulberry32(seed * 13 + 7);
  let prev: RoundResult | null = null;
  const season: Record<string, number> = {}, profit: Record<string, number> = {}, pts: Record<string, Record<string, number>> = {}, units: Record<string, number> = {}, rev: Record<string, number> = {}, gross: Record<string, number> = {};
  let r3: Record<string, number> = {};
  const alt: Record<string, number> = {};
  const per: Record<string, Record<number, number>> = {};
  for (let r = 0; r <= ROUNDS.final; r++) {
    const decisions: Record<string, FirmDecision | null> = {};
    for (const p of players) decisions[p.meta.id] = decide(p, r, seed, prev, firms, settings, rng);
    prev = processRound({ round: r, seed, firms, prevState: prev?.state ?? null, prevResult: prev, decisions, settings });
    if (r === 0) continue;
    for (const p of players) {
      const id = p.meta.id, s = prev.scores[id], rep = prev.reports[id];
      season[id] = (season[id] ?? 0) + ROUNDS.gradeWeights[r] * s.total;
      (per[id] ??= {})[r] = s.total;
      profit[id] = (profit[id] ?? 0) + rep.pnl.operatingProfit;
      if (r >= 1) {
        pts[id] ??= {};
        for (const [k, v] of Object.entries(s.points)) pts[id][k] = (pts[id][k] ?? 0) + (ROUNDS.gradeWeights[r] * v);
        const u = Object.values(rep.byProduct).reduce((a, x) => a + x.units, 0);
        units[id] = (units[id] ?? 0) + u; rev[id] = (rev[id] ?? 0) + rep.pnl.revenue; gross[id] = (gross[id] ?? 0) + rep.pnl.grossSales;
      }
    }
    {
      // Alternative scoring: Market = half share of declared targets, half share of all units sold in the category.
      const ubs = prev.market.unitsByFirmSegment as Record<string, Partial<Record<string, number>>>;
      const tot = Object.values(ubs).reduce((a: number, m) => a + Object.values(m ?? {}).reduce((x: number, y) => x + (y ?? 0), 0), 0) || 1;
      const mraw: Record<string, number> = {};
      for (const p of players) {
        const id = p.meta.id; const mine = Object.values(ubs[id] ?? {}).reduce((x: number, y) => x + (y ?? 0), 0);
        mraw[id] = 0.5 * prev.scores[id].raw.market + 0.5 * (mine / tot);
      }
      const best = Math.max(...Object.values(mraw));
      for (const p of players) {
        const id = p.meta.id, sc = prev.scores[id];
        const t = sc.total - 0.3 * sc.points.market + 0.3 * (best > 0 ? (mraw[id] / best) * 100 : 0);
        alt[id] = (alt[id] ?? 0) + ROUNDS.gradeWeights[r] * t;
      }
    }
    if (r === 3) r3 = { ...season };
  }
  const rankOf = (m: Record<string, number>) => { const o = Object.keys(m).sort((a, b) => m[b] - m[a]); return (id: string) => o.indexOf(id) + 1; };
  const bon: Record<string, number> = Object.fromEntries(players.map((p) => [p.meta.id, seasonScore(per[p.meta.id]).total]));
  const br = rankOf(bon);
  const ur = rankOf(units); const sr = rankOf(season), r3r = rankOf(r3), ar = rankOf(alt), pr = rankOf(profit);
  return players.map((p) => ({
    unitsRank: ur(p.meta.id), bonusRank: br(p.meta.id), spec: p.spec, alt: alt[p.meta.id], altRank: ar(p.meta.id), profitRank: pr(p.meta.id), arch: p.arch, media: p.media, slot: p.meta.slot, season: season[p.meta.id], finalScore: prev!.scores[p.meta.id].total,
    seasonRank: sr(p.meta.id), finalRank: prev!.scores[p.meta.id].rank, rankR3: r3r(p.meta.id), profit: profit[p.meta.id],
    cash: prev!.state.firms[p.meta.id].capital, pts: pts[p.meta.id], units: units[p.meta.id], rev: rev[p.meta.id], avgPrice: gross[p.meta.id] / Math.max(1, units[p.meta.id]),
  }));
}

function summarize(title: string, rows: Out[], key: "arch" | "media", games: number) {
  const groups: Record<string, Out[]> = {};
  for (const o of rows) (groups[o[key]] ??= []).push(o);
  console.log(`\n### ${title}  (${games} games)`);
  console.log("group       firms  win%  top3%  last%  avgRank  season  finalRnd  profit$M  cash$M  avgPrice | mkt cust fin chan goal");
  for (const [g, os] of Object.entries(groups)) {
    const n = os.length, wins = os.filter((o) => o.seasonRank === 1).length;
    const avg = (f: (o: Out) => number) => os.reduce((a, o) => a + f(o), 0) / n;
    const pk = (k: string) => avg((o) => o.pts?.[k] ?? 0).toFixed(1).padStart(4);
    console.log(`${g.padEnd(11)} ${String(n).padStart(5)} ${(100 * wins / games).toFixed(0).padStart(5)} fair=${((wins / n) * 8).toFixed(2)} ${(100 * os.filter((o) => o.seasonRank <= 3).length / n).toFixed(0).padStart(6)} ${(100 * os.filter((o) => o.seasonRank === 8).length / n).toFixed(0).padStart(6)} ${avg((o) => o.seasonRank).toFixed(2).padStart(8)} ${avg((o) => o.season).toFixed(1).padStart(7)} ${avg((o) => o.finalScore).toFixed(1).padStart(9)} ${(avg((o) => o.profit) / 1e6).toFixed(2).padStart(9)} ${(avg((o) => o.cash) / 1e6).toFixed(2).padStart(7)} ${avg((o) => o.avgPrice).toFixed(0).padStart(9)} | ${pk("market")} ${pk("customer")} ${pk("financial")} ${pk("channel")} ${pk("goals")}`);
  }
  console.log("  wins under other yardsticks: " + Object.entries(groups).map(([g, os]) => `${g} profit-only ${(100 * os.filter((o) => o.profitRank === 1).length / games).toFixed(0)}%, alt-market ${(100 * os.filter((o) => o.altRank === 1).length / games).toFixed(0)}%`).join("; "));
  { const w = rows.filter((o) => o.seasonRank === 1); const pc = (f: (o: Out) => boolean) => (100 * w.filter(f).length / Math.max(1, w.length)).toFixed(0);
    console.log(`  WINNER CHECK: winner #1 in total units ${pc((o) => o.unitsRank === 1)}%, top3 units ${pc((o) => o.unitsRank <= 3)}%; #1 profit ${pc((o) => o.profitRank === 1)}%, top3 profit ${pc((o) => o.profitRank <= 3)}%; top3 in both ${pc((o) => o.unitsRank <= 3 && o.profitRank <= 3)}%; winner with a season loss ${pc((o) => o.profit < 0)}%; avg winner profit M ${(w.reduce((a, o) => a + o.profit, 0) / Math.max(1, w.length) / 1e6).toFixed(1)}`); }
  const sp = rows.filter((o) => o.spec);
  if (sp.length) { const by: Record<string, Out[]> = {}; for (const o of sp) (by[o.spec!] ??= []).push(o); console.log("  specialist by segment: " + Object.entries(by).map(([k, os]) => `${k} win ${os.filter((o) => o.seasonRank === 1).length}/${os.length} avgRank ${(os.reduce((a, o) => a + o.seasonRank, 0) / os.length).toFixed(1)}`).join("; ")); }
  const trailing = rows.filter((o) => o.rankR3 >= 6), rec = trailing.filter((o) => o.seasonRank <= 3);
  console.log(`  with most-improved bonus: ${rec.length} -> ${trailing.filter((o) => o.bonusRank <= 3).length}/${trailing.length} trailing firms reach top 3; winners changed in ${Object.values(groups).flat().filter((o) => (o.seasonRank === 1) !== (o.bonusRank === 1)).length / 2} of ${games} games; ` + Object.entries(groups).map(([g, os]) => `${g} wins ${(100 * os.filter((o) => o.bonusRank === 1).length / games).toFixed(0)}%`).join(", "));
  console.log(`recovery: ${rec.length}/${trailing.length} firms in 6th-8th after R3 finished top 3 (${(100 * rec.length / Math.max(1, trailing.length)).toFixed(0)}%); ${trailing.filter((o) => o.finalRank <= 3).length} were top 3 in the Final round itself`);
}

const SEEDS = Number(process.argv[2] ?? 40);
const want = process.argv[3] ?? "ABC";
for (const eventsOn of [true, false]) {
  const tag = eventsOn ? "events ON" : "events OFF";
  if (want.includes("A")) {
    // A: head to head, 2 each of budget/premium/specialist/follower, all level 7, slots rotate.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 101);
      const base: Arch[] = ["budget", "premium", "specialist", "follower", "budget", "premium", "specialist", "follower"];
      const order = base.map((_, i) => base[(i + s) % 8]);
      const seen: Record<string, number> = {};
      const players = order.map((a, i) => { const v = (seen[a] = (seen[a] ?? -1) + 1) + s; return mkPlayer(i, a, v, "default", 7, rng); });
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`A. Four styles head to head, level 7 (${tag})`, rows, "arch", SEEDS);
  }
  if (want.includes("F")) {
    // F: what if half the class goes specialist? 4 specialists, 2 budget, 2 premium.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 11);
      const base: Arch[] = ["specialist", "specialist", "specialist", "specialist", "budget", "budget", "premium", "premium"];
      const counts: Record<string, number> = {};
      const order = base.map((_, i) => base[(i + s) % 8]);
      const players = order.map((a, i) => mkPlayer(i, a, (counts[a] = (counts[a] ?? -1) + 1) + s, "default", 7, rng));
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`F. Half the class goes specialist (${tag})`, rows, "arch", SEEDS);
  }
  if (want.includes("E")) {
    // E: today's AI line-up (premium, low-cost, follower in turn) on the normal difficulty ramp, slots rotated. Mirrors ChatGPT's check.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 7);
      const cyc: Arch[] = ["premium", "budget", "follower"];
      const players = Array.from({ length: 8 }, (_, i) => mkPlayer(i, cyc[(i + s) % 3], i + s, "default", "ramp", rng));
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`E. Today's AI line-up on the normal ramp (${tag})`, rows, "arch", SEEDS);
  }
  if (want.includes("D")) {
    // D: no specialists: budget vs premium vs follower, 3/3/2, rotating.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 53);
      const base: Arch[] = ["budget", "premium", "follower", "budget", "premium", "follower", "budget", "premium"];
      const counts: Record<string, number> = {};
      const order = base.map((_, i) => base[(i + s) % 8]);
      const players = order.map((a, i) => mkPlayer(i, a, (counts[a] = (counts[a] ?? -1) + 1) + s, "default", 7, rng));
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`D. No specialists: budget vs premium vs follower (${tag})`, rows, "arch", SEEDS);
  }
  if (want.includes("B")) {
    // B: a realistic class: 6 student-like teams (uneven play) + 2 AI rivals on the normal ramp.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 977);
      const aiA: Arch[] = ["budget", "premium", "specialist", "follower"];
      const players: Player[] = [];
      for (let i = 0; i < 8; i++) {
        const slot = (i + s) % 8;
        if (i < 6) players.push(mkPlayer(slot, "student", 0, "default", 5 + Math.floor(rng() * 4), rng, true));
        else players.push(mkPlayer(slot, aiA[(s + i) % 4], s, "default", "ramp", rng));
      }
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`B. Class of 6 student-like teams + 2 AI rivals (${tag})`, rows, "arch", SEEDS);
  }
  if (want.includes("C")) {
    // C: push vs pull. Same style mix; media split assigned by rotation.
    const rows: Out[] = [];
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s * 31);
      const arches: Arch[] = ["budget", "premium", "follower", "budget", "premium", "follower", "specialist", "specialist"];
      const medias: Media[] = ["push", "pull", "default", "pull", "default", "push", "push", "pull"];
      const players = arches.map((a, i) => mkPlayer(i, a, i + s, medias[(i + s) % 8], 7, rng));
      rows.push(...play(players, s, eventsOn));
    }
    summarize(`C. Push-heavy (60% trade) vs pull-heavy (5% trade) vs normal (${tag})`, rows, "media", SEEDS);
  }
}
