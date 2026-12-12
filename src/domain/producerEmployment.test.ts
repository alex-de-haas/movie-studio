import { afterEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { constructBuilding, advanceBuildingConstruction, upgradeBuilding } from './construction';
import { producerCapacity, producerHireIssue, studioProducers } from './producerEmployment';
import { captureSnapshot } from '../persistence/runtime';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { snapshotSchema } from '../persistence/schema';
import type { StudioUiModel } from './uiTypes';

const advance = (ui: StudioUiModel, days: number) => { for(let i=0;i<days;i++) ui=advanceBuildingConstruction(ui);return ui; };
function setup() {
  const initial=captureSnapshot();
  const snapshot=createScenarioSnapshot({employees:initial.employees,catalogs:initial.catalogs},'sandbox');
  const template=snapshot.employees.find(p=>p.roleKind==='producer')!;
  snapshot.employees=Array.from({length:12},(_,i)=>({...template,id:`producer_${i}`,name:`Producer ${i}`,studioId:null,departmentId:null}));
  useStudioStore.setState({ui:snapshot.ui,employeeMarket:snapshot.employees});
  return snapshot;
}
afterEach(()=>useStudioStore.getState().reset());
describe('pre-production producer employment',()=>{
  it('requires a building, permits staffing during construction and rejects stale, duplicate and wrong-role hires atomically',()=>{
    const snapshot=setup(),store=useStudioStore.getState;
    expect(()=>store().hireProducer('producer_0')).toThrow('Build pre-production');
    useStudioStore.setState({ui:constructBuilding(snapshot.ui,'preprod')});
    expect(producerCapacity(store().ui)).toBe(2);
    store().hireProducer('producer_0');store().hireProducer('producer_1');
    expect(studioProducers(store().employeeMarket)).toHaveLength(2);
    expect(store().employeeMarket[0]).toMatchObject({studioId:'player',departmentId:'preprod'});
    expect(store().ui.topBar.balance).toBe(snapshot.ui.topBar.balance-150000);
    const payroll=studioProducers(store().employeeMarket).reduce((sum,p)=>sum+p.dailyCost,0);
    store().advanceDay();
    expect(store().ui.topBar.balance).toBe(snapshot.ui.topBar.balance-150000-payroll);
    const before=store();
    expect(()=>store().hireProducer('producer_2')).toThrow('capacity reached');
    expect(()=>store().hireProducer('producer_0')).toThrow('no longer available');
    expect(()=>store().hireProducer('missing')).toThrow('no longer available');
    expect(store()).toBe(before);
    useStudioStore.setState({employeeMarket:before.employeeMarket.map(p=>p.id==='producer_2'?{...p,roleKind:'director'}:p)});
    expect(()=>store().hireProducer('producer_2')).toThrow('no longer available');
  });
  it('charges timed upgrades once, persists countdown, and expands capacity to five then ten only on completion',()=>{
    const snapshot=setup(),store=useStudioStore.getState;
    useStudioStore.setState({ui:advance(constructBuilding(snapshot.ui,'preprod'),14)});
    store().hireProducer('producer_0');store().hireProducer('producer_1');
    store().upgradeBuilding('preprod');const charged=store().ui.topBar.balance;
    store().upgradeBuilding('preprod');expect(store().ui.topBar.balance).toBe(charged);
    useStudioStore.setState({ui:advance(store().ui,6)});
    const restored=snapshotSchema.parse({...snapshot,ui:store().ui,employees:store().employeeMarket});
    useStudioStore.setState({ui:restored.ui as StudioUiModel,employeeMarket:restored.employees});
    expect(producerCapacity(store().ui)).toBe(2);expect(()=>store().hireProducer('producer_2')).toThrow('capacity reached');
    useStudioStore.setState({ui:advance(store().ui,1)});
    for(let i=2;i<5;i++)store().hireProducer(`producer_${i}`);
    expect(producerCapacity(store().ui)).toBe(5);expect(()=>store().hireProducer('producer_5')).toThrow('capacity reached');
    useStudioStore.setState({ui:advance(upgradeBuilding(store().ui,'preprod'),14)});
    for(let i=5;i<10;i++)store().hireProducer(`producer_${i}`);
    expect(producerCapacity(store().ui)).toBe(10);expect(()=>store().hireProducer('producer_10')).toThrow('capacity reached');
    expect(store().ui.topBar.balance).toBe(snapshot.ui.topBar.balance-150000-300000-600000);
    expect(()=>store().upgradeBuilding('preprod')).toThrow('cannot be upgraded');
  });
  it('retains legacy producers above capacity and counts both idle and assigned employees',()=>{
    const snapshot=setup(),store=useStudioStore.getState;
    useStudioStore.setState({ui:advance(constructBuilding(snapshot.ui,'preprod'),14),employeeMarket:snapshot.employees.map((p,i)=>i<3?{...p,studioId:'player',departmentId:'preprod'}:p)});
    const before=store().employeeMarket;
    expect(producerHireIssue(store().ui,before)).toContain('(3/2)');
    expect(()=>store().hireProducer('producer_3')).toThrow('capacity reached');
    expect(store().employeeMarket).toBe(before);
    useStudioStore.setState({ui:advance(upgradeBuilding(store().ui,'preprod'),7)});
    expect(studioProducers(store().employeeMarket)).toHaveLength(3);
    expect(producerHireIssue(store().ui,store().employeeMarket)).toBeNull();
  });
});
