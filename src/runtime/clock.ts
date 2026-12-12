import { useStudioStore } from '../store/useStudioStore';
import { hasBlockingDecision } from './personnel';

const dayDuration: Record<number, number> = { 1: 2000, 2: 1000, 3: 500 };
let suspended = false;
export const suspendClock = (value: boolean) => { suspended = value; };
export function advanceTime(milliseconds: number) {
  if (suspended || !Number.isFinite(milliseconds) || milliseconds <= 0) return;
  let remaining = Math.min(milliseconds, 60_000);
  while (remaining > 0) {
    const state = useStudioStore.getState();
    if (!state.ui.topBar.timeSpeed || hasBlockingDecision(state.ui)) return;
    const duration = dayDuration[state.ui.topBar.timeSpeed];
    const untilNextDay = (1 - state.dayProgress) * duration;
    if (remaining + 0.00001 < untilNextDay) {
      state.setDayProgress(state.dayProgress + remaining / duration);
      return;
    }
    remaining = Math.max(0, remaining - untilNextDay);
    state.setDayProgress(0);
    state.advanceDay();
  }
}
export function startClock() {
  // Hidden tabs do not catch up when reopened. This is active-play time only.
  const timer = window.setInterval(() => { if (!document.hidden) advanceTime(100); }, 100);
  return () => window.clearInterval(timer);
}
