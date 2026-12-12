import { describe, expect, it } from 'vitest';
import { awardPersonnelExperience, experienceThreshold, normalizePersonnelExperience } from './personnelExperience';
import { useStudioStore } from '../store/useStudioStore';

describe('linear price of personnel level steps', () => {
  it('prices each tenth by its destination and totals 50,500 XP from zero to ten', () => {
    let total = 0;
    for (let step = 0; step < 100; step++) {
      expect(experienceThreshold(step / 10)).toBe((step + 1) * 10);
      total += experienceThreshold(step / 10);
    }
    expect(total).toBe(50500);
    expect(awardPersonnelExperience({ level: 0 }, total)).toEqual({ level: 10, experience: 0, experienceToNextLevel: 1000 });
  });
  it('carries XP through changing thresholds and discards excess at the cap', () => {
    expect(awardPersonnelExperience({ level: 0 }, 40)).toEqual({ level: .2, experience: 10, experienceToNextLevel: 30 });
    expect(awardPersonnelExperience({ level: .2, experience: 10 }, 20)).toEqual({ level: .3, experience: 0, experienceToNextLevel: 40 });
    expect(awardPersonnelExperience({ level: 1, experience: 99 }, 10)).toMatchObject({ level: 1, experience: 109 });
    expect(awardPersonnelExperience({ level: 1, experience: 99 }, 11)).toMatchObject({ level: 1.1, experience: 0, experienceToNextLevel: 120 });
    expect(awardPersonnelExperience({ level: 9.9, experience: 995 }, 40)).toMatchObject({ level: 10, experience: 0 });
  });
  it('preserves level and fractional progress when migrating once', () => {
    for (const level of [0, .1, .9, 1, 4.5, 9.9]) {
      const migrated = normalizePersonnelExperience({ level, experience: 50, experienceToNextLevel: 100 });
      expect(migrated.level).toBe(level);
      expect(migrated.experience).toBe(experienceThreshold(level) / 2);
      expect(normalizePersonnelExperience(migrated)).toBe(migrated);
    }
  });
  it('awards unchanged writing and manager rewards using the same curve', () => {
    const state = useStudioStore.getState;
    state().reset();
    const ui = state().ui;
    const writer = ui.departments.find(d => d.departmentId === 'script')!.staff[0];
    const managerId = ui.departments.find(d => d.departmentId === 'script')!.managerId;
    const source = ui.timeline.find(p => p.stage === 'script')!;
    useStudioStore.setState({ ui: { ...ui,
      departments: ui.departments.map(d => ({...d, staff:d.staff.map(p => p.id === writer.id ? {...p,level:0,experience:0,experienceToNextLevel:10,traits:[]} : p)})),
      managers: ui.managers.map(p => p.id === managerId ? {...p,level:0,experience:0,experienceToNextLevel:10} : p),
      timeline:[{...source,scriptStatus:'in_progress',scriptWriterId:writer.id,writeDaysLeft:1}]
    }});
    state().advanceDay();
    expect(state().ui.departments.find(d => d.departmentId === 'script')!.staff[0]).toMatchObject({ level:.2,experience:10,experienceToNextLevel:30 });
    expect(state().ui.managers.find(p => p.id === managerId)).toMatchObject({ level:.1,experience:4,experienceToNextLevel:20 });
    expect(state().employeeMarket.find(p => p.id === writer.id)).toMatchObject({level:.2,experience:10,experienceToNextLevel:30});
    expect(state().ui.stageCompletionEvents[0].staffChanges[0].experienceCurve).toBe('linear');
  });
});
