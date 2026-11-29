/**
 * Class-wide market view after a round: every firm's share of units sold in each segment, region by region,
 * plus standings and a financial comparison. Pure functions over stored results (testable without a database).
 * Shown to students on the Market tab and to the instructor in the Debrief deck. It carries outcomes only:
 * no decisions, budgets, prices, product designs or promotion spending.
 */
import { REGIONS, SEGMENTS, type RegionId, type ScoreKey, type SegmentId } from "@/sim/config";
import { cellKey } from "@/sim/cells";
import type { RoundResult } from "@/sim/types";

export const ENTRANT_ID = "__entrant";
export type RegionOrAll = RegionId | "all";

export interface MarketFirm { id: string; name: string; isAi: boolean; entrant?: boolean; color: string | null; slot: number }
export interface ShareEntry { id: string; units: number; share: number; prevShare: number | null; rank: number }
export interface ShareCell { unitsSold: number; entries: ShareEntry[] }
export interface MarketView {
  round: number;
  firms: MarketFirm[];
  /** Keyed segment_region, or segment_all for all regions together (the number the Market score used before target cells). */
  cells: Record<string, ShareCell>;
  standings: { id: string; rank: number; total: number; points: Record<ScoreKey, number> }[];
  financials: { id: string; revenue: number; profit: number; margin: number | null; units: number }[];
  /** True when the entrant's sales by region weren't stored (results from before Nov 29 2026): it then shows in All regions only. */
  entrantRegionsMissing: boolean;
}

type FirmRow = { id: string; name: string; is_ai: boolean; slot: number };

/** Units by firm for one segment and region (or all regions), including the market-event entrant. */
function unitsIn(res: RoundResult, firms: FirmRow[], s: SegmentId, r: RegionOrAll): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of firms) {
    const rows = (res.reports[f.id]?.rows ?? []).filter((x) => x.segment === s && (r === "all" || x.region === r));
    out[f.id] = rows.reduce((a, x) => a + x.units, 0);
  }
  const rv = res.market.rival;
  if (rv && rv.segment === s) out[ENTRANT_ID] = r === "all" ? rv.units : (rv.byRegion?.[r] ?? 0);
  return out;
}

export const MARKET_KEYS = SEGMENTS.flatMap((s) => [...REGIONS.map((r) => cellKey(s.id, r.id)), `${s.id}_all`]);

export function marketView(res: RoundResult, prev: RoundResult | null, firms: FirmRow[]): MarketView {
  const cells: Record<string, ShareCell> = {};
  for (const s of SEGMENTS)
    for (const r of [...REGIONS.map((x) => x.id), "all"] as RegionOrAll[]) {
      const now = unitsIn(res, firms, s.id, r);
      const before = prev && prev.round >= 1 ? unitsIn(prev, firms, s.id, r) : null;
      const tot = Object.values(now).reduce((a, b) => a + b, 0);
      const totB = before ? Object.values(before).reduce((a, b) => a + b, 0) : 0;
      const entries = Object.entries(now)
        .filter(([, u]) => u >= 0.5)
        .map(([id, u]) => ({ id, units: Math.round(u), share: tot > 0 ? u / tot : 0, prevShare: before ? (totB > 0 ? (before[id] ?? 0) / totB : 0) : null, rank: 0 }))
        .sort((a, b) => b.units - a.units);
      entries.forEach((e, i) => (e.rank = i + 1));
      cells[`${s.id}_${r}`] = { unitsSold: Math.round(tot), entries };
    }
  const rv = res.market.rival;
  const list: MarketFirm[] = firms.map((f) => ({ id: f.id, name: f.name, isAi: f.is_ai, color: f.is_ai ? null : (res.decisions[f.id]?.strategy?.teamColor ?? null), slot: f.slot }));
  if (rv) list.push({ id: ENTRANT_ID, name: `${rv.name} (new entrant)`, isAi: true, entrant: true, color: null, slot: 99 });
  return {
    round: res.round,
    firms: list,
    cells,
    standings: firms
      .filter((f) => res.scores[f.id])
      .map((f) => ({ id: f.id, rank: res.scores[f.id].rank, total: res.scores[f.id].total, points: res.scores[f.id].points }))
      .sort((a, b) => a.rank - b.rank),
    financials: firms.map((f) => {
      const p = res.reports[f.id]?.pnl;
      const units = Object.values(res.reports[f.id]?.byProduct ?? {}).reduce((a, x) => a + x.units, 0);
      return { id: f.id, revenue: p?.revenue ?? 0, profit: p?.operatingProfit ?? 0, margin: p && p.revenue > 0 ? p.operatingProfit / p.revenue : null, units: Math.round(units) };
    }).sort((a, b) => b.revenue - a.revenue),
    entrantRegionsMissing: !!rv && !rv.byRegion,
  };
}
