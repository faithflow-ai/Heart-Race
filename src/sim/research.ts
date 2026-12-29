/**
 * Research studies. Each returns plain tables built from the hidden market
 * settings and the latest results. Answers are rounded or described in words
 * so students learn the market's shape without seeing the raw formulas.
 */
import {
  CHANNELS,
  CHANNEL_TERMS,
  CLAIMS,
  COMPONENTS,
  LEVERAGE,
  REGIONS,
  SEGMENTS,
  SENSORS,
  STUDIES,
  TONES,
  type SegmentId,
  type StudyId,
  type ToneId,
} from "./config";
import { CHANNEL_PUSH, DEMAND_MODEL, REGION_PROFILES, SEGMENT_PROFILES, TRADE_PROMO } from "./market";
import { baseDemand, channelMargin, marginCut, maxPrice, refPrice } from "./engine";
import { regionIds } from "./product";
import { buyerView, type BuyerView } from "./buyerView";
import { AXIS_LABELS, MAP_AXES, positionWord } from "./perception";
import type { FirmMeta, RoundResult } from "./types";

export interface ReportTable {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}
export interface StudyReport {
  study: StudyId;
  title: string;
  intro: string;
  tables: ReportTable[];
  /** "How buyers see you" only: the positions the Research page draws as a map. */
  view?: BuyerView | null;
}

