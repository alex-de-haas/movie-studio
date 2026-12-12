import { afterEach, expect, test } from 'vitest';
import { captureSnapshot } from './runtime';
import { migrateCardRarities } from './cardRarityMigration';
import { catalogsSchema, workspaceSchema, type Workspace } from './schema';
import { getScriptTagCatalogResource, setScriptTagCatalogResource, resetScriptTagCatalogResource, estimateScriptQualityV2, estimateScriptWriteDaysV2 } from '../domain/scriptTags';

afterEach(resetScriptTagCatalogResource);
const fixture = (): Workspace => {
  const snapshot = captureSnapshot();
  return { schemaVersion: 1, activeCampaignId: 'one', library: { employees: snapshot.employees, catalogs: structuredClone(snapshot.catalogs) }, campaigns: ['one', 'two'].map(id => ({ id, name: id, updatedAt: new Date().toISOString(), snapshot: structuredClone(snapshot) })) };
};

test('migrates every legacy tag catalog once without changing authored grades, mechanics or scenes', () => {
  const source = fixture();
  for (const catalogs of [source.library.catalogs, ...source.campaigns.map(c => c.snapshot.catalogs)]) {
    Object.values(catalogs.tags).forEach(tag => { delete tag.rarity; });
    catalogs.tags.detective.rarity = 'legendary';
    catalogs.tags.custom = { label: 'Custom story', tagType: 'THEME', description: 'Legacy custom content', power: 7 };
  }
  const old = structuredClone(source);
  expect(workspaceSchema.safeParse(source).success).toBe(true);
  const migrated = migrateCardRarities(source);
  expect(migrated.changed).toBe(true);
  expect(source).toEqual(old);
  for (const catalogs of [migrated.workspace.library.catalogs, ...migrated.workspace.campaigns.map(c => c.snapshot.catalogs)]) {
    expect(catalogs.tags.detective.rarity).toBe('legendary');
    expect(catalogs.tags.sacrifice_for_city.rarity).toBe('legendary');
    expect(catalogs.tags.custom.rarity).toBe('common');
    expect(Object.values(catalogs.tags).every(tag => tag.rarity)).toBe(true);
    const withoutGrades = (tags: typeof catalogs.tags) => Object.fromEntries(Object.entries(tags).map(([id, { rarity: _, ...tag }]) => [id, tag]));
    expect(withoutGrades(catalogs.tags)).toEqual(withoutGrades(old.library.catalogs.tags));
    expect(catalogs.scenes).toEqual(old.library.catalogs.scenes);
  }
  expect(migrated.workspace.campaigns[0].snapshot.ui).toEqual(old.campaigns[0].snapshot.ui);
  expect(migrateCardRarities(migrated.workspace)).toEqual({ workspace: migrated.workspace, changed: false });
  expect(workspaceSchema.parse(JSON.parse(JSON.stringify(migrated.workspace)))).toEqual(migrated.workspace);
});

test('validates tag rarity and retains it across catalog normalization and export', () => {
  const catalogs = fixture().library.catalogs;
  catalogs.tags.detective.rarity = 'epic';
  setScriptTagCatalogResource(catalogs.tags);
  expect(getScriptTagCatalogResource().detective.rarity).toBe('epic');
  expect(captureSnapshot().catalogs.tags.detective.rarity).toBe('epic');
  expect(() => setScriptTagCatalogResource({ detective: { ...catalogs.tags.detective, rarity: 'star' } })).toThrow('Invalid card rarity');
  expect(getScriptTagCatalogResource().detective.rarity).toBe('epic');
  expect(catalogsSchema.safeParse({ ...catalogs, tags: { ...catalogs.tags, detective: { ...catalogs.tags.detective, rarity: 'star' } } }).success).toBe(false);
  setScriptTagCatalogResource({ bespoke: { label: 'Bespoke', tagType: 'THEME', description: 'New import' } });
  expect(getScriptTagCatalogResource().bespoke.rarity).toBe('common');
});

test('rarity alone never changes writing time or screenplay quality', () => {
  const draft = { requiredTags: { protagonist: 'detective', antagonist: 'politician', coreConflict: 'blackmail', setting: 'rainy_city', finale: 'ambiguous_verdict' }, optionalTags: ['disgraced_modifier'], optionalTagsByAct: { act1: [], act2: ['disgraced_modifier'], act3: [] }, genre: 'Noir', writerLevel: 6 };
  const before = { quality: estimateScriptQualityV2(draft), days: estimateScriptWriteDaysV2(draft) };
  const tags = getScriptTagCatalogResource();
  Object.values(tags).forEach(tag => { tag.rarity = 'legendary'; });
  setScriptTagCatalogResource(tags);
  expect({ quality: estimateScriptQualityV2(draft), days: estimateScriptWriteDaysV2(draft) }).toEqual(before);
});
