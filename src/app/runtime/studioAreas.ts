import { buildingConstruction, buildingDefinitions, ownsBuilding, type BuildingId } from '../../domain/buildings';
import type { DepartmentId, StudioUiModel } from '../../domain/uiTypes';

export type StudioArea = DepartmentId | 'administration' | 'research';
export const areaBuildings: Record<StudioArea, readonly BuildingId[]> = {
  script: ['script'], preprod: ['preprod'], prod: ['prod', 'pavilion', 'props'],
  pavilion: ['prod', 'pavilion', 'props'], post: ['post', 'recording', 'music'], release: ['release'],
  administration: ['wellbeing'], research: ['research'],
};

/** A construction order already opens the workspace for advance staffing. */
export function departmentOpeningPlan(ui: StudioUiModel, area: StudioArea | undefined) {
  if (!area) return undefined;
  const ids = area === 'pavilion' ? ['pavilion'] : areaBuildings[area];
  const entries = buildingDefinitions.filter(plan => ids.includes(plan.id));
  if (entries.some(plan => ownsBuilding(ui, plan) || buildingConstruction(ui, plan.id))) return undefined;
  return entries.find(plan => plan.id === ids[0]);
}
