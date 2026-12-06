"use client";
import { useEffect, useState } from "react";
import { api } from "@/components/client";
import { Markdown } from "@/components/Markdown";
import { ROUNDS } from "@/sim/config";
import { ROUND_FOCUS } from "@/sim/content";
import type { Lesson } from "@/sim/lessons";

/** "What opens this round: ..." line from a round's Learn lesson (the lessons come from the server). */
function whatOpens(body: string | undefined) {
  const m = body?.match(/\*\*What opens this round:\*\*\s*([^\n]+)/);
  const t = m ? m[1].trim() : "";
  return t ? t[0].toUpperCase() + t.slice(1) : null;
}

/** One round's guide on Start here: its focus, what opens, its weight and a link to its lesson. */
export function RoundGuide({ round, openRound }: { round: number; openRound: number }) {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  useEffect(() => {
    api<{ lessons: Lesson[] }>("/api/team/lessons").then((r) => setLessons(r.lessons)).catch(() => setLessons([]));
  }, []);
  const focus = ROUND_FOCUS[round];
  const lesson = lessons?.find((l) => l.round === round);
  const opens = whatOpens(lesson?.body);
  const status = round < openRound ? "Closed" : round === openRound ? "Open now" : "Coming up";
  return (
    <>
      <div className="eyebrow">Round guide</div>
      <h2 className="start-title">
        {ROUNDS.names[round]}: {focus.title}{" "}
        <span className={`badge ${status === "Open now" ? "accent" : ""}`} style={{ fontSize: 13, verticalAlign: "middle" }}>{status}</span>
      </h2>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>What this round is about</h3>
        <p>{focus.text}</p>
        {opens && (
          <>
            <h3>What opens this round</h3>
            <Markdown text={opens} />
          </>
        )}
        <p className="small muted">
          Share of the sim grade: {Math.round(ROUNDS.gradeWeights[round] * 100)}%.
          {(round === 4 || round === ROUNDS.final) && " Your team presents to the Vibe Electronics board after this round."}
        </p>
        <p style={{ marginBottom: 0 }}>
          <a className="btn primary" href={`/play/learn?round=${round}`}>Read the {ROUNDS.names[round]} lesson on Learn →</a>
        </p>
      </div>
    </>
  );
}
