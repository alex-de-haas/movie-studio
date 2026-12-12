import { describe, expect, it } from 'vitest';
import { initialStudioUiModel } from './uiSeed';
import { forecastScenes, forecastReservations, locationCards, sceneLocationProblem, scenePlanProblems } from './scenePlanning';
import { snapshotSchema } from '../persistence/schema';
import { captureSnapshot } from '../persistence/runtime';
import type { SceneLocationPlan, TimelineProject } from './uiTypes';

const scene = (id: string, card: string | null | undefined = 'pv_01:stage:1'): SceneLocationPlan => ({sceneId:id,locationType:'pavilion',allowedLocationTypes:['pavilion','outdoor'],...(card === undefined ? {} : {locationCardId:card})});
function fixture() {
  const ui = structuredClone(initialStudioUiModel);
  ui.timeline = [];
  const project: TimelineProject = { ...structuredClone(initialStudioUiModel.timeline[0]), projectId:'current', stage:'script', scriptStatus:'ready', progress:0, scenePlan:[] };
  const plan = [scene('one'),scene('two')];
  return {ui,project,plan};
}

describe('provisional scene location planning',()=>{
  it('creates separate stable cards for every current stage without inventing per-stage quality',()=>{
    const {ui}=fixture();const cards=locationCards(ui.pavilion);
    expect(cards).toHaveLength(ui.pavilion.stagesTotal+1);
    expect(new Set(cards.map(card=>card.id)).size).toBe(cards.length);
    expect(cards.filter(card=>card.type==='pavilion').every(card=>card.quality===ui.pavilion.qualityLevel)).toBe(true);
    ui.pavilion.stagesTotal=0;expect(locationCards(ui.pavilion).map(card=>card.id)).toEqual(['outdoor']);
  });
  it('uses 25 remaining preparation days and distributes 34 shooting days in order',()=>{
    const {ui,project,plan}=fixture();const timings=forecastScenes(project,plan,ui.topBar.currentDate);
    expect(timings).toEqual([
      {sceneId:'one',start:'1920-01-27',end:'1920-02-12',days:17,complete:false},
      {sceneId:'two',start:'1920-02-13',end:'1920-02-29',days:17,complete:false}
    ]);
    expect(forecastScenes(project,[plan[1],plan[0]],ui.topBar.currentDate)[0].sceneId).toBe('two');
  });
  it('accounts for progress already made and ignores completed production scenes',()=>{
    const {ui,project,plan}=fixture();project.stage='prod';project.progress=.6;
    const timings=forecastScenes(project,plan,ui.topBar.currentDate);
    expect(timings[0].complete).toBe(true);
    expect(timings[1].start).toBe('1920-01-02');expect(timings[1].end).toBe('1920-01-15');
  });
  it('blocks an overlapping stage with a named film and dates but permits other stages and outdoors',()=>{
    const {ui,project,plan}=fixture();
    ui.timeline=[{...project,projectId:'other',title:'Other film',stage:'preprod',scenePlan:plan}];
    expect(sceneLocationProblem(ui,project,plan,'one','pv_01:stage:1')).toContain('Other film, 1920-01-27');
    expect(sceneLocationProblem(ui,project,plan,'one','pv_01:stage:2')).toBeNull();
    expect(sceneLocationProblem(ui,project,plan,'one','outdoor')).toBeNull();
    expect(scenePlanProblems(ui,project,plan).length).toBeGreaterThan(0);
  });
  it('permits reuse on non-overlapping days, but never overrules a screenplay restriction',()=>{
    const {ui,project,plan}=fixture();
    ui.timeline=[{...project,projectId:'other',title:'Earlier film',stage:'prod',progress:.9,scenePlan:plan}];
    expect(sceneLocationProblem(ui,project,plan,'one','pv_01:stage:1')).toBeNull();
    plan[0].allowedLocationTypes=['pavilion'];
    expect(sceneLocationProblem(ui,project,plan,'one','outdoor')).toContain('requires a sound stage');
  });
  it('includes saved preparation drafts but not the same film, archived stages or empty slots',()=>{
    const {ui,project,plan}=fixture();
    ui.timeline=[{...project,projectId:'other',title:'Draft film',preparationDraft:{producerId:'',directorId:'',dopId:'',castAssignmentBySlotId:{},scenePlan:plan}}, {...project,scenePlan:plan}];
    expect(forecastReservations(ui,project.projectId).every(item=>item.projectId==='other' && item.provisional)).toBe(true);
    expect(sceneLocationProblem(ui,project,plan,'one','pv_01:stage:1')).toContain('preparation draft');
    ui.timeline[0].stage='post';expect(forecastReservations(ui,project.projectId)).toEqual([]);
  });
  it('marks legacy type-only allocations as estimates without rewriting their saved data',()=>{
    const {ui,project,plan}=fixture();const legacy=plan.map(({locationCardId,...rest})=>rest);
    ui.timeline=[{...project,projectId:'legacy',stage:'preprod',scenePlan:legacy}];
    const before=JSON.stringify(ui);
    expect(forecastReservations(ui,project.projectId).every(item=>item.automatic)).toBe(true);
    expect(JSON.stringify(ui)).toBe(before);
    expect(scenePlanProblems({...ui,timeline:[]},project,legacy)).toEqual([]);
  });
  it('rejects missing cards, removed stages and saved type mismatches',()=>{
    const {ui,project,plan}=fixture();plan[0].locationCardId=null;
    expect(scenePlanProblems(ui,project,plan)).toContain('Place a location card on every empty scene.');
    plan[0].locationCardId='removed';expect(scenePlanProblems(ui,project,plan)).toContain('This location card is no longer available.');
    plan[0].locationCardId='outdoor';expect(scenePlanProblems(ui,project,plan)).toContain('A scene location card does not match its saved location type.');
  });
  it('round-trips explicit choices, empty slots and legacy scenes through the save schema',()=>{
    const snapshot=captureSnapshot();snapshot.ui.timeline[0].scenePlan=[scene('chosen'),scene('empty',null),{sceneId:'legacy',locationType:'outdoor',allowedLocationTypes:['outdoor']}];
    expect(snapshotSchema.parse(snapshot).ui.timeline[0].scenePlan).toEqual(snapshot.ui.timeline[0].scenePlan);
    snapshot.ui.timeline[0].scenePlan[0].locationCardId=123 as unknown as string;
    expect(()=>snapshotSchema.parse(snapshot)).toThrow();
  });
});
