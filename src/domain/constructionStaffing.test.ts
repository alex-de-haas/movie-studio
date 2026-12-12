import { snapshotSchema, type Snapshot } from '../persistence/schema';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { captureSnapshot } from '../persistence/runtime';
import { createScenarioSnapshot } from '../persistence/scenarios';
import { canStaffDepartment, isDepartmentOperational } from './departmentOperations';
import { writerCapacity } from './buildings';
import { newWritingDesk } from './writingDesk';

const state = () => useStudioStore.getState();
beforeEach(() => {
  state().reset();
  const source = captureSnapshot();
  const empty = createScenarioSnapshot({employees: source.employees, catalogs: source.catalogs}, 'sandbox');
  useStudioStore.setState({ui: empty.ui, employeeMarket: empty.employees});
});
afterEach(() => state().reset());

describe('staffing during construction', () => {
  it.each(['script', 'preprod', 'prod', 'post', 'release', 'pavilion'] as const)('allows manager hiring and reassignment in %s while operations remain stopped', id => {
    const manager = state().ui.managerMarket[0];
    expect(canStaffDepartment(state().ui, id)).toBe(false);
    state().hireDepartmentManager({departmentId: id, managerId: manager.id});
    expect(state().ui.managers).toHaveLength(0);
    state().buildBuilding(id);
    expect(canStaffDepartment(state().ui, id)).toBe(true);
    state().hireDepartmentManager({departmentId: id, managerId: manager.id});
    expect(state().ui.departments.find(d => d.departmentId === id)?.managerId).toBe(manager.id);
    expect(isDepartmentOperational(state().ui, id)).toBe(false);
    expect(state().assignManager(id, null)).toBe(true);
    expect(state().assignManager(id, manager.id)).toBe(true);
  });

  it('keeps two hired writers and a manager through reload and completion, charges salaries and blocks new work until opening', () => {
    const template = state().employeeMarket.find(p => p.roleKind === 'screenwriter')!;
    state().buildBuilding('script');
    const manager = state().ui.managerMarket[0];
    state().hireDepartmentManager({departmentId:'script', managerId:manager.id});
    // Use real authored staff fields while assigning distinct IDs for the capacity boundary.
    const writer = {id:template.id, name:template.name, role:'Screenwriter', gender:template.gender, birthDate:template.birthDate, age:30, level:template.level, dailyCost:template.dailyCost};
    state().hireScriptWriter({writer});
    state().hireScriptWriter({writer:{...writer,id:'second-writer'}});
    expect(writerCapacity(state().ui)).toBe(2);
    expect(() => state().hireScriptWriter({writer:{...writer,id:'third-writer'}})).toThrow('capacity reached');
    expect(state().assignAutomaticWriter(writer.id)).toMatch(/construction/);
    expect(state().createScript({...newWritingDesk(state().ui),preselectedWriterId:writer.id})).toBeNull();
    expect(state().ui.timeline).toHaveLength(0);
    const saved = snapshotSchema.parse(JSON.parse(JSON.stringify(captureSnapshot()))) as Snapshot;
    useStudioStore.setState({ui:saved.ui,employeeMarket:saved.employees});
    expect(state().ui.departments[0].staff).toHaveLength(2);
    expect(state().ui.departments[0].managerId).toBe(manager.id);
    const before=state().ui.topBar.balance;
    const payroll=state().ui.managers[0].dailyCost + state().ui.departments[0].staff.reduce((sum,p)=>sum+p.dailyCost,0);
    state().advanceDay();
    expect(state().ui.topBar.balance).toBe(before-payroll);
    expect(state().ui.departments[0].kpi.upkeepCostPerDay).toBe(0);
    for(let day=1;day<14;day++) state().advanceDay();
    expect(isDepartmentOperational(state().ui,'script')).toBe(true);
    expect(writerCapacity(state().ui)).toBe(2);
    expect(state().ui.departments[0].staff).toHaveLength(2);
    expect(state().ui.departments[0].managerId).toBe(manager.id);
    expect(state().assignAutomaticWriter(writer.id)).toBeNull();
    expect(state().ui.timeline).toHaveLength(1);
  });
});
