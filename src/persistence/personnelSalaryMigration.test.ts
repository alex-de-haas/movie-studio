import { describe, expect, it } from 'vitest';
import { baselineDailySalary } from '../domain/personnelSalary';
import { migratePersonnelSalaries } from './personnelSalaryMigration';
import { captureSnapshot } from './runtime';
import { workspaceSchema, type Workspace } from './schema';

describe('level-based salary rebalance', () => {
  it('makes beginners affordable with a monotonic capped scale', () => {
    expect([0,1,3,5,7,9,10].map(baselineDailySalary)).toEqual([25,30,70,150,270,430,525]);
    expect(baselineDailySalary(-1)).toBe(25);
    expect(baselineDailySalary(15)).toBe(525);
    let previous = 0;
    for (let level = 0; level <= 100; level++) {
      const salary = baselineDailySalary(level / 10);
      expect(salary).toBeGreaterThanOrEqual(previous);
      previous = salary;
    }
  });
  it('updates all legacy campaign views once without rewriting spent funds, history or contracts', () => {
    const snapshot = captureSnapshot();
    snapshot.employees.forEach(p => {delete p.salaryScaleVersion; p.dailyCost = 999;});
    const employee = snapshot.employees.find(p => p.id === snapshot.ui.managers[0].id)!;
    snapshot.ui.managers[0].level = 1;
    const source: Workspace = {schemaVersion:1,activeCampaignId:'one',library:{employees:structuredClone(snapshot.employees),catalogs:snapshot.catalogs},campaigns:[{id:'one',name:'One',updatedAt:new Date().toISOString(),snapshot},{id:'two',name:'Two',updatedAt:new Date().toISOString(),snapshot:structuredClone(snapshot)}]};
    const before = structuredClone(source);
    const migration = migratePersonnelSalaries(source);
    expect(migration.changed).toBe(true);
    expect(source).toEqual(before);
    for (const campaign of migration.workspace.campaigns) {
      expect(campaign.snapshot.ui.managers[0].dailyCost).toBe(30);
      expect(campaign.snapshot.employees.find(p => p.id === employee.id)?.dailyCost).toBe(30);
      expect(campaign.snapshot.ui.topBar).toEqual(snapshot.ui.topBar);
      expect(campaign.snapshot.ui.timeline).toEqual(snapshot.ui.timeline);
      expect(campaign.snapshot.ui.stageCompletionEvents).toEqual(snapshot.ui.stageCompletionEvents);
      for (const p of [...campaign.snapshot.ui.managers, ...campaign.snapshot.ui.managerMarket, ...campaign.snapshot.ui.departments.flatMap(d => d.staff)]) {
        expect(p.dailyCost).toBe(campaign.snapshot.employees.find(e => e.id === p.id)?.dailyCost);
      }
    }
    expect(migration.workspace.library.employees.every(p => p.dailyCost === baselineDailySalary(p.level))).toBe(true);
    workspaceSchema.parse(migration.workspace);
    const updated = migration.workspace.campaigns[0].snapshot;
    updated.ui.managers[0].level = 9;
    updated.employees.find(p => p.id === employee.id)!.level = 9;
    const again = migratePersonnelSalaries(migration.workspace);
    expect(again.changed).toBe(false);
    expect(again.workspace).toBe(migration.workspace);
    expect(updated.ui.managers[0].dailyCost).toBe(30);
  });
});
