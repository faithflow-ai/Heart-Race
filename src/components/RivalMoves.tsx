"use client";
import { REGIONS, ROUNDS, SEGMENTS } from "@/sim/config";
import type { AnswerNote, RivalMove } from "@/sim/responses";

const nameOf = (list: readonly { id: string; name: string }[], id: string) => list.find((x) => x.id === id)?.name ?? id;

const MOVE_TEXT: Record<RivalMove["kind"], string> = {
  price_down: "Lowered its price",
  price_up: "Raised its price",
  promotion: "Shifted promotion toward these buyers",
};

/** What AI rivals visibly changed this round where this team sells. No amounts and no reasons: students work those out. */
export function RivalMoves({ moves }: { moves: RivalMove[] }) {
  return (
    <div className="panel" id="rivals">
      <h2 style={{ marginTop: 0 }}>Rival moves in your markets</h2>
      {moves.length === 0 ? (
        <p className="muted" style={{ marginBottom: 0 }}>No big price or promotion changes by AI rivals this round where you sell.</p>
      ) : (
        <>
          <table>
            <thead><tr><th>AI rival</th><th>What changed</th><th>Buyers</th><th>Regions</th></tr></thead>
            <tbody>
              {moves.map((m, i) => (
                <tr key={i}>
                  <td><b>{m.firm}</b> <span className="small muted">{m.product}</span></td>
                  <td>{MOVE_TEXT[m.kind]}</td>
                  <td>{nameOf(SEGMENTS, m.segment)}</td>
                  <td>{m.regions.map((r) => nameOf(REGIONS, r)).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small" style={{ marginBottom: 0 }}>
            What might each rival be reacting to? Think about what your team, other firms and the wider market did the round before.{" "}
            <span className="muted">Rivals&apos; prices and estimated promotion are in the Competitor benchmark study.</span>
          </p>
        </>
      )}
    </div>
  );
}

const CAUSE: Record<AnswerNote["cause"], string> = {
  price: "Cut its price and won buyers",
  promotion: "Promoted more and won buyers",
  entry: "Started selling here and won buyers",
  growth: "Won buyers without a big price or promotion change",
};

function howText(a: AnswerNote) {
  if (a.kind === "attack") return "Promoted harder to this team's best customers";
  if (a.kind === "promotion") return "Promoted harder to keep its customers (no price answer)";
  if (a.before !== null && a.now !== null && a.now < a.before) return "Cut its own price from $" + a.before.toFixed(2) + " to $" + a.now.toFixed(2);
  return "Tried to answer on price but had no room to go lower";
}

/** Instructor only: which computer teams answered this team, how, and what set them off. */
export function RivalAnswers({ answers }: { answers: AnswerNote[] }) {
  return (
    <div className="panel">
      <h2 style={{ marginTop: 0 }}>Computer teams that answered this team</h2>
      <p className="small muted">
        Instructor only. When a team wins buyers from computer teams, up to two of them answer the next round. Students can see that a rival changed something (Results, Rival moves in your markets), but not why.
      </p>
      {answers.length === 0 ? (
        <p className="muted" style={{ marginBottom: 0 }}>None so far.</p>
      ) : (
        <table>
          <thead><tr><th>Round</th><th>Computer team</th><th>Buyers and region</th><th>What this team did the round before</th><th>The answer</th></tr></thead>
          <tbody>
            {answers.map((a, i) => (
              <tr key={i}>
                <td>{ROUNDS.names[a.round]}</td>
                <td>{a.rival}</td>
                <td className="small">{nameOf(SEGMENTS, a.segment)}, {nameOf(REGIONS, a.region)}</td>
                <td className="small">{CAUSE[a.cause]}</td>
                <td className="small">{howText(a)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
