import { managerContractEnd } from '../domain/managerContracts';
import { normalizeBuildingLevels } from '../domain/buildings';
import { initialStudioUiModel } from '../domain/uiSeed';
import { buildStudioPersonnelFromMarket } from '../domain/employeeMarket';
import type { Snapshot, Workspace } from './schema';

export type StartScenario = 'developer' | 'sandbox';
export const startScenarios = [
  { id: 'sandbox' as const, name: 'Sandbox', description: 'A fresh studio with no buildings, employees or films. Start with $10 million.', capital: '$10,000,000' },
  { id: 'developer' as const, name: 'Developer scenario', description: 'The original start: an established studio, staffed departments and films already in development.', capital: '$1,240,000' },
];

export function createScenarioSnapshot(library: Workspace['library'], scenario: StartScenario): Snapshot {
  const employees = structuredClone(library.employees);
  // Contract dates belong to a campaign, not the reusable employee library.
  employees.forEach(person => { delete person.contractEndsOn; });
  const ui = structuredClone(initialStudioUiModel);
  ui.startScenario = scenario;
  if (scenario === 'sandbox') {
    for (const person of employees) {
      if (person.studioId === 'player') {
        person.studioId = null;
        person.departmentId = null;
        person.experience = 0;
      }
    }
    ui.topBar = { currentDate: '1920-01-01', balance: 10_000_000, reputation: 0, influence: 0, timeSpeed: 0 };
    ui.timeline = [];
    ui.archivedProjects = [];
    ui.stageCompletionEvents = [];
    delete ui.writingDesk;
    delete ui.activePreparationProjectId;
    ui.departments = ui.departments.map(department => ({ ...department, built: false, managerId: null, staff: [], kpi: { efficiency: 0, upkeepCostPerDay: 0 } }));
    ui.pavilion = { ...ui.pavilion, stagesTotal: 0, stagesBusy: 0, qualityLevel: 1 };
  }
  employees.forEach(person => {if (person.studioId === 'player') {person.contractYears ??= 1;person.contractEndsOn = managerContractEnd(ui.topBar.currentDate,person.contractYears);}});
  const personnel = buildStudioPersonnelFromMarket(ui.topBar.currentDate, 'player', employees);
  ui.managers = personnel.managers;
  for (const manager of personnel.managers) {
    const employee = employees.find(person => person.id === manager.id);
    if (employee) employee.contractEndsOn = manager.contractEndsOn;
  }
  ui.managerMarket = personnel.managerMarket;
  ui.departments = ui.departments.map(department => ({ ...department,
    managerId: personnel.managers.find(manager => employees.find(person => person.id === manager.id)?.departmentId === department.departmentId)?.id ?? null,
    staff: personnel.departmentStaffById[department.departmentId],
  }));
  return { schemaVersion: 1, ui: normalizeBuildingLevels(ui), employees, catalogs: structuredClone(library.catalogs), dayProgress: 0, previousTimeSpeed: 1 };
}
