import { describe, expect, it } from 'vitest';
import { initialStudioUiModel } from '../../domain/uiSeed';
import { hudProjectStatus, isProjectVisibleInFacilityShelf } from './hudProjectStatus';

function fixture() {
  const ui = structuredClone(initialStudioUiModel);
  ui.stageCompletionEvents = [];
  ui.topBar.timeSpeed = 1;
  const project = { ...ui.timeline[0], stage: 'script' as const, scriptStatus: 'in_progress' as const, scriptWriterId: 'writer', writeDaysTotal: 20, writeDaysLeft: 5, progress: 0, blockingReasons: [] };
  return { ui, project };
}

describe('HUD current-stage presentation', () => {
  it('hides archived screenplays only after their completion decision, without hiding other stages', () => {
    const { ui, project } = fixture();
    const ready = { ...project, scriptStatus: 'ready' as const, scriptId: 'finished-script' };
    expect(isProjectVisibleInFacilityShelf(project, ui)).toBe(true);
    expect(isProjectVisibleInFacilityShelf(ready, ui)).toBe(false);
    expect(isProjectVisibleInFacilityShelf({ ...ready, scriptStatus: 'purchased' }, ui)).toBe(false);
    expect(isProjectVisibleInFacilityShelf({ ...ready, stage: 'preprod', progress: 1 }, ui)).toBe(true);
    ui.stageCompletionEvents = [{ eventId: 'completion', kind: 'script_completed', scriptId: ready.scriptId, date: ui.topBar.currentDate, title: 'Finished', message: '', staffChanges: [] }];
    expect(isProjectVisibleInFacilityShelf(ready, ui)).toBe(true);
    expect(isProjectVisibleInFacilityShelf({ ...ready, projectId: 'another', scriptId: 'another' }, ui)).toBe(false);
    ui.stageCompletionEvents = [];
    expect(isProjectVisibleInFacilityShelf(ready, ui)).toBe(false);
  });
  it('uses actual writing days, and treats ready and purchased scripts as ready rather than running jobs', () => {
    const { ui, project } = fixture();
    expect(hudProjectStatus(project, ui)).toMatchObject({percent: 75, label: 'In progress'});
    for (const scriptStatus of ['ready', 'purchased'] as const)
      expect(hudProjectStatus({...project, scriptStatus}, ui)).toMatchObject({percent: 100, label: 'Ready for preparation'});
  });
  it('distinguishes blockers from the global time pause without discarding completed work', () => {
    const { ui, project } = fixture();
    ui.topBar.timeSpeed = 0;
    expect(hudProjectStatus({...project, stage: 'prod', progress: .999}, ui).label).toBe('Time paused');
    expect(hudProjectStatus(project, ui)).toMatchObject({percent: 75, label: 'Time paused'});
    expect(hudProjectStatus({...project, scriptWriterId: null}, ui).label).toBe('Waiting for writer');
    const film = {...project, stage: 'prod' as const, progress: .42, blockingReasons: ['Missing cast']};
    expect(hudProjectStatus(film, ui)).toMatchObject({percent: 42, label: 'Blocked'});
    ui.departments.find(department => department.departmentId === 'prod')!.managerId = null;
    expect(hudProjectStatus(film, ui).label).toBe('Needs a manager');
  });
  it('identifies release scheduling and completion decisions separately from numeric progress', () => {
    const { ui, project } = fixture();
    const film = {...project, stage: 'release' as const, progress: .4, releasePlan: {startDate: '1920-02-01', endDate: '1920-03-01', weeklyTheaters: [10]}};
    ui.topBar.currentDate = '1920-01-01';
    expect(hudProjectStatus(film, ui).label).toBe('Scheduled');
    ui.topBar.currentDate = '1920-03-02';
    expect(hudProjectStatus(film, ui).label).toBe('Release finished');
    ui.stageCompletionEvents = [{eventId: 'event', projectId: project.projectId, kind: 'project_stage_completed', date: ui.topBar.currentDate, title: 'Ready', message: '', stageFrom: 'preprod', stageTo: 'prod', staffChanges: []}];
    expect(hudProjectStatus({...project, stage: 'prod'}, ui).label).toBe('Decision required');
  });
});
