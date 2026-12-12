import { advanceBuildingConstruction, constructBuilding } from '../domain/construction';
import { SAVE_CONTRACT, assertSaveContract } from './saveContract';
import { createScenarioSnapshot } from './scenarios';
import { migrateBuildingOwnership } from './buildingOwnershipMigration';
import { beforeEach, describe, expect, it } from 'vitest';
import { captureSnapshot } from './runtime';
import { workspaceSchema, type Workspace } from './schema';
import { useStudioStore } from '../store/useStudioStore';
import { advanceTime, suspendClock } from '../runtime/clock';
import { applyEmployeeEdits } from '../runtime/personnel';
// @ts-expect-error The backend intentionally runs directly in Node without compilation.
import { openDatabase } from '../../server/database.mjs';
// @ts-expect-error Framework-independent Node module.
import { createAuth } from '../../server/auth.mjs';
// @ts-expect-error Framework-independent Node module.
import { createStudioServer } from '../../server/server.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function workspace(): Workspace {
  const snapshot = captureSnapshot();
  return { schemaVersion: 1, activeCampaignId: 'first', library: { employees: snapshot.employees, catalogs: snapshot.catalogs }, campaigns: [{ id: 'first', name: 'First studio', updatedAt: new Date().toISOString(), snapshot }] };
}
beforeEach(() => { useStudioStore.getState().reset(); suspendClock(false); });
describe('durable application data', () => {
  it('round-trips every current game and catalog field', () => {
    const value = workspace();
    expect(workspaceSchema.parse(JSON.parse(JSON.stringify(value)))).toEqual(value);
  });
  it('persists across database restarts, isolates owners, rejects stale writes and retries once', () => {
    const directory = mkdtempSync(join(tmpdir(), 'studio-db-'));
    let database = openDatabase(directory);
    try {
      const value = workspace();
      expect(database.save('alice', 0, value, 'one').revision).toBe(1);
      expect(database.save('alice', 0, value, 'one').revision).toBe(1);
      expect(() => database.save('alice', 0, value, 'two')).toThrow(/another window/);
      expect(database.read('bob').workspace).toBeNull();
      database.close(); database = openDatabase(directory);
      expect(database.read('alice').workspace).toEqual(value);
      value.campaigns.push({ ...value.campaigns[0], id: 'second', name: 'Second studio', snapshot: structuredClone(value.campaigns[0].snapshot) });
      value.campaigns[1].snapshot.ui.topBar.balance = 123;
      database.save('alice', 1, value, 'three');
      expect(database.read('alice').workspace.campaigns[0].snapshot.ui.topBar.balance).not.toBe(123);
      expect(database.read('alice').workspace.campaigns[1].snapshot.ui.topBar.balance).toBe(123);
    } finally { database.close(); rmSync(directory, { recursive: true, force: true }); }
  });
  it('persists reserve managers and subsequent assignments without changing another campaign', () => {
    const directory = mkdtempSync(join(tmpdir(), 'studio-manager-db-'));
    let database = openDatabase(directory);
    try {
      const value = workspace();
      const original = structuredClone(value.campaigns[0].snapshot);
      const manager = useStudioStore.getState().ui.managerMarket[0];
      expect(useStudioStore.getState().hireManager(manager.id)).toBe(true);
      value.campaigns.push({id:'reserve',name:'Reserve studio',updatedAt:new Date().toISOString(),snapshot:captureSnapshot()});
      value.activeCampaignId = 'reserve';
      database.save('player',0,value,'hire-reserve');
      database.close(); database = openDatabase(directory);
      const loaded = database.read('player').workspace as Workspace;
      const saved = loaded.campaigns[1].snapshot;
      expect(saved.ui.managers.some(person=>person.id===manager.id)).toBe(true);
      expect(saved.employees.find(person=>person.id===manager.id)).toMatchObject({studioId:'player',departmentId:null});
      useStudioStore.setState({ui:saved.ui,employeeMarket:saved.employees});
      expect(useStudioStore.getState().assignManager('script',manager.id)).toBe(true);
      loaded.campaigns[1].snapshot = captureSnapshot();
      database.save('player',1,loaded,'assign-reserve');
      database.close(); database = openDatabase(directory);
      const assigned = database.read('player').workspace as Workspace;
      expect(assigned.campaigns[0].snapshot).toEqual(original);
      expect(assigned.campaigns[1].snapshot.ui.departments.find(d=>d.departmentId==='script')!.managerId).toBe(manager.id);
      expect(assigned.campaigns[1].snapshot.employees.find(person=>person.id===manager.id)).toMatchObject({studioId:'player',departmentId:'script'});
    } finally {database.close();rmSync(directory,{recursive:true,force:true});}
  });
  it('rejects malformed campaigns before replacing a valid save', () => {
    const value = workspace();
    expect(() => workspaceSchema.parse({ ...value, activeCampaignId: 'missing' })).toThrow();
    expect(() => workspaceSchema.parse({ ...value, campaigns: [value.campaigns[0], value.campaigns[0]] })).toThrow();
    expect(() => workspaceSchema.parse({ ...value, schemaVersion: 99 })).toThrow();
    value.campaigns[0].snapshot.ui.topBar.balance = Infinity;
    expect(() => workspaceSchema.parse(value)).toThrow();
  });
  it('serves a deep route and saves through the real HTTP API', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'studio-http-'));
    const server = createStudioServer({ dataDir: directory, env: {} });
    await new Promise<void>((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const origin = `http://127.0.0.1:${server.address().port}`;
    try {
      expect((await fetch(`${origin}/editor/employees`)).status).toBe(200);
      const fixture = workspace();
      fixture.campaigns.push({id:'sandbox', name:'Sandbox', updatedAt:new Date().toISOString(), snapshot:createScenarioSnapshot(fixture.library,'sandbox')});
      fixture.activeCampaignId = 'sandbox';
      const body = JSON.stringify({ workspace: fixture, revision: 0, mutationId: 'http-one', saveContract: SAVE_CONTRACT });
      expect((await fetch(`${origin}/api/workspace`, { method: 'PUT', body })).status).toBe(403);
      const headers = { 'content-type': 'application/json', 'x-studio-request': '1' };
      expect((await fetch(`${origin}/api/workspace`, { method: 'PUT', headers, body })).status).toBe(200);
      const loaded = await (await fetch(`${origin}/api/workspace`)).json();
      expect(loaded).toMatchObject({revision:1, saveContract:SAVE_CONTRACT, workspace:fixture});
      const rejected = await fetch(`${origin}/api/workspace`, {method:'PUT',headers,body:JSON.stringify({workspace:fixture,revision:1,mutationId:'old-client'})});
      expect(rejected.status).toBe(409);
      expect((await (await fetch(`${origin}/api/workspace`)).json()).revision).toBe(1);
      expect((await fetch(`${origin}/api/workspace`, { method: 'PUT', headers: { ...headers, 'sec-fetch-site': 'cross-site' }, body })).status).toBe(403);
    } finally { await new Promise<void>(resolve => server.close(resolve)); rmSync(directory, { recursive: true, force: true }); }
  });
});
describe('Hosty identity', () => {
  const env = { HOSTY_APP_ID: 'com.haas.movie-studio', HOSTY_CORE_ORIGIN: 'http://core', HOSTY_APP_SERVICE_TOKEN: 'service-test' };
  it('uses the revalidated user ID and fails closed for missing, foreign or revoked identities', async () => {
    const auth = createAuth(env, async () => Response.json({ active: true, userId: 'user-123', appId: env.HOSTY_APP_ID }));
    expect(await auth.owner({ headers: { authorization: 'Bearer app-test' } })).toBe('user-123');
    await expect(auth.owner({ headers: {} })).rejects.toMatchObject({ status: 401 });
    await expect(createAuth(env, async () => Response.json({ active: true, userId: 'user-123', appId: 'other' })).owner({ headers: { authorization: 'Bearer app-test' } })).rejects.toMatchObject({ status: 403 });
    await expect(createAuth(env, async () => Response.json({ active: false })).owner({ headers: { authorization: 'Bearer app-test' } })).rejects.toMatchObject({ status: 401 });
    await expect(createAuth(env, async () => { throw new Error('offline'); }).owner({ headers: { authorization: 'Bearer app-test' } })).rejects.toMatchObject({ status: 503 });
  });
});
describe('shared campaign state', () => {
  it('applies employee edits to both market cards and hired personnel', () => {
    const state = useStudioStore.getState();
    const person = state.ui.departments.flatMap(department => department.staff)[0];
    const market = state.employeeMarket.map(record => record.id === person.id ? { ...record, name: 'Edited card', dailyCost: 42 } : record);
    const ui = applyEmployeeEdits(state.ui, market);
    expect(ui.departments.flatMap(department => department.staff).find(record => record.id === person.id)).toMatchObject({ name: 'Edited card', dailyCost: 42 });
  });
  it('does not advance paused or suspended campaigns and stops for pending decisions', () => {
    const initial = useStudioStore.getState().ui.topBar.currentDate;
    useStudioStore.getState().setTimeSpeed(0); advanceTime(6000);
    expect(useStudioStore.getState().ui.topBar.currentDate).toBe(initial);
    useStudioStore.getState().setTimeSpeed(1); suspendClock(true); advanceTime(6000);
    expect(useStudioStore.getState().ui.topBar.currentDate).toBe(initial);
    suspendClock(false); advanceTime(2000);
    expect(useStudioStore.getState().ui.topBar.currentDate).not.toBe(initial);
    const state = useStudioStore.getState();
    useStudioStore.setState({ ui: { ...state.ui, stageCompletionEvents: [{ eventId: 'pending', date: state.ui.topBar.currentDate, kind: 'script_completed', title: 'Complete', message: '', staffChanges: [] }] } });
    const stopped = useStudioStore.getState().ui.topBar.currentDate;
    advanceTime(60000);
    expect(useStudioStore.getState().ui.topBar.currentDate).toBe(stopped);
  });
});


