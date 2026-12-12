import { managerContractEnd } from '../domain/managerContracts';
import type { Workspace } from './schema';

/** Preserve existing agreements and grant missing employee terms once from the saved campaign date. */
export function migrateManagerContracts(source: Workspace): {workspace: Workspace; changed: boolean} {
  let changed = false;
  const campaigns = source.campaigns.map(campaign => {
    const snapshot = campaign.snapshot;
    const managers = snapshot.ui.managers.map(manager => {
      const record = snapshot.employees.find(person => person.id === manager.id);
      if (manager.contractEndsOn) return manager;
      changed = true;
      return {...manager, contractEndsOn:record?.contractEndsOn ?? managerContractEnd(snapshot.ui.topBar.currentDate,manager.contractYears)};
    });
    let employees = snapshot.employees.map(person => {
      const manager = managers.find(manager => manager.id === person.id);
      if (!manager || person.contractEndsOn === manager.contractEndsOn) return person;
      changed = true;
      return {...person,contractEndsOn:manager.contractEndsOn};
    });
    // Existing pay and manager deadlines are agreements, not fresh market quotes.
    const active = new Map([...managers, ...snapshot.ui.departments.flatMap(d => d.staff)].map(p => [p.id,p]));
    employees = employees.map(person => {
      if (person.studioId !== 'player' && !active.has(person.id)) return person;
      const ref = active.get(person.id);
      const years = ref?.contractYears ?? person.contractYears ?? 1;
      const end = ref?.contractEndsOn ?? person.contractEndsOn ?? managerContractEnd(snapshot.ui.topBar.currentDate,years);
      if (person.contractYears === years && person.contractEndsOn === end) return person;
      changed = true;
      return {...person,contractYears:years,contractEndsOn:end};
    });
    const patch = <T extends import('../domain/uiTypes').StaffRef>(person: T): T => {
      const record = employees.find(p => p.id === person.id);
      if (!record || person.contractYears === record.contractYears && person.contractEndsOn === record.contractEndsOn) return person;
      changed = true;
      return {...person,contractYears:record.contractYears,contractEndsOn:record.contractEndsOn};
    };
    return {...campaign,snapshot:{...snapshot,employees,ui:{...snapshot.ui,managers:managers.map(patch),departments:snapshot.ui.departments.map(d => ({...d,staff:d.staff.map(patch)}))}}};
  });
  return {workspace:changed ? {...source,campaigns} : source,changed};
}
