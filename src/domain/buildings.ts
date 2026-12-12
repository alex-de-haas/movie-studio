import type { AuxiliaryBuildingId, DepartmentId, StudioUiModel } from './uiTypes';

export type BuildingId = DepartmentId | AuxiliaryBuildingId;
export interface BuildingDefinition {
  id: BuildingId;
  departmentId?: DepartmentId;
  name: string;
  description: string;
  purpose: string;
  group: 'Production' | 'Facilities' | 'Research & support';
  kind: 'Unique building';
  constructionDays: number;
  constructionCost: number;
  availability: { fromDate?: string; requiredTechnologyIds: readonly string[] };
  related: readonly BuildingId[];
}

// Shared by construction and encyclopedia. No era or research gates are active.
const entries: readonly Omit<BuildingDefinition, 'kind' | 'availability' | 'constructionDays'>[] = [
  {id:'script',constructionCost:75000,departmentId:'script',name:'Writing department',description:'Develop stories and write screenplays with your screenwriters.',purpose:'Choose a writer, compose a story from cards and follow the screenplay until it is ready for preparation. Finished screenplays can also be purchased.',group:'Production',related:['preprod']},
  {id:'preprod',constructionCost:150000,departmentId:'preprod',name:'Pre-production',description:'Plan each picture, choose its cast and crew, and arrange locations.',purpose:'Assign the team and plan shooting scenes with sound stages or outdoor locations. Review the forecast and resolve missing assignments before starting preparation. Levels 1, 2 and 3 allow 2, 5 and 10 employed producers.',group:'Production',related:['script','pavilion','prod']},
  {id:'prod',constructionCost:300000,departmentId:'prod',name:'Production',description:'Manage shooting and follow your films through production.',purpose:'Follow films through shooting after their preparation is complete. Sound stage capacity and team commitments matter to the production plan.',group:'Production',related:['preprod','pavilion','post']},
  {id:'post',constructionCost:200000,departmentId:'post',name:'Post-production',description:'Edit the footage and prepare the music for your films.',purpose:'Assign editing and music specialists and follow the film through post-production before distribution.',group:'Production',related:['prod','release']},
  {id:'release',constructionCost:100000,departmentId:'release',name:'Distribution',description:'Plan distribution and bring completed films to the screen.',purpose:'Manage release decisions and follow the financial results of completed pictures.',group:'Production',related:['post']},
  {id:'pavilion',constructionCost:500000,departmentId:'pavilion',name:'Sound stage complex',description:'One studio complex containing your individual shooting stages.',purpose:'Each stage can be assigned to a scene and inspected for planned shoots. Stages currently share the quality of their complex. Upgrading the complex adds stages automatically: levels 1, 2 and 3 provide 1, 3 and 5 stages with matching quality.',group:'Facilities',related:['preprod','prod']},
  {id:'props',constructionCost:125000,name:'Prop workshop',description:'Produce sets and props for your pictures.',purpose:'A facility for sets and props. Its production effects, staffing and operating costs have not been defined yet.',group:'Facilities',related:['prod','research']},
  {id:'research',constructionCost:250000,name:'Research laboratory',description:'Explore new techniques for your studio.',purpose:'A research facility whose research system is still in design. Research topics, specialist facilities and their unlock dependencies are still being designed; no technology is currently required to access a building plan.',group:'Research & support',related:['props']},
  {id:'recording',constructionCost:175000,name:'Recording studio',description:'Record dialogue and sound for your films.',purpose:'A dedicated sound facility. Its capabilities and relationship to post-production have not been implemented yet.',group:'Facilities',related:['post','music']},
  {id:'music',constructionCost:150000,name:'Music hall',description:'Give composers and musicians a dedicated recording space.',purpose:'A music facility. Its staffing, effects and research dependencies have not been defined yet.',group:'Facilities',related:['post','recording']},
  {id:'wellbeing',constructionCost:100000,name:'Staff retreat',description:'A place for staff to rest between demanding productions.',purpose:'A staff support facility. Recovery effects, capacity and staffing remain design questions, not active bonuses.',group:'Research & support',related:['research']},
];

