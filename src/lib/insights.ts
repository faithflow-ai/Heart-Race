/** Server-side numbers for the Results screen: segment panels, actual vs. potential share, the positioning reality check. */
import { CLAIMS, SEGMENTS, type ClaimId, type SegmentId } from "@/sim/config";
import { SEGMENT_PROFILES } from "@/sim/market";
import { perceived, type PositionMap } from "@/sim/perception";
import { ideal } from "@/sim/buyerView";
import type { FirmReport, RoundResult } from "@/sim/types";

type FirmLite = { id: string; name: string; is_ai: boolean };

export interface SegmentPanel {
  id: SegmentId;
  name: string;
  buyers: number;
  unitsSold: number;
  myUnits: number;
  myAvgPrice: number | null;
  firms: { id: string; name: string; isAi: boolean; mine: boolean; actual: number; potential: number }[];
  /** From the Customer needs study, if the team bought it: what these buyers care about, and the price they expect. */
  weighs: { caresAbout: string[]; typicalPrice: number } | null;
}

export function segmentPanels(res: RoundResult, firms: FirmLite[], me: string, needsBought = false): SegmentPanel[] {
  return SEGMENTS.map((s) => {
    const buyers = Object.values(res.market.demand[s.id] ?? {}).reduce((a, n) => a + (n ?? 0), 0);
    let sold = 0, wanted = 0;
    const per = firms.map((f) => {
      const rows = (res.reports[f.id]?.rows ?? []).filter((r) => r.segment === s.id);
      const units = rows.reduce((a, r) => a + r.units, 0);
      const demand = rows.reduce((a, r) => a + r.demandUnits, 0);
      sold += units;
      wanted += demand;
      return { f, units, demand, rows };
    });
    // The market event rival (not one of the class's firms) still takes buyers in its segment.
    const rv = res.market.rival && res.market.rival.segment === s.id ? res.market.rival : null;
    if (rv) {
      sold += rv.units;
      wanted += rv.demand;
      per.push({ f: { id: "__event_rival", name: `${rv.name} (new entrant)`, is_ai: true }, units: rv.units, demand: rv.demand, rows: [] });
    }
    const mine = per.find((x) => x.f.id === me);
    const myRev = mine ? mine.rows.reduce((a, r) => a + r.units * r.price, 0) : 0;
    return {
      id: s.id,
      name: s.name,
      buyers,
      unitsSold: sold,
      myUnits: mine?.units ?? 0,
      myAvgPrice: mine && mine.units > 0 ? myRev / mine.units : null,
      weighs: needsBought ? { caresAbout: SEGMENT_PROFILES[s.id].caresAbout.map((c) => CLAIMS[c].name), typicalPrice: Math.round(SEGMENT_PROFILES[s.id].refPrice / 10) * 10 } : null,
      firms: per
        .map((x) => ({ id: x.f.id, name: x.f.name, isAi: x.f.is_ai, mine: x.f.id === me, actual: sold > 0 ? x.units / sold : 0, potential: wanted > 0 ? x.demand / wanted : 0 }))
        .filter((x) => x.actual > 0.0005 || x.potential > 0.0005)
        .sort((a, b) => b.potential - a.potential),
    };
  });
}

/** Where products sit, from components and prices, on the team's two axes, plus segment ideal areas if the team bought Customer needs. */
export function realityCheck(res: RoundResult, firms: FirmLite[], me: string, map: PositionMap | undefined, needsBought: boolean) {
  if (!map?.x || !map?.y) return null;
  const ax = map.x as ClaimId, ay = map.y as ClaimId;
  const products: { firm: string; firmName: string; mine: boolean; id: string; name: string; x: number; y: number }[] = [];
  for (const f of firms) {
    const fs = res.state.firms[f.id];
    if (!fs) continue;
    for (const p of Object.values(fs.products)) {
      if (p.retired || p.launchRound > res.round) continue;
      const prices = (res.market.pricesByFirm[f.id] ?? []).filter((x) => x.productId === p.spec.id).map((x) => x.price);
      if (!prices.length) continue;
      const price = prices.reduce((a, b) => a + b, 0) / prices.length;
      products.push({ firm: f.id, firmName: f.name, mine: f.id === me, id: p.spec.id, name: p.spec.name, x: perceived(p.spec, ax, price), y: perceived(p.spec, ay, price) });
    }
  }
  const segments = needsBought ? SEGMENTS.map((s) => ({ id: s.id, name: s.name, x: ideal(s.id, ax), y: ideal(s.id, ay) })) : [];
  return { x: ax, y: ay, products, segments };
}

/**
 * A team's report as students may see it. The engine's internal multipliers (claim, satisfaction,
 * attractiveness, demand before stockouts) stay on the server, and fit and price appeal are sent as
 * the whole-number 0-100 ratings the report shows, so the hidden buyer model can't be read from the data.
 */
export function studentReport(rep: FirmReport | undefined): FirmReport | null {
  if (!rep) return null;
  const rows = rep.rows.map((x) => ({
    productId: x.productId,
    segment: x.segment,
    region: x.region,
    price: x.price,
    units: x.units,
    share: x.share,
    awareness: x.awareness,
    availability: x.availability,
    fit: Math.round(x.fit * 100) / 100,
    priceFactor: Math.round(Math.min(1, x.priceFactor) * 100) / 100,
  })) as unknown as FirmReport["rows"];
  return { ...rep, rows };
}
