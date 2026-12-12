import { initialStoryCardRarity } from '../domain/storyCardRarity';
import { initialCardRarity } from '../domain/cardRarity';
import type { EmployeeMarketRecord } from '../domain/employeeMarket';
import type { StaffRef } from '../domain/uiTypes';
import type { Catalogs, Workspace } from './schema';

/** Add the optional v1 field without replacing authored grades or other saved data. */
export function migrateCardRarities(source: Workspace): { workspace: Workspace; changed: boolean } {
  let changed = false;
  const migratePerson = <T extends { level: number; rarity?: EmployeeMarketRecord['rarity'] }>(person: T): T => {
    if (person.rarity !== undefined) return person;
    changed = true;
    return { ...person, rarity: initialCardRarity(person.level) };
  };
  const migrateCatalogs = (catalogs: Catalogs): Catalogs => ({
    ...catalogs,
    tags: Object.fromEntries(Object.entries(catalogs.tags).map(([id, tag]) => {
      if (tag.rarity !== undefined) return [id, tag];
      changed = true;
      return [id, { ...tag, rarity: initialStoryCardRarity(id) }];
    }))
  });
  const library = { ...source.library, employees: source.library.employees.map(migratePerson), catalogs: migrateCatalogs(source.library.catalogs) };
  const campaigns = source.campaigns.map(campaign => {
    const employees = campaign.snapshot.employees.map(migratePerson);
    const byId = new Map(employees.map(person => [person.id, person]));
    const synchronize = <T extends StaffRef>(person: T): T => {
      const rarity = byId.get(person.id)?.rarity ?? person.rarity ?? initialCardRarity(person.level);
      if (person.rarity === rarity) return person;
      changed = true;
      return { ...person, rarity };
    };
    const ui = campaign.snapshot.ui;
    return { ...campaign, snapshot: { ...campaign.snapshot, employees, catalogs: migrateCatalogs(campaign.snapshot.catalogs), ui: {
      ...ui,
      departments: ui.departments.map(department => ({ ...department, staff: department.staff.map(synchronize) })),
      managers: ui.managers.map(synchronize),
      managerMarket: ui.managerMarket.map(synchronize)
    } } };
  });
  return { workspace: changed ? { ...source, library, campaigns } : source, changed };
}