export const buildingDefinitions: readonly BuildingDefinition[] = entries.map(entry => ({
  ...entry, kind:'Unique building', constructionDays:entry.id === 'pavilion' ? 28 : 14, availability:{requiredTechnologyIds:[]}
}));

export function ownsBuilding(ui: StudioUiModel, building: BuildingDefinition): boolean {
  return building.departmentId
    ? ui.departments.some(department => department.departmentId === building.departmentId && department.built !== false)
    : (ui.ownedAuxiliaryBuildings ?? []).includes(building.id as AuxiliaryBuildingId);
}

export function buildingAvailability(building: BuildingDefinition) {
  return {
    period: building.availability.fromDate ? `From ${building.availability.fromDate}` : 'Any period',
    research: building.availability.requiredTechnologyIds.length ? building.availability.requiredTechnologyIds.join(', ') : 'No research required',
  };
}

export function buildingConstruction(ui: StudioUiModel, id: BuildingId) {
  return ui.buildingConstruction?.find(order => order.buildingId === id);
}


export function buildingLevel(ui: StudioUiModel, id: BuildingId): number {
  const definition = buildingDefinitions.find(item => item.id === id)!;
  if (!ownsBuilding(ui, definition)) return 0;
  if (ui.buildingLevels?.[id]) return ui.buildingLevels[id]!;
  // Legacy studios retain enough space for their existing people and stages.
  if (id === 'script') {
    const count = ui.departments.find(d => d.departmentId === 'script')?.staff.length ?? 0;
    return count > 5 ? 3 : count > 2 ? 2 : 1;
  }
  if (id === 'pavilion') return Math.min(3, Math.max(ui.pavilion.qualityLevel, ui.pavilion.stagesTotal > 3 ? 3 : ui.pavilion.stagesTotal > 1 ? 2 : 1));
  return 1;
}

export const writerCapacityAtLevel = (level: number) => [0, 2, 5, 10][level] ?? 10;
export const stageCapacityAtLevel = (level: number) => [0, 1, 3, 5][level] ?? 5;
export const writerCapacity = (ui: StudioUiModel) => writerCapacityAtLevel(buildingConstruction(ui, 'script') ? 1 : buildingLevel(ui, 'script'));
export function writerHireIssue(ui: StudioUiModel): string | null {
  const capacity = writerCapacity(ui);
  if (!capacity) return 'Build the writing department before hiring screenwriters.';
  const count = ui.departments.find(d => d.departmentId === 'script')?.staff.length ?? 0;
  return count >= capacity ? `Writer capacity reached (${count}/${capacity}). ${buildingLevel(ui, 'script') < 3 ? 'Upgrade the writing department to hire more.' : 'Dismiss a writer to free a place.'}` : null;
}

export function nextBuildingUpgrade(ui: StudioUiModel, id: BuildingId) {
  const level = buildingLevel(ui, id);
  if ((id !== 'script' && id !== 'preprod' && id !== 'pavilion') || level < 1 || level >= 3) return null;
  const targetLevel = (level + 1) as 2 | 3;
  const definition = buildingDefinitions.find(item => item.id === id)!;
  return {targetLevel, cost: definition.constructionCost * (targetLevel === 2 ? 2 : 4),
    days: (id === 'pavilion' ? 14 : 7) * (targetLevel === 2 ? 1 : 2)};
}

/** Assign levels to legacy ownership once without removing staff, reservations or capacity. */
export function normalizeBuildingLevels(ui: StudioUiModel): StudioUiModel {
  const missing = buildingDefinitions.filter(item => ownsBuilding(ui, item) && !ui.buildingLevels?.[item.id]);
  if (!missing.length) return ui;
  const buildingLevels = {...ui.buildingLevels};
  for (const item of missing) buildingLevels[item.id] = buildingLevel(ui, item.id);
  const pavilionLevel = missing.some(item => item.id === 'pavilion') ? buildingLevels.pavilion : undefined;
  return {...ui, buildingLevels, pavilion: pavilionLevel ? {...ui.pavilion,
    stagesTotal: Math.max(ui.pavilion.stagesTotal, stageCapacityAtLevel(pavilionLevel)),
    qualityLevel: Math.max(ui.pavilion.qualityLevel, pavilionLevel)} : ui.pavilion};
}
