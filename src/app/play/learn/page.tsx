"use client";
import { useEffect, useState } from "react";
import { useTeam } from "@/components/TeamContext";
import { Markdown } from "@/components/Markdown";
import { api } from "@/components/client";
import { ROUNDS } from "@/sim/config";
import type { Lesson } from "@/sim/lessons";

/** Lessons come from the server, so instructor notes never reach a student's browser. */
const ROUND_LESSONS = ROUNDS.final + 1;

export default function LearnPage() {
  const { team } = useTeam();
  const t = team!;
  const round = Math.min(t.game.round, ROUNDS.final);
  const notes = !!t.viewAs;
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  useEffect(() => {
    api<{ lessons: Lesson[] }>("/api/team/lessons").then((r) => setLessons(r.lessons)).catch(() => setLessons([]));
  }, [round]);
  const all = lessons ?? [];
  const rounds = all.filter((l) => l.round !== null && (l.round <= round || notes));
  const creative = all.find((l) => l.id === "creative");
  const events = all.find((l) => l.id === "events");
  const showEvents = !!events && (notes || !!t.eventsSeen);
  const upcoming = Math.max(0, ROUND_LESSONS - 1 - round);
  return (
    <>
      <h1>Learn</h1>
      <p className="muted">
        One lesson for each round: the marketing ideas behind that round&apos;s decisions and what they mean in Heart Race. The lessons explain how things work; deciding what to do is up to your team. This round&apos;s lesson is open below; earlier ones stay here for reference.
        {upcoming > 0 && !notes && ` ${upcoming} more lesson${upcoming === 1 ? "" : "s"} will appear as the game goes on.`}
      </p>
      {!lessons && <p className="muted">Loading lessons…</p>}
      {notes && <div className="notice info small">You&apos;re viewing as the instructor: all lessons are shown, with instructor notes. Students see only lessons up to the open round, without the notes.</div>}
      {[...rounds].reverse().map((l) => (
        <details key={l.id} open={l.round === round} className="panel">
          <summary><b style={{ fontSize: 18 }}>{l.title}</b>{l.round === round && <span className="badge accent" style={{ marginLeft: 8 }}>This round</span>}</summary>
          <Markdown text={l.body} notes={notes} />
        </details>
      ))}
      {showEvents && events && (
        <details className="panel" open={(t.news ?? []).length > 0}>
          <summary><b style={{ fontSize: 18 }}>{events.title}</b> <span className="small muted">(companion lesson for Market news)</span></summary>
          <Markdown text={events.body} notes={notes} />
        </details>
      )}
      {creative && (
        <details className="panel" open={round === 1 || round === 4 || round === ROUNDS.final}>
          <summary><b style={{ fontSize: 18 }}>{creative.title}</b> <span className="small muted">(companion lesson for the Creative tab)</span></summary>
          <Markdown text={creative.body} notes={notes} />
        </details>
      )}
    </>
  );
}
