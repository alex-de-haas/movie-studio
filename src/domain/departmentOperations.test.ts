import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { isDepartmentOperational, soundStageUnavailableReason } from './departmentOperations';
import { sceneLocationProblem } from './scenePlanning';
import type { TimelineProject } from './uiTypes';

beforeEach(() => useStudioStore.getState().reset());
afterEach(() => useStudioStore.getState().reset());

function projectAt(stage: TimelineProject['stage']) {
  const ui = structuredClone(useStudioStore.getState().ui);
  const project: TimelineProject = {
    ...ui.timeline[0], stage, progress: 0, scriptWriterId: ui.departments.find(d => d.departmentId === 'script')!.staff[0].id, blockingReasons: [], scenePlan: [],
    team: { castIds: [], editorId: 'test-editor', composerId: 'test-composer' },
    releasePlan: { startDate: ui.topBar.currentDate, endDate: '1920-02-01', weeklyTheaters: [100,100,100,100,100] },
    releaseRevenueTotal: 0,
  };
  ui.timeline = [project];
  ui.stageCompletionEvents = [];
  useStudioStore.setState({ ui });
  return project;
}

describe('manager requirement across buildings', () => {
  it.each(['script', 'preprod', 'prod', 'post', 'release'] as const)('stops %s and resumes after rehiring its manager', stage => {
    const project = projectAt(stage);
    const managerId = useStudioStore.getState().ui.departments.find(d => d.departmentId === stage)!.managerId!;
    useStudioStore.getState().fireDepartmentManager(stage);
    useStudioStore.getState().advanceDay();
    const stopped = useStudioStore.getState().ui.timeline[0];
    expect(stopped.progress).toBe(project.progress);
    if (stage === 'script') expect(stopped.writeDaysLeft).toBe(project.writeDaysLeft);
    if (stage === 'release') expect(stopped.releaseRevenueTotal).toBe(0);
    useStudioStore.getState().hireDepartmentManager({ departmentId: stage, managerId });
    useStudioStore.getState().advanceDay();
    const resumed = useStudioStore.getState().ui.timeline[0];
    expect(resumed.progress).toBeGreaterThan(stopped.progress);
    if (stage === 'release') expect(resumed.releaseRevenueTotal).toBeGreaterThan(0);
  });

  it('blocks indoor shooting and location selection without a complex manager, while outdoor shooting continues', () => {
    projectAt('prod');
    const ui = structuredClone(useStudioStore.getState().ui);
    ui.timeline[0].scenePlan = [{ sceneId: 'scene', locationType: 'pavilion', allowedLocationTypes: ['pavilion','outdoor'], locationCardId: `${ui.pavilion.pavilionId}:stage:1` }];
    useStudioStore.setState({ui});
    const managerId = ui.departments.find(d => d.departmentId === 'pavilion')!.managerId!;
    useStudioStore.getState().fireDepartmentManager('pavilion');
    const stoppedUi = useStudioStore.getState().ui;
    const project = stoppedUi.timeline[0];
    expect(sceneLocationProblem(stoppedUi,project,project.scenePlan,'scene',project.scenePlan[0].locationCardId!)).toBe(soundStageUnavailableReason);
    expect(sceneLocationProblem(stoppedUi,project,project.scenePlan,'scene','outdoor')).toBeNull();
    useStudioStore.getState().advanceDay();
    expect(useStudioStore.getState().ui.timeline[0].progress).toBe(project.progress);
    expect(useStudioStore.getState().ui.timeline[0].blockingReasons).toContain(soundStageUnavailableReason);
    useStudioStore.getState().hireDepartmentManager({departmentId:'pavilion',managerId});
    useStudioStore.getState().advanceDay();
    expect(useStudioStore.getState().ui.timeline[0].progress).toBeGreaterThan(project.progress);
    expect(useStudioStore.getState().ui.timeline[0].blockingReasons).not.toContain(soundStageUnavailableReason);
    projectAt('prod');
    useStudioStore.getState().fireDepartmentManager('pavilion');
    const outdoor = structuredClone(useStudioStore.getState().ui);
    outdoor.timeline[0].scenePlan = [{sceneId:'outdoor',locationType:'outdoor',allowedLocationTypes:['outdoor']}];
    useStudioStore.setState({ui:outdoor});
    useStudioStore.getState().advanceDay();
    expect(useStudioStore.getState().ui.timeline[0].progress).toBeGreaterThan(outdoor.timeline[0].progress);
  });

  it('does not operate or hire into an unbuilt department even if stale manager data exists', () => {
    const ui = structuredClone(useStudioStore.getState().ui);
    ui.departments.find(d => d.departmentId === 'script')!.built = false;
    expect(isDepartmentOperational(ui,'script')).toBe(false);
    useStudioStore.setState({ui});
    useStudioStore.getState().fireDepartmentManager('script');
    const managerId = useStudioStore.getState().ui.managerMarket[0].id;
    useStudioStore.getState().hireDepartmentManager({departmentId:'script',managerId});
    expect(useStudioStore.getState().ui.departments.find(d => d.departmentId === 'script')!.managerId).toBeNull();
  });
});
