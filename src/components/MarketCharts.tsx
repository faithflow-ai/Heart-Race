"use client";
/**
 * Class-wide market charts, shared by the student Market tab and the instructor Debrief deck so both always match.
 * Student teams keep their team colors; AI rivals are shades of grey; the market-event entrant is dark slate.
 */
import { useState } from "react";
import { REGIONS, SEGMENTS, type ScoreKey } from "@/sim/config";
import type { MarketFirm, MarketView, RegionOrAll, ShareCell } from "@/lib/market";
import { money, num, pct } from "./client";
import { TeamBadge, teamColor } from "./team";

const AI_SHADES = ["#9aa5b5", "#7b8798", "#b8c0cc", "#626d7c", "#cdd3dc", "#4f5967", "#a9b2bf"];
const ENTRANT = "#334155";
const SCORE_LABELS: [ScoreKey, string][] = [["market", "Market"], ["customer", "Customer"], ["financial", "Financial"], ["channel", "Channel"], ["goals", "Goal accuracy"]];
export const REGION_OPTS: { id: RegionOrAll; name: string }[] = [{ id: "all", name: "All regions" }, ...REGIONS];

/** One color per firm: team color for students, a distinct grey per AI rival, slate for the entrant. */
export function firmColors(firms: MarketFirm[]): Record<string, string> {
  const out: Record<string, string> = {};
  let ai = 0;
  for (const f of firms) out[f.id] = f.entrant ? ENTRANT : f.isAi ? AI_SHADES[ai++ % AI_SHADES.length] : teamColor(f.color, f.slot, false);
  return out;
}

function FirmName({ f, color, mine }: { f: MarketFirm | undefined; color: string; mine?: boolean }) {
  if (!f) return null;
  return (
    <span className="firmcell">
      <TeamBadge name={f.name} color={color} />
      {mine ? <b>{f.name}</b> : f.name}
      {f.entrant ? <span className="badge">Event</span> : f.isAi && <span className="badge">AI</span>}
    </span>
  );
}

