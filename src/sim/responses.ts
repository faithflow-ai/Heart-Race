/**
 * How computer teams answer student teams (rules 1.3, Victor, Dec 22 2026).
 *
 * After a round is scored, the engine records each "challenge": a student team that won share in a segment and
 * region while a computer team lost it there. In the next round, up to two of the computer teams that lost buyers
 * answer, each in its own style. They only use what a real competitor could see once a round is over: shelf
 * prices, sales, and where rivals advertise. They never see the round students are working on.
 *
 * Only student teams set off an answer. Computer teams don't answer each other, which keeps price wars between
 * them from running on their own.
 *
 * The numbers live on the server (this file is not imported by any page).
 */
import type { AiStyle, RegionId, SegmentId } from "./config";
import { SEGMENT_PROFILES } from "./market";
import { cellPromo } from "./product";
import type { Challenge, FirmDecision, FirmMeta, RivalAnswer, RoundResult, ShareRow } from "./types";

export const RIVAL_RESPONSE = {
  /** A student team's share of the buyers in a segment and region must rise by at least this much (0.05 = 5 points). */
  minGain: 0.05,
  /** After a price cut a smaller gain is enough, because a cut on the shelf is easy to notice. */
  minGainPriceCut: 0.01,
  /** A computer team notices when its own share there falls by at least this much. */
  minLoss: 0.005,
  /** A price drop of at least this much counts as a price cut. */
  priceCut: 0.04,
  /** Promotion there rising by at least this much counts as an advertising push. */
  promoPush: 0.25,
  /** At most this many computer teams answer the same student team in a round. */
  maxPerTeam: 2,
  /** A computer team that answers on price follows this share of the student team's cut: base + bySkill x level / 10. */
  matchBase: 0.5,
  matchBySkill: 0.5,
  /** Most a computer team cuts a price in one round. */
  maxCut: 0.1,
  /** A computer team won't match below its unit cost plus this much, after the partners' share of the price. */
  minMarkup: 0.1,
  /** Promotion weight on the segment and region being defended or attacked. */
  promoWeight: 1.7,
  /** Extra promotion for that answer, from the computer team's own marketing money. */
  promoExtra: 0.05,
  /**
   * Buyers compare the two brands head to head while an answer is in force, so the student team's appeal there is
   * multiplied by: (matched price / usual price) ^ (price sensitivity x priceWeight) for a price match, or
   * 1 - promotion or 1 - attack for the promotion answers. Never below minAppeal in total.
   */
  headToHead: { priceWeight: 0.5, promotion: 0.03, attack: 0.07, minAppeal: 0.75 },
  /** Once the student team's price rises this much (or it leaves), the computer team's price goes back up. */
  priceRecovery: 0.04,
  /** Most a price climbs back in one round. */
  maxRaise: 0.1,
};

type Side = { share: number; row: ShareRow };

/** Each firm's share of the buyers who chose any product in one segment and region (before stockouts), and its lead product. */
function sidesIn(res: RoundResult, s: SegmentId, r: RegionId): Record<string, Side> {
  const out: Record<string, Side> = {};
  let total = 0;
  for (const [id, rep] of Object.entries(res.reports)) {
    const rows = rep.rows.filter((x) => x.segment === s && x.region === r && x.demandUnits > 0);
    if (!rows.length) continue;
    const want = rows.reduce((a, x) => a + x.demandUnits, 0);
    total += want;
    out[id] = { share: want, row: rows.reduce((a, b) => (b.demandUnits > a.demandUnits ? b : a)) };
  }
  for (const x of Object.values(out)) x.share /= total;
  return out;
}

/** Student teams that took buyers from computer teams this round, compared with the round before. */
export function findChallenges(now: Pick<RoundResult, "round" | "reports" | "decisions">, prev: RoundResult | null | undefined, firms: FirmMeta[]): Challenge[] {
  if (!prev || prev.round < 1 || !firms.some((f) => f.isAi)) return [];
  const out: Challenge[] = [];
  const cells = new Map<string, { s: SegmentId; r: RegionId }>();
  for (const rep of Object.values(now.reports)) for (const x of rep.rows) cells.set(`${x.segment}|${x.region}`, { s: x.segment, r: x.region });
  for (const { s, r } of cells.values()) {
    const a = sidesIn(now as RoundResult, s, r);
    const b = sidesIn(prev, s, r);
    const lost = firms
      .filter((f) => f.isAi && b[f.id])
      .map((f) => ({ firmId: f.id, points: b[f.id].share - (a[f.id]?.share ?? 0) }))
      .filter((x) => x.points >= RIVAL_RESPONSE.minLoss);
    if (!lost.length) continue;
    for (const f of firms) {
      const mine = a[f.id];
      if (f.isAi || !mine) continue;
      const gain = mine.share - (b[f.id]?.share ?? 0);
      const pid = mine.row.productId;
      const before = prev.reports[f.id]?.rows.find((x) => x.productId === pid && x.segment === s && x.region === r);
      const promo = (res: Pick<RoundResult, "decisions">) => cellPromo(res.decisions[f.id]?.plan[pid]?.[r]);
      const cause: Challenge["cause"] = !before
        ? "entry"
        : mine.row.price <= before.price * (1 - RIVAL_RESPONSE.priceCut)
          ? "price"
          : promo(now) >= promo(prev) * (1 + RIVAL_RESPONSE.promoPush) && promo(now) > 0
            ? "promotion"
            : "growth";
      if (gain < (cause === "price" ? RIVAL_RESPONSE.minGainPriceCut : RIVAL_RESPONSE.minGain)) continue;
      out.push({ firmId: f.id, productId: pid, segment: s, region: r, cause, price: mine.row.price, priceBefore: before?.price ?? null, gain, lost });
    }
  }
  return out;
}