describe('sandbox ownership persistence', () => {
  it('retains the empty sandbox and selected campaign across a database restart', () => {
    const value = workspace();
    const developer = structuredClone(value.campaigns[0]);
    const sandbox = createScenarioSnapshot(value.library, 'sandbox');
    value.campaigns.push({id:'sandbox', name:'Sandbox', updatedAt:new Date().toISOString(), snapshot:sandbox});
    value.activeCampaignId = 'sandbox';
    expect(sandbox.ui.departments.every(department => department.built === false)).toBe(true);
    const directory = mkdtempSync(join(tmpdir(), 'studio-sandbox-'));
    let database = openDatabase(directory);
    try {
      database.save('player',0,value,'sandbox');
      database.close(); database = openDatabase(directory);
      const loaded = database.read('player').workspace as Workspace;
      expect(loaded).toEqual(value);
      expect(loaded.campaigns[0]).toEqual(developer);
      expect(loaded.campaigns[1].snapshot.ui.pavilion.stagesTotal).toBe(0);
      expect(loaded.campaigns[1].snapshot.ui.departments.every(department => department.built === false)).toBe(true);
      loaded.campaigns[1].snapshot.ui = constructBuilding(constructBuilding(loaded.campaigns[1].snapshot.ui,'script'),'research');
      for(let day=0;day<3;day++) loaded.campaigns[1].snapshot.ui=advanceBuildingConstruction(loaded.campaigns[1].snapshot.ui);
      database.save('player',1,loaded,'construction');
      database.close(); database = openDatabase(directory);
      const built = database.read('player').workspace as Workspace;
      expect(built.activeCampaignId).toBe('sandbox');
      expect(built.campaigns[0]).toEqual(developer);
      expect(built.campaigns[1].snapshot.ui.departments[0].built).toBe(false);
      expect(built.campaigns[1].snapshot.ui.buildingConstruction?.map(order=>order.daysRemaining)).toEqual([11,11]);
      for(let day=0;day<11;day++) built.campaigns[1].snapshot.ui=advanceBuildingConstruction(built.campaigns[1].snapshot.ui);
      database.save('player',2,built,'construction-completed');
      database.close(); database=openDatabase(directory);
      expect(database.read('player').workspace).toEqual(built);
      expect(built.campaigns[1].snapshot.ui.departments[0].built).toBe(true);
      expect(built.campaigns[1].snapshot.ui.departments.slice(1).every(department=>department.built===false)).toBe(true);
      expect(built.campaigns[1].snapshot.ui.ownedAuxiliaryBuildings).toEqual(['research']);

    } finally { database.close(); rmSync(directory,{recursive:true,force:true}); }
  });
  it('repairs missing sandbox flags, preserves explicit ownership and other campaign data', () => {
    const value = workspace();
    const sandbox = createScenarioSnapshot(value.library,'sandbox');
    sandbox.ui.topBar.balance = 9999999;
    sandbox.ui.departments.forEach(department => { delete department.built; });
    sandbox.ui.departments[0].built = true;
    value.campaigns.push({id:'sandbox', name:'Sandbox', updatedAt:new Date().toISOString(), snapshot:sandbox});
    value.activeCampaignId = 'sandbox';
    const original = structuredClone(value);
    const result = migrateBuildingOwnership(value);
    expect(value).toEqual(original);
    expect(result.changed).toBe(true);
    expect(result.workspace.activeCampaignId).toBe('sandbox');
    expect(result.workspace.campaigns[0].snapshot.ui.departments.every(department => department.built)).toBe(true);
    expect(result.workspace.campaigns[1].snapshot.ui.departments.map(department => department.built)).toEqual([true,false,false,false,false,false]);
    expect(result.workspace.campaigns[1].snapshot.ui.topBar.balance).toBe(9999999);
    expect(migrateBuildingOwnership(result.workspace).changed).toBe(false);
  });
  it('rejects unknown fields instead of silently deleting them during schema parsing', () => {
    const directory = mkdtempSync(join(tmpdir(), 'studio-schema-'));
    const database = openDatabase(directory);
    try {
      const value = workspace();
      database.save('player',0,value,'valid');
      const newer = structuredClone(value);
      Object.assign(newer.campaigns[0].snapshot.ui.departments[0],{futureOwnershipField:true});
      expect(() => database.save('player',1,newer,'newer')).toThrow(/discard/);
      expect(database.read('player')).toMatchObject({revision:1,workspace:value});
    } finally { database.close(); rmSync(directory,{recursive:true,force:true}); }
  });
  it('requires compatible client and server save contracts before loading', () => {
    expect(() => assertSaveContract(undefined)).toThrow(/different versions/);
    expect(() => assertSaveContract(SAVE_CONTRACT - 1)).toThrow(/different versions/);
    expect(() => assertSaveContract(SAVE_CONTRACT)).not.toThrow();
  });
});