/** Donut of share of units sold. Slices in firm colors, white gaps, the center names the leader (or your share). */
export function Donut({ cell, colors, names, me, size = 180, title }: { cell: ShareCell; colors: Record<string, string>; names: Record<string, string>; me?: string; size?: number; title: string }) {
  const R = size / 2, r0 = R * 0.6;
  const mine = me ? cell.entries.find((e) => e.id === me) : undefined;
  let a = -Math.PI / 2;
  const arcs = cell.entries.map((e) => {
    const sweep = e.share * Math.PI * 2;
    const a0 = a, a1 = a + sweep;
    a = a1;
    if (e.share >= 0.9999) return { e, d: "", full: true };
    const large = sweep > Math.PI ? 1 : 0;
    const p = (ang: number, rad: number) => `${R + rad * Math.cos(ang)},${R + rad * Math.sin(ang)}`;
    return { e, d: `M${p(a0, R)} A${R},${R} 0 ${large} 1 ${p(a1, R)} L${p(a1, r0)} A${r0},${r0} 0 ${large} 0 ${p(a0, r0)} Z`, full: false };
  });
  const label = cell.entries.map((e) => `${names[e.id] ?? "Firm"}: ${pct(e.share)}`).join(", ");
  return (
    <figure className="donut" style={{ width: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={`${title}. ${cell.entries.length ? label : "No sales"}`}>
        {!cell.entries.length && <circle cx={R} cy={R} r={(R + r0) / 2} fill="none" stroke="var(--line)" strokeWidth={R - r0} />}
        {arcs.map(({ e, d, full }) =>
          full ? (
            <circle key={e.id} cx={R} cy={R} r={(R + r0) / 2} fill="none" stroke={colors[e.id]} strokeWidth={R - r0} />
          ) : (
            <path key={e.id} d={d} fill={colors[e.id]} stroke="#fff" strokeWidth={1.5} opacity={me && e.id !== me ? 0.9 : 1} />
          ),
        )}
        <text x={R} y={R - 2} textAnchor="middle" className="donut-big">{cell.entries.length ? (mine ? pct(mine.share) : pct(cell.entries[0].share)) : "–"}</text>
        <text x={R} y={R + 15} textAnchor="middle" className="donut-small">{cell.entries.length ? (mine ? "your share" : "leader") : "no sales"}</text>
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

/** Ranked table beside a donut: every firm that sold, units, share and the change since last round. */
export function ShareTable({ cell, firms, colors, me, limit }: { cell: ShareCell; firms: MarketFirm[]; colors: Record<string, string>; me?: string; limit?: number }) {
  const byId = Object.fromEntries(firms.map((f) => [f.id, f]));
  const rows = limit ? cell.entries.slice(0, limit) : cell.entries;
  if (!cell.entries.length) return <p className="small muted">No firm sold here this round.</p>;
  return (
    <table className="share-table">
      <thead><tr><th>#</th><th>Firm</th><th className="num">Units</th><th className="num">Share</th><th className="num">Change</th></tr></thead>
      <tbody>
        {rows.map((e) => {
          const ch = e.prevShare === null ? null : e.share - e.prevShare;
          return (
            <tr key={e.id} className={e.id === me ? "mine" : ""}>
              <td>{e.rank}</td>
              <td><FirmName f={byId[e.id]} color={colors[e.id]} mine={e.id === me} /></td>
              <td className="num">{num(e.units)}</td>
              <td className="num"><b>{pct(e.share, 1)}</b></td>
              <td className="num small">{ch === null || Math.abs(ch) < 0.0005 ? <span className="muted">–</span> : ch > 0 ? <span style={{ color: "var(--good)" }}>▲ {(ch * 100).toFixed(1)}</span> : <span style={{ color: "var(--bad)" }}>▼ {(-ch * 100).toFixed(1)}</span>}</td>
            </tr>
          );
        })}
      </tbody>
      {limit && cell.entries.length > limit && <tfoot><tr><td colSpan={5} className="small muted">+ {cell.entries.length - limit} more firm{cell.entries.length - limit === 1 ? "" : "s"}</td></tr></tfoot>}
    </table>
  );
}

/** Pick a segment and a region, see the donut and the ranked table. */
export function ShareExplorer({ view, me, startSegment }: { view: MarketView; me?: string; startSegment?: string }) {
  const [seg, setSeg] = useState(startSegment ?? SEGMENTS[0].id);
  const [reg, setReg] = useState<RegionOrAll>("all");
  const colors = firmColors(view.firms);
  const names = Object.fromEntries(view.firms.map((f) => [f.id, f.name]));
  const cell = view.cells[`${seg}_${reg}`];
  const segName = SEGMENTS.find((s) => s.id === seg)?.name ?? seg;
  const regName = REGION_OPTS.find((r) => r.id === reg)?.name ?? reg;
  const entrant = view.firms.find((f) => f.entrant);
  const entrantSeg = entrant && SEGMENTS.find((s) => view.cells[`${s.id}_all`]?.entries.some((e) => e.id === entrant.id))?.id;
  return (
    <div className="panel" id="share">
      <h2 style={{ marginTop: 0 }}>Share by segment and region</h2>
      <div className="segpills" role="tablist" aria-label="Segment">
        {SEGMENTS.map((s) => <button key={s.id} role="tab" aria-selected={s.id === seg} className={s.id === seg ? "on" : ""} onClick={() => setSeg(s.id)}>{s.name}</button>)}
      </div>
      <div className="segpills" role="tablist" aria-label="Region" style={{ marginTop: -4 }}>
        {REGION_OPTS.map((r) => <button key={r.id} role="tab" aria-selected={r.id === reg} className={r.id === reg ? "on" : ""} onClick={() => setReg(r.id)}>{r.name}</button>)}
      </div>
      <div className="share-pair">
        <Donut cell={cell} colors={colors} names={names} me={me} title={`${segName}, ${regName}`} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <ShareTable cell={cell} firms={view.firms} colors={colors} me={me} />
          <p className="small muted">Share of units sold here, all firms together ({num(cell.unitsSold)} units). Change is in percentage points since last round.</p>
        </div>
      </div>
      {entrant && !cell.entries.some((e) => e.id === entrant.id) && <p className="small muted">{entrant.name.replace(" (new entrant)", "")}, the new entrant, sells only in {SEGMENTS.find((s) => s.id === entrantSeg)?.name ?? "one segment"}, so it isn't in this table.</p>}
      {view.entrantRegionsMissing && <p className="small muted">This round was played before sales by region were saved for the new entrant, so it appears under All regions only.</p>}
    </div>
  );
}

/** All five regions views of one segment at once (the Debrief slide). */
export function RegionDonuts({ view, segment, me }: { view: MarketView; segment: string; me?: string }) {
  const colors = firmColors(view.firms);
  const names = Object.fromEntries(view.firms.map((f) => [f.id, f.name]));
  return (
    <div className="region-donuts">
      {REGION_OPTS.map((r) => (
        <div key={r.id} className={r.id === "all" ? "rd all" : "rd"}>
          <Donut cell={view.cells[`${segment}_${r.id}`]} colors={colors} names={names} me={me} size={r.id === "all" ? 240 : 140} title={r.id === "all" ? "All regions" : r.name} />
          <ShareTable cell={view.cells[`${segment}_${r.id}`]} firms={view.firms} colors={colors} me={me} limit={r.id === "all" ? 8 : 3} />
        </div>
      ))}
    </div>
  );
}

/** Each segment by each region: the team's share and rank in every cell. Target cells highlighted. */
export function RankGrid({ view, me, targets }: { view: MarketView; me: string; targets: string[] }) {
  return (
    <div className="panel" id="rank">
      <h2 style={{ marginTop: 0 }}>Where you rank</h2>
      <p className="small muted">Your share of units sold and your rank in every segment and region. "#2 of 7" means you were second among the 7 firms that sold there (firms with no sales there are not counted). Outlined boxes are your target cells, the ones your Market score counts.</p>
      <div className="scroll">
        <table className="rank-grid">
          <thead><tr><th>Segment</th>{REGION_OPTS.map((r) => <th key={r.id} className="num">{r.name}</th>)}</tr></thead>
          <tbody>
            {SEGMENTS.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                {REGION_OPTS.map((r) => {
                  const k = `${s.id}_${r.id}`;
                  const c = view.cells[k];
                  const e = c.entries.find((x) => x.id === me);
                  const target = r.id !== "all" && targets.includes(k);
                  return (
                    <td key={r.id} className={`num${target ? " target" : ""}${r.id === "all" ? " allcol" : ""}`}>
                      {e ? <><b>{pct(e.share, 0)}</b><div className="small muted">#{e.rank} of {c.entries.length}</div></> : <span className="muted">{c.entries.length ? "–" : "no sales"}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Every firm's total and its points in the five scored areas. */
export function Standings({ view, me, title = "Standings" }: { view: MarketView; me?: string; title?: string }) {
  const colors = firmColors(view.firms);
  const byId = Object.fromEntries(view.firms.map((f) => [f.id, f]));
  return (
    <div className="panel" id="standings">
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>#</th><th>Firm</th><th className="num">Total</th>{SCORE_LABELS.map(([k, l]) => <th key={k} className="num">{l}</th>)}</tr></thead>
          <tbody>
            {view.standings.map((x) => (
              <tr key={x.id} className={x.id === me ? "mine" : ""}>
                <td>{x.rank}</td>
                <td><FirmName f={byId[x.id]} color={colors[x.id]} mine={x.id === me} /></td>
                <td className="num"><b>{x.total.toFixed(1)}</b></td>
                {SCORE_LABELS.map(([k]) => <td key={k} className="num">{x.points[k].toFixed(0)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted">Points compare each firm with the best firm this round (100 = best). The new entrant isn&apos;t scored.</p>
    </div>
  );
}

/** Revenue, operating profit, margin and units for every firm. */
export function Financials({ view, me }: { view: MarketView; me?: string }) {
  const colors = firmColors(view.firms);
  const byId = Object.fromEntries(view.firms.map((f) => [f.id, f]));
  return (
    <div className="panel" id="financials">
      <h2 style={{ marginTop: 0 }}>Financial comparison</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Firm</th><th className="num">Revenue</th><th className="num">Operating profit</th><th className="num">Margin</th><th className="num">Units sold</th></tr></thead>
          <tbody>
            {view.financials.map((x) => (
              <tr key={x.id} className={x.id === me ? "mine" : ""}>
                <td><FirmName f={byId[x.id]} color={colors[x.id]} mine={x.id === me} /></td>
                <td className="num">{money(x.revenue, true)}</td>
                <td className="num" style={{ color: x.profit < 0 ? "var(--bad)" : undefined }}>{money(x.profit, true)}</td>
                <td className="num">{x.margin === null ? "–" : pct(x.margin, 1)}</td>
                <td className="num">{num(x.units)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted">Sorted by revenue. Operating profit is after all costs, including one-time costs the Financial score leaves out.</p>
    </div>
  );
}
