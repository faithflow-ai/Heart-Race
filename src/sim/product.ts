import {
  CHANNELS,
  CHIP_RANK,
  CHIP_RULES,
  COMPONENTS,
  MEDIA,
  PRODUCT_COSTS,
  REGIONS,
  SENSORS,
  type ClaimId,
  type MediaId,
  type RegionId,
  type SegmentId,
} from "./config";
import type { FirmDecision, ProductRegionPlan, ProductSpec } from "./types";

export function newProduct(id: string, n: number): ProductSpec {
  return {
    id,
    name: `Product ${n}`,
    tier: "good",
    targetSegment: "budget",
    chip: "basic",
    form: "band",
    battery: "d7",
    display: "none",
    material: "plastic",
    water: "splash",
    privacy: "standard",
    sensors: ["hr", "stress"],
    subscriptionPrice: 0,
    claims: [],
    briefSent: false,
    commission: false,
    retire: false,
    campaign: { message: "", tone: "", segment: "" },
  };
}

export function emptyMedia(): Record<MediaId, number> {
  return { digital: 0, search: 0, traditional: 0, trade: 0 };
}

/** Total promotion dollars in one product-region plan cell. */
export function cellPromo(pl: Partial<ProductRegionPlan> | null | undefined): number {
  if (!pl) return 0;
  if (pl.media) return MEDIA.reduce((a, m) => a + Math.max(0, Number(pl.media?.[m.id]) || 0), 0);
  return Math.max(0, Number(pl.promotion) || 0);
}

/** Keep each plan cell's promotion total equal to the sum of its media dollars. */
export function syncPromotion(d: FirmDecision) {
  for (const regs of Object.values(d.plan ?? {}))
    for (const pl of Object.values(regs ?? {})) if (pl) pl.promotion = cellPromo(pl);
}

export function emptyDecision(): FirmDecision {
  const regions = {} as FirmDecision["regions"];
  for (const r of REGIONS) regions[r.id] = { enter: false, exit: false, entryMode: "distributor", channels: [] };
  return {
    strategy: { companyName: "", mission: "", positioning: "", norms: "", posture: "", targetSegments: [], targetRegions: [] },
    goals: { share: null, segmentShare: {}, revenue: null, margin: null, awareness: null, satisfaction: null },
    research: [],
    products: [],
    regions,
    plan: {},
    capacityExpansion: 0,
    reflection: "",
    ready: false,
  };
}

/** Fill any missing fields so older or partial decisions are always safe to read. */
export function normalizeDecision(d: Partial<FirmDecision> | null | undefined): FirmDecision {
  const base = emptyDecision();
  if (!d) return base;
  const out: FirmDecision = {
    ...base,
    ...d,
    strategy: { ...base.strategy, ...(d.strategy ?? {}) },
    goals: { ...base.goals, ...(d.goals ?? {}), segmentShare: { ...(d.goals?.segmentShare ?? {}) }, cellShare: { ...(d.goals?.cellShare ?? {}) } },
    regions: { ...base.regions },
    plan: {},
    products: (d.products ?? []).map((p, i) => {
      const n = { ...newProduct(p.id ?? `p${i + 1}`, i + 1), ...p };
      n.campaign = { ...newProduct("x", 1).campaign, ...(p.campaign ?? {}) };
      return n;
    }),
    research: [...(d.research ?? [])],
  };
  delete out.mediaMix;
  for (const r of REGIONS) out.regions[r.id] = { ...base.regions[r.id], ...(d.regions?.[r.id] ?? {}) };
  // Plan cells: promotion is entered in dollars per medium. Older decisions had one total per
  // cell plus a team-wide percent split; convert those to dollars per medium.
  const legacy = d.mediaMix;
  const legacyTotal = legacy ? MEDIA.reduce((a, m) => a + Math.max(0, legacy[m.id] ?? 0), 0) : 0;
  for (const [pid, regs] of Object.entries(d.plan ?? {})) {
    const o = (out.plan[pid] = {} as FirmDecision["plan"][string]);
    for (const [r, cell] of Object.entries(regs ?? {})) {
      if (!cell) continue;
      const c = Object.assign({ price: 0, production: 0, forecast: 0, promotion: 0 }, cell) as ProductRegionPlan;
      if (!cell.media) {
        c.media = emptyMedia();
        const total = Math.max(0, Number(cell.promotion) || 0);
        if (total > 0) {
          for (const m of MEDIA) c.media[m.id] = Math.round(legacyTotal > 0 ? (total * Math.max(0, legacy![m.id] ?? 0)) / legacyTotal : total / MEDIA.length);
        }
      } else c.media = { ...emptyMedia(), ...cell.media };
      c.promotion = cellPromo(c);
      o[r as RegionId] = c;
    }
  }
  return out;
}

export function effectiveBattery(p: ProductSpec): ProductSpec["battery"] {
  if (p.chip === "advanced" && CHIP_RULES.advancedChipBatteryPenalty) {
    return p.battery === "d14" ? "d7" : "d2";
  }
  return p.battery;
}

