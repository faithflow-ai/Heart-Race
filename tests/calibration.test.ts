import { describe, expect, it } from "vitest";
import { makeAiFirms, runRound } from "../src/sim/run";
import { generateStudy } from "../src/sim/research";
import { STUDY_INFO } from "../src/sim/content";
import { SEGMENT_PROFILES } from "../src/sim/market";
import { RULES_VERSION } from "../src/sim/config";

describe("calibration changes (Nov 30 2026)", () => {
  it("Customer needs no longer hands out a one-line ideal product", () => {
    const rep = generateStudy("needs", { round: 0, firmId: "x", firms: [], latest: null });
    expect(rep.tables.some((t) => /ideal/i.test(t.title))).toBe(false);
    expect(STUDY_INFO.needs.contents).not.toMatch(/ideal/i);
  });

  it("each segment has a clearly best and clearly weak medium", () => {
    for (const p of Object.values(SEGMENT_PROFILES)) {
      const v = Object.values(p.mediaReach);
      expect(Math.max(...v) - Math.min(...v)).toBeGreaterThanOrEqual(0.4);
      expect(Math.min(...v)).toBeGreaterThanOrEqual(0.3);
    }
  });

  it("studies that overlap free reports say what they add", () => {
    for (const s of ["media", "awareness", "satisfaction", "competitors", "partners"]) expect(STUDY_INFO[s].beyondFree).toBeTruthy();
  });

  it("every processed round records the rules version", () => {
    const firms = makeAiFirms(8, 0);
    const r0 = runRound({ round: 0, seed: 1, firms, prevResult: null, studentDecisions: {} });
    const r1 = runRound({ round: 1, seed: 1, firms, prevResult: r0, studentDecisions: {} });
    expect(r0.rulesVersion).toBe(RULES_VERSION);
    expect(r1.rulesVersion).toBe(RULES_VERSION);
  });
});
