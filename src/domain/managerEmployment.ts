import { canStaffDepartment } from './departmentOperations';
import { employmentContract, type ContractYears } from './employmentContracts';
import type { DepartmentId, ManagerProfile, StudioUiModel } from './uiTypes';

export function hireStudioManager(ui: StudioUiModel, managerId: string, candidates: ManagerProfile[] = ui.managerMarket, years: ContractYears = 1): StudioUiModel {
  if (ui.managers.some(manager => manager.id === managerId)) return ui;
  const candidate = candidates.find(manager => manager.id === managerId);
  if (!candidate) return ui;
  return { ...ui, managers: [...ui.managers, {...candidate,...employmentContract(candidate.level, ui.topBar.currentDate, years)}], managerMarket: candidates.filter(manager => manager.id !== managerId) };
}

export function assignStudioManager(ui: StudioUiModel, departmentId: DepartmentId, managerId: string | null): StudioUiModel {
  const target = ui.departments.find(department => department.departmentId === departmentId);
  if (!target || !canStaffDepartment(ui, departmentId)) return ui;
  if (managerId && !ui.managers.some(manager => manager.id === managerId)) return ui;
  if (target.managerId === managerId) return ui;
  return { ...ui, departments: ui.departments.map(department => {
    if (department.departmentId === departmentId) return { ...department, managerId };
    if (managerId && department.managerId === managerId) return { ...department, managerId: null };
    return department;
  }) };
}

export function dismissStudioManager(ui: StudioUiModel, managerId: string): StudioUiModel {
  const manager = ui.managers.find(person => person.id === managerId);
  if (!manager) return ui;
  return { ...ui,
    departments: ui.departments.map(department => department.managerId === managerId ? { ...department, managerId: null } : department),
    managers: ui.managers.filter(person => person.id !== managerId),
    managerMarket: ui.managerMarket.some(person => person.id === managerId) ? ui.managerMarket : [...ui.managerMarket, manager],
  };
}
