import { automaticWriters, migrateAutomaticWriting } from './automaticWriting';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';
import { newWritingDesk, writingDeskIssues } from './writingDesk';
import { hasRequiredStoryCore } from './scriptTags';
const state = () => useStudioStore.getState();
const writerId = () => state().ui.departments.find(d => d.departmentId === 'script')!.staff[0].id;
const project = () => state().ui.timeline.find(p => p.projectId === automaticWriters(state().ui)[0]?.projectId)!;
function finish() {
  const id = project().projectId;
  const remaining = project().writeDaysLeft!;
  for (let days = 0; days < remaining && state().ui.timeline.find(p => p.projectId === id)?.scriptStatus === 'in_progress'; days++) state().advanceDay();
  expect(project().scriptStatus).toBe('ready');
  return state().ui.stageCompletionEvents.find(e => e.projectId === id)!;
}
beforeEach(() => {
  state().reset();
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: [], stageCompletionEvents: [] } }));
});
describe('continuous writing', () => {
  it('starts a valid screenplay without upfront payment, reserves the writer and waits for one completion decision', async () => {
    const id = writerId(), balance = state().ui.topBar.balance;
    expect(state().assignAutomaticWriter(id)).toBeNull();
    const first = project();
    expect(first.scriptWriterId).toBe(id);
    expect(hasRequiredStoryCore(first.requiredTags!)).toBe(true);
    expect(state().ui.topBar.balance).toBe(balance - first.writeCost!);
    expect(writingDeskIssues({ ...newWritingDesk(state().ui), writerId: id }, state().ui).join(' ')).toContain('continuous writing');
    expect(state().assignAutomaticWriter(id)).toMatch(/already assigned/);
    const manual = newWritingDesk(state().ui);
    expect(state().createScript({ ...manual, preselectedWriterId: id })).toBeNull();
    expect(state().ui.topBar.balance).toBe(balance - first.writeCost!);
    const event = finish(); expect(event.staffChanges.some(c => c.staffId === id && c.experienceAfter !== c.experienceBefore)).toBe(true);
    state().resumeAutomaticWriting(); expect(project().projectId).toBe(first.projectId);
    const afterCompletion = state().ui.topBar.balance;
    state().dismissStageCompletionEvent(event.eventId);
    await vi.waitFor(() => expect(project()).toBeDefined(), { timeout: 20_000 });
    const next = project(); expect(next.projectId).not.toBe(first.projectId); expect(next.title).not.toBe(first.title);
    expect(state().ui.topBar.balance).toBe(afterCompletion - next.writeCost!);
    expect(state().ui.timeline.find(p => p.projectId === first.projectId)?.scriptStatus).toBe('ready');
    const afterNext = state().ui.topBar.balance;
    state().dismissStageCompletionEvent(event.eventId); state().resumeAutomaticWriting();
    expect(project().projectId).toBe(next.projectId); expect(state().ui.topBar.balance).toBe(afterNext);
  }, 60_000);
  it('continues after selling and keeps the old project when preparing a film', async () => {
    state().assignAutomaticWriter(writerId()); const old = project(); const event = finish();
    state().sellScript(old.scriptId!); state().dismissStageCompletionEvent(event.eventId);
    await vi.waitFor(() => expect(project()).toBeDefined(), { timeout: 20_000 });
    expect(project().projectId).not.toBe(old.projectId); expect(state().ui.timeline.some(p => p.projectId === old.projectId)).toBe(false);
    const next = project(); const nextEvent = finish();
    state().openPreparation(next.projectId); state().dismissStageCompletionEvent(nextEvent.eventId);
    await vi.waitFor(() => expect(project()).toBeDefined(), { timeout: 20_000 });
    expect(state().ui.activePreparationProjectId).toBe(next.projectId); expect(project().projectId).not.toBe(next.projectId);
  }, 60_000);
  it('cancels only unfinished work without refund or reward, including dismissal', () => {
    const id = writerId(); state().assignAutomaticWriter(id);
    const p = project(), balance = state().ui.topBar.balance;
    state().stopAutomaticWriting(writerId()); expect(automaticWriters(state().ui)).toHaveLength(0);
    expect(state().ui.timeline.some(t => t.projectId === p.projectId)).toBe(false);
    expect(state().ui.topBar.balance).toBe(balance); expect(state().ui.stageCompletionEvents).toHaveLength(0);
    state().assignAutomaticWriter(id); const done = finish(); const completed = project();
    state().stopAutomaticWriting(writerId()); state().dismissStageCompletionEvent(done.eventId);
    expect(state().ui.timeline.some(t => t.projectId === completed.projectId)).toBe(true);
    state().assignAutomaticWriter(id); const cancelled = project(); state().fireScriptWriter({ writerId: id });
    expect(automaticWriters(state().ui)).toHaveLength(0); expect(state().ui.timeline.some(t => t.projectId === cancelled.projectId)).toBe(false);
  });
  it('persists active and paused assignments, retries the same draft and supports older saves', () => {
    const managerId = state().ui.departments.find(d => d.departmentId === 'script')!.managerId;
    useStudioStore.setState(s => ({ ui: { ...s.ui, departments: s.ui.departments.map(d => d.departmentId === 'script' ? { ...d, managerId: null } : d) } }));
    state().assignAutomaticWriter(writerId()); expect(automaticWriters(state().ui)[0]?.issue).toMatch(/manager/);
    const paused = captureSnapshot(); expect(() => snapshotSchema.parse(paused)).not.toThrow(); const draft = automaticWriters(paused.ui)[0]?.pendingDraft;
    state().resumeAutomaticWriting(); expect(automaticWriters(state().ui)[0]?.pendingDraft).toEqual(draft);
    state().reset(); useStudioStore.setState({ ui: paused.ui });
    useStudioStore.setState(s => ({ ui: { ...s.ui, departments: s.ui.departments.map(d => d.departmentId === 'script' ? { ...d, managerId } : d) } }));
    state().resumeAutomaticWriting(); expect(project().title).toBe(draft?.title);
    const active = captureSnapshot(); expect(() => snapshotSchema.parse(active)).not.toThrow(); const id = project().projectId;
    state().reset(); useStudioStore.setState({ ui: active.ui }); state().resumeAutomaticWriting();
    expect(project().projectId).toBe(id);
    delete active.ui.continuousWriting; expect(() => snapshotSchema.parse(active)).not.toThrow();
  });
  it('does not steal a busy writer, and pauses without a manager', () => {
    const draft = newWritingDesk(state().ui); state().createScript({ ...draft, preselectedWriterId: writerId() });
    expect(state().assignAutomaticWriter(writerId())).toMatch(/already writing/);
    useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: [], departments: s.ui.departments.map(d => d.departmentId === 'script' ? { ...d, managerId: null } : d) } }));
    state().assignAutomaticWriter(writerId()); expect(automaticWriters(state().ui)[0]?.issue).toMatch(/manager/); expect(state().ui.timeline).toHaveLength(0);
  });
  it('generates usable drafts across random choices and writer levels', () => {
    for (let i = 0; i < 6; i++) {
      const random = vi.spyOn(Math, 'random').mockReturnValue(i / 6);
      try {
        useStudioStore.setState(s => ({ ui: { ...s.ui, departments: s.ui.departments.map(d => d.departmentId === 'script' ? { ...d, staff: d.staff.map(p => ({ ...p, level: 1 + i * 1.7 })) } : d) } }));
        state().assignAutomaticWriter(writerId());
        expect(automaticWriters(state().ui)[0]?.issue).toBeUndefined();
        expect(project()).toBeDefined(); state().stopAutomaticWriting(writerId());
      } finally { random.mockRestore(); }
    }
  });
  it('runs multiple writers independently and restarts only the resolved report', () => {
    const [firstWriter, secondWriter] = state().ui.departments.find(d => d.departmentId === 'script')!.staff;
    state().assignAutomaticWriter(firstWriter.id); state().assignAutomaticWriter(secondWriter.id);
    const [first, second] = automaticWriters(state().ui);
    expect(first.projectId).not.toBe(second.projectId);
    expect(state().ui.timeline.every(p => p.scriptOrigin === 'automatic')).toBe(true);
    useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => ({ ...p, writeDaysLeft: 1 })) } }));
    state().advanceDay();
    expect(state().ui.stageCompletionEvents).toHaveLength(2);
    state().dismissStageCompletionEvent(state().ui.stageCompletionEvents.find(e => e.projectId === first.projectId)!.eventId);
    expect(automaticWriters(state().ui).find(a => a.writerId === firstWriter.id)?.projectId).not.toBe(first.projectId);
    expect(automaticWriters(state().ui).find(a => a.writerId === secondWriter.id)?.projectId).toBe(second.projectId);
    const secondProject = state().ui.timeline.find(p => p.projectId === second.projectId);
    state().stopAutomaticWriting(firstWriter.id);
    expect(automaticWriters(state().ui).map(a => a.writerId)).toEqual([secondWriter.id]);
    expect(state().ui.timeline.find(p => p.projectId === second.projectId)).toEqual(secondProject);
    expect(snapshotSchema.parse(captureSnapshot()).ui.continuousWriting).toHaveLength(1);
  });
  it('migrates the old slot without restarting or charging its commission', () => {
    state().assignAutomaticWriter(writerId());
    const original = state().ui, assignment = automaticWriters(original)[0];
    const legacy = { ...original, continuousWriting: undefined, automaticWriting: assignment,
      timeline: original.timeline.map(p => ({ ...p, scriptOrigin: undefined })) };
    const migrated = migrateAutomaticWriting(legacy);
    expect(migrated.automaticWriting).toBeUndefined();
    expect(migrated.continuousWriting).toEqual([assignment]);
    expect(migrated.timeline[0].scriptOrigin).toBe('automatic');
    useStudioStore.setState({ ui: migrated }); state().resumeAutomaticWriting();
    expect(state().ui.topBar.balance).toBe(original.topBar.balance);
    expect(project().projectId).toBe(assignment.projectId);
    expect(migrateAutomaticWriting(migrated)).toBe(migrated);
  });

});
