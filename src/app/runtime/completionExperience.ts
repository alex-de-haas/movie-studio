import { experienceThreshold } from '../../domain/personnelExperience';
import type { StageCompletionStaffDelta } from '@/domain/uiTypes';

/** Visual replay only: completion has already applied these values to the simulation. */
export function completionExperienceFrame(delta: StageCompletionStaffDelta, elapsed: number) {

  const crossings = Math.max(0, Math.round((delta.levelAfter - delta.levelBefore) * 10));
  const time = Math.max(0, elapsed - 300);
  const duration = crossings * 900 + 800;
  if (time >= duration) return { level: delta.levelAfter, experience: delta.experienceAfter, done: true };
  const completed = Math.min(crossings, Math.floor(time / 900));
  const threshold = delta.experienceCurve === "linear" ? experienceThreshold(delta.levelBefore + completed * .1) : Math.max(1, delta.experienceToNextLevel);
  const start = completed === 0 ? delta.experienceBefore : 0;
  const fillingLevel = completed < crossings;
  const target = fillingLevel ? threshold : delta.experienceAfter;
  const progress = Math.min(1, (time - completed * 900) / (fillingLevel ? 700 : 800));
  const eased = 1 - (1 - progress) ** 3;
  return {
    level: Number((delta.levelBefore + completed * .1).toFixed(1)),
    experience: start + (target - start) * eased,
    done: false,
  };
}
