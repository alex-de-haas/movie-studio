export type PersonnelProgress = { level: number; experience?: number; experienceToNextLevel?: number };

/** Cost of the next 0.1 step, not cumulative lifetime XP. */
export function experienceThreshold(level: number): number {
  return Math.min(100, Math.max(1, Math.round(level * 10) + 1)) * 10;
}

export function awardPersonnelExperience(person: PersonnelProgress, gained: number) {
  let step = Math.min(100, Math.max(0, Math.round(person.level * 10)));
  let experience = Math.max(0, person.experience ?? 0) + Math.max(0, gained);
  while (step < 100 && experience >= (step + 1) * 10) {
    experience -= (step + 1) * 10;
    step++;
  }
  return { level: step / 10, experience: step === 100 ? 0 : experience, experienceToNextLevel: experienceThreshold(step / 10) };
}

/** Preserve earned level and fractional progress when replacing legacy thresholds. */
export function normalizePersonnelExperience<T extends PersonnelProgress>(person: T): T {
  const threshold = experienceThreshold(person.level);
  if (person.experienceToNextLevel === threshold && (person.level < 10 || !person.experience)) return person;
  const fraction = Math.min(1, Math.max(0, person.experience ?? 0) / Math.max(1, person.experienceToNextLevel ?? 100));
  return { ...person, experience: person.level >= 10 ? 0 : Math.min(threshold - 1, Math.round(fraction * threshold)), experienceToNextLevel: threshold };
}
