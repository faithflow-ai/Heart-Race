import { describe, expect, it } from "vitest";
import { aiDecide } from "../src/sim/ai";
import { makeAiFirms, runRound } from "../src/sim/run";
import { emptyMap, perceived } from "../src/sim/perception";
import { newProduct } from "../src/sim/product";
import { buyersSee, buyerView } from "../src/sim/buyerView";
import { generateStudy } from "../src/sim/research";
import type { ProductSpec, RoundResult } from "../src/sim/types";

const spec = (o: Partial<ProductSpec>): ProductSpec => ({ ...newProduct("p1", 1), chip: "mid", battery: "d7", material: "titanium", sensors: ["hr"], ...o });
const pic = (awareness: number, satisfaction = 0.6, claim: "none" | "true" | "false" = "none") => ({ awareness, satisfaction, claim });

describe("How buyers see a product", () => {
  const strong = spec({});
  const real = perceived(strong, "design", 158);

  it("is vague when few buyers know it, and nears the product as awareness grows", () => {
    const seen = [0, 0.2, 0.5, 0.7].map((a) => buyersSee(strong, "design", 158, pic(a)));
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThan(seen[i - 1]);
    expect(seen[0]).toBeLessThan(0.65);
    expect(seen[3]).toBeLessThan(real);
  });
  it("gets a real strength noticed when the ads mention it", () => {
    expect(buyersSee(strong, "design", 158, pic(0.5, 0.6, "true"))).toBeGreaterThan(buyersSee(strong, "design", 158, pic(0.5)));
  });
  it("lets a false claim lift the picture only partway", () => {
    const plain = spec({ material: "plastic", form: "band" });
    const honest = buyersSee(plain, "design", 158, pic(0.5));
    const lied = buyersSee(plain, "design", 158, pic(0.5, 0.6, "false"));
    expect(lied).toBeGreaterThan(honest);
    expect(lied).toBeLessThan(0.8);
  });
  it("moves with satisfaction: quality up, felt price down", () => {
    expect(buyersSee(strong, "design", 158, pic(0.5, 0.8))).toBeGreaterThan(buyersSee(strong, "design", 158, pic(0.5, 0.4)));
    expect(buyersSee(strong, "price", 158, pic(0.5, 0.8))).toBeLessThan(buyersSee(strong, "price", 158, pic(0.5, 0.4)));
  });
  it("stays on the map in extreme cases", () => {
    for (const a of [0, 1]) for (const s of [0, 1]) for (const c of ["none", "true", "false"] as const) for (const price of [1, 49, 5000]) for (const ax of ["price", "design", "heart"] as const) {
      const v = buyersSee(strong, ax, price, pic(a, s, c));
      expect(v).toBeGreaterThanOrEqual(0.03);
      expect(v).toBeLessThanOrEqual(0.97);
    }
  });
});

describe("How buyers see you study", () => {
  const firms = makeAiFirms(8, 0);
  let res: RoundResult | null = null;
  for (let r = 0; r <= 2; r++) res = runRound({ round: r, seed: 5, firms, prevResult: res, studentDecisions: {} });
  const me = firms[0].id;
  const mine = Object.values(res!.state.firms[me].products)[0].spec.id;
  res!.decisions[me].strategy.positionMap = { ...emptyMap(), x: "price", y: "sleep", dots: [{ id: "a", kind: "product", ref: mine, x: 0.9, y: 0.9 }] };
  const study = (o = {}) => generateStudy("perception", { round: 3, firmId: me, firms, latest: res, ...o });

  it("covers this team's products and its rivals', without changing the round", () => {
    const before = JSON.stringify(res);
    const v = study().view!;
    expect(v.round).toBe(2);
    expect(v.axes).toEqual(["price", "sleep"]);
    expect(v.products.find((p) => p.id === mine)!.meant).toEqual({ price: 0.9, sleep: 0.9 });
    expect(new Set(v.rivals.map((r) => r.firm)).size).toBeGreaterThan(1);
    expect(v.rivals.every((r) => r.firm !== me)).toBe(true);
    expect(JSON.stringify(res)).toBe(before);
  });
  it("sends no hidden numbers: rivals are rounded spots and names, and the notes contain no figures", () => {
    const v = study().view!;
    for (const r of v.rivals) {
      expect(Object.keys(r).sort()).toEqual(["firm", "firmName", "id", "name", "seen"]);
      for (const n of Object.values(r.seen)) expect(Math.abs(n * 20 - Math.round(n * 20))).toBeLessThan(1e-9);
    }
    expect(JSON.stringify(v.products.map((p) => p.notes))).not.toMatch(/\d/);
  });
  it("shows segment ideals only with Customer needs", () => {
    expect(study().view!.segments).toEqual([]);
    expect(study({ needsBought: true }).view!.segments).toHaveLength(5);
  });
  it("works before any sales, without a map, and for older results without shelf awareness", () => {
    expect(study({ latest: null }).view).toBeNull();
    const old = structuredClone(res!);
    for (const f of Object.values(old.state.firms)) delete f.shelfAwareness;
    delete old.decisions[me].strategy.positionMap;
    const v = buyerView(old, firms, me, false)!;
    expect(v.axes).toBeNull();
    expect(v.products.length + v.notSold.length).toBeGreaterThan(0);
  });
});
