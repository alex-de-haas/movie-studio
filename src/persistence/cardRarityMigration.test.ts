import { beforeEach, expect, test } from 'vitest';
import { initialCardRarity } from '../domain/cardRarity';
import { useStudioStore } from '../store/useStudioStore';
import { captureSnapshot } from './runtime';
import { workspaceSchema, type Workspace } from './schema';
import { migrateCardRarities } from './cardRarityMigration';

beforeEach(() => useStudioStore.getState().reset());
const workspace = (): Workspace => {
  const snapshot = captureSnapshot();
  return { schemaVersion: 1, activeCampaignId: 'one', library: { employees: structuredClone(snapshot.employees), catalogs: snapshot.catalogs }, campaigns: ['one', 'two'].map(id => ({ id, name: id, updatedAt: new Date().toISOString(), snapshot: structuredClone(snapshot) })) };
};

test.each([[0,'common'],[3.9,'common'],[4,'rare'],[6.9,'rare'],[7,'epic'],[8.9,'epic'],[9,'legendary'],[10,'legendary']] as const)('assigns initial level %s to %s', (level, expected) => {
  expect(initialCardRarity(level)).toBe(expected);
});

test('migrates every legacy campaign and the library once, retaining explicit grades and other data', () => {
  const original = workspace();
  original.library.employees.forEach(person => { delete person.rarity; });
  for (const { snapshot } of original.campaigns) {
    snapshot.employees.forEach(person => { delete person.rarity; });
    [...snapshot.ui.managers, ...snapshot.ui.managerMarket, ...snapshot.ui.departments.flatMap(d => d.staff)].forEach(person => { delete person.rarity; });
    snapshot.employees[0].rarity = 'legendary';
  }
  expect(workspaceSchema.safeParse(original).success).toBe(true);
  const { workspace: migrated, changed } = migrateCardRarities(original);
  expect(changed).toBe(true);
  expect(original.library.employees[0].rarity).toBeUndefined();
  for (const { snapshot } of migrated.campaigns) {
    expect(snapshot.employees[0].rarity).toBe('legendary');
    expect(snapshot.employees.every(person => person.rarity)).toBe(true);
    expect(snapshot.ui.departments.flatMap(d => d.staff).find(p => p.id === snapshot.employees[0].id)?.rarity).toBe('legendary');
    expect(snapshot.ui.timeline).toEqual(original.campaigns[0].snapshot.ui.timeline);
    expect(snapshot.ui.topBar).toEqual(original.campaigns[0].snapshot.ui.topBar);
  }
  expect(migrateCardRarities(migrated)).toEqual({ workspace: migrated, changed: false });
  expect(workspaceSchema.parse(JSON.parse(JSON.stringify(migrated)))).toEqual(migrated);
  migrated.campaigns[0].snapshot.employees[0].level = 0;
  expect(migrateCardRarities(migrated).workspace.campaigns[0].snapshot.employees[0].rarity).toBe('legendary');
});

test('validates grades and synchronizes an edit without tying rarity to skill progression', () => {
  const value = workspace();
  (value.library.employees[0] as { rarity: string }).rarity = 'star';
  expect(workspaceSchema.safeParse(value).success).toBe(false);
  const store = useStudioStore.getState();
  const person = store.ui.departments.flatMap(d => d.staff)[0];
  store.updateEmployeeMarket(people => people.map(p => p.id === person.id ? { ...p, rarity: 'legendary', level: 0 } : p));
  expect(useStudioStore.getState().ui.departments.flatMap(d => d.staff).find(p => p.id === person.id)?.rarity).toBe('legendary');
  const current = useStudioStore.getState();
  useStudioStore.setState({ ui: { ...current.ui, departments: current.ui.departments.map(d => ({ ...d, staff: d.staff.map(p => p.id === person.id ? { ...p, level: 10 } : p) })) } });
  expect(captureSnapshot().employees.find(p => p.id === person.id)?.rarity).toBe('legendary');
});
