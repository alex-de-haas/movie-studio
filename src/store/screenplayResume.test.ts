import { beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from './useStudioStore';
import { advanceTime, suspendClock } from '../runtime/clock';
import type { TimeSpeed } from '../domain/uiTypes';

const state = () => useStudioStore.getState();
function finish(speed: TimeSpeed, count = 1) {
  const ui = state().ui;
  const source = ui.timeline.find(project => project.stage === 'script')!;
  const writers = ui.departments.find(department => department.departmentId === 'script')!.staff;
  useStudioStore.setState({ ui: { ...ui, timeline: Array.from({ length: count }, (_, i) => ({
    ...source, projectId: `finish-${i}`, scriptId: `script-${i}`, scriptStatus: 'in_progress' as const,
    scriptWriterId: writers[i].id, writeDaysLeft: 1, writeDaysTotal: 1
  })) } });
  state().setTimeSpeed(speed);
  state().advanceDay();
  expect(state().ui.stageCompletionEvents).toHaveLength(count);
  expect(state().ui.topBar.timeSpeed).toBe(0);
  return state().ui.stageCompletionEvents;
}
beforeEach(() => { state().reset(); suspendClock(false); });
describe('screenplay completion clock', () => {
  it.each([1, 2, 3] as const)('resumes speed %s after dismissal and advances the clock', speed => {
    const [event] = finish(speed);
    const date = state().ui.topBar.currentDate;
    advanceTime(6000);
    expect(state().ui.topBar.currentDate).toBe(date);
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(speed);
    advanceTime(2000 / (speed === 3 ? 4 : speed));
    expect(state().ui.topBar.currentDate).not.toBe(date);
    state().togglePause();
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(0);
  });
  it('waits for every queued screenplay', () => {
    const [first, second] = finish(2, 2);
    state().dismissStageCompletionEvent(first.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(0);
    state().dismissStageCompletionEvent(second.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(2);
  });
  it('resumes after selling the screenplay', () => {
    const [event] = finish(3);
    state().sellScript(event.scriptId!);
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(3);
  });
  it('respects explicit pause and does not resume a manually advanced paused game', () => {
    let [event] = finish(2);
    state().setTimeSpeed(0);
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(0);
    [event] = finish(0);
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(0);
  });
  it('keeps other stage decisions paused and clears the pending resume speed on reset', () => {
    const [event] = finish(2);
    useStudioStore.setState(s => ({ ui: { ...s.ui, stageCompletionEvents: [...s.ui.stageCompletionEvents,
      { ...event, eventId: 'other', kind: 'project_stage_completed', stageFrom: 'preprod', stageTo: 'prod' }
    ] } }));
    state().dismissStageCompletionEvent(event.eventId);
    expect(state().ui.topBar.timeSpeed).toBe(0);
    state().dismissStageCompletionEvent('other');
    expect(state().ui.topBar.timeSpeed).toBe(0);
    finish(3);
    state().reset();
    expect(state().screenplayResumeSpeed).toBe(0);
  });
});
