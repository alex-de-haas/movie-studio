import { describe, expect, it } from 'vitest';
import { initialStudioUiModel } from '../../domain/uiSeed';
import { advanceBuildingConstruction, constructBuilding } from '../../domain/construction';
import { departmentOpeningPlan, type StudioArea } from './studioAreas';

function emptyStudio() {
  const ui = structuredClone(initialStudioUiModel);
  ui.departments.forEach(department => { department.built = false; department.managerId = null; department.staff = []; });
  ui.ownedAuxiliaryBuildings = []; ui.buildingConstruction = []; ui.buildingUpgrades = []; ui.buildingLevels = {};
  ui.topBar.balance = 10000000;
  return ui;
}

describe('department opening workspace', () => {
  it.each(['script', 'preprod', 'prod', 'post', 'release', 'pavilion', 'administration', 'research'] as StudioArea[])(
    'opens the %s workspace as soon as construction begins and keeps it open after completion', area => {
      const initial = emptyStudio();
      const plan = departmentOpeningPlan(initial, area)!;
      expect(plan).toBeDefined();
      let ui = constructBuilding(initial, plan.id);
      expect(departmentOpeningPlan(ui, area)).toBeUndefined();
      expect(ui.topBar.balance).toBe(initial.topBar.balance - plan.constructionCost);
      for (let day = 0; day < plan.constructionDays; day++) ui = advanceBuildingConstruction(ui);
      expect(departmentOpeningPlan(ui, area)).toBeUndefined();
      expect(departmentOpeningPlan(initial, area)?.id).toBe(plan.id);
    });
  it('starts production with its office, not a sound stage or prop workshop', () => {
    expect(departmentOpeningPlan(emptyStudio(), 'prod')?.id).toBe('prod');
    expect(departmentOpeningPlan(emptyStudio(), 'post')?.id).toBe('post');
    expect(departmentOpeningPlan(emptyStudio(), 'pavilion')?.id).toBe('pavilion');
  });
  it('retains an existing auxiliary facility workspace and ignores construction in other areas', () => {
    const ui = constructBuilding(emptyStudio(), 'recording');
    expect(departmentOpeningPlan(ui, 'post')).toBeUndefined();
    expect(departmentOpeningPlan(ui, 'preprod')?.id).toBe('preprod');
    expect(departmentOpeningPlan(ui, undefined)).toBeUndefined();
  });
});
