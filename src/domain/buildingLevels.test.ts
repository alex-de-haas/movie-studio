import { afterEach, describe, expect, it } from 'vitest';
import { advanceBuildingConstruction, constructBuilding, upgradeBuilding } from './construction';
import { buildingLevel, normalizeBuildingLevels, writerCapacity, writerHireIssue } from './buildings';
import { isDepartmentOperational } from './departmentOperations';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';
import { useStudioStore } from '../store/useStudioStore';
import type { StudioUiModel } from './uiTypes';
import { migrateBuildingOwnership } from '../persistence/buildingOwnershipMigration';

const advance = (ui: StudioUiModel, days: number) => { for (let d=0; d<days; d++) ui=advanceBuildingConstruction(ui); return ui; };
function sandbox() {
  const snapshot=captureSnapshot();
  return createScenarioSnapshot({employees:snapshot.employees,catalogs:snapshot.catalogs},'sandbox');
}
afterEach(() => useStudioStore.getState().reset());
describe('building levels and upgrades', () => {
  it('builds a quality-one complex with one stage and creates all five stages through upgrades', () => {
    const initial=sandbox();
    let ui=advance(constructBuilding(initial.ui,'pavilion'),28);
    expect(ui.pavilion).toMatchObject({stagesTotal:1,qualityLevel:1});
    expect(buildingLevel(ui,'pavilion')).toBe(1);
    ui=upgradeBuilding(ui,'pavilion');
    const charged=ui.topBar.balance;
    expect(upgradeBuilding(ui,'pavilion')).toBe(ui);
    ui=advance(ui,13);expect(ui.pavilion.stagesTotal).toBe(1);
    ui=advance(ui,1);expect(ui.pavilion).toMatchObject({stagesTotal:3,qualityLevel:2});
    expect(ui.topBar.balance).toBe(charged);
    ui=advance(upgradeBuilding(ui,'pavilion'),28);
    expect(ui.pavilion).toMatchObject({stagesTotal:5,qualityLevel:3});
    expect(() => upgradeBuilding(ui,'pavilion')).toThrow('cannot be upgraded');
    expect(ui.topBar.balance).toBe(initial.ui.topBar.balance-500000-1000000-2000000);
  });
  it('persists upgrade countdown and keeps old writing capacity and operations until completion', () => {
    const initial=sandbox();
    let ui=advance(constructBuilding(initial.ui,'script'),14);
    ui.departments[0].managerId='manager';
    expect(writerCapacity(ui)).toBe(2);
    ui=upgradeBuilding(ui,'script');
    expect(ui.topBar.balance).toBe(initial.ui.topBar.balance-75000-150000);
    expect(isDepartmentOperational(ui,'script')).toBe(true);
    ui=advance(ui,6);
    const restored=snapshotSchema.parse({...initial,ui}).ui as StudioUiModel;
    expect(restored.buildingUpgrades?.[0].daysRemaining).toBe(1);
    expect(writerCapacity(restored)).toBe(2);
    ui=advance(restored,1);expect(writerCapacity(ui)).toBe(5);
    ui=advance(upgradeBuilding(ui,'script'),14);expect(writerCapacity(ui)).toBe(10);
    expect(ui.topBar.balance).toBe(initial.ui.topBar.balance-75000-150000-300000);
  });
  it('rejects unavailable upgrades and insufficient funds atomically, permits exact payment', () => {
    const initial=sandbox();
    expect(() => upgradeBuilding(initial.ui,'script')).toThrow();
    expect(() => upgradeBuilding(constructBuilding(initial.ui,'script'),'script')).toThrow();
    const ui=advance(constructBuilding(initial.ui,'script'),14);
    ui.topBar.balance=149999;
    useStudioStore.setState({ui});
    expect(() => useStudioStore.getState().upgradeBuilding('script')).toThrow('Not enough funds');
    expect(useStudioStore.getState().ui).toBe(ui);
    expect(upgradeBuilding({...ui,topBar:{...ui.topBar,balance:150000}},'script').topBar.balance).toBe(0);
  });
  it('enforces hiring at 2, 5 and 10 writers and frees a slot after dismissal', () => {
    const initial=sandbox();
    let ui=advance(constructBuilding(initial.ui,'script'),14);
    const template=captureSnapshot().ui.departments.flatMap(d=>d.staff)[0];
    useStudioStore.setState({ui,employeeMarket:initial.employees});
    for (const [level,cap] of [[1,2],[2,5],[3,10]]) {
      if(level>1) {
        ui=advance(upgradeBuilding(useStudioStore.getState().ui,'script'),level===2?7:14);
        useStudioStore.setState({ui});
      }
      for(let i=useStudioStore.getState().ui.departments[0].staff.length;i<cap;i++)
        useStudioStore.getState().hireScriptWriter({writer:{...template,id:`test-writer-${i}`,name:`Writer ${i}`}});
      const before=useStudioStore.getState().ui;
      expect(() => useStudioStore.getState().hireScriptWriter({writer:{...template,id:'extra',name:'Extra'}})).toThrow('capacity reached');
      expect(useStudioStore.getState().ui).toBe(before);
    }
    useStudioStore.getState().fireScriptWriter({writerId:'test-writer-0'});
    expect(writerHireIssue(useStudioStore.getState().ui)).toBeNull();
  });
  it('migrates legacy capacity without charging or removing staff and retains already queued construction timing', () => {
    const initial=captureSnapshot();
    delete initial.ui.buildingLevels;
    initial.ui.pavilion.stagesTotal=4;initial.ui.pavilion.qualityLevel=2;
    const normalized=normalizeBuildingLevels(initial.ui);
    expect(normalized.pavilion).toMatchObject({stagesTotal:5,qualityLevel:3});
    expect(normalized.departments).toEqual(initial.ui.departments);
    expect(normalized.topBar).toEqual(initial.ui.topBar);
    expect(normalizeBuildingLevels(normalized)).toBe(normalized);
    const queued=sandbox().ui;queued.buildingConstruction=[{buildingId:'script',daysRemaining:2,totalDays:7}];
    expect(buildingLevel(advance(queued,2),'script')).toBe(1);
    const workspace={schemaVersion:1 as const,activeCampaignId:'old',library:{employees:initial.employees,catalogs:initial.catalogs},campaigns:[{id:'old',name:'Old',updatedAt:new Date().toISOString(),snapshot:initial}]};
    const migrated=migrateBuildingOwnership(workspace);
    expect(migrated.changed).toBe(true);
    expect(migrateBuildingOwnership(migrated.workspace).changed).toBe(false);
  });
});
