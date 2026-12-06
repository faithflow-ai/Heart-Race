"use client";
import { ROUNDS } from "@/sim/config";
import { countdown, fmtTime } from "./client";
import { checklistItems, stepStatus } from "./checklist";
import type { TeamData } from "./TeamContext";

/** Rounds that end with a board meeting (mid-term after Round 4, and the Final round). */
const BOARD = new Set([4, ROUNDS.final]);

/** Pinned under the menu on every team screen: where the class is, the deadline, what's left. */
export function RoundTracker({ team }: { team: TeamData }) {
  const round = team.game.round;
  const over = round > ROUNDS.final;
  const items = over ? [] : checklistItems(team);
  // Steps still holding last round's choices that nobody has looked at this round.
  const toReview = over ? 0 : stepStatus(team).filter((x) => x.state === "carried").length;
  const label = [items.length ? `${items.length} to check` : "", toReview ? `${toReview} to review` : ""].filter(Boolean).join(", ") || "All filled in";
  return (
    <div className="tracker" role="region" aria-label="Round tracker">
      <span className="tracker-now"><span className="tracker-you">{over ? "" : "You are in: "}</span><b>{over ? "Game over" : round === 0 ? "Practice round" : round === ROUNDS.final ? "Final round" : `Round ${round} of ${ROUNDS.final - 1}`}</b></span>
      {/* Progress indicator only, not buttons: switch rounds on Results, Market, Past decisions, Start here and Learn. */}
      <ol className="tracker-steps" aria-label="Where the class is in the game (progress only)">
        {ROUNDS.names.map((n, i) => (
          <li key={n} className={`${i < round ? "done" : i === round ? "now" : ""} ${BOARD.has(i) ? "board" : ""}`} title={BOARD.has(i) ? `${n}: board meeting after this round` : n}>
            <span className="tick">
              {i === 0 ? "Practice" : i === ROUNDS.final ? "Final" : `R${i}`}
              {BOARD.has(i) && <span className="board-tag"> · Board</span>}
            </span>
          </li>
        ))}
      </ol>
      {!over && (
        <div className="tracker-right">
          <span className={`deadline ${team.game.deadline ? "set" : ""}`} title={team.game.deadline ? fmtTime(team.game.deadline, team.game.timezone) : undefined}>
            {team.game.deadline ? countdown(team.game.deadline) : "Deadline not set yet"}
          </span>
          <a href="/play/decide?tab=review" className={`chip ${items.length || toReview ? "warn" : "good"}`} title={toReview ? "\"To review\": steps carried forward from last round that nobody on your team has changed or confirmed yet" : undefined}>
            {label}
          </a>
          {team.decision.ready && <span className="chip good">Team ready</span>}
        </div>
      )}
    </div>
  );
}
