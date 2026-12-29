/**
 * How buyers see each team's products on every positioning criterion: the paid "How buyers see you" study.
 *
 * A REPORT ONLY: nothing here feeds sales, scores or grades. It's worked out from a finished round's saved
 * results, so it also works for rounds processed before it existed.
 *
 * The product's components and price set where it really sits (perception.ts). Buyers' picture then depends on:
 *   - awareness: buyers who barely know a product picture it near the middle, guided a little by its price;
 *   - ad claims: a true claim gets a strength noticed, and a false one is partly believed;
 *   - satisfaction: happy owners lift the whole picture, unhappy ones drag it down and make the price feel higher.
 *
 * Server only: students get rounded positions and plain-language notes, never these settings.
 */
import { SEGMENTS, type ClaimId, type SegmentId } from "./config";
import { targetCellsOf, type Cell } from "./cells";
import { refPrice } from "./engine";
import { SEGMENT_PROFILES } from "./market";
import { AXIS_LABELS, MAP_AXES, perceived, priceScore } from "./perception";
import { claimIsTrue, normalizeDecision } from "./product";
import type { ProductSpec, RoundResult } from "./types";

const VIEW = {
  /** Awareness at which buyers know a product about as well as they ever will. */
  fullAwareness: 0.7,
  /** How much of the truth buyers pick up with no awareness, and what awareness adds with and without a claim about it. */
  base: 0.3,
  known: 0.45,
  knownClaimed: 0.65,
  /** The price is on the tag, so buyers get it mostly right. */
  priceBase: 0.75,
  priceKnown: 0.2,
  /** How far a high or low price moves what buyers assume about everything else. */
  priceCue: 0.35,
  /** A false claim promises this position; buyers move toward it by this much x awareness x satisfaction. */
  promised: 0.8,
  belief: 0.5,
  /** A true "great value" claim makes the price feel this much lower at full awareness. */
  valueClaim: 0.08,
  /** Satisfaction above or below the neutral level moves the picture by this much x awareness. */
  halo: 0.4,
  neutralSatisfaction: 0.6,
};

const clamp = (n: number, lo = 0.03, hi = 0.97) => Math.max(lo, Math.min(hi, n));
/** Positions go to the browser rounded to the nearest twentieth: an area, not an exact number. */
const fuzzy = (n: number) => clamp(Math.round(n * 20) / 20, 0.05, 0.95);

export interface ProductPicture {
  awareness: number;
  satisfaction: number;
  /** "false" = the ads feature this benefit but the product (or its price) doesn't back it up. */
  claim: "none" | "true" | "false";
}

/** Where buyers see a product on one criterion, 0 to 1. */
export function buyersSee(spec: ProductSpec, axis: ClaimId, price: number, pic: ProductPicture): number {
  const V = VIEW;
  const actual = perceived(spec, axis, price);
  const known = clamp(pic.awareness / V.fullAwareness, 0, 1);
  const halo = (pic.satisfaction - V.neutralSatisfaction) * V.halo * known;
  if (axis === "price") {
    const seen = 0.5 + (V.priceBase + V.priceKnown * known) * (actual - 0.5);
    return clamp(seen - (pic.claim === "true" ? V.valueClaim * known : 0) - halo);
  }
  const assumed = 0.5 + V.priceCue * (priceScore(price) - 0.5);
  let seen = assumed + (V.base + known * (pic.claim === "true" ? V.knownClaimed : V.known)) * (actual - assumed);
  if (pic.claim === "false" && seen < V.promised) seen += (V.promised - seen) * V.belief * known * pic.satisfaction;
  return clamp(seen + halo);
}

type ByAxis<T> = Record<ClaimId, T>;

