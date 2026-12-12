// Shared by the existing simulation and the provisional scene-planning forecast.
export const stageProgressPerDay = { script: 0.05, preprod: 0.04, prod: 0.03, post: 0.04, release: 0.08 } as const;
export const fullShootingDays = Math.ceil(1 / stageProgressPerDay.prod);
export const addCalendarDays = (date: string, days: number) => {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
