"use client";
import { useState } from "react";
import { ROUNDS, type ClaimId } from "@/sim/config";
import type { BuyerView } from "@/sim/buyerView";
import { AXIS_LABELS, MAP_AXES, positionWord } from "@/sim/perception";
import { AI_GREY, TeamBadge, monogram } from "./team";

type Spot = { x: number; y: number };

/** Nudge dots that would sit on top of each other, so every team stays readable. Keeps the order given. */
function spread<T extends Spot>(dots: T[], fixed: Spot[], gap: number): T[] {
  const placed = [...fixed];
  return dots.map((d) => {
    let at = { x: d.x, y: d.y };
    for (let k = 0; k < 60 && placed.some((p) => Math.hypot(p.x - at.x, p.y - at.y) < gap); k++) {
      const r = gap * (0.5 + k / 12), a = k * 2.4;
      at = { x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r };
    }
    placed.push(at);
    return { ...d, ...at };
  });
}

/** How far buyers' picture is from where the team placed the product. */
function Gap({ meant, seen }: { meant: number | undefined; seen: number }) {
  if (meant === undefined) return <span className="muted">–</span>;
  const d = seen - meant;
  if (Math.abs(d) < 0.1) return <span className="chip good">Close match</span>;
  return <span className={Math.abs(d) < 0.25 ? "chip warn" : "chip bad"}>{Math.abs(d) < 0.25 ? "Some gap" : "Wide gap"}: seen {d < 0 ? "lower" : "higher"}</span>;
}

