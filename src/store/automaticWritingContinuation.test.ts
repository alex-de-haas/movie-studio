import { afterEach, beforeEach, expect, it, vi, type MockInstance } from 'vitest';
import * as automatic from '../domain/automaticWriting';
import { newWritingDesk, type WritingDeskDraft } from '../domain/writingDesk';
import { useStudioStore } from './useStudioStore';
import { scriptSalePrice } from '../lib/scriptEconomy';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';

const state = () => useStudioStore.getState();
let resolveDraft: (draft:WritingDeskDraft|null) => void;
let valid: () => boolean;
let generate: MockInstance<typeof automatic.randomWritingDraftCooperatively>;
function completed() {
  const draft = newWritingDesk(state().ui);
  const id = state().createScript({...draft,preselectedWriterId:draft.writerId!})!;
  useStudioStore.setState(s=>({ui:{...s.ui,continuousWriting:[{writerId:draft.writerId!,projectId:id}],timeline:s.ui.timeline.map(p=>p.projectId===id?{...p,writeDaysLeft:1}:p)}}));
  state().setTimeSpeed(3);state().advanceDay();
  return {draft,id,event:state().ui.stageCompletionEvents[0],project:state().ui.timeline.find(p=>p.projectId===id)!};
}
beforeEach(()=>{
  state().reset();useStudioStore.setState(s=>({ui:{...s.ui,timeline:[],stageCompletionEvents:[]}}));
  generate=vi.spyOn(automatic,'randomWritingDraftCooperatively').mockImplementation((_getUi,_writerId,isCurrent)=>{
    valid=isCurrent;return new Promise(resolve=>{resolveDraft=resolve;});
  });
});
afterEach(()=>{state().reset();vi.restoreAllMocks();});
it('credits the sale, removes the report and resumes immediately while next-story work is pending', async ()=>{
  const {draft,id,event,project}=completed();const before=state().ui.topBar.balance;
  state().sellScript(project.scriptId);state().dismissStageCompletionEvent(event.eventId);
  expect(state().ui.topBar.balance).toBe(before+scriptSalePrice(project));
  expect(state().ui.stageCompletionEvents).toHaveLength(0);expect(state().ui.topBar.timeSpeed).toBe(3);
  expect(state().ui.timeline.some(p=>p.projectId===id)).toBe(false);
  expect(generate).toHaveBeenCalledTimes(1);
  expect(snapshotSchema.parse(captureSnapshot()).ui.continuousWriting).toEqual([{writerId:draft.writerId}]);
  state().dismissStageCompletionEvent(event.eventId);state().resumeAutomaticWriting();state().advanceDay();
  expect(generate).toHaveBeenCalledTimes(1);
  state().setTimeSpeed(0);
  resolveDraft({...draft,title:'Next picture'});
  await vi.waitFor(()=>expect(state().ui.timeline).toHaveLength(1));
  expect(state().ui.timeline[0].title).toBe('Next picture');expect(state().ui.topBar.timeSpeed).toBe(0);
});
it.each(['stop','reset'] as const)('discards generation after %s instead of creating stale work',async action=>{
  const {draft,event}=completed();state().dismissStageCompletionEvent(event.eventId);
  if(action==='stop')state().stopAutomaticWriting(draft.writerId!);else state().reset();
  expect(valid()).toBe(false);
  const before=state().ui.timeline;
  resolveDraft({...draft,title:'Discarded picture'});
  await new Promise(resolve=>setTimeout(resolve,0));
  expect(state().ui.timeline).toBe(before);
});
it('rechecks operational restrictions before commissioning a finished search',async()=>{
  const {draft,event}=completed();state().dismissStageCompletionEvent(event.eventId);
  state().assignManager('script',null);
  resolveDraft({...draft,title:'Waiting picture'});
  await vi.waitFor(()=>expect(automatic.automaticWriters(state().ui)[0].issue).toMatch(/manager/));
  expect(state().ui.timeline.some(p=>p.title==='Waiting picture')).toBe(false);
  expect(automatic.automaticWriters(state().ui)[0].pendingDraft?.title).toBe('Waiting picture');
});
