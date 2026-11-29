import { requireInstructor } from "@/lib/auth";
import { handle } from "@/lib/http";
import { finishShowcase, showcaseProgress } from "@/lib/showcase";

export const maxDuration = 60;

/** Keep building both showcase classes on the server (starts no new round after about 25 seconds). Returns progress. */
export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireInstructor();
  return await finishShowcase(u, (await ctx.params).id);
});

/** Progress of both showcase classes, without building anything. */
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireInstructor();
  return await showcaseProgress(u.id, (await ctx.params).id);
});
