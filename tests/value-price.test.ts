import { describe, expect, it } from "vitest";
import { COMPONENTS, SEGMENTS, SENSORS, type SegmentId, type SensorId } from "../src/sim/config";
import { maxPrice, priceFactor, refPrice, valueLift } from "../src/sim/engine";
import { fit } from "../src/sim/fit";
import { SEGMENT_PROFILES, VALUE_PRICE } from "../src/sim/market";
import { newProduct, regionIds, specProblems } from "../src/sim/product";
import type { ProductSpec } from "../src/sim/types";

/** Every product engineering would accept. */
function buildable(): ProductSpec[] {
  const keys = (k: keyof typeof COMPONENTS) => Object.keys(COMPONENTS[k].options);
  const sensors = Object.keys(SENSORS) as SensorId[];
  let out: Record<string, unknown>[] = [{}];
  for (const k of Object.keys(COMPONENTS) as (keyof typeof COMPONENTS)[]) out = out.flatMap((p) => keys(k).map((v) => ({ ...p, [k]: v })));
  return out
    .flatMap((p) => Array.from({ length: 2 ** sensors.length }, (_, m) => ({ ...newProduct("p1", 1), ...p, sensors: sensors.filter((_, i) => (m >> i) & 1) }) as ProductSpec))
    .filter((p) => !specProblems(p).length);
}

describe("price follows value (rules 1.2)", () => {
  it("bestFit is the highest fit a buildable product reaches in each segment", () => {
    const all = buildable();
    for (const s of SEGMENTS) {
      let best = 0;
      const plan = SEGMENT_PROFILES[s.id].wants.subscription > 0 ? 5 : 0;
      for (const p of all) best = Math.max(best, fit({ ...p, subscriptionPrice: plan }, s.id));
      expect(best).toBeCloseTo(VALUE_PRICE.bestFit[s.id], 3);
    }
  });

  it("the best product earns a higher price, everything else the usual price", () => {
    for (const s of SEGMENTS) {
      const best = VALUE_PRICE.bestFit[s.id];
      expect(valueLift(s.id, best)).toBeCloseTo(1.1);
      expect(valueLift(s.id, best * 0.92)).toBeCloseTo(1);
      expect(valueLift(s.id, best * 0.96)).toBeCloseTo(1.05);
      expect(valueLift(s.id, best * 0.86)).toBe(1);
      expect(valueLift(s.id, best * 0.5)).toBe(1);
    }
  });

  it("only value the segment cares about counts: an advanced chip does nothing for Budget buyers", () => {
    const base: ProductSpec = { ...newProduct("p1", 1), chip: "basic", battery: "d7", water: "swim", sensors: ["hr", "stress"] };
    const gps: ProductSpec = { ...base, chip: "advanced", form: "watch", display: "color", battery: "d14", sensors: ["hr", "spo2", "gps", "stress"] };
    const lift = (p: ProductSpec, s: SegmentId) => valueLift(s, fit(p, s));
    expect(lift(gps, "fitness")).toBeGreaterThan(lift(base, "fitness"));
    expect(lift(gps, "budget")).toBe(1);
  });

  it("never sells at or above the published ceiling, however good the product", () => {
    for (const s of SEGMENTS)
      for (const r of regionIds) {
        const lift = valueLift(s.id, 1);
        expect(priceFactor(s.id, r, maxPrice(s.id, r), lift)).toBe(0);
        const p = refPrice(s.id, r) * 1.1;
        expect(priceFactor(s.id, r, p, lift)).toBeGreaterThan(priceFactor(s.id, r, p));
      }
  });
});
