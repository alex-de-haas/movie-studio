import { afterEach, beforeEach, expect, it } from 'vitest';
import { managerContractDaysLeft, managerContractEnd } from './managerContracts';
import { migrateManagerContracts } from '../persistence/managerContractMigration';
import { captureSnapshot } from '../persistence/runtime';
import { workspaceSchema, type Workspace } from '../persistence/schema';
import { useStudioStore } from '../store/useStudioStore';

beforeEach(() => useStudioStore.getState().reset());
afterEach(() => useStudioStore.getState().reset());

it('counts real calendar days and handles a leap-day anniversary and expiry', () => {
  expect(managerContractEnd('1920-02-29',1)).toBe('1921-02-28');
  expect(managerContractEnd('1920-02-29',4)).toBe('1924-02-29');
  expect(managerContractDaysLeft('1921-01-09','1920-01-09')).toBe(366);
  expect(managerContractDaysLeft('1921-01-09','1921-01-08')).toBe(1);
  expect(managerContractDaysLeft('1921-01-09','1921-01-09')).toBe(0);
  expect(managerContractDaysLeft('1921-01-09','1921-02-09')).toBe(0);
});

it('migrates missing dates once from each campaign date and preserves existing deadlines', () => {
  const snapshot = captureSnapshot();
  snapshot.ui.topBar.currentDate='1920-03-01';
  snapshot.ui.managers.forEach(manager=>{delete manager.contractEndsOn;});
  snapshot.employees.forEach(person=>{delete person.contractEndsOn;});
  snapshot.ui.managers[1].contractEndsOn='1922-06-12';
  const source: Workspace={schemaVersion:1,activeCampaignId:'one',library:{employees:snapshot.employees,catalogs:snapshot.catalogs},campaigns:[{id:'one',name:'Studio',updatedAt:'2026-09-11T00:00:00Z',snapshot}]};
  const migrated=migrateManagerContracts(source);
  const saved=migrated.workspace.campaigns[0].snapshot;
  expect(migrated.changed).toBe(true);
  expect(saved.ui.managers[0].contractEndsOn).toBe(managerContractEnd('1920-03-01',saved.ui.managers[0].contractYears));
  expect(saved.ui.managers[1].contractEndsOn).toBe('1922-06-12');
  expect(saved.employees.find(person=>person.id===saved.ui.managers[0].id)!.contractEndsOn).toBe(saved.ui.managers[0].contractEndsOn);
  expect(workspaceSchema.parse(JSON.parse(JSON.stringify(migrated.workspace)))).toEqual(migrated.workspace);
  saved.ui.topBar.currentDate='1921-03-01';
  expect(migrateManagerContracts(migrated.workspace).changed).toBe(false);
  expect(source.campaigns[0].snapshot.ui.managers[0].contractEndsOn).toBeUndefined();
});

it('starts a new term on hire, preserves it through reserve and transfer, and renews it on rehire', () => {
  const manager=useStudioStore.getState().ui.managerMarket[0];
  useStudioStore.getState().hireManager(manager.id);
  const hired=useStudioStore.getState().ui.managers.find(person=>person.id===manager.id)!;
  const end=hired.contractEndsOn!;
  const initialDays=managerContractDaysLeft(end,useStudioStore.getState().ui.topBar.currentDate);
  useStudioStore.getState().advanceDay();
  useStudioStore.getState().assignManager('script',manager.id);
  useStudioStore.getState().assignManager('preprod',manager.id);
  useStudioStore.getState().assignManager('preprod',null);
  expect(useStudioStore.getState().ui.managers.find(person=>person.id===manager.id)!.contractEndsOn).toBe(end);
  expect(managerContractDaysLeft(end,useStudioStore.getState().ui.topBar.currentDate)).toBe(initialDays-1);
  expect(useStudioStore.getState().employeeMarket.find(person=>person.id===manager.id)!.contractEndsOn).toBe(end);
  useStudioStore.getState().dismissManager(manager.id);
  useStudioStore.getState().hireManager(manager.id);
  expect(useStudioStore.getState().ui.managers.find(person=>person.id===manager.id)!.contractEndsOn).not.toBe(end);
});
