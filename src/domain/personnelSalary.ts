/** Provisional daily pay scale shared by all professions, with no rarity premium. */
export function baselineDailySalary(level: number): number {
  const bounded = Math.max(0, Math.min(10, Number.isFinite(level) ? level : 0));
  return Math.round((25 + 5 * bounded * bounded) / 5) * 5;
}

/** Marks the one-time pay rebalance; later XP gains do not rewrite agreed salaries. */
export const SALARY_SCALE_VERSION = 1 as const;