/** The segment and region where a team earned the most from buyers last round. */
export function bestCell(res: RoundResult, firmId: string): { segment: SegmentId; region: RegionId } | null {
  const by = new Map<string, { segment: SegmentId; region: RegionId; v: number }>();
  for (const x of res.reports[firmId]?.rows ?? []) {
    const k = `${x.segment}|${x.region}`;
    const c = by.get(k) ?? { segment: x.segment, region: x.region, v: 0 };
    c.v += x.units * x.price;
    by.set(k, c);
  }
  const top = [...by.values()].sort((a, b) => b.v - a.v)[0];
  return top && top.v > 0 ? { segment: top.segment, region: top.region } : null;
}

const sells = (res: RoundResult, firmId: string, s: SegmentId, r: RegionId) =>
  Object.values(res.state.firms[firmId]?.products ?? {}).find((p) => !p.retired && p.spec.targetSegment === s && (res.reports[firmId]?.rows ?? []).some((x) => x.productId === p.spec.id && x.region === r));

/** Low-cost rivals always meet a price cut on price; followers do when the student team is now cheaper; premium rivals never do. */
const answersOnPrice = (style: AiStyle, c: Challenge, ownPrice: number) =>
  c.cause === "price" && !!c.priceBefore && (style === "lowcost" || (style === "follower" && c.price < ownPrice));

/**
 * Who answers whom next round. Each computer team answers one challenge, and each student team is answered by
 * at most two computer teams (price answers first, then the ones that lost the most to it). The style decides the kind:
 *   low cost  answers a price cut with a cut of its own, and anything else with promotion
 *   premium   holds its price and defends with promotion
 *   follower  cuts its price too if the student team is now cheaper; otherwise goes after that team's best
 *             customers when it sells to them, or defends with promotion
 */
export function planAnswers(prev: RoundResult | null | undefined, firms: FirmMeta[]): Record<string, RivalAnswer> {
  const out: Record<string, RivalAnswer> = {};
  if (!prev?.market.challenges?.length) return out;
  const ai = new Map(firms.filter((f) => f.isAi).map((f) => [f.id, f.aiStyle as AiStyle]));
  // Dollars of sales the computer team stood to win with the share it lost.
  const options = prev.market.challenges
    .flatMap((c) =>
      c.lost.map((l) => {
        const product = ai.has(l.firmId) ? sells(prev, l.firmId, c.segment, c.region) : undefined;
        const own = product && prev.reports[l.firmId].rows.find((x) => x.productId === product.spec.id && x.segment === c.segment && x.region === c.region);
        return { c, id: l.firmId, product, own, cost: l.points * prev.market.demand[c.segment][c.region] * (own?.price ?? 0) };
      }),
    )
    .filter((x) => x.product && x.own)
    .map((x) => ({ ...x, onPrice: answersOnPrice(ai.get(x.id)!, x.c, x.own!.price) }))
    // A price cut is met on price first, by the rivals that compete on price; after that, whoever lost the most sales.
    .sort((x, y) => Number(y.onPrice) - Number(x.onPrice) || y.cost - x.cost || x.id.localeCompare(y.id));
  const answered: Record<string, number> = {};
  for (const { c, id, product, onPrice } of options) {
    if (out[id] || (answered[c.firmId] ?? 0) >= RIVAL_RESPONSE.maxPerTeam) continue;
    const style = ai.get(id)!;
    const base = { firmId: c.firmId, cause: c.cause, segment: c.segment, region: c.region, productId: product!.spec.id };
    if (onPrice) out[id] = { ...base, kind: "price", theirPrice: c.price, theirCut: 1 - c.price / c.priceBefore! };
    else if (style === "follower") {
      const best = bestCell(prev, c.firmId);
      const p = best && sells(prev, id, best.segment, best.region);
      out[id] = best && p ? { ...base, kind: "attack", segment: best.segment, region: best.region, productId: p.spec.id } : { ...base, kind: "promotion" };
    } else out[id] = { ...base, kind: "promotion" };
    answered[c.firmId] = (answered[c.firmId] ?? 0) + 1;
  }
  return out;
}

