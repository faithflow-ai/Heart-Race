"use client";
import { useEffect, useState } from "react";
import { api, money } from "./client";
import type { TeamData } from "./TeamContext";
import type { LeaderRow } from "./ReportView";
import { ROUNDS } from "@/sim/config";
import type { FirmReport, ScoreBreakdown } from "@/sim/types";

type Data = { report: FirmReport; score: ScoreBreakdown | null; leaderboard: LeaderRow[]; prevRank: number | null };

/**
 * "Results are in" card: the first time each student opens the app after a round is scored,
 * show the headline numbers once, then send them to Results. Remembered per browser.
 */
export function RoundReveal({ team }: { team: TeamData }) {
  const last = team.processed.length ? team.processed[team.processed.length - 1] : null;
  const key = `hr_seen_${team.game.id}_${team.user.id}`;
  const stamp = last ? `${last.round}:${last.run_count ?? 1}` : "";
  const [data, setData] = useState<Data | null>(null);
  const off = !last || !!team.viewAs || !!team.tryIt || !!team.guest;

  useEffect(() => {
    if (off) return;
    let seen = "";
    try {
      seen = localStorage.getItem(key) ?? "";
    } catch {
      return; // no storage: skip the reveal rather than show it on every page
    }
    if (seen === stamp) return;
    // Opening Results counts as seeing them.
    if (window.location.pathname.startsWith("/play/results")) {
      try { localStorage.setItem(key, stamp); } catch {}
      return;
    }
    api(`/api/team/results?round=${last!.round}`).then(setData).catch(() => {});
  }, [off, key, stamp, last]);

  if (!data || !last) return null;
  const close = () => {
    try { localStorage.setItem(key, stamp); } catch {}
    setData(null);
  };
  const s = data.score;
  const units = Object.values(data.report.byProduct ?? {}).reduce((a, p) => a + p.units, 0);
  const leader = data.leaderboard.find((r) => r.rank === 1);
  const moved = s && data.prevRank ? data.prevRank - s.rank : 0;
  const real = last.round >= 1;
  return (
    <div className="reveal-back" role="dialog" aria-modal="true" aria-labelledby="reveal-title" onClick={close}>
      <div className="reveal" onClick={(e) => e.stopPropagation()}>
        <svg className="reveal-pulse" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="0,40 130,40 148,24 166,54 188,6 210,40 400,40" fill="none" stroke="var(--pulse)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="reveal-kicker">{ROUNDS.names[last.round]} results are in</div>
        <h2 id="reveal-title">
          {s ? <>You finished <b>#{s.rank}</b> of {data.leaderboard.length || 8}</> : "Here's how your round went"}
        </h2>
        {s && data.prevRank && (
          <p className="reveal-move">
            {moved > 0 ? `Up ${moved} place${moved > 1 ? "s" : ""} from last round.` : moved < 0 ? `Down ${-moved} place${moved < -1 ? "s" : ""} from last round.` : "Same place as last round."}
          </p>
        )}
        <div className="reveal-stats">
          {s && <div><span>Score</span><b>{s.total.toFixed(1)}</b></div>}
          {real && <div><span>Units sold</span><b>{units.toLocaleString("en-US")}</b></div>}
          {real && <div><span>Revenue</span><b>{money(data.report.pnl.revenue, true)}</b></div>}
          {real && <div><span>Operating profit</span><b className={data.report.pnl.operatingProfit < 0 ? "neg" : ""}>{money(data.report.pnl.operatingProfit, true)}</b></div>}
        </div>
        {leader && !leader.mine && <p className="small muted">Top of the table this round: {leader.name}{leader.total !== null ? ` (${leader.total.toFixed(1)})` : ""}.</p>}
        {data.report.concerns.length > 0 && <p className="small">Your report lists {data.report.concerns.length} concern{data.report.concerns.length > 1 ? "s" : ""} to look at before the next deadline.</p>}
        <div className="row" style={{ marginTop: 16 }}>
          <a className="btn primary" href={`/play/results?round=${last.round}`} onClick={close}>See full results →</a>
          <button onClick={close}>Close</button>
        </div>
      </div>
    </div>
  );
}