export interface BuyerView {
  /** The round this view describes. */
  round: number;
  /** Whose opinion this is: the segments in the team's target boxes that round. */
  audience: string[];
  products: {
    id: string;
    name: string;
    /** Positions 0 to 1 on every criterion: what buyers see, and what the components and price suggest. */
    seen: ByAxis<number>;
    product: ByAxis<number>;
    /** Where the team placed it on its positioning map, for the two criteria it picked. */
    meant: Partial<ByAxis<number>>;
    /** Plain reasons the picture differs. */
    notes: ByAxis<string[]>;
  }[];
  /** The team's products that weren't on sale in any target box, so these buyers have no opinion of them. */
  notSold: string[];
  rivals: { firm: string; firmName: string; id: string; name: string; seen: ByAxis<number> }[];
  /** Each segment's ideal spot, only when the team has the Customer needs study. */
  segments: { id: SegmentId; name: string; seen: ByAxis<number> }[];
  /** The two criteria on the team's positioning map, if it drew one. */
  axes: [ClaimId, ClaimId] | null;
}

type FirmLite = { id: string; name: string };
const byAxis = <T,>(f: (axis: ClaimId) => T) => Object.fromEntries(MAP_AXES.map((a) => [a, f(a)])) as ByAxis<T>;

/** What a set of buyers knows and thinks of one product, or null when it isn't sold to them. */
function pictureOf(res: RoundResult, firmId: string, productId: string, cells: Cell[]) {
  const fs = res.state.firms[firmId];
  const p = fs?.products[productId];
  if (!p || p.retired || p.launchRound > res.round) return null;
  const priceIn = new Map((res.market.pricesByFirm[firmId] ?? []).filter((x) => x.productId === productId).map((x) => [x.region, x.price]));
  let w = 0, price = 0, awareness = 0;
  const trueIn: Partial<Record<ClaimId, number>> = {};
  const claims = p.spec.claims.slice(0, 3);
  for (const c of cells) {
    const tag = priceIn.get(c.region);
    if (tag === undefined) continue;
    const n = res.market.demand[c.segment]?.[c.region] ?? 0;
    if (n <= 0) continue;
    w += n;
    price += n * tag;
    // Ads plus what buyers saw on the shelf this round (missing in older results: ads only).
    awareness += n * (fs.shelfAwareness?.[productId]?.[c.region]?.[c.segment] ?? fs.awareness[productId]?.[c.region]?.[c.segment] ?? 0);
    for (const cl of claims) if (claimIsTrue(p.spec, cl, tag, refPrice(c.segment, c.region))) trueIn[cl] = (trueIn[cl] ?? 0) + n;
  }
  if (!w) return null;
  const satisfaction = fs.satisfaction[productId] ?? VIEW.neutralSatisfaction;
  const picture = (axis: ClaimId): ProductPicture => ({
    awareness: awareness / w,
    satisfaction,
    // Only "great value" can be true for some buyers and not others: go with the majority.
    claim: !claims.includes(axis) ? "none" : (trueIn[axis] ?? 0) >= w / 2 ? "true" : "false",
  });
  return { spec: p.spec, price: price / w, picture };
}

/** Plain reasons buyers' picture differs from the product. They describe what happened, never what to do. */
function notesFor(axis: ClaimId, pic: ProductPicture, actual: number, meant: number | null): string[] {
  const out: string[] = [];
  const name = AXIS_LABELS[axis].name.toLowerCase();
  if (meant !== null && Math.abs(meant - actual) > 0.2)
    out.push(axis === "price" ? "The price itself sits away from where you placed it." : "The product itself sits away from where you placed it, before any advertising.");
  if (pic.claim === "false")
    out.push(axis === "price" ? "Your ads promise great value, but most of these buyers expect to pay less than this." : `Your ads promise ${name}, but the product doesn't back it up. Some buyers believe it until they own one.`);
  else if (pic.claim === "true") out.push(axis === "price" ? "Your ads talk about value, and the price backs it up." : `Your ads talk about ${name} and the product delivers it, so more buyers notice.`);
  else if (axis !== "price" && actual > 0.6) out.push(`The product is strong here, but its ads don't mention it, so fewer buyers notice.`);
  if (pic.awareness < 0.3) out.push(axis === "price" ? "Few of these buyers know the product yet." : "Few of these buyers know the product yet. They guess, partly from its price, and picture it near the middle.");
  if (pic.satisfaction < 0.5) out.push(axis === "price" ? "Unhappy owners make the price feel higher." : "Unhappy owners drag the picture down.");
  else if (pic.satisfaction > 0.7) out.push(axis === "price" ? "Happy owners make the price feel fairer." : "Happy owners lift the picture.");
  return out;
}