/** The lowest price a student team charges for the product a computer team matched, or null if it stopped selling it there. */
export function priceNow(res: RoundResult, firmId: string, s: SegmentId, r: RegionId): number | null {
  const prices = (res.reports[firmId]?.rows ?? []).filter((x) => x.segment === s && x.region === r && x.units > 0 && res.state.firms[firmId]?.products[x.productId]?.spec.targetSegment === s).map((x) => x.price);
  return prices.length ? Math.min(...prices) : null;
}

/** How much of its appeal a student team keeps in each segment and region where computer teams answer it this round, keyed team|segment|region. */
export function headToHead(decisions: Record<string, FirmDecision>): Record<string, number> {
  const H = RIVAL_RESPONSE.headToHead;
  const out: Record<string, number> = {};
  const add = (firmId: string, s: SegmentId, r: string, k: number) => {
    const key = `${firmId}|${s}|${r}`;
    out[key] = Math.max(H.minAppeal, (out[key] ?? 1) * Math.min(1, k));
  };
  for (const d of Object.values(decisions)) {
    if (d.answer && d.answer.kind !== "price") add(d.answer.firmId, d.answer.segment, d.answer.region, 1 - H[d.answer.kind]);
    for (const [key, m] of Object.entries(d.matched ?? {})) {
      const [pid, r] = key.split("|");
      const price = d.plan[pid]?.[r as RegionId]?.price ?? 0;
      if (price > 0) add(m.firmId, m.segment, r, Math.pow(price / m.usual, SEGMENT_PROFILES[m.segment].priceSensitivity * H.priceWeight));
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// What students see on Results: moves by computer teams where they compete. Things a shopper could notice, with no
// reasons and no amounts (exact prices and spending stay in the Competitor benchmark study).
// ---------------------------------------------------------------------------

export interface RivalMove {
  firm: string;
  product: string;
  segment: SegmentId;
  regions: RegionId[];
  kind: "price_down" | "price_up" | "promotion";
}

/** Notable moves by computer teams this round in the segments and regions where this team sells, one line per product and kind. */
export function rivalMoves(now: RoundResult, prev: RoundResult | null, me: string, firms: { id: string; name: string; is_ai: boolean }[]): RivalMove[] {
  if (!prev || prev.round < 1) return [];
  // The segments this team's products are made for, in the regions where they sold.
  const mine = new Set((now.reports[me]?.rows ?? []).filter((x) => x.units > 0 && now.state.firms[me]?.products[x.productId]?.spec.targetSegment === x.segment).map((x) => `${x.segment}|${x.region}`));
  const out: RivalMove[] = [];
  for (const f of firms) {
    if (!f.is_ai) continue;
    const spend = (res: RoundResult, pid: string, r: RegionId) => Object.values(res.reports[f.id]?.promo?.find((x) => x.productId === pid && x.region === r)?.spend ?? {}).reduce((a, b) => a + b, 0);
    const total = (res: RoundResult) => res.reports[f.id]?.pnl.promotion || 1;
    for (const p of now.market.pricesByFirm[f.id] ?? []) {
      const segment = now.state.firms[f.id]?.products[p.productId]?.spec.targetSegment;
      if (!segment || !mine.has(`${segment}|${p.region}`)) continue;
      const was = (prev.market.pricesByFirm[f.id] ?? []).find((x) => x.productId === p.productId && x.region === p.region);
      if (!was) continue;
      const add = (kind: RivalMove["kind"]) => {
        const same = out.find((x) => x.firm === f.name && x.product === p.name && x.segment === segment && x.kind === kind);
        if (same) same.regions.push(p.region);
        else out.push({ firm: f.name, product: p.name, segment, regions: [p.region], kind });
      };
      if (Math.abs(p.price / was.price - 1) >= 0.04) add(p.price < was.price ? "price_down" : "price_up");
      // Every firm's promotion grows as it sells more, so a push must also be a bigger part of the rival's own promotion.
      const [a, b] = [spend(now, p.productId, p.region), spend(prev, p.productId, p.region)];
      if (a >= 40_000 && a >= b * 1.25 && a / total(now) >= (b / total(prev)) * 1.25) add("promotion");
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Instructor only: which computer teams answered this team, and why.
// ---------------------------------------------------------------------------

export interface AnswerNote {
  round: number;
  rival: string;
  kind: RivalAnswer["kind"];
  cause: RivalAnswer["cause"];
  segment: SegmentId;
  region: RegionId;
  before: number | null;
  now: number | null;
}

export function answersTo(firmId: string, results: Record<number, RoundResult>, names: Record<string, string>): AnswerNote[] {
  const out: AnswerNote[] = [];
  for (const res of Object.values(results).sort((a, b) => a.round - b.round))
    for (const [id, d] of Object.entries(res.decisions)) {
      const a = d.answer;
      if (!a || a.firmId !== firmId) continue;
      const price = (x?: RoundResult) => x?.market.pricesByFirm[id]?.find((p) => p.productId === a.productId && p.region === a.region)?.price ?? null;
      out.push({ round: res.round, rival: names[id] ?? id, kind: a.kind, cause: a.cause, segment: a.segment, region: a.region, before: price(results[res.round - 1]), now: price(res) });
    }
  return out;
}
