import { requireUser } from "@/lib/auth";
import { settingsOf } from "@/lib/game";
import { studentContext } from "@/lib/access";
import { handle } from "@/lib/http";
import { ROUNDS } from "@/sim/config";
import { eventSchedule } from "@/sim/events";
import { LESSONS, SCENARIO } from "@/sim/lessons";

/** Remove instructor notes (blocks where every line starts with ">"). */
function stripNotes(text: string) {
  return text
    .split(/\n\s*\n/)
    .filter((b) => !b.split("\n").every((l) => l.startsWith(">")))
    .join("\n\n");
}

/**
 * Learn lessons and the scenario briefing. Kept on the server so students' browsers never receive the
 * instructor notes: students get the lessons opened so far, without notes; an instructor or guest
 * viewing a team gets everything, with notes.
 */
export const GET = handle(async () => {
  const user = await requireUser();
  const { game, viewAs } = await studentContext(user);
  const notes = !!viewAs;
  const round = Math.min(game.current_round, ROUNDS.final);
  const eventsSeen = Object.entries(eventSchedule(settingsOf(game))).some(([id, r]) => r !== null && round >= r - (id === "chip" ? 1 : 0));
  const lessons = LESSONS.filter((l) => notes || (l.round !== null ? l.round <= round : l.id !== "events" || eventsSeen)).map((l) => ({ ...l, body: notes ? l.body : stripNotes(l.body) }));
  const scenario = SCENARIO.map((s) => ({ ...s, body: notes ? s.body : stripNotes(s.body) }));
  return { notes, lessons, scenario };
});