it('round-trips rising-XP reports through HTTP and rejects outdated clients before saving', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'studio-xp-http-'));
  const server = createStudioServer({dataDir:directory,env:{}});
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=`http://127.0.0.1:${server.address().port}/api/workspace`;
  const value=workspace();
  value.campaigns[0].snapshot.ui.stageCompletionEvents=[{eventId:'xp-report',date:'1920-01-02',kind:'script_completed',title:'Finished',message:'',staffChanges:[{staffId:'w_01',name:'Writer',role:'Screenwriter',gender:'female',levelBefore:0,levelAfter:.2,experienceBefore:0,experienceAfter:10,experienceToNextLevel:30,experienceCurve:'linear'}]}];
  const send=(workspace:Workspace,revision:number,mutationId:string,saveContract=SAVE_CONTRACT)=>fetch(url,{method:'PUT',headers:{'content-type':'application/json','x-studio-request':'1'},body:JSON.stringify({workspace,revision,mutationId,saveContract})});
  try {
    const outdated=await send(value,0,'old',SAVE_CONTRACT-1);
    expect(outdated.status).toBe(409);
    expect(await outdated.json()).toMatchObject({code:'SAVE_CONTRACT_MISMATCH'});
    expect((await (await fetch(url)).json()).revision).toBe(0);
    const unsupported = structuredClone(value);
    Object.assign(unsupported.campaigns[0].snapshot.ui.topBar, { futureField: 1 });
    const rejected = await send(unsupported,0,'unsupported');
    expect(rejected.status).toBe(409);
    expect(await rejected.json()).toMatchObject({code:'SAVE_SCHEMA_MISMATCH'});
    expect((await (await fetch(url)).json()).revision).toBe(0);
    expect((await send(value,0,'report')).status).toBe(200);
    expect((await (await fetch(url)).json()).workspace).toEqual(value);
    value.campaigns[0].snapshot.ui.stageCompletionEvents=[];
    value.campaigns[0].snapshot.ui.topBar.timeSpeed=3;
    expect((await send(value,1,'dismiss')).status).toBe(200);
    expect((await (await fetch(url)).json()).workspace).toEqual(value);
  } finally {await new Promise<void>(resolve=>server.close(resolve));rmSync(directory,{recursive:true,force:true});}
});
