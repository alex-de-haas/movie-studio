import { baselineDailySalary, SALARY_SCALE_VERSION } from '../domain/personnelSalary';
import type { EmployeeMarketRecord } from '../domain/employeeMarket';
import type { StaffRef } from '../domain/uiTypes';
import type { Workspace } from './schema';

/** Reprice legacy employees once, preserving balances and all historical cost reports. */
export function migratePersonnelSalaries(source: Workspace): {workspace: Workspace; changed: boolean} {
  let changed = false;
  const reprice = (person: EmployeeMarketRecord, level = person.level): EmployeeMarketRecord => {
    if (person.salaryScaleVersion === SALARY_SCALE_VERSION) return person;
    changed = true;
    return {...person, dailyCost:baselineDailySalary(level), salaryScaleVersion:SALARY_SCALE_VERSION};
  };
  const employees = source.library.employees.map(person => reprice(person));
  const campaigns = source.campaigns.map(campaign => {
    const {snapshot} = campaign;
    const active = new Map([...snapshot.ui.managers, ...snapshot.ui.departments.flatMap(d => d.staff)].map(p => [p.id, p]));
    const rates = new Map<string, number>();
    const employees = snapshot.employees.map(person => {
      const updated = reprice(person, active.get(person.id)?.level ?? person.level);
      if (updated !== person) rates.set(person.id, updated.dailyCost);
      return updated;
    });
    const patch = <T extends StaffRef>(person: T): T => rates.has(person.id) ? {...person, dailyCost:rates.get(person.id)!} : person;
    return {...campaign, snapshot:{...snapshot, employees, ui:{...snapshot.ui,
      managers:snapshot.ui.managers.map(patch), managerMarket:snapshot.ui.managerMarket.map(patch),
      departments:snapshot.ui.departments.map(d => ({...d, staff:d.staff.map(patch)}))
    }}};
  });
  return {workspace:changed ? {...source, library:{...source.library,employees}, campaigns} : source, changed};
}
