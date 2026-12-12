import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { captureSnapshot } from '../persistence/runtime';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { snapshotSchema, type Snapshot } from '../persistence/schema';
import { advanceBuildingConstruction, constructBuilding } from './construction';
import { availableManagerCandidates, buildStudioPersonnelFromMarket } from './employeeMarket';

beforeEach(() => {
  useStudioStore.getState().reset();
  const snapshot = captureSnapshot();
  const empty = createScenarioSnapshot({employees:snapshot.employees,catalogs:snapshot.catalogs},'sandbox');
  useStudioStore.setState({ui:empty.ui,employeeMarket:empty.employees});
});
afterEach(() => useStudioStore.getState().reset());
const candidate = () => useStudioStore.getState().ui.managerMarket[0];
function build() {
  let ui = useStudioStore.getState().ui;
  ui = constructBuilding(constructBuilding(ui,'script'),'preprod');
  for(let day=0;day<14;day++) ui=advanceBuildingConstruction(ui);
  useStudioStore.setState({ui});
}

describe('manager employment independent of assignment', () => {
  it('hires before construction, includes reserves in personnel and pays them daily after save hydration', () => {
    const manager = candidate();
    expect(useStudioStore.getState().hireManager(manager.id)).toBe(true);
    expect(useStudioStore.getState().hireManager(manager.id)).toBe(false);
    expect(useStudioStore.getState().assignManager('script',manager.id)).toBe(false);
    expect(useStudioStore.getState().ui.departments.every(d=>d.managerId===null)).toBe(true);
    const saved = snapshotSchema.parse(JSON.parse(JSON.stringify(captureSnapshot()))) as Snapshot;
    const record = saved.employees.find(p=>p.id===manager.id)!;
    expect(record).toMatchObject({studioId:'player',departmentId:null});
    expect(buildStudioPersonnelFromMarket(saved.ui.topBar.currentDate,'player',saved.employees).managers.map(p=>p.id)).toContain(manager.id);
    useStudioStore.getState().reset();
    useStudioStore.setState({ui:saved.ui,employeeMarket:saved.employees});
    useStudioStore.getState().advanceDay();
    expect(useStudioStore.getState().ui.topBar.balance).toBe(10000000-manager.dailyCost);
    expect(useStudioStore.getState().employeeMarket.find(p=>p.id===manager.id)).toMatchObject({studioId:'player',departmentId:null});
    expect(useStudioStore.getState().ui.managerMarket.some(p=>p.id===manager.id)).toBe(false);
  });

  it('replaces and transfers managers without firing or duplicating employment', () => {
    build();
    const first=candidate();useStudioStore.getState().hireManager(first.id);
    const second=candidate();useStudioStore.getState().hireManager(second.id);
    expect(useStudioStore.getState().assignManager('script',first.id)).toBe(true);
    expect(useStudioStore.getState().assignManager('script',second.id)).toBe(true);
    expect(useStudioStore.getState().employeeMarket.find(p=>p.id===first.id)).toMatchObject({studioId:'player',departmentId:null});
    expect(useStudioStore.getState().assignManager('preprod',second.id)).toBe(true);
    const state=useStudioStore.getState();
    expect(state.ui.managers).toHaveLength(2);
    expect(state.ui.departments.filter(d=>d.managerId===second.id).map(d=>d.departmentId)).toEqual(['preprod']);
    expect(state.ui.departments.find(d=>d.departmentId==='script')!.managerId).toBeNull();
    expect(state.employeeMarket.find(p=>p.id===second.id)).toMatchObject({studioId:'player',departmentId:'preprod'});
    state.assignManager('preprod',null);
    const balance=useStudioStore.getState().ui.topBar.balance;
    const upkeep=useStudioStore.getState().ui.departments.reduce((sum,d)=>sum+d.kpi.upkeepCostPerDay,0);
    state.advanceDay();
    expect(useStudioStore.getState().ui.topBar.balance).toBe(balance-upkeep-first.dailyCost-second.dailyCost);
  });

  it('hires and assigns atomically, leaves a replaced manager in reserve and dismisses a reserve separately', () => {
    build();
    const first=candidate();useStudioStore.getState().hireDepartmentManager({departmentId:'script',managerId:first.id});
    const second=candidate();useStudioStore.getState().hireDepartmentManager({departmentId:'script',managerId:second.id});
    expect(useStudioStore.getState().ui.managers).toHaveLength(2);
    useStudioStore.getState().dismissManager(first.id);
    expect(useStudioStore.getState().employeeMarket.find(p=>p.id===first.id)).toMatchObject({studioId:null,departmentId:null});
    expect(useStudioStore.getState().ui.managers.map(p=>p.id)).toEqual([second.id]);
    expect(useStudioStore.getState().ui.departments.find(d=>d.departmentId==='script')!.managerId).toBe(second.id);
  });

  it.each(['assigned', 'reserve'] as const)('rehire a dismissed %s manager immediately with a stale cached market', assignment => {
    build();
    const manager = candidate();
    useStudioStore.getState().hireManager(manager.id);
    if (assignment === 'assigned') useStudioStore.getState().assignManager('script', manager.id);
    const before = captureSnapshot();
    useStudioStore.getState().dismissManager(manager.id);
    const released = useStudioStore.getState();
    expect(released.employeeMarket.find(p => p.id === manager.id)).toMatchObject({studioId:null,departmentId:null});
    expect(availableManagerCandidates(released.ui.topBar.currentDate,released.employeeMarket).filter(p => p.id === manager.id)).toHaveLength(1);
    // Simulate a saved UI projection missing the newly released manager.
    useStudioStore.setState({ui:{...released.ui,managerMarket:released.ui.managerMarket.filter(p => p.id !== manager.id)}});
    const saved = captureSnapshot();
    useStudioStore.setState({ui:saved.ui,employeeMarket:saved.employees});
    if (assignment === 'assigned') useStudioStore.getState().hireDepartmentManager({departmentId:'script',managerId:manager.id});
    else expect(useStudioStore.getState().hireManager(manager.id)).toBe(true);
    const after = useStudioStore.getState();
    expect(after.ui.managers.filter(p => p.id === manager.id)).toHaveLength(1);
    expect(after.ui.managers.find(p => p.id === manager.id)).toMatchObject({level:manager.level,dailyCost:manager.dailyCost});
    expect(after.ui.topBar).toEqual(before.ui.topBar);
    expect(after.ui.timeline).toEqual(before.ui.timeline);
    expect(after.ui.managerMarket.some(p => p.id === manager.id)).toBe(false);
    expect(availableManagerCandidates(after.ui.topBar.currentDate,after.employeeMarket).some(p => p.id === manager.id)).toBe(false);
    if (assignment === 'assigned') expect(after.ui.departments.find(d => d.departmentId === 'script')?.managerId).toBe(manager.id);
  });

  it('rejects invalid candidates and departments without a construction order', () => {
    const manager=candidate();
    useStudioStore.getState().hireDepartmentManager({departmentId:'script',managerId:manager.id});
    expect(useStudioStore.getState().ui.managers).toHaveLength(0);
    expect(useStudioStore.getState().hireManager('missing')).toBe(false);
    useStudioStore.getState().updateEmployeeMarket(people=>people.map(p=>p.id===manager.id?{...p,studioId:'rival'}:p));
    expect(useStudioStore.getState().hireManager(manager.id)).toBe(false);
    expect(useStudioStore.getState().assignManager('script',manager.id)).toBe(false);
  });
});
