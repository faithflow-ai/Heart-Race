import { isGuest, requireInstructor } from "@/lib/auth";
import { createGame, listClasses } from "@/lib/game";
import { handle } from "@/lib/http";

export const GET = handle(async () => {
  const u = await requireInstructor();
  return { guest: isGuest(u), games: await listClasses(u.id) };
});

export const POST = handle(async (req: Request) => {
  const u = await requireInstructor();
  const b = await req.json();
  const g = await createGame(u, String(b.name ?? ""), Number(b.teams ?? 6));
  return { game: g };
});
