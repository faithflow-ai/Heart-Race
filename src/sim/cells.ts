/** Target cells: one segment in one region. Teams tick the cells they go after; the Market score counts only those. */
import { REGIONS, SEGMENTS, type RegionId, type SegmentId } from "./config";
import type { FirmDecision } from "./types";

export type Cell = { segment: SegmentId; region: RegionId };

/** "budget_na". Used in decisions (strategy.targetCells, goals.cellShare) and in ops paths, so no dots. */
export const cellKey = (segment: SegmentId, region: RegionId) => `${segment}_${region}`;
export function parseCell(key: string): Cell | null {
  const [s, r] = key.split("_");
  return SEGMENTS.some((x) => x.id === s) && REGIONS.some((x) => x.id === r) ? { segment: s as SegmentId, region: r as RegionId } : null;
}
export const CELL_KEYS = new Set(SEGMENTS.flatMap((s) => REGIONS.map((r) => cellKey(s.id, r.id))));

/**
 * The cells a team is scored on. Ticked cells when the team has any; otherwise (older decisions, AI rivals)
 * every target segment in every target region, or in every region the team sells in when it picked none.
 */
export function targetCellsOf(d: FirmDecision, enteredRegions: RegionId[]): Cell[] {
  const ticked = (d.strategy.targetCells ?? []).map(parseCell).filter((c): c is Cell => !!c);
  if (ticked.length) return ticked;
  const segs = d.strategy.targetSegments.length ? d.strategy.targetSegments : SEGMENTS.map((s) => s.id);
  const regs = d.strategy.targetRegions.length ? d.strategy.targetRegions : enteredRegions;
  return segs.flatMap((segment) => regs.map((region) => ({ segment, region })));
}

/** Segments and regions that appear in a list of cells, in the standard order. */
export function cellSegments(cells: Cell[]): SegmentId[] {
  return SEGMENTS.map((s) => s.id).filter((s) => cells.some((c) => c.segment === s));
}
export function cellRegions(cells: Cell[]): RegionId[] {
  return REGIONS.map((r) => r.id).filter((r) => cells.some((c) => c.region === r));
}

/** "Budget & First-Time in North America". */
export function cellLabel(key: string): string {
  const c = parseCell(key);
  if (!c) return key;
  return `${SEGMENTS.find((s) => s.id === c.segment)!.name} in ${REGIONS.find((r) => r.id === c.region)!.name}`;
}
