import { afterEach, beforeEach, expect, it } from 'vitest';
import { contractDailySalary, contractRenewalDue } from './employmentContracts';
import { baselineDailySalary } from './personnelSalary';
import { useStudioStore } from '../store/useStudioStore';
import { captureSnapshot } from '../persistence/runtime';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { constructBuilding } from './construction';
import { snapshotSchema, type Workspace } from '../persistence/schema';
import { migrateManagerContracts } from '../persistence/managerContractMigration';
import { personnelActivity } from './personnelActivity';

const store = () => useStudioStore.getState();
beforeEach(() => {
  store().reset();
  const seed = captureSnapshot();
  const snapshot = createScenarioSnapshot({employees:seed.employees,catalogs:seed.catalogs},'sandbox');
  let ui = snapshot.ui;
  for (const id of ['script','preprod','post'] as const) ui = constructBuilding(ui,id);
  useStudioStore.setState({ui,employeeMarket:snapshot.employees});
});
afterEach(() => store().reset());

it('quotes one to five years with a linear 0–20% premium and validates durations', () => {
  expect([1,2,3,4,5].map(years => contractDailySalary(5,years))).toEqual([150,158,165,173,180]);
  expect(contractDailySalary(0,1)).toBe(25);
  expect(contractDailySalary(10,5)).toBe(630);
  for (const years of [0,6,1.5,NaN]) expect(() => contractDailySalary(5,years)).toThrow();
});

it.each(['manager','screenwriter','producer','director','operator','actor','editor','composer'] as const)('signs and persists a chosen term for %s', role => {
  const candidate = store().employeeMarket.find(p => p.roleKind === role && p.studioId === null)!;
  const staff = {...candidate,age:35,contractYears:5 as const};
  if (role === 'manager') store().hireManager(candidate.id,5);
  else if (role === 'screenwriter') store().hireScriptWriter({writer:staff});
  else if (role === 'producer') store().hireProducer(candidate.id,5);
  else if (role === 'editor' || role === 'composer') store().hirePostSpecialist({specialist:staff});
  else store().hireFilmCrew(candidate.id,role === 'operator' ? 'dop' : role,5);
  const record = store().employeeMarket.find(p => p.id === candidate.id)!;
  expect(record).toMatchObject({studioId:'player',contractYears:5,contractEndsOn:'1925-01-01',dailyCost:contractDailySalary(candidate.level,5)});
  const snapshot = JSON.parse(JSON.stringify(captureSnapshot()));
  expect(snapshotSchema.parse(snapshot)).toEqual(snapshot);
  const ref = [...store().ui.managers,...store().ui.departments.flatMap(d => d.staff)].find(p => p.id === candidate.id);
  if (ref) expect(ref).toMatchObject({dailyCost:record.dailyCost,contractEndsOn:record.contractEndsOn,contractYears:5});
});

it('keeps agreed pay through level growth and expiry, then renews once at the current level', () => {
  const id = store().employeeMarket.find(p => p.roleKind === 'manager' && p.studioId === null)!.id;
  store().hireManager(id,1);
  const oldPay = store().employeeMarket.find(p => p.id === id)!.dailyCost;
  expect(() => store().renewEmploymentContract(id,5)).toThrow('still active');
  store().updateEmployeeMarket(people => people.map(p => p.id === id ? {...p,level:9} : p));
  useStudioStore.setState({ui:{...store().ui,topBar:{...store().ui.topBar,currentDate:'1921-01-01'}}});
  store().assignManager('script',id);
  const person = store().employeeMarket.find(p => p.id === id)!;
  expect(person.dailyCost).toBe(oldPay);
  expect(contractRenewalDue(person,store().ui.topBar.currentDate)).toBe(true);
  const balance = store().ui.topBar.balance;
  store().renewEmploymentContract(id,3);
  expect(store().ui.managers.find(p => p.id === id)).toMatchObject({contractYears:3,contractEndsOn:'1924-01-01',dailyCost:Math.round(baselineDailySalary(9)*1.1)});
  expect(store().ui.topBar.balance).toBe(balance);
  expect(() => store().renewEmploymentContract(id,3)).toThrow('still active');
});

it('gives legacy staff a term once without changing salary, assignments or historical costs', () => {
  store().reset();
  const snapshot = captureSnapshot();
  const person = snapshot.employees.find(p => p.roleKind === 'screenwriter' && p.studioId === 'player')!;
  delete person.contractYears; delete person.contractEndsOn;
  const source: Workspace = {schemaVersion:1,activeCampaignId:'one',library:{employees:snapshot.employees,catalogs:snapshot.catalogs},campaigns:[{id:'one',name:'One',updatedAt:'2026-09-13T00:00:00Z',snapshot}]};
  const result = migrateManagerContracts(source);
  expect(result.changed).toBe(true);
  const saved = result.workspace.campaigns[0].snapshot;
  expect(saved.employees.find(p => p.id === person.id)).toMatchObject({dailyCost:person.dailyCost,contractYears:1,contractEndsOn:'1921-01-01'});
  expect(saved.ui.timeline).toEqual(snapshot.ui.timeline);
  expect(saved.ui.topBar.balance).toBe(snapshot.ui.topBar.balance);
  expect(migrateManagerContracts(result.workspace).changed).toBe(false);
});

it('does not treat historical authorship or an unassigned manager as a current job', () => {
  store().reset();
  const ui = structuredClone(store().ui);
  const writer = store().employeeMarket.find(p => p.roleKind === 'screenwriter')!;
  ui.timeline = ui.timeline.slice(0,1).map(p => ({...p,stage:'post',scriptAuthorId:writer.id,scriptWriterId:writer.id}));
  expect(personnelActivity(ui,writer).idle).toBe(true);
  const manager = store().employeeMarket.find(p => p.roleKind === 'manager')!;
  ui.departments.forEach(d => {if (d.managerId === manager.id) d.managerId = null;});
  expect(personnelActivity(ui,manager)).toMatchObject({idle:true,departmentId:undefined,label:'Not assigned · In reserve'});
});