/** The "How buyers see you" study: how buyers see every team on two criteria, next to where the team meant to stand. */
export function BuyerViewMap({ data }: { data: BuyerView }) {
  const [x, setX] = useState<ClaimId>(data.axes?.[0] ?? "price");
  const [y, setY] = useState<ClaimId>(data.axes?.[1] ?? "design");
  const W = 520, H = 400, P = 44;
  const sx = (v: number) => P + v * (W - P * 2);
  const sy = (v: number) => H - P - v * (H - P * 2);
  const ax = AXIS_LABELS[x], ay = AXIS_LABELS[y];
  const at = (s: Partial<Record<ClaimId, number>>) => (s[x] === undefined || s[y] === undefined ? null : { x: sx(s[x]!), y: sy(s[y]!) });
  const mine = data.products.map((p) => ({ id: p.id, label: p.name, ...at(p.seen)!, fact: at(p.product)!, plan: at(p.meant) }));
  const rivals = spread(data.rivals.map((r) => ({ ...r, ...at(r.seen)! })), mine, 19);
  const rivalFirms = [...new Map(rivals.map((r) => [r.firm, r.firmName])).entries()];
  // Labels go near each red dot, in the first spot above or below that covers nothing.
  const placed: { x: number; y: number; w: number }[] = [];
  // Everything a label shouldn't cover: rivals, and each product's ring, diamond and dot.
  const marks: Spot[] = [...rivals, ...mine.flatMap((p) => [p, p.fact, ...(p.plan ? [p.plan] : [])])];
  const labelPos = (x: number, y: number, text: string) => {
    const w = text.length * 6.2;
    const hits = (ly: number) => placed.some((p) => Math.abs(p.x - x) < (p.w + w) / 2 + 4 && Math.abs(p.y - ly) < 14) || marks.some((r) => Math.abs(r.x - x) < w / 2 + 9 && Math.abs(r.y - ly + 4) < 14);
    const ly = [y - 14, y + 23, y - 30, y + 38, y - 46, y + 54].find((c) => !hits(c)) ?? y - 14;
    placed.push({ x, y: ly, w });
    return ly;
  };
  return (
    <div className="buyerview">
      <div className="grid2" style={{ maxWidth: 640 }}>
        <div>
          <label htmlFor="bv-x">Across (left to right)</label>
          <select id="bv-x" value={x} onChange={(e) => setX(e.target.value as ClaimId)}>{MAP_AXES.filter((a) => a !== y).map((a) => <option key={a} value={a}>{AXIS_LABELS[a].name}</option>)}</select>
        </div>
        <div>
          <label htmlFor="bv-y">Up (bottom to top)</label>
          <select id="bv-y" value={y} onChange={(e) => setY(e.target.value as ClaimId)}>{MAP_AXES.filter((a) => a !== x).map((a) => <option key={a} value={a}>{AXIS_LABELS[a].name}</option>)}</select>
        </div>
      </div>
      <p className="small muted">
        {ROUNDS.names[data.round]}, buyers in your target boxes: {data.audience.join(", ")}.{" "}
        {data.axes ? `Your own placement shows on the two criteria from your positioning map (${data.axes.map((a) => AXIS_LABELS[a].name).join(" and ")}).` : "Your team hadn't drawn a positioning map that round, so your own placement isn't shown."}
        {data.segments.length ? " Numbered areas are each segment's ideal, from your Customer needs study." : " Each segment's ideal area shows here if you have the Customer needs study when you buy this one."}
      </p>
      <div className="reality-grid">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`How buyers see every team: ${ax.name} against ${ay.name}. The table below gives your products in words.`} className="mapsvg">
          <rect x={P} y={P} width={W - P * 2} height={H - P * 2} fill="none" stroke="var(--line)" />
          <line x1={W / 2} x2={W / 2} y1={P} y2={H - P} stroke="var(--line)" strokeDasharray="3 4" />
          <line y1={H / 2} y2={H / 2} x1={P} x2={W - P} stroke="var(--line)" strokeDasharray="3 4" />
          <text x={W / 2} y={H - 10} textAnchor="middle" className="axis strong">{ax.name} →</text>
          <text x={P} y={H - P + 14} className="axis">{ax.low}</text>
          <text x={W - P} y={H - P + 14} textAnchor="end" className="axis">{ax.high}</text>
          <text x={14} y={H / 2} textAnchor="middle" className="axis strong" transform={`rotate(-90 14 ${H / 2})`}>{ay.name} →</text>
          <text x={P - 6} y={H - P} className="axis" transform={`rotate(-90 ${P - 6} ${H - P})`}>{ay.low}</text>
          <text x={P - 6} y={P} textAnchor="end" className="axis" transform={`rotate(-90 ${P - 6} ${P})`}>{ay.high}</text>
          {data.segments.map((s, i) => (
            <g key={s.id}>
              <circle cx={sx(s.seen[x])} cy={sy(s.seen[y])} r={28} fill={data.audience.includes(s.name) ? "var(--amber)" : "#8a94a6"} opacity={data.audience.includes(s.name) ? 0.22 : 0.12} />
              <text x={sx(s.seen[x])} y={sy(s.seen[y]) - 14} textAnchor="middle" className="segnum">{i + 1}</text>
              <title>{s.name}: ideal area</title>
            </g>
          ))}
          {rivals.map((r) => (
              <g key={`${r.firm}-${r.id}`}>
                <circle cx={r.x} cy={r.y} r={9} fill={AI_GREY} stroke="#fff" />
                <text x={r.x} y={r.y + 3} textAnchor="middle" className="rivaltag" fill="#142033">{monogram(r.firmName)}</text>
                <title>{r.firmName}: {r.name}</title>
              </g>
          ))}
          {mine.map((p) => (
            <g key={p.id}>
              {p.plan && <line x1={p.plan.x} y1={p.plan.y} x2={p.x} y2={p.y} stroke="var(--pulse)" strokeWidth={1.5} strokeDasharray="4 3" />}
              {p.plan && <circle cx={p.plan.x} cy={p.plan.y} r={7} fill="#fff" stroke="var(--pulse)" strokeWidth={2}><title>Where you placed {p.label}</title></circle>}
              <rect x={p.fact.x - 4.5} y={p.fact.y - 4.5} width={9} height={9} transform={`rotate(45 ${p.fact.x} ${p.fact.y})`} fill="#fff" stroke="var(--ink)" strokeWidth={1.5}><title>{p.label}: what its components and price suggest</title></rect>
              <circle cx={p.x} cy={p.y} r={8} fill="var(--pulse)" stroke="#fff" strokeWidth={1.5}><title>{p.label}: how buyers see it</title></circle>
            </g>
          ))}
          {mine.map((p) => <text key={`l-${p.id}`} x={p.x} y={labelPos(p.x, p.y, p.label)} textAnchor="middle" className="maplabel">{p.label}</text>)}
        </svg>
        <div className="small">
          <div className="legend-row"><span className="legend-ring" /> Where you placed it</div>
          <div className="legend-row"><span className="legend-diamond" /> What the product and price suggest</div>
          <div className="legend-row"><span className="legend-dot" style={{ background: "var(--pulse)" }} /> How buyers see it</div>
          {rivalFirms.length > 0 && (
            <>
              <div className="muted" style={{ marginTop: 10, fontWeight: 600 }}>How buyers see rivals</div>
              {rivalFirms.map(([id, name]) => <div key={id} className="legend-row"><TeamBadge name={name} color={AI_GREY} size={18} /> {name}</div>)}
            </>
          )}
          {data.segments.length > 0 && (
            <>
              <div className="muted" style={{ marginTop: 10, fontWeight: 600 }}>Segment ideal areas</div>
              <ol className="segkey">
                {data.segments.map((s) => (
                  <li key={s.id}>{s.name}{data.audience.includes(s.name) && <span className="chip good" style={{ marginLeft: 6 }}>Target</span>}</li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
      {data.products.length > 0 && (
        <div className="scroll">
          <table>
            <thead><tr><th>Product</th><th>Criterion</th><th>You placed it</th><th>Product and price suggest</th><th>Buyers see</th><th>Gap: meant vs. seen</th><th>What shaped their picture</th></tr></thead>
            <tbody>
              {data.products.flatMap((p) => [x, y].map((a, i) => (
                <tr key={`${p.id}-${a}`}>
                  <td>{i === 0 ? p.name : ""}</td>
                  <td>{AXIS_LABELS[a].name}</td>
                  <td>{p.meant[a] === undefined ? "Not placed" : positionWord(p.meant[a]!)}</td>
                  <td>{positionWord(p.product[a])}</td>
                  <td><b>{positionWord(p.seen[a])}</b></td>
                  <td><Gap meant={p.meant[a]} seen={p.seen[a]} /></td>
                  <td className="small">{p.notes[a].join(" ") || (positionWord(p.product[a]) === positionWord(p.seen[a]) ? "Nothing stands out." : "Buyers know only part of the story, so their picture stays closer to the middle.")}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      )}
      {data.notSold.length > 0 && <p className="small muted">Not on the map: {data.notSold.join(", ")}. {data.notSold.length > 1 ? "They weren't" : "It wasn't"} on sale in any of your target boxes, so these buyers have no picture of {data.notSold.length > 1 ? "them" : "it"}.</p>}
    </div>
  );
}
