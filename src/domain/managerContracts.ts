/** Calendar-year terms end on the anniversary; February 29 falls back to February 28. */
export function managerContractEnd(start: string, years: number): string {
  const date = new Date(`${start}T00:00:00Z`);
  const month = date.getUTCMonth();
  date.setUTCFullYear(date.getUTCFullYear() + years);
  if (date.getUTCMonth() !== month) date.setUTCDate(0);
  return date.toISOString().slice(0,10);
}

export function managerContractDaysLeft(end: string, currentDate: string): number {
  return Math.max(0, Math.ceil((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${currentDate}T00:00:00Z`)) / 86400000));
}
