import { beforeEach, expect, it } from 'vitest';
import { estimateScriptWriteDaysV2, getScriptTagInfo, getTagWriteComplexity } from './scriptTags';
import { useStudioStore } from '../store/useStudioStore';
import { newWritingDesk } from './writingDesk';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';

const requiredTags = { protagonist:'detective', antagonist:'', coreConflict:'blackmail', setting:'rainy_city', finale:'ambiguous_verdict' };
const estimate = (writerLevel:number, optionalTags:string[] = []) => estimateScriptWriteDaysV2({requiredTags,optionalTags,writerLevel});
const state = () => useStudioStore.getState();
beforeEach(() => { state().reset(); useStudioStore.setState(s => ({ui:{...s.ui,timeline:[],stageCompletionEvents:[]}})); });

it('matches the documented four-card examples and adds both complexity and coordination time', () => {
  expect(estimate(0)).toBe(32);
  expect(estimate(5)).toBe(25);
  expect(estimate(10)).toBe(18);
  expect(estimate(5,['loyal_friend','double_cross'])).toBe(38);
  // Both stories below have 6 complexity points, but the second has more cards.
  const simple = {protagonist:'detective',antagonist:'',coreConflict:'',setting:'rainy_city',finale:'ambiguous_verdict'};
  const moreCards = {...simple,protagonist:'',finale:''};
  expect(estimateScriptWriteDaysV2({requiredTags:simple,optionalTags:[],writerLevel:10})).toBe(13);
  expect(estimateScriptWriteDaysV2({requiredTags:moreCards,optionalTags:Array(5).fill('loyal_friend'),writerLevel:10})).toBe(17);
});
it('is at least twice the old duration across levels and story sizes, with slower novices', () => {
  for (let count=0;count<=11;count++) {
    const optionalTags=Array(count).fill('loyal_friend');
    const complexity=Object.values(requiredTags).filter(Boolean).concat(optionalTags).reduce((sum,id)=>sum+getTagWriteComplexity(getScriptTagInfo(id)),0);
    let previous=Infinity;
    for (let step=0;step<=100;step++) {
      const level=step/10, days=estimate(level,optionalTags);
      const old=Math.max(5,Math.round(2+complexity*(1.35-level*.06)));
      expect(days).toBeGreaterThanOrEqual(2*old);
      expect(days).toBeLessThanOrEqual(previous);
      previous=days;
    }
  }
  expect(estimate(-5)).toBe(estimate(0));expect(estimate(15)).toBe(estimate(10));
  expect(estimateScriptWriteDaysV2({requiredTags:{protagonist:'',antagonist:'',coreConflict:'',setting:'',finale:''},optionalTags:[],writerLevel:10})).toBe(10);
});
it('uses the new quote in manual and automatic commissions and counts down one working day at a time', () => {
  const draft=newWritingDesk(state().ui), writers=state().ui.departments.find(d=>d.departmentId==='script')!.staff;
  const id=state().createScript({...draft,preselectedWriterId:writers[0].id})!;
  const project=()=>state().ui.timeline.find(p=>p.projectId===id)!;
  const days=estimate(writers[0].level);
  expect(project().writeDaysTotal).toBe(days);expect(project().writeDaysLeft).toBe(days);
  expect(snapshotSchema.parse(captureSnapshot()).ui.timeline.find(p=>p.projectId===id)?.writeDaysLeft).toBe(days);
  state().advanceDay();expect(project().writeDaysLeft).toBe(days-1);
  const manager=state().ui.departments.find(d=>d.departmentId==='script')!.managerId;
  state().assignManager('script',null);state().advanceDay();expect(project().writeDaysLeft).toBe(days-1);
  state().assignManager('script',manager);
  for(let day=0;day<days-1;day++)state().advanceDay();
  expect(project().scriptStatus).toBe('ready');expect(project().writeDaysLeft).toBe(0);
  state().dismissStageCompletionEvent(state().ui.stageCompletionEvents[0].eventId);
  expect(state().assignAutomaticWriter(writers[1].id)).toBeNull();
  const automatic=state().ui.timeline.find(p=>p.scriptOrigin==='automatic')!;
  expect(automatic.writeDaysTotal).toBe(estimateScriptWriteDaysV2({requiredTags:automatic.requiredTags!,optionalTags:automatic.optionalTags!,writerLevel:writers[1].level}));
});
it('preserves stored durations until reassignment and retains the completed fraction when changing writers', () => {
  const draft=newWritingDesk(state().ui), writers=state().ui.departments.find(d=>d.departmentId==='script')!.staff;
  const id=state().createScript({...draft,preselectedWriterId:writers[0].id})!;
  useStudioStore.setState(s=>({ui:{...s.ui,timeline:s.ui.timeline.map(p=>p.projectId===id?{...p,writeDaysTotal:20,writeDaysLeft:10}:p)}}));
  const snapshot=snapshotSchema.parse(captureSnapshot());
  expect(snapshot.ui.timeline[0].writeDaysTotal).toBe(20);expect(snapshot.ui.timeline[0].writeDaysLeft).toBe(10);
  state().assignScriptWriter({scriptId:state().ui.timeline[0].scriptId,writerId:writers[1].id});
  expect(state().ui.timeline[0].writeDaysTotal).toBe(estimate(writers[1].level));
  expect(state().ui.timeline[0].writeDaysLeft).toBe(Math.round(estimate(writers[1].level)/2));
});
