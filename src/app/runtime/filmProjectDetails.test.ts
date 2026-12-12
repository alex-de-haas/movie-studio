import { describe, expect, it } from 'vitest';
import { initialStudioUiModel } from '../../domain/uiSeed';
import { filmProjectDetails } from './filmProjectDetails';

const project = initialStudioUiModel.timeline[0];
describe('Film details parity', () => {
  it('preserves stage accounting across accumulated costs and gates scheduled revenue', () => {
    const film = { ...project, stage: 'release' as const, totalSpent: 1500, stageStartSpent: 1400,
      stageSpentByCompletedStage: { preprod: 200, prod: 800, post: 300 }, releaseRevenueTotal: 2200,
      releasePlan: { startDate: '1920-02-01', endDate: '1920-02-15', weeklyTheaters: [10, 20] } };
    const before = filmProjectDetails(film, '1920-01-31');
    expect(before.costs.map(row => row.spent)).toEqual([100, 200, 800, 300, 100]);
    expect(before.revenue).toBe(0); expect(before.profit).toBe(-1500);
    const during = filmProjectDetails(film, '1920-02-02');
    expect(during.daysLeft).toBe(13); expect(during.revenue).toBe(2200); expect(during.profit).toBe(700);
    expect(filmProjectDetails(film, '1920-03-01').daysLeft).toBe(0);
  });
  it('retains flat legacy tags and modifiers without duplicating act cards', () => {
    expect(filmProjectDetails({ ...project, optionalTags: ['modifier', 'theme', 'legacy', 'legacy'],
      optionalTagsByAct: { act1: ['theme'], act2: [], act3: [] } }, '1920-01-01').unassignedTags).toEqual(['modifier', 'legacy']);
  });
  it('uses writing days instead of a generic stage duration and handles ready/purchased and unscheduled release', () => {
    const writing = { ...project, stage: 'script' as const, scriptStatus: 'in_progress' as const, writeDaysLeft: 7, progress: .1 };
    expect(filmProjectDetails(writing, '1920-01-01').daysLeft).toBe(7);
    for (const scriptStatus of ['ready', 'purchased'] as const)
      expect(filmProjectDetails({ ...writing, scriptStatus }, '1920-01-01').daysLeft).toBe(0);
    expect(filmProjectDetails({ ...project, stage: 'release', releasePlan: undefined }, '1920-01-01').daysLeft).toBeNull();
  });
});
