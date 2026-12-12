import { useStudioStore } from '../store/useStudioStore';
import { advanceTime, suspendClock } from '../runtime/clock';
import { describe, expect, it } from 'vitest';
import { advanceBuildingConstruction, constructBuilding } from './construction';
import { buildingDefinitions, buildingConstruction, ownsBuilding } from './buildings';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';

function sandbox() {
  const snapshot = captureSnapshot();
  return createScenarioSnapshot({employees:snapshot.employees,catalogs:snapshot.catalogs},'sandbox');
}

describe('paid building construction', () => {
  it('advances construction only with simulation days and preserves already completed buildings', () => {
    useStudioStore.getState().reset();
    const snapshot=sandbox();
    useStudioStore.setState({ui:snapshot.ui,employeeMarket:snapshot.employees,dayProgress:0});
    suspendClock(false);
    useStudioStore.getState().buildBuilding('script');
    advanceTime(14000);
    expect(buildingConstruction(useStudioStore.getState().ui,'script')?.daysRemaining).toBe(14);
    useStudioStore.getState().setTimeSpeed(1);
    advanceTime(26000);
    expect(buildingConstruction(useStudioStore.getState().ui,'script')?.daysRemaining).toBe(1);
    expect(useStudioStore.getState().ui.departments[0].built).toBe(false);
    expect(useStudioStore.getState().ui.topBar.balance).toBe(10000000 - buildingDefinitions.find(b => b.id === 'script')!.constructionCost);
    advanceTime(2000);
    expect(useStudioStore.getState().ui.departments[0].built).toBe(true);
    expect(useStudioStore.getState().ui.departments[0].kpi.upkeepCostPerDay).toBeGreaterThan(0);
    expect(useStudioStore.getState().ui.topBar.balance).toBe(10000000 - buildingDefinitions.find(b => b.id === 'script')!.constructionCost);
    useStudioStore.getState().reset();
  });
  it('queues and completes every catalog type once and charges once per building and preserves empty staffing and projects', () => {
    const initial = sandbox();
    let ui = initial.ui;
    for (const building of buildingDefinitions) {
      expect(ownsBuilding(ui,building)).toBe(false);
      ui = constructBuilding(ui,building.id);
      expect(ownsBuilding(ui,building)).toBe(false);
      expect(buildingConstruction(ui,building.id)?.daysRemaining).toBe(building.constructionDays);
      expect(constructBuilding(ui,building.id)).toBe(ui);
    }
    expect(ui.pavilion.stagesTotal).toBe(0);
    expect(snapshotSchema.parse({...initial,ui}).ui).toEqual(ui);
    for(let day=0;day<13;day++) ui=advanceBuildingConstruction(ui);
    expect(ui.departments.every(department=>department.built===false&&department.kpi.upkeepCostPerDay===0)).toBe(true);
    expect(buildingConstruction(ui,'script')?.daysRemaining).toBe(1);
    for(let day=0;day<15;day++) ui=advanceBuildingConstruction(ui);
    expect(buildingDefinitions.every(building=>ownsBuilding(ui,building))).toBe(true);
    expect(ui.buildingConstruction).toEqual([]);
    expect(ui.pavilion.stagesTotal).toBe(1);
    expect(ui.ownedAuxiliaryBuildings).toHaveLength(5);
    expect(ui.topBar.balance).toBe(initial.ui.topBar.balance - buildingDefinitions.reduce((sum, building) => sum + building.constructionCost, 0));
    for (const building of buildingDefinitions) expect(constructBuilding(ui, building.id)).toBe(ui);
    expect(ui.timeline).toEqual([]);
    expect(ui.departments.every(department=>department.managerId===null&&department.staff.length===0)).toBe(true);
    expect(snapshotSchema.parse({...initial,ui}).ui).toEqual(ui);
  });
  it('rejects insufficient funds atomically and permits the exact price', () => {
    const {ui} = sandbox();
    const cost = buildingDefinitions.find(b => b.id === 'research')!.constructionCost;
    const poor = {...ui, topBar:{...ui.topBar, balance:cost - 1}};
    useStudioStore.setState({ui:poor});
    expect(() => useStudioStore.getState().buildBuilding('research')).toThrow('Not enough funds');
    expect(useStudioStore.getState().ui).toBe(poor);
    const exact = constructBuilding({...poor, topBar:{...poor.topBar,balance:cost}}, 'research');
    expect(exact.topBar.balance).toBe(0);
    expect(constructBuilding(exact, 'research')).toBe(exact);
    expect(snapshotSchema.parse({...sandbox(),ui:exact}).ui).toEqual(exact);
    let completed = structuredClone(exact);
    for (let day = 0; day < 14; day++) completed = advanceBuildingConstruction(completed);
    expect(completed.topBar.balance).toBe(0);
    expect(ownsBuilding(completed, buildingDefinitions.find(b => b.id === 'research')!)).toBe(true);
    useStudioStore.getState().reset();
  });
  it('leaves unrelated departments and stages alone when constructing one department', () => {
    const {ui} = sandbox();
    const built = constructBuilding(ui,'script');
    expect(built.departments.find(department=>department.departmentId==='script')).toMatchObject({built:false});
    expect(buildingConstruction(built,'script')?.daysRemaining).toBe(14);
    expect(built.departments.filter(department=>department.departmentId!=='script')).toEqual(ui.departments.filter(department=>department.departmentId!=='script'));
    expect(built.pavilion).toEqual(ui.pavilion);
    expect(ui.departments.every(department=>department.built===false)).toBe(true);
  });
  it('does not reduce an existing complex capacity or quality', () => {
    const snapshot = captureSnapshot();
    const developer = createScenarioSnapshot({employees:snapshot.employees,catalogs:snapshot.catalogs},'developer');
    expect(constructBuilding(developer.ui,'pavilion')).toBe(developer.ui);
  });
});
