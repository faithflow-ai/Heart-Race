import { NextResponse } from "next/server";
import { processDue } from "@/lib/game";
import { q } from "@/lib/db";
import { finishShowcase } from "@/lib/showcase";
import type { User } from "@/lib/auth";
import { ROUNDS } from "@/sim/config";

export const maxDuration = 60;

/** Scheduled job: process every round whose deadline has passed, and finish any half-built showcase class. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const done = await processDue();
  // A showcase rebuild left unfinished (closed tab, timeout) gets finished here too.
  const unfinished = await q<{ id: string; instructor_id: string }>(
    "select id, instructor_id from games where settings ? 'showcase' and coalesce((settings->'showcase'->>'built')::int, 0) < coalesce((settings->'showcase'->>'stopAfter')::int, $1)",
    [ROUNDS.final + 1],
  );
  const showcases: string[] = [];
  for (const g of unfinished) {
    try {
      await finishShowcase({ id: g.instructor_id } as User, g.id, 30_000);
      showcases.push(g.id);
    } catch (e) {
      console.error(e);
    }
  }
  return NextResponse.json({ processed: done, showcases });
}
