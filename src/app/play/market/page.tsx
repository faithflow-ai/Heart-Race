"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, fmtTime } from "@/components/client";
import { useTeam } from "@/components/TeamContext";
import { Empty } from "@/components/Empty";
import { Financials, RankGrid, ShareExplorer, Standings } from "@/components/MarketCharts";
import { parseCell } from "@/sim/cells";
import { ROUNDS } from "@/sim/config";
import type { MarketView } from "@/lib/market";

export default function MarketPage() {
  return (
    <Suspense>
      <Market />
    </Suspense>
  );
}

function Market() {
  const { team } = useTeam();
  const sp = useSearchParams();
  const t = team!;
  const rounds = t.processed.map((p) => p.round).filter((r) => r >= 1);
  const round = sp.get("round") !== null ? Number(sp.get("round")) : rounds[rounds.length - 1];
  const [data, setData] = useState<(MarketView & { me: string; targets: string[] }) | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (round === undefined) return;
    setData(null);
    setErr("");
    api(`/api/team/market?round=${round}`).then(setData).catch((e) => setErr(e.message));
  }, [round]);

  if (!rounds.length)
    return (
      <>
        <h1>Market</h1>
        <div className="panel">
          <Empty title="No market results yet">The first class-wide view arrives after the Round 1 deadline{t.game.deadline && t.game.round === 1 ? ` (${fmtTime(t.game.deadline, t.game.timezone)})` : ""}. It shows every firm&apos;s share in each segment and region, where you rank, the standings and a financial comparison.</Empty>
        </div>
      </>
    );
  const firstTarget = data?.targets.map(parseCell).find(Boolean)?.segment;
  return (
    <>
      <div className="row">
        <h1 style={{ margin: 0 }}>Market</h1>
        <span className="spacer" />
        <div className="tabs" style={{ margin: 0, border: "none" }}>
          {rounds.map((r) => <a key={r} href={`/play/market?round=${r}`} className={r === round ? "active" : ""}>{ROUNDS.names[r]}</a>)}
        </div>
      </div>
      <p className="small muted">How every firm did in {ROUNDS.names[round]}, including AI rivals. Prices, products, budgets and promotion spending stay private; the Competitor benchmark study covers rivals&apos; products and prices. Your own details are on <a href={`/play/results?round=${round}`}>Results</a>.</p>
      {err && <div className="notice bad">{err}</div>}
      {!data && !err && <p className="muted">Loading…</p>}
      {data && (
        <>
          <RankGrid view={data} me={data.me} targets={data.targets} />
          <ShareExplorer key={round} view={data} me={data.me} startSegment={firstTarget} />
          <div className="grid2">
            <Standings view={data} me={data.me} />
            <Financials view={data} me={data.me} />
          </div>
        </>
      )}
    </>
  );
}