export function buyerView(res: RoundResult, firms: FirmLite[], me: string, needsBought: boolean): BuyerView | null {
  const mine = res.state.firms[me];
  if (!mine) return null;
  const map = res.decisions[me]?.strategy?.positionMap;
  const cells = targetCellsOf(normalizeDecision(res.decisions[me]), Object.keys(mine.regions) as Cell["region"][]);
  const segIds = new Set<SegmentId>(cells.map((c) => c.segment));
  const view: BuyerView = {
    round: res.round,
    audience: SEGMENTS.filter((s) => segIds.has(s.id)).map((s) => s.name),
    products: [],
    notSold: [],
    rivals: [],
    segments: needsBought ? SEGMENTS.map((s) => ({ id: s.id, name: s.name, seen: byAxis((a) => ideal(s.id, a)) })) : [],
    axes: map?.x && map?.y ? [map.x, map.y] : null,
  };
  for (const f of firms) {
    for (const p of Object.values(res.state.firms[f.id]?.products ?? {})) {
      const got = pictureOf(res, f.id, p.spec.id, cells);
      if (!got) {
        if (f.id === me && !p.retired && p.launchRound <= res.round) view.notSold.push(p.spec.name);
        continue;
      }
      const spot = { id: p.spec.id, name: p.spec.name, seen: byAxis((a) => fuzzy(buyersSee(got.spec, a, got.price, got.picture(a)))) };
      if (f.id !== me) {
        view.rivals.push({ firm: f.id, firmName: f.name, ...spot });
        continue;
      }
      const dot = map?.dots?.find((d) => d.kind === "product" && d.ref === p.spec.id);
      const meant: Partial<ByAxis<number>> = {};
      if (dot && map?.x) meant[map.x] = dot.x;
      if (dot && map?.y) meant[map.y] = dot.y;
      const product = byAxis((a) => perceived(got.spec, a, got.price));
      view.products.push({ ...spot, product, meant, notes: byAxis((a) => notesFor(a, got.picture(a), product[a], meant[a] ?? null)) });
    }
  }
  return view;
}

/** A segment's ideal spot on one axis, from its hidden wants, rounded to a fuzzy area. */
export function ideal(seg: SegmentId, axis: ClaimId): number {
  const sp = SEGMENT_PROFILES[seg];
  const w = sp.wants;
  const best = <K extends string>(r: Record<K, number>, score: Record<K, number>) => {
    const k = (Object.keys(r) as K[]).reduce((a, b) => (r[b] > r[a] ? b : a));
    return score[k];
  };
  let v = 0.5;
  switch (axis) {
    case "price": v = priceScore(sp.refPrice); break;
    case "battery": v = best(w.battery, { d2: 0.15, d7: 0.55, d14: 0.92 }); break;
    case "sleep": v = 0.1 + 0.8 * Math.max(w.sensors.stress, w.sensors.temp * 0.8); break;
    case "heart": v = 0.05 + 0.85 * Math.max(w.sensors.hr * 0.6, w.sensors.ecg); break;
    case "safety": v = 0.08 + 0.8 * w.sensors.fall; break;
    case "gps": v = 0.1 + 0.8 * Math.max(w.sensors.gps, w.chip.advanced * 0.6); break;
    case "design": v = best(w.material, { plastic: 0.2, aluminum: 0.55, titanium: 0.85 }); break;
    case "privacy": v = w.privacy.medical > w.privacy.standard ? 0.8 : 0.3; break;
    case "water": v = w.water.swim > w.water.splash ? 0.8 : 0.3; break;
    case "platform": v = 0.15 + 0.7 * Math.max(0, Math.min(1, 0.5 + w.subscription * 0.5)); break;
  }
  // Round to a tenth so the study shows an area, not an exact number.
  return Math.max(0.05, Math.min(0.95, Math.round(v * 10) / 10));
}
