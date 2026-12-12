import { expect, test } from 'vitest';
import { captureSnapshot } from './runtime';
import { workspaceSchema, type Workspace } from './schema';
import { migratePersonnelCatalog } from './personnelCatalogMigration';
import { buildCrewPoolsFromMarket } from '../domain/employeeMarket';

test('adds Felix to legacy campaigns and the library without changing saved progress or other records', () => {
  const snapshot = captureSnapshot();
  snapshot.employees = snapshot.employees.filter(person => person.id !== 'dp_05');
  const peter = snapshot.employees.find(person => person.id === 'w_market_02')!;
  Object.assign(peter, { name: 'Edited Peter', level: 6, studioId: 'player', departmentId: 'script' });
  const source: Workspace = {
    schemaVersion: 1, activeCampaignId: 'one',
    library: { employees: structuredClone(snapshot.employees), catalogs: snapshot.catalogs },
    campaigns: ['one', 'two'].map(id => ({ id, name: id, updatedAt: new Date().toISOString(), snapshot: structuredClone(snapshot) }))
  };
  const result = migratePersonnelCatalog(source);
  expect(result.changed).toBe(true);
  expect(source.campaigns[0].snapshot.employees).toHaveLength(snapshot.employees.length);
  for (const campaign of result.workspace.campaigns) {
    expect(campaign.snapshot.ui).toEqual(snapshot.ui);
    expect(campaign.snapshot.employees.slice(0, -1)).toEqual(snapshot.employees);
    const felix = campaign.snapshot.employees.find(person => person.id === 'dp_05')!;
    expect(felix).toMatchObject({ id: 'dp_05', name: 'Felix Rowan', roleKind: 'operator', studioId: null, dailyCost: 130 });
    expect(buildCrewPoolsFromMarket('1920-01-01', 'player', campaign.snapshot.employees).dops.map(person => person.id)).toContain('dp_05');
  }
  expect(result.workspace.library.employees.find(person => person.id === 'dp_05')?.id).toBe('dp_05');
  expect(workspaceSchema.parse(JSON.parse(JSON.stringify(result.workspace)))).toEqual(result.workspace);
  // A hired/edited Felix must never be reset or duplicated on subsequent loads.
  Object.assign(result.workspace.campaigns[0].snapshot.employees.find(person => person.id === 'dp_05')!, { name: 'Edited Felix', studioId: 'player', level: 7 });
  const again = migratePersonnelCatalog(result.workspace);
  expect(again.changed).toBe(false);
  expect(again.workspace).toBe(result.workspace);
});
