"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, countdown, fmtTime, money } from "@/components/client";
import { useTeam } from "@/components/TeamContext";
import { stepMark, stepNote, stepStatus } from "@/components/checklist";
import { START_STEPS } from "@/sim/start";
import { startStepsDone } from "@/components/start";
import { ROUNDS } from "@/sim/config";
import { ROUND_FOCUS } from "@/sim/content";
import type { FirmReport, ScoreBreakdown } from "@/sim/types";
import { Empty } from "@/components/Empty";

export default function TeamHome() {
  const { team } = useTeam();
  const [last, setLast] = useState<{ round: number; report: FirmReport; score: ScoreBreakdown | null } | null>(null);
  const t = team!;
  const lastRound = t.processed.length ? t.processed[t.processed.length - 1].round : null;

  useEffect(() => {
    if (lastRound !== null) api(`/api/team/results?round=${lastRound}`).then(setLast).catch(() => {});
  }, [lastRound]);

  if (t.game.round > ROUNDS.final)
    return (
      <div className="panel">
        <h1>The game is over</h1>
        <p>Thanks for playing. See your final results on the <a href="/play/results">Results</a> page.</p>
      </div>
    );

  const focus = ROUND_FOCUS[t.game.round];
  const steps = stepStatus(t);
  const nextStep = steps.find((x) => x.state === "attention") ?? steps.find((x) => x.state === "carried");
  const d = t.decision;
  return (
    <>
      <div className="row" style={{ alignItems: "baseline" }}>
        <h1 style={{ margin: 0 }}>
          {d.strategy.companyName || t.firm.name}: {ROUNDS.names[t.game.round]}
        </h1>
        <span className="spacer" />
        <span className="muted">{t.game.name}</span>
      </div>
      {t.onboarding && t.game.round >= 2 && (() => {
        const done = startStepsDone(t.onboarding, t).length;
        return done < START_STEPS.length ? <p className="small" style={{ margin: "8px 0 0" }}><a href="/play/start">Finish Start here ({done} of {START_STEPS.length} done)</a></p> : null;
      })()}
      <div className="grid4" style={{ margin: "16px 0" }}>
        <div className="stat">
          <div className="k">Deadline</div>
          <div className="v" style={{ fontSize: 16 }}>{t.game.deadline ? fmtTime(t.game.deadline, t.game.timezone) : "Not set yet"}</div>
          <div className="s">{t.game.deadline ? countdown(t.game.deadline) : "Your instructor will set it"}</div>
        </div>
        <div className="stat">
          <div className="k">Marketing budget left</div>
          {t.game.round === 0 ? (
            <>
              <div className="v" style={{ fontSize: 16 }}>Starts in Round 1</div>
              <div className="s">{money(500_000, true)} arrives in Round 1. The market survey is free now.</div>
            </>
          ) : (
            <>
              <div className="v">{money(t.budget.remaining, true)}</div>
              <div className="s">of {money(t.budget.available, true)} available this round</div>
            </>
          )}
        </div>
        <div className="stat">
          <div className="k">Company capital</div>
          <div className="v">{money(t.budget.capital, true)}</div>
          <div className="s">for engineering, production, entry</div>
        </div>
        <div className="stat">
          <div className="k">Last score</div>
          <div className="v">{last?.score ? `${last.score.total.toFixed(1)}` : "–"}</div>
          <div className="s">{last?.score ? `Rank ${last.score.rank} of 8` : "No scored round yet"}</div>
        </div>
      </div>

      {(t.news ?? []).length > 0 && (
        <div className="panel" style={{ borderLeft: "4px solid var(--pulse)" }}>
          <h2 style={{ marginTop: 0 }}>Market news</h2>
          {(t.news ?? []).map((n, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <b>{n.title}</b> <span className={`badge ${n.when === "now" ? "warn" : ""}`}>{n.when === "now" ? "This round" : "Expected next round"}</span>
              <p style={{ margin: "4px 0 0" }}>{n.body}</p>
            </div>
          ))}
          <p className="small muted" style={{ marginBottom: 0 }}>How your team responds is up to you. The lesson &ldquo;Market events: responding to shocks&rdquo; on the Learn tab explains the ideas behind it.</p>
        </div>
      )}

      <div className="grid2">
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Due this round</h2>
          <p className="small"><b>{focus.title}.</b> {focus.text}</p>
          <ul className="due">
            {steps.map((x, i) => (
              <li key={x.id}>
                <span className={`dot ${x.state}`}>{stepMark(x)}</span>
                <Link href={`/play/decide?tab=${x.id}`}>{i + 1}. {x.label}</Link>
                <span className="spacer" />
                <span className="small muted">{stepNote(x)}</span>
              </li>
            ))}
          </ul>
          <p>
            <Link className="btn primary" href={`/play/decide${nextStep ? `?tab=${nextStep.id}` : ""}`}>{nextStep ? `Continue: ${nextStep.label} →` : "Review decisions →"}</Link>
          </p>
          <p className="small muted">{team?.tryIt
            ? <>Try-it mode: nothing you type is saved. For students, changes save automatically, whatever is saved at the deadline is used, and if they change nothing, last round&apos;s decisions carry forward.</>
            : <>Changes save automatically. Whatever is saved at the deadline is used. If you change nothing, last round&apos;s decisions carry forward.</>}</p>
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Last round</h2>
          {!last && <Empty title="No results yet">Your first report posts automatically right after the {ROUNDS.names[t.game.round]} deadline.</Empty>}
          {last && (
            <>
              <p>
                <b>{ROUNDS.names[last.round]}</b>
                {last.round >= 1 && <> · revenue {money(last.report.pnl.revenue, true)} · operating profit {money(last.report.pnl.operatingProfit, true)}</>}
                {last.report.carriedForward && <span className="badge warn" style={{ marginLeft: 8 }}>Carried forward</span>}
              </p>
              {last.report.notes.map((n, i) => (
                <div key={i} className="notice info">{n}</div>
              ))}
              {last.report.concerns.length > 0 && <h3>Top concerns</h3>}
              {last.report.concerns.slice(0, 4).map((c, i) => (
                <div key={i} className="notice warn">
                  <b>{c.title}.</b> {c.detail} <i>Fix: {c.fix}</i>
                </div>
              ))}
              <a href={`/play/results?round=${last.round}`}>See full results →</a>
            </>
          )}
        </div>
      </div>

      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Your team</h2>
        <p>{t.members.map((m) => m.name).join(", ")}</p>
        <p className="small muted">No fixed roles: organize yourselves. Write your team charter on the Strategy & goals screen.</p>
      </div>
    </>
  );
}
