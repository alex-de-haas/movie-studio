import { expect, test } from 'vitest';
import { useStudioStore } from '../../store/useStudioStore';
import { preproductionStartIssue } from './preproductionStartIssue';

test('requires a completed, staffed pre-production department', () => {
  useStudioStore.getState().reset();
  const ui = structuredClone(useStudioStore.getState().ui);
  const department = ui.departments.find(item => item.departmentId === 'preprod')!;
  department.built = false;
  expect(preproductionStartIssue(ui)).toMatch(/^Build/);
  ui.buildingConstruction = [{buildingId:'preprod',daysRemaining:3,totalDays:7}];
  expect(preproductionStartIssue(ui)).toMatch(/3 days left/);
  ui.buildingConstruction = [];
  department.built = true; department.managerId = null;
  expect(preproductionStartIssue(ui)).toMatch(/^Assign a manager/);
  department.managerId = 'manager';
  expect(preproductionStartIssue(ui)).toBeNull();
});
