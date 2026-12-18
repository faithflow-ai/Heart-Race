/**
 * Season score for grading: the grade-weighted average of round scores, plus a small Strategic Improvement Bonus.
 * Improvement = average score in the last three rounds (R5, R6, Final) minus the average in R1 to R3.
 * Every team that improved earns IMPROVEMENT_BONUS.rate points per point of improvement, up to IMPROVEMENT_BONUS.cap.
 */
import { GRADE_BANDS, ROUNDS } from "./config";

export const IMPROVEMENT_BONUS = { early: [1, 2, 3], late: [5, 6, 7], rate: 0.25, cap: 3 };

export interface SeasonScore {
  /** Grade-weighted score over the rounds played so far (0 to 100). */
  weighted: number;
  /** Late average minus early average (null until the Final has been scored). */
  improvement: number | null;
  bonus: number;
  total: number;
}

/** totals[round] = that round's total score (missing rounds are skipped). */
export function seasonScore(totals: Partial<Record<number, number>>): SeasonScore {
  let w = 0;
  let sum = 0;
  for (let r = 0; r < ROUNDS.gradeWeights.length; r++) {
    const t = totals[r];
    if (t === undefined || t === null) continue;
    sum += t * ROUNDS.gradeWeights[r];
    w += ROUNDS.gradeWeights[r];
  }
  const weighted = w > 0 ? sum / w : 0;
  const avg = (rs: number[]) => {
    const v = rs.map((r) => totals[r]).filter((x): x is number => typeof x === "number");
    return v.length === rs.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const early = avg(IMPROVEMENT_BONUS.early);
  const late = avg(IMPROVEMENT_BONUS.late);
  const improvement = early !== null && late !== null ? late - early : null;
  const bonus = improvement !== null && improvement > 0 ? Math.min(IMPROVEMENT_BONUS.cap, IMPROVEMENT_BONUS.rate * improvement) : 0;
  return { weighted, improvement, bonus: Math.round(bonus * 10) / 10, total: weighted + Math.round(bonus * 10) / 10 };
}

/** Letter band for a score. Anything below the lowest band's minimum (a negative score after a loss) gets the lowest band. */
export function bandFor(score: number) {
  return GRADE_BANDS.find((b) => score >= b.min)?.band ?? GRADE_BANDS[GRADE_BANDS.length - 1].band;
}
