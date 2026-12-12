import type { DepartmentId, StudioUiModel } from './uiTypes';

/** Completed buildings need an assigned manager before they can operate. */
export function isDepartmentOperational(ui: StudioUiModel, id: DepartmentId): boolean {
  const department = ui.departments.find(item => item.departmentId === id);
  return Boolean(department && department.built !== false && department.managerId &&
    !ui.buildingConstruction?.some(order => order.buildingId === id));
}

export const soundStageUnavailableReason = 'Sound stage complex stopped. Complete construction and assign a manager.';

/** Construction reserves the department and permits staffing before operations start. */
export function canStaffDepartment(ui: StudioUiModel, id: DepartmentId): boolean {
  const department = ui.departments.find(item => item.departmentId === id);
  return Boolean(department && (department.built !== false || ui.buildingConstruction?.some(order => order.buildingId === id)));
}