/** Problems with a brief that engineering would reject. */
export function specProblems(p: ProductSpec): string[] {
  const out: string[] = [];
  const chip = CHIP_RANK[p.chip];
  for (const s of p.sensors) {
    const need = SENSORS[s]?.minChip;
    if (need && CHIP_RANK[need] > chip) out.push(`${SENSORS[s].name} needs at least the ${COMPONENTS.chip.options[need].name} chip.`);
  }
  const dNeed = CHIP_RULES.displayMinChip[p.display];
  if (CHIP_RANK[dNeed] > chip) out.push(`A ${COMPONENTS.display.options[p.display].name.toLowerCase()} display needs at least the ${COMPONENTS.chip.options[dNeed].name} chip.`);
  if (p.form === "ring" && p.display !== "none") out.push("A ring can't have a display.");
  if (p.claims.length > 3) out.push("Pick at most 3 ad claims.");
  return out;
}

export function countAdvanced(p: ProductSpec): number {
  let n = 0;
  if (COMPONENTS.chip.options[p.chip].advanced) n++;
  if (COMPONENTS.battery.options[p.battery].advanced) n++;
  if (COMPONENTS.display.options[p.display].advanced) n++;
  if (COMPONENTS.material.options[p.material].advanced) n++;
  for (const s of p.sensors) if (SENSORS[s].advanced) n++;
  return n;
}

export interface Quote {
  unitCost: number;
  devFee: number;
  leadTime: number;
  lines: { label: string; cost: number }[];
  problems: string[];
}

/** Engineering's quote for a brief, at the given round's industry prices. */
export function quote(p: ProductSpec, round: number): Quote {
  const lines: { label: string; cost: number }[] = [{ label: "Assembly, packaging, app", cost: PRODUCT_COSTS.baseUnitCost }];
  lines.push({ label: `Chip: ${COMPONENTS.chip.options[p.chip].name}`, cost: COMPONENTS.chip.options[p.chip].cost });
  lines.push({ label: `Form: ${COMPONENTS.form.options[p.form].name}`, cost: COMPONENTS.form.options[p.form].cost });
  for (const s of p.sensors) lines.push({ label: `Sensor: ${SENSORS[s].name}`, cost: SENSORS[s].cost });
  lines.push({ label: `Battery: ${COMPONENTS.battery.options[p.battery].name}`, cost: COMPONENTS.battery.options[p.battery].cost });
  lines.push({ label: `Display: ${COMPONENTS.display.options[p.display].name}`, cost: COMPONENTS.display.options[p.display].cost });
  lines.push({ label: `Materials: ${COMPONENTS.material.options[p.material].name}`, cost: COMPONENTS.material.options[p.material].cost });
  lines.push({ label: `Water: ${COMPONENTS.water.options[p.water].name}`, cost: COMPONENTS.water.options[p.water].cost });
  lines.push({ label: `Privacy: ${COMPONENTS.privacy.options[p.privacy].name}`, cost: COMPONENTS.privacy.options[p.privacy].cost });
  const decline = Math.pow(1 - PRODUCT_COSTS.industryCostDeclinePerRound, Math.max(0, round - 1));
  const unitCost = round2(lines.reduce((a, l) => a + l.cost, 0) * decline);
  let devFee = PRODUCT_COSTS.devFeeBase + PRODUCT_COSTS.devFeePerAdvanced * countAdvanced(p);
  if (round >= PRODUCT_COSTS.lateWindowFrom) devFee *= PRODUCT_COSTS.lateWindowMultiplier;
  return { unitCost, devFee, leadTime: PRODUCT_COSTS.leadTimeRounds, lines, problems: specProblems(p) };
}

/** How many volume milestones a product has passed, given its total units made so far. */
export function milestonesPassed(cumUnits: number): number {
  return PRODUCT_COSTS.volumeMilestones.filter((t) => cumUnits >= t).length;
}

/** The next volume milestone (units), or null once all are passed. */
export function nextMilestone(cumUnits: number): number | null {
  return PRODUCT_COSTS.volumeMilestones.find((t) => cumUnits < t) ?? null;
}

/** Unit cost after volume milestones and the industry-wide component price decline. */
export function unitCostAt(quoted: number, cumUnits: number, round: number, briefedRound: number): number {
  const learn = 1 - PRODUCT_COSTS.milestoneCut * milestonesPassed(cumUnits);
  const decline = Math.pow(1 - PRODUCT_COSTS.industryCostDeclinePerRound, Math.max(0, round - Math.max(1, briefedRound)));
  return quoted * learn * decline;
}

/** Which claims a product can truthfully make. */
export function supportedClaims(p: ProductSpec): Set<ClaimId> {
  const s = new Set<ClaimId>();
  const bat = effectiveBattery(p);
  if (bat === "d7" || bat === "d14") s.add("battery");
  if (p.sensors.includes("stress")) s.add("sleep");
  if (p.sensors.includes("hr") || p.sensors.includes("ecg")) s.add("heart");
  if (p.sensors.includes("fall")) s.add("safety");
  if (p.sensors.includes("gps")) s.add("gps");
  if (p.material !== "plastic" || p.form === "ring") s.add("design");
  if (p.privacy === "medical") s.add("privacy");
  if (p.water === "swim") s.add("water");
  if (p.subscriptionPrice > 0) s.add("platform");
  return s;
}

/** "Great value" is truthful when the price is at or below the segment's typical price. */
export function claimIsTrue(p: ProductSpec, claim: ClaimId, price: number, refPrice: number): boolean {
  if (claim === "price") return price <= refPrice * 1.05;
  return supportedClaims(p).has(claim);
}

export function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export const regionIds = REGIONS.map((r) => r.id) as RegionId[];
export const channelIds = CHANNELS.map((c) => c.id);
