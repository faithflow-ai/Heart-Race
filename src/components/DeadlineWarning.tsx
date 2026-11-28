"use client";
import { useEffect, useState } from "react";
import { ROUNDS } from "@/sim/config";
import { countdown, fmtTime } from "./client";
import { checklistItems, stepStatus } from "./checklist";
import type { TeamData } from "./TeamContext";

const SOON_MS = 24 * 36e5;
const URGENT_MS = 3 * 36e5;

/**
 * In-app warning before the deadline (no email yet): a bar under the round tracker once the
 * deadline is within 24 hours and something is still open (problems to check, carried steps
 * to review, or the team isn't marked ready). It turns red in the last 3 hours.
 * Students can hide it; it comes back when it turns red.
 */
export function DeadlineWarning({ team }: { team: TeamData }) {
  const [now, setNow] = useState(() => Date.now());
  const [hidden, setHidden] = useState<string | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const dl = team.game.deadline ? new Date(team.game.deadline).getTime() : null;
  const round = team.game.round;
  const left = dl ? dl - now : Infinity;
  const level = left <= 0 || left > SOON_MS ? null : left <= URGENT_MS ? "urgent" : "soon";
  const key = `hr_dl_hide_${team.game.id}_${round}_${level}`;
  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem(key) === "1" ? key : null);
    } catch {}
  }, [key]);

  if (!level || team.viewAs || team.guest || round > ROUNDS.final || hidden === key) return null;
  const toCheck = checklistItems(team).length;
  const toReview = stepStatus(team).filter((x) => x.state === "carried").length;
  const notReady = !team.decision.ready;
  if (!toCheck && !toReview && !notReady) return null;

  const open = [
    toCheck ? `${toCheck} to check` : "",
    toReview ? `${toReview} carried forward to review` : "",
    notReady ? "your team isn't marked ready" : "",
  ].filter(Boolean);
  return (
    <div className={`deadline-bar ${level}`} role="status">
      <span>
        <b>Deadline soon: {countdown(team.game.deadline!)}</b> ({fmtTime(team.game.deadline!, team.game.timezone)}). Still open: {open.join(", ")}. Whatever is saved at the deadline is used.
      </span>
      <a href="/play/decide?tab=review">Go to Review →</a>
      <button
        onClick={() => {
          try { sessionStorage.setItem(key, "1"); } catch {}
          setHidden(key);
        }}
      >
        Hide
      </button>
    </div>
  );
}
