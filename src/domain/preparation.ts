import { isDepartmentOperational } from './departmentOperations';
import { scenePlanProblems } from './scenePlanning';
import { buildCrewPoolsFromMarket, type EmployeeMarketRecord } from './employeeMarket';
import { estimateScriptCastSlots, generateScriptScenePlan } from './scriptTags';
import type { SceneLocationPlan, StudioUiModel, TimelineProject } from './uiTypes';

export interface PreparationDraft {
  producerId: string;
  directorId: string;
  dopId: string;
  castAssignmentBySlotId: Record<string, string>;
  scenePlan: SceneLocationPlan[];
}

export function preparationStory(project: TimelineProject) {
  return project.requiredTags ? {
    requiredTags: project.requiredTags,
    optionalTags: project.optionalTags ?? [],
    optionalTagsByAct: project.optionalTagsByAct ?? { act1: [], act2: [], act3: [] }
  } : null;
}

export function preparationScenes(project: TimelineProject) {
  const story = preparationStory(project);
  return story ? generateScriptScenePlan(story) : [];
}

export function newPreparation(project: TimelineProject): PreparationDraft {
  return { producerId: '', directorId: '', dopId: '', castAssignmentBySlotId: {}, scenePlan: preparationScenes(project).map(scene => ({ ...scene, locationCardId: null })) };
}

export function preparationIssues(project: TimelineProject, ui: StudioUiModel, employees: EmployeeMarketRecord[]): string[] {
  const draft = project.preparationDraft;
  if (!draft) return ['Open this film for preparation first.'];
  if (project.stage !== 'script' || !['ready', 'purchased'].includes(project.scriptStatus ?? '')) return ['This screenplay is not ready for preparation.'];
  const issues: string[] = [];
  if (!isDepartmentOperational(ui, 'preprod')) issues.push('Assign a manager to the preparation department.');
  const pools = buildCrewPoolsFromMarket(ui.topBar.currentDate, 'player', employees);
  for (const [field, label, pool] of [
    ['producerId', 'producer', pools.producers],
    ['directorId', 'director', pools.directors],
    ['dopId', 'cinematographer', pools.dops]
  ] as const) {
    if (!pool.some(person => person.id === draft[field])) issues.push(`Choose an available ${label}.`);
    else if (ui.timeline.some(p => p.projectId !== project.projectId && ['preprod', 'prod', 'post', ...(field === 'producerId' ? ['release'] : [])].includes(p.stage) && p.team[field] === draft[field])) issues.push(`The selected ${label} is busy on another film.`);
  }
  const story = preparationStory(project);
  if (!story) return [...issues, 'This project has no screenplay composition.'];
  const slots = estimateScriptCastSlots(story);
  const castIds = slots.map(slot => draft.castAssignmentBySlotId[slot.slotId] ?? '');
  if (castIds.some(id => !id || !pools.cast.some(actor => actor.id === id))) issues.push('Assign an available actor to every required role.');
  if (new Set(castIds.filter(Boolean)).size !== castIds.filter(Boolean).length) issues.push('Each actor can play only one required role in this film.');
  if (slots.some(slot => {
    const actor = pools.cast.find(p => p.id === draft.castAssignmentBySlotId[slot.slotId]);
    return actor && slot.requiredGender && actor.gender !== slot.requiredGender;
  })) issues.push('An actor does not match the required gender for their role.');
  const expected = preparationScenes(project);
  if (!draft.scenePlan.length || draft.scenePlan.length !== expected.length || new Set(draft.scenePlan.map(s => s.sceneId)).size !== expected.length || expected.some(s => !draft.scenePlan.some(d => d.sceneId === s.sceneId))) issues.push('Refresh the scene plan to include every screenplay scene.');
  if (draft.scenePlan.some(s => {
    const current = expected.find(e => e.sceneId === s.sceneId);
    return !current || !current.allowedLocationTypes.includes(s.locationType) || !s.allowedLocationTypes.includes(s.locationType);
  })) issues.push('Refresh the scene plan and choose a supported location for each scene.');
  return [...issues, ...scenePlanProblems(ui, project, draft.scenePlan)];
}
