import type { StudioUiModel, TimelineProject } from '@/domain/uiTypes';

export function isProjectVisibleInFacilityShelf(project: TimelineProject, ui: StudioUiModel) {
  if (project.stage !== 'script' || (project.scriptStatus !== 'ready' && project.scriptStatus !== 'purchased')) return true;
  return ui.stageCompletionEvents.some(event => event.kind === 'script_completed' &&
    (event.projectId === project.projectId || (Boolean(project.scriptId) && event.scriptId === project.scriptId)));
}

export function hudProjectStatus(project: TimelineProject, ui: StudioUiModel) {
  const ready = project.stage === 'script' && (project.scriptStatus === 'ready' || project.scriptStatus === 'purchased');
  const fraction = project.stage === 'script' && !ready && (project.writeDaysTotal ?? 0) > 0
    ? 1 - (project.writeDaysLeft ?? project.writeDaysTotal!) / project.writeDaysTotal!
    : project.progress;
  const percent = ready ? 100 : Math.round(Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0)) * 100);
  if (ready) return { percent, label: 'Ready for preparation', tone: 'ready' };
  if (project.stage === 'release' && project.releasePlan && ui.topBar.currentDate > project.releasePlan.endDate)
    return { percent, label: 'Release finished', tone: 'ready' };
  if (ui.stageCompletionEvents.some(event => event.projectId === project.projectId || (event.kind === 'script_completed' && event.scriptId === project.scriptId)))
    return { percent, label: 'Decision required', tone: 'attention' };
  if (!ui.departments.find(department => department.departmentId === project.stage)?.managerId)
    return { percent, label: 'Needs a manager', tone: 'attention' };
  if (project.stage === 'script' && !project.scriptWriterId)
    return { percent, label: 'Waiting for writer', tone: 'attention' };
  if (project.blockingReasons.length)
    return { percent, label: 'Blocked', tone: 'attention' };
  if (project.stage === 'release' && !project.releasePlan)
    return { percent, label: 'Needs release plan', tone: 'attention' };
  if (project.stage === 'release' && project.releasePlan && ui.topBar.currentDate < project.releasePlan.startDate)
    return { percent, label: 'Scheduled', tone: 'waiting' };
  if (fraction >= 1) return { percent, label: 'Stage complete', tone: 'ready' };
  return { percent, label: ui.topBar.timeSpeed === 0 ? 'Time paused' : 'In progress', tone: 'working' };
}
