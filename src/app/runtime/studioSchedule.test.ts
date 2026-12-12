import { describe, expect, it } from 'vitest';
import { initialStudioUiModel } from '../../domain/uiSeed';
import { studioSchedule, dayDistance } from './studioSchedule';
import { addCalendarDays } from '../../domain/productionTiming';

function fixture() {
  const ui=structuredClone(initialStudioUiModel);
  ui.stageCompletionEvents=[];ui.buildingConstruction=[];ui.buildingUpgrades=[];
  ui.timeline=[{...ui.timeline[0],projectId:'film',stage:'preprod',progress:.6,blockingReasons:[]}];
  return ui;
}
describe('live studio schedule',()=>{
  it('retains the full active interval as days pass, then removes the completed stage',()=>{
    const ui=fixture(),starts=new Map<string,string>();
    const first=studioSchedule(ui,starts);
    ui.topBar.currentDate=addCalendarDays(ui.topBar.currentDate,3);ui.timeline[0].progress=.72;
    const next=studioSchedule(ui,starts);
    expect(next[0].start).toBe(first[0].start);
    expect(next[0].end).toBe(first[0].end);
    ui.timeline[0].stage='prod';ui.timeline[0].progress=0;
    const advanced=studioSchedule(ui,starts);
    expect(advanced.some(b=>b.stage==='preprod')).toBe(false);
    expect(starts.has('film:preprod')).toBe(false);
    expect(advanced[0].start).toBe(ui.topBar.currentDate);
  });
  it('places future film stages consecutively in the same row without inventing release bookings',()=>{
    const blocks=studioSchedule(fixture(),new Map());
    expect(blocks.map(b=>b.stage)).toEqual(['preprod','prod','post']);
    expect(new Set(blocks.map(b=>b.row)).size).toBe(1);
    expect(blocks[0].end).toBe(blocks[1].start);
    expect(blocks[1].end).toBe(blocks[2].start);
    expect(blocks[2].planned).toBe(true);
  });
  it('shifts estimates on a stalled stage without truncating its beginning',()=>{
    const ui=fixture(),starts=new Map<string,string>();
    const first=studioSchedule(ui,starts);
    ui.topBar.currentDate=addCalendarDays(ui.topBar.currentDate,5);
    ui.timeline[0].blockingReasons=['Waiting for staff'];
    const next=studioSchedule(ui,starts);
    expect(next[0].start).toBe(first[0].start);
    expect(dayDistance(first[0].end,next[0].end)).toBe(5);
    expect(next[0].note).toContain('Blocked');
    expect(next[1].start).toBe(next[0].end);
  });
  it('uses actual writing days and release intervals, omits ready manuscripts and unbooked releases',()=>{
    const ui=fixture();ui.timeline[0]={...ui.timeline[0],stage:'script',scriptStatus:'in_progress',writeDaysTotal:40,writeDaysLeft:3};
    const block=studioSchedule(ui,new Map())[0];
    expect(dayDistance(block.start,block.end)).toBe(40);
    ui.timeline[0].scriptStatus='ready';expect(studioSchedule(ui,new Map())).toEqual([]);
    ui.timeline[0].stage='release';expect(studioSchedule(ui,new Map())).toEqual([]);
    ui.timeline[0].releasePlan={startDate:'1920-02-01',endDate:'1920-03-31',weeklyTheaters:[1]};
    const release=studioSchedule(ui,new Map())[0];expect(release.start).toBe('1920-02-01');expect(release.end).toBe('1920-04-01');
  });
});
