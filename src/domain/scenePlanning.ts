import { isDepartmentOperational, soundStageUnavailableReason } from './departmentOperations';
import type { PavilionOverview, SceneLocationPlan, StudioUiModel, TimelineProject } from './uiTypes';
import { addCalendarDays, fullShootingDays, stageProgressPerDay } from './productionTiming';

export interface LocationCard {
  id: string;
  type: 'pavilion' | 'outdoor';
  name: string;
  quality?: number;
}
export interface PlannedScene {
  sceneId: string;
  start: string;
  end: string;
  days: number;
  complete: boolean;
}
export interface StageReservation extends PlannedScene {
  cardId: string;
  projectId: string;
  film: string;
  provisional: boolean;
  automatic: boolean;
}
export function locationCards(pavilion: PavilionOverview): LocationCard[] {
  return [
    ...Array.from({ length: Math.max(0, Math.floor(pavilion.stagesTotal)) }, (_, index) => ({
      id: `${pavilion.pavilionId}:stage:${index + 1}`, type: 'pavilion' as const,
      name: `Sound stage ${index + 1}`, quality: pavilion.qualityLevel
    })),
    { id: 'outdoor', type: 'outdoor', name: 'On location' }
  ];
}

export function forecastScenes(project: TimelineProject, plan: SceneLocationPlan[], date: string): PlannedScene[] {
  const elapsed = project.stage === 'prod' ? Math.max(0, Math.round(project.progress / stageProgressPerDay.prod)) : 0;
  const preparationDays = project.stage === 'prod' ? 0 : Math.max(0, Math.ceil(((project.stage === 'preprod' ? 1 - project.progress : 1) / stageProgressPerDay.preprod) - 1e-8));
  const firstDay = addCalendarDays(date, preparationDays + 1 - elapsed);
  const total = Math.max(fullShootingDays, plan.length);
  return plan.map((scene, index) => {
    const startOffset = Math.floor(index * total / plan.length);
    const endOffset = Math.floor((index + 1) * total / plan.length) - 1;
    const complete = endOffset < elapsed;
    return { sceneId: scene.sceneId, start: addCalendarDays(firstDay, Math.max(startOffset, elapsed)), end: addCalendarDays(firstDay, endOffset), days: endOffset - startOffset + 1, complete };
  });
}
const overlaps = (a: PlannedScene, b: PlannedScene) => !a.complete && !b.complete && a.start <= b.end && b.start <= a.end;

export function forecastReservations(ui: StudioUiModel, excludeProjectId: string): StageReservation[] {
  const stages = locationCards(ui.pavilion).filter(card => card.type === 'pavilion');
  const rows: Array<{ project: TimelineProject; scene: SceneLocationPlan; timing: PlannedScene }> = [];
  for (const project of [...ui.timeline].sort((a,b) => a.projectId.localeCompare(b.projectId))) {
    if (project.projectId === excludeProjectId) continue;
    if (!['preprod','prod'].includes(project.stage) && !(project.stage === 'script' && project.preparationDraft && ['ready','purchased'].includes(project.scriptStatus ?? ''))) continue;
    const plan = project.stage === 'script' ? project.preparationDraft!.scenePlan : project.scenePlan;
    forecastScenes(project, plan, ui.topBar.currentDate).forEach((timing, index) => {
      if (!timing.complete && plan[index].locationType === 'pavilion' && plan[index].locationCardId !== null) rows.push({ project, scene: plan[index], timing });
    });
  }
  const reservations: StageReservation[] = [];
  const record = (row: typeof rows[number], cardId: string, automatic: boolean) => reservations.push({ ...row.timing, cardId, projectId: row.project.projectId, film: row.project.title, provisional: row.project.stage === 'script', automatic });
  // Explicit choices take precedence; old type-only plans receive a labeled, provisional first-fit allocation.
  for (const row of rows.filter(row => row.scene.locationCardId !== undefined)) {
    if (stages.some(stage => stage.id === row.scene.locationCardId)) record(row, row.scene.locationCardId!, false);
  }
  for (const row of rows.filter(row => row.scene.locationCardId === undefined)) {
    const free = stages.find(stage => !reservations.some(existing => existing.cardId === stage.id && overlaps(existing, row.timing)));
    if (free) record(row, free.id, true);
    else stages.forEach(stage => record(row, stage.id, true));
  }
  return reservations;
}

export function sceneLocationProblem(ui: StudioUiModel, project: TimelineProject, plan: SceneLocationPlan[], sceneId: string, cardId: string): string | null {
  const scene = plan.find(item => item.sceneId === sceneId);
  const card = locationCards(ui.pavilion).find(item => item.id === cardId);
  if (!scene || !card) return 'This location card is no longer available.';
  if (!scene.allowedLocationTypes.includes(card.type)) return `This screenplay scene requires ${scene.allowedLocationTypes.map(type => type === 'pavilion' ? 'a sound stage' : 'an outdoor location').join(' or ')}.`;
  if (card.type === 'outdoor') return null;
  if (!isDepartmentOperational(ui, 'pavilion')) return soundStageUnavailableReason;
  const timing = forecastScenes(project, plan, ui.topBar.currentDate).find(item => item.sceneId === sceneId)!;
  const conflict = forecastReservations(ui, project.projectId).find(item => item.cardId === cardId && overlaps(item, timing));
  return conflict ? `${card.name} is unavailable: ${conflict.film}, ${conflict.start} – ${conflict.end}${conflict.automatic ? ' (estimated allocation of an earlier plan)' : conflict.provisional ? ' (preparation draft)' : ''}.` : null;
}

export function scenePlanProblems(ui: StudioUiModel, project: TimelineProject, plan: SceneLocationPlan[]): string[] {
  const issues: string[] = [];
  if (plan.some(scene => scene.locationCardId === null)) issues.push('Place a location card on every empty scene.');
  for (const scene of plan) {
    if (scene.locationCardId == null) continue;
    const card = locationCards(ui.pavilion).find(item => item.id === scene.locationCardId);
    if (card && card.type !== scene.locationType) issues.push('A scene location card does not match its saved location type.');
    const problem = sceneLocationProblem(ui, project, plan, scene.sceneId, scene.locationCardId);
    if (problem) issues.push(problem);
  }
  return [...new Set(issues)];
}
