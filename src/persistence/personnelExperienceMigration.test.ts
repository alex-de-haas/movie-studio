import { expect, it } from 'vitest';
import { migratePersonnelExperience } from './personnelExperienceMigration';
import { captureSnapshot } from './runtime';
import { workspaceSchema, type Workspace } from './schema';
import { useStudioStore } from '../store/useStudioStore';
it('migrates all campaigns and the library once while preserving historical reports, funds and employment', () => {
  useStudioStore.getState().reset();
  const snapshot = captureSnapshot();
  const people = [...snapshot.employees,...snapshot.ui.managers,...snapshot.ui.managerMarket,...snapshot.ui.departments.flatMap(d => d.staff)];
  people.forEach(p => {p.level=4.5;p.experience=50;p.experienceToNextLevel=100;});
  const source:Workspace={schemaVersion:1,activeCampaignId:'one',library:{employees:structuredClone(snapshot.employees),catalogs:snapshot.catalogs},campaigns:[{id:'one',name:'One',updatedAt:new Date().toISOString(),snapshot},{id:'two',name:'Two',updatedAt:new Date().toISOString(),snapshot:structuredClone(snapshot)}]};
  const before=structuredClone(source);
  const result=migratePersonnelExperience(source);
  expect(source).toEqual(before);
  expect(result.changed).toBe(true);
  for(const c of result.workspace.campaigns){
    expect(c.snapshot.ui.topBar).toEqual(snapshot.ui.topBar);
    expect(c.snapshot.ui.stageCompletionEvents).toEqual(snapshot.ui.stageCompletionEvents);
    expect(c.snapshot.ui.timeline).toEqual(snapshot.ui.timeline);
    for(const p of [...c.snapshot.employees,...c.snapshot.ui.managers,...c.snapshot.ui.managerMarket,...c.snapshot.ui.departments.flatMap(d=>d.staff)])
      expect(p).toMatchObject({level:4.5,experience:230,experienceToNextLevel:460});
  }
  expect(result.workspace.library.employees[0]).toMatchObject({experience:230,experienceToNextLevel:460});
  const roundtrip=workspaceSchema.parse(result.workspace) as Workspace;
  expect(migratePersonnelExperience(roundtrip)).toEqual({workspace:roundtrip,changed:false});
});
