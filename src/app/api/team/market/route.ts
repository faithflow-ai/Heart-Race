import { HttpError, requireUser } from "@/lib/auth";
import { getFirms, getResult } from "@/lib/game";
import { studentContext } from "@/lib/access";
import { handle } from "@/lib/http";
import { marketView } from "@/lib/market";
import { cellKey, targetCellsOf } from "@/sim/cells";
import { normalizeDecision, regionIds } from "@/sim/product";

/** The class-wide Market tab for one scored round: every firm's share by segment and region, standings and financials. */
export const GET = handle(async (req: Request) => {
  const user = await requireUser();
  const { game, firm } = await studentContext(user);
  const round = Number(new URL(req.url).searchParams.get("round"));
  if (!(round >= 1 && round < game.current_round)) throw new HttpError(404, "That round hasn't been scored yet.");
  const res = await getResult(game.id, round);
  if (!res) throw new HttpError(404, "No results for that round.");
  const prev = await getResult(game.id, round - 1);
  const firms = await getFirms(game.id);
  const fs = res.state.firms[firm.id];
  const targets = targetCellsOf(normalizeDecision(res.decisions[firm.id]), regionIds.filter((r) => fs?.regions[r])).map((c) => cellKey(c.segment, c.region));
  return { ...marketView(res, prev, firms), me: firm.id, targets };
});
