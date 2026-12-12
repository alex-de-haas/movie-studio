import { normalizePersonnelExperience } from '../domain/personnelExperience';
import type { PersonnelProgress } from '../domain/personnelExperience';
import type { Workspace } from './schema';

export function migratePersonnelExperience(source: Workspace): { workspace: Workspace; changed: boolean } {
  let changed = false;
  const patch = <T extends PersonnelProgress>(person: T): T => {
    const next = normalizePersonnelExperience(person);
    if (next !== person) changed = true;
    return next;
  };
  const employees = source.library.employees.map(patch);
  const campaigns = source.campaigns.map(campaign => {
    const { snapshot } = campaign;
    const ui = snapshot.ui;
    const managers = ui.managers.map(patch);
    const departments = ui.departments.map(d => ({ ...d, staff: d.staff.map(patch) }));
    const active = new Map([...managers, ...departments.flatMap(d => d.staff)].map(p => [p.id, p]));
    return { ...campaign, snapshot: { ...snapshot,
      employees: snapshot.employees.map(person => {
        const current = active.get(person.id);
        const next = patch(person);
        if (current && (next.level !== current.level || next.experience !== current.experience || next.experienceToNextLevel !== current.experienceToNextLevel)) changed = true;
        return current ? { ...next, level: current.level, experience: current.experience, experienceToNextLevel: current.experienceToNextLevel } : next;
      }),
      ui: { ...ui, managers, departments, managerMarket: ui.managerMarket.map(patch) }
    } };
  });
  return { workspace: changed ? { ...source, library: { ...source.library, employees }, campaigns } : source, changed };
}
