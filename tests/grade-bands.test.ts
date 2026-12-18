import { describe, expect, it } from "vitest";
import { bandFor } from "../src/sim/grading";

describe("grade bands in the final CSV", () => {
  it("gives ordinary scores their band", () => {
    expect(bandFor(95)).toBe("A");
    expect(bandFor(80)).toBe("B");
    expect(bandFor(0)).toBe("F");
  });
  it("gives a negative score (a team with a loss) the lowest band instead of failing the export", () => {
    expect(bandFor(-4.7)).toBe("F");
    expect(bandFor(-250)).toBe("F");
  });
});
