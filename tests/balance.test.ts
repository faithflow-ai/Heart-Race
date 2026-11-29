import { describe, expect, it } from "vitest";
import { seasonScore } from "../src/sim/grading";
import { reachableCoverage } from "../src/sim/engine";

describe("balance (Nov 29)", () => {
  it("most-improved bonus: a quarter point per point, capped at 3, only after the Final", () => {
    const flat = seasonScore({ 1: 70, 2: 70, 3: 70, 4: 70, 5: 70, 6: 70, 7: 70 });
    expect(flat.bonus).toBe(0);
    expect(flat.total).toBeCloseTo(70);
    const up = seasonScore({ 1: 60, 2: 60, 3: 60, 4: 66, 5: 68, 6: 68, 7: 68 });
    expect(up.improvement).toBeCloseTo(8);
    expect(up.bonus).toBe(2);
    expect(up.total).toBeCloseTo(up.weighted + 2);
    expect(seasonScore({ 1: 40, 2: 40, 3: 40, 5: 90, 6: 90, 7: 90 }).bonus).toBe(3);
    expect(seasonScore({ 1: 40, 2: 40, 3: 40, 5: 90, 6: 90 }).improvement).toBeNull();
  });
  it("reachable coverage is below 1 and lower where a channel is missing", () => {
    expect(reachableCoverage("fitness", "na")).toBeGreaterThan(0.6);
    expect(reachableCoverage("fitness", "latam")).toBeLessThan(reachableCoverage("fitness", "na"));
    expect(reachableCoverage("budget", "na")).toBeLessThanOrEqual(1);
  });
});
