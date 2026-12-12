import type { StudioUiModel } from '../../domain/uiTypes';

export function preproductionStartIssue(ui: StudioUiModel): string | null {
  const construction = ui.buildingConstruction?.find(order => order.buildingId === 'preprod');
  if (construction) return `Pre-production is under construction · ${construction.daysRemaining} days left.`;
  const department = ui.departments.find(item => item.departmentId === 'preprod');
  if (!department || department.built === false) return 'Build the pre-production department to continue.';
  if (!department.managerId) return 'Assign a manager to the pre-production department to continue.';
  return null;
}

