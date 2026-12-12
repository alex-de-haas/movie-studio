import { buildingDefinitions, buildingConstruction, ownsBuilding, type BuildingId, nextBuildingUpgrade, normalizeBuildingLevels, stageCapacityAtLevel } from './buildings';
import { initialStudioUiModel } from './uiSeed';
import type { AuxiliaryBuildingId, StudioUiModel } from './uiTypes';

function completeBuilding(ui: StudioUiModel, id: BuildingId): StudioUiModel {
  const definition = buildingDefinitions.find(building => building.id === id);
  if (!definition) throw new Error('Unknown building.');
  if (ownsBuilding(ui, definition)) return ui;
  if (!definition.departmentId) {
    return { ...ui, buildingLevels: {...ui.buildingLevels, [id]: 1}, ownedAuxiliaryBuildings: [...(ui.ownedAuxiliaryBuildings ?? []), id as AuxiliaryBuildingId] };
  }
  const template = initialStudioUiModel.departments.find(department => department.departmentId === definition.departmentId)!;
  if (!ui.departments.some(department => department.departmentId === definition.departmentId)) throw new Error('The department definition is missing.');
  return {
    ...ui,
    buildingLevels: {...ui.buildingLevels, [id]: 1},
    departments: ui.departments.map(department => department.departmentId === definition.departmentId
      ? { ...department, built: true, kpi: { ...department.kpi, upkeepCostPerDay: template.kpi.upkeepCostPerDay } }
      : department),
    pavilion: id === 'pavilion' ? { ...ui.pavilion, stagesTotal: 1, stagesBusy: 0, qualityLevel: 1 } : ui.pavilion,
  };
}


/** Charge once and reserve a unique building; ownership and operation begin on completion. */
export function constructBuilding(ui: StudioUiModel, id: BuildingId): StudioUiModel {
  const definition = buildingDefinitions.find(building => building.id === id);
  if (!definition) throw new Error('Unknown building.');
  if (ownsBuilding(ui, definition) || buildingConstruction(ui, id)) return ui;
  if (definition.departmentId && !ui.departments.some(department => department.departmentId === definition.departmentId)) throw new Error('The department definition is missing.');
  if (ui.topBar.balance < definition.constructionCost) throw new Error(`Not enough funds to build ${definition.name}.`);
  return { ...ui, topBar: { ...ui.topBar, balance: ui.topBar.balance - definition.constructionCost }, buildingConstruction: [...(ui.buildingConstruction ?? []), {
    buildingId:id, daysRemaining:definition.constructionDays, totalDays:definition.constructionDays,
  }] };
}

/** Called once per completed simulation day, never from a wall-clock or reload effect. */
export function advanceBuildingConstruction(ui: StudioUiModel): StudioUiModel {
  if (!ui.buildingConstruction?.length && !ui.buildingUpgrades?.length) return ui;
  const completed = (ui.buildingConstruction ?? []).filter(order => order.daysRemaining <= 1);
  let next: StudioUiModel = { ...ui, buildingConstruction: (ui.buildingConstruction ?? [])
    .filter(order => order.daysRemaining > 1)
    .map(order => ({...order,daysRemaining:order.daysRemaining-1})) };
  for (const order of completed) next = completeBuilding(next, order.buildingId);
  const finishedUpgrades = (ui.buildingUpgrades ?? []).filter(order => order.daysRemaining <= 1);
  next = {...next, buildingUpgrades: (ui.buildingUpgrades ?? []).filter(order => order.daysRemaining > 1)
    .map(order => ({...order, daysRemaining: order.daysRemaining - 1}))};
  for (const order of finishedUpgrades) next = {...next,
    buildingLevels: {...next.buildingLevels, [order.buildingId]: order.targetLevel},
    pavilion: order.buildingId === 'pavilion' ? {...next.pavilion,
      stagesTotal: Math.max(next.pavilion.stagesTotal, stageCapacityAtLevel(order.targetLevel)),
      qualityLevel: order.targetLevel} : next.pavilion};
  return next;
}


/** Existing operations keep their old capacity until the paid upgrade completes. */
export function upgradeBuilding(source: StudioUiModel, id: BuildingId): StudioUiModel {
  if (source.buildingUpgrades?.some(order => order.buildingId === id)) return source;
  const ui = normalizeBuildingLevels(source);
  const upgrade = nextBuildingUpgrade(ui, id);
  if (!upgrade || buildingConstruction(ui, id)) throw new Error('This building cannot be upgraded.');
  if (ui.topBar.balance < upgrade.cost) throw new Error('Not enough funds to upgrade this building.');
  return {...ui, topBar: {...ui.topBar, balance: ui.topBar.balance - upgrade.cost},
    buildingUpgrades: [...(ui.buildingUpgrades ?? []), {buildingId: id, targetLevel: upgrade.targetLevel,
      daysRemaining: upgrade.days, totalDays: upgrade.days}]};
}