const segName = (s: SegmentId) => SEGMENTS.find((x) => x.id === s)!.name;
const word = (v: number) => (v >= 0.9 ? "Must have" : v >= 0.7 ? "Important" : v >= 0.45 ? "Nice to have" : v >= 0.2 ? "Minor" : "Doesn't care");
const roundTo = (n: number, step: number) => Math.round(n / step) * step;
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function generateStudy(study: StudyId, ctx: { round: number; firmId: string; firms: FirmMeta[]; latest: RoundResult | null; /** The team has the Customer needs study. */ needsBought?: boolean }): StudyReport {
  const title = STUDIES[study].name;
  const nextRound = Math.max(1, ctx.round);
  switch (study) {
    case "survey":
      return {
        study,
        title,
        intro: "A first look at the wearables market: how big each buyer group is and what it roughly wants. Typical prices are a middle figure: what buyers expect to pay differs by region, higher in some and lower in others. Buy the detailed studies later for more.",
        tables: [
          {
            title: "Buyers per round (approximate units, all regions)",
            columns: ["Segment", "Size", "Typical price paid", "Top wants"],
            rows: SEGMENTS.map((s) => {
              const p = SEGMENT_PROFILES[s.id];
              const size = regionIds.reduce((a, r) => a + baseDemand(s.id, r, 1), 0);
              const top = Object.entries(p.wants.sensors).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => SENSORS[k as keyof typeof SENSORS].name);
              return [s.name, roundTo(size, 5000).toLocaleString(), `$${roundTo(p.refPrice, 10)}`, top.join(", ")];
            }),
          },
        ],
      };
    case "needs":
      return {
        study,
        title,
        intro: "How much each segment cares about each feature, from focus groups. Use it to write product briefs that fit.",
        tables: [
          {
            title: "Sensors",
            columns: ["Sensor", ...SEGMENTS.map((s) => s.name)],
            rows: Object.entries(SENSORS).map(([k, v]) => [v.name, ...SEGMENTS.map((s) => word(SEGMENT_PROFILES[s.id].wants.sensors[k as keyof typeof SENSORS]))]),
          },
          ...(["form", "battery", "display", "material", "water", "privacy", "chip"] as const).map((area) => ({
            title: COMPONENTS[area].label,
            columns: ["Option", ...SEGMENTS.map((s) => s.name)],
            rows: Object.entries(COMPONENTS[area].options).map(([k, v]) => [
              v.name,
              ...SEGMENTS.map((s) => word((SEGMENT_PROFILES[s.id].wants[area] as Record<string, number>)[k])),
            ]),
          })),
          {
            title: "Premium app plan, ad messages and campaign tone",
            columns: ["Segment", "Premium app plan", "Messages that resonate", "Tones that land best", "Tones that fall flat"],
            rows: SEGMENTS.map((s) => {
              const p = SEGMENT_PROFILES[s.id];
              const tones = (Object.keys(p.toneFit) as ToneId[]).sort((a, b) => p.toneFit[b] - p.toneFit[a]);
              return [
                s.name,
                p.wants.subscription >= 0.6 ? "Valued" : p.wants.subscription >= 0.2 ? "Some interest" : "Resisted",
                p.caresAbout.map((c) => CLAIMS[c].name).join(", "),
                tones.filter((t) => p.toneFit[t] >= 0.75).map((t) => TONES[t].name).join(", "),
                tones.filter((t) => p.toneFit[t] <= 0.3).map((t) => TONES[t].name).join(", ") || "None in particular",
              ];
            }),
          },
        ],
      };
    case "potential":
      return {
        study,
        title,
        intro: `Potential buyers in ${nextRound === 7 ? "the Final round" : "Round " + nextRound}${ctx.round === 0 ? " (the first round with sales)" : " (the round you are deciding now)"}, by segment and region. This is everyone in the segment who will buy a wearable from any firm, not your sales: your sales depend on how many of them choose you. Figures are rounded to the nearest 1,000. Actual buyers differ from the model's expectation by up to ${Math.round(DEMAND_MODEL.demandNoise * 100)}% for reasons nobody can predict, so with rounding a small market can be off by more than that in percentage terms.`,
        tables: [
          {
            title: "Units",
            columns: ["Segment", ...REGIONS.map((r) => r.name), "Growth per round"],
            rows: SEGMENTS.map((s) => [s.name, ...regionIds.map((r) => roundTo(baseDemand(s.id, r, nextRound), 1000).toLocaleString()), pct(SEGMENT_PROFILES[s.id].growthPerRound)]),
          },
        ],
      };
    case "price":
      return {
        study,
        title,
        intro: "What typical buyers expect to pay, and the ceiling, by region. The ceiling is a hard limit: at or above it, nobody in that segment buys. Demand already falls off steeply as a price nears it. Ceilings are rounded down to the nearest $10. Typical prices are for a typical product: buyers accept a somewhat higher price for one that gives them more of what they care about. A product that misses what they want sells less at any price. The ceiling is the same for every product.",
        tables: [
          {
            title: "Typical price / ceiling",
            columns: ["Segment", ...REGIONS.map((r) => r.name), "Price sensitivity"],
            rows: SEGMENTS.map((s) => [
              s.name,
              ...regionIds.map((r) => `$${roundTo(refPrice(s.id, r), 5)} / $${Math.floor(maxPrice(s.id, r) / 10) * 10}`),
              SEGMENT_PROFILES[s.id].priceSensitivity >= 2 ? "Very high" : SEGMENT_PROFILES[s.id].priceSensitivity >= 1.3 ? "Medium" : "Low",
            ]),
          },
        ],
      };
    case "media":
      return {
        study,
        title,
        intro: "How well each advertising medium reaches each segment (1.0 = average). Where each segment shops is in the Channel partner survey.",
        tables: [
          {
            title: "Media reach",
            columns: ["Medium", ...SEGMENTS.map((s) => s.name)],
            rows: (["digital", "search", "traditional"] as const).map((m) => [m === "digital" ? "Digital & social" : m === "search" ? "Search" : "Traditional media", ...SEGMENTS.map((s) => SEGMENT_PROFILES[s.id].mediaReach[m].toFixed(1))]),
          },
          {
            title: "How to use this",
            columns: ["Note"],
            rows: [
              ["A reach of 1.5 means each dollar in that medium reaches about 1.5 times as many of these buyers as an average medium would."],
              ["Advertising builds awareness with diminishing returns, and about two-thirds of awareness carries into the next round."],
              ["Trade promotion isn't advertising: it pays partners to push your brand in their stores. See the Channel partner survey for which partners respond."],
            ],
          },
        ],
      };
    case "awareness": {
      const fs = ctx.latest?.state.firms[ctx.firmId];
      const rows: (string | number)[][] = [];
      if (fs)
        for (const ps of Object.values(fs.products))
          for (const r of regionIds) {
            const aw = fs.awareness[ps.spec.id]?.[r];
            if (!aw) continue;
            rows.push([ps.spec.name, REGIONS.find((x) => x.id === r)!.name, ...SEGMENTS.map((s) => pct(aw[s.id] ?? 0))]);
          }
      return { study, title, intro: "Share of buyers in each segment who know each of your products from consumer ads, after last round. About two-thirds of it carries into the next round. Buyers can also meet your brand at the shelf when trade promotion pays partners for push; that in-store exposure lasts only the round you pay for it and isn't counted here.", tables: [{ title: "Awareness", columns: ["Product", "Region", ...SEGMENTS.map((s) => s.name)], rows: rows.length ? rows : [["No products on the market yet", "", "", "", "", "", ""]] }] };
    }
    case "satisfaction": {
      const latest = ctx.latest;
      const rows: (string | number)[][] = [];
      if (latest) {
        const fs = latest.state.firms[ctx.firmId];
        for (const ps of Object.values(fs?.products ?? {})) if (fs.satisfaction[ps.spec.id] !== undefined) rows.push([ps.spec.name, pct(fs.satisfaction[ps.spec.id])]);
        // Industry average weighted by units sold last round, so a big seller counts more than a product that barely sold.
        let wSum = 0;
        let wSat = 0;
        for (const [fid, f] of Object.entries(latest.state.firms))
          for (const [pid, sat] of Object.entries(f.satisfaction)) {
            const u = latest.reports[fid]?.byProduct[pid]?.units ?? 0;
            wSum += u;
            wSat += u * sat;
          }
        if (wSum > 0) rows.push(["Industry average (weighted by units sold last round)", pct(wSat / wSum)]);
      }
      return { study, title, intro: "Buyer satisfaction after purchase, on a 0-100% index for each product. It is built from fit (40%), a fair price (25%), honest ad claims (20%) and staying in stock (15%), and half of it carries into the next round. A higher index makes that product more appealing to buyers in later rounds (word of mouth and reputation) and counts in your Customer score. The model doesn't track individual buyers coming back to buy again.", tables: [{ title: "Satisfaction", columns: ["Product", "Satisfaction"], rows: rows.length ? rows : [["No sales yet", ""]] }] };
    }
    case "perception": {
      const view = ctx.latest && ctx.latest.round >= 1 ? buyerView(ctx.latest, ctx.firms, ctx.firmId, !!ctx.needsBought) : null;
      const rows = (view?.products ?? []).flatMap((p) => MAP_AXES.map((a) => [p.name, AXIS_LABELS[a].name, `${AXIS_LABELS[a].low} to ${AXIS_LABELS[a].high.toLowerCase()}`, positionWord(p.product[a]), positionWord(p.seen[a])]));
      return {
        study,
        title,
        intro: "A survey of buyers in the boxes you targeted last round: how they picture your products and your rivals' on each positioning criterion. Their picture starts from the product and its price, then shifts with how many of them know it, what its ads claim and how satisfied its owners are. Positions are approximate. The survey describes opinions; buying it doesn't change them, your sales or your score.",
        tables: [{ title: "Your products on every criterion", columns: ["Product", "Criterion", "Scale, low to high", "Product and price suggest", "Buyers see"], rows: rows.length ? rows : [["None of your products was on sale in your target boxes last round", "", "", "", ""]] }],
        view,
      };
    }
    case "competitors": {
      const latest = ctx.latest;
      const tables: ReportTable[] = [];
      if (latest && latest.round >= 1) {
        tables.push({
          title: `Products and prices (${latest.round === 7 ? "Final" : "Round " + latest.round})`,
          columns: ["Firm", "Product", "Tier", "Form", "Chip", "Region", "Price"],
          rows: ctx.firms.flatMap((f) => {
            const fs = latest.state.firms[f.id];
            return (latest.market.pricesByFirm[f.id] ?? []).map((p) => {
              const spec = fs.products[p.productId]?.spec;
              return [f.name, p.name, p.tier, spec ? COMPONENTS.form.options[spec.form].name : "", spec ? COMPONENTS.chip.options[spec.chip].name : "", REGIONS.find((r) => r.id === p.region)!.name, `$${p.price.toFixed(2)}`];
            });
          }),
        });
        // Same denominator as the scorecard: every unit sold in the segment, including the new entrant's.
        const totals: Record<string, number> = {};
        for (const u of Object.values(latest.market.unitsByFirmSegment)) for (const [s, n] of Object.entries(u)) totals[s] = (totals[s] ?? 0) + (n ?? 0);
        const entrant = latest.market.rival;
        if (entrant) totals[entrant.segment] = (totals[entrant.segment] ?? 0) + entrant.units;
        const shareRows = ctx.firms.map((f) => [f.name, ...SEGMENTS.map((s) => pct(totals[s.id] ? (latest.market.unitsByFirmSegment[f.id]?.[s.id] ?? 0) / totals[s.id] : 0))]);
        if (entrant) shareRows.push([`${entrant.name} (new entrant)`, ...SEGMENTS.map((s) => (s.id === entrant.segment && totals[s.id] ? pct(entrant.units / totals[s.id]) : pct(0)))]);
        tables.push({
          title: "Share of units sold by segment (all firms in the market, including any new entrant; each column adds to 100%)",
          columns: ["Firm", ...SEGMENTS.map((s) => s.name)],
          rows: shareRows,
        });
        tables.push({
          title: "Estimated promotion spending",
          columns: ["Firm", "Promotion"],
          rows: ctx.firms.map((f) => [f.name, `$${roundTo(latest.reports[f.id]?.pnl.promotion ?? 0, 25_000).toLocaleString()}`]),
        });
      } else tables.push({ title: "No market data yet", columns: ["Note"], rows: [["Competitors have not launched yet. Buy this study after round 1 for prices and shares."]] });
      return { study, title, intro: "What your rivals sell, at what price, and how much of each segment they won last round.", tables };
    }
    case "partners": {
      const latest = ctx.latest;
      const fs = latest?.state.firms[ctx.firmId];
      const regName = (r: string) => REGIONS.find((x) => x.id === r)!.name;
      const chName = (c: string) => CHANNELS.find((x) => x.id === c)!.name;
      const pushWord = (k: number) => (k === 0 ? "None (no partner)" : k >= 1.25 ? "High" : k >= 0.85 ? "Medium" : "Low");
      const inRegions = (c: string) => regionIds.filter((r) => (REGION_PROFILES[r].channels as string[]).includes(c));
      const tables: ReportTable[] = [];
      for (const r of regionIds) {
        const here = REGION_PROFILES[r].channels;
        tables.push({
          title: `Where each segment shops: ${regName(r)} (share of all the segment's buyers; each column adds to 100%)`,
          columns: ["Channel", ...SEGMENTS.map((s) => s.name)],
          rows: CHANNELS.map((c) => [
            c.name,
            ...SEGMENTS.map((s) => {
              // Same shares the market uses: buyers who prefer a channel this region doesn't have can't be reached here.
              const v = SEGMENT_PROFILES[s.id].channelMix[c.id] ?? 0;
              if (!here.includes(c.id)) return v > 0 ? `${pct(roundTo(v, 0.05))} (not in this region, so these buyers can't be reached here)` : "Not in region";
              return pct(roundTo(v, 0.05));
            }),
          ]),
        });
      }
      tables.push({
        title: "Partner reach and willingness to push",
        columns: ["Channel", "Partner margin", "Reach of its shoppers", "Responds to trade promotion", "Good response from about", "Regions"],
        rows: CHANNELS.map((c) => [
          c.name,
          c.id === "online" ? `0% (you pay ${pct(CHANNEL_TERMS.online.fulfillmentCost ?? 0)} fulfillment)` : pct(CHANNEL_TERMS[c.id].margin),
          pct(CHANNEL_TERMS[c.id].coverage),
          pushWord(CHANNEL_PUSH[c.id]),
          CHANNEL_PUSH[c.id] > 0 ? `$${roundTo(TRADE_PROMO.halfSaturationSpend, 10_000).toLocaleString()} per product per region` : "–",
          inRegions(c.id).length === regionIds.length ? "All" : inRegions(c.id).map(regName).join(", "),
        ]),
      });
      if (latest && latest.round >= 1) {
        tables.push({
          title: `Who's on the shelf (${latest.round === 7 ? "Final" : "Round " + latest.round})`,
          columns: ["Channel", ...REGIONS.map((r) => r.name)],
          rows: CHANNELS.map((c) => [
            c.name,
            ...regionIds.map((r) => {
              const names = ctx.firms.filter((f) => f.id !== ctx.firmId && (latest.state.firms[f.id]?.channelsOpen[r] ?? []).includes(c.id)).map((f) => f.name);
              return names.length ? `${names.length} rival${names.length > 1 ? "s" : ""}: ${names.join(", ")}` : "No rivals";
            }),
          ]),
        });
      } else tables.push({ title: "Who's on the shelf", columns: ["Note"], rows: [["No firm is selling yet. Buy this study after Round 1 to see which rivals each partner carries."]] });
      const open = fs ? regionIds.flatMap((r) => (fs.channelsOpen[r] ?? []).map((ch) => ({ r, ch }))) : [];
      tables.push({
        title: `Your volume and leverage (cuts of ${Math.round(LEVERAGE.cutPerTier * 100)} points at ${LEVERAGE.tiers.map((t) => t.toLocaleString()).join(", ")} units, up to ${Math.round(LEVERAGE.maxCut * 100)})`,
        columns: ["Region", "Channel", "Units to date", "Margin cut", "Margin now", "Units to next cut"],
        rows:
          fs && open.length
            ? open.map(({ r, ch }) => {
                const u = fs.channelUnits[r]?.[ch] ?? 0;
                const next = LEVERAGE.tiers.find((t) => t > u);
                return [regName(r), chName(ch), Math.round(u).toLocaleString(), pct(marginCut(u)), pct(channelMargin(fs, r, ch)), next && CHANNEL_TERMS[ch].margin > 0 ? Math.round(next - u).toLocaleString() : "–"];
              })
            : [["You aren't selling through any channel yet", "", "", "", "", ""]],
      });
      tables.push({
        title: "What a $100 sale pays you, by channel (starting terms, before any leverage)",
        columns: ["Channel", "Partner keeps", "Fulfillment", "You receive"],
        rows: CHANNELS.map((c) => {
          const m = CHANNEL_TERMS[c.id].margin * 100;
          const f = (CHANNEL_TERMS[c.id].fulfillmentCost ?? 0) * 100;
          return [c.name, `$${m.toFixed(0)}`, `$${f.toFixed(0)}`, `$${(100 - m - f).toFixed(0)}`];
        }),
      });
      return {
        study,
        title,
        intro: "Where your buyers shop in each region, which partners reach them, how hard each type of partner pushes your brand when you pay for trade promotion, and the leverage you've built. Four separate things set what a channel costs and how many buyers it reaches. (1) Setup fee: a one-time fee to open a channel in a region. (2) Entry mode: how you entered the region; it scales reach in every channel there, and distributor and local-partner modes add a few points of margin on top of these terms. (3) Leverage: margin cuts you earn from units sold through that channel. (4) Trade promotion: set per product per region, and every partner channel you're open in that region responds to it at its own rate.",
        tables,
      };
    }
  }
  void segName;
  return { study, title, intro: "", tables: [] };
}
