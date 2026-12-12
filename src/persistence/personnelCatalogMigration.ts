import { cloneEmployeeMarketResource, type EmployeeMarketRecord } from '../domain/employeeMarket';
import type { Workspace } from './schema';

/** Introduce the new cinematographer without replacing saved employee definitions or employment. */
export function migratePersonnelCatalog(source: Workspace): { workspace: Workspace; changed: boolean } {
  const additions = cloneEmployeeMarketResource().filter(person => person.id === 'dp_05');
  let changed = false;
  const appendMissing = (employees: EmployeeMarketRecord[]) => {
    const ids = new Set(employees.map(person => person.id));
    const missing = additions.filter(person => !ids.has(person.id));
    if (!missing.length) return employees;
    changed = true;
    return [...employees, ...structuredClone(missing)];
  };
  const library = { ...source.library, employees: appendMissing(source.library.employees) };
  const campaigns = source.campaigns.map(campaign => ({ ...campaign, snapshot: {
    ...campaign.snapshot, employees: appendMissing(campaign.snapshot.employees)
  } }));
  return { workspace: changed ? { ...source, library, campaigns } : source, changed };
}
