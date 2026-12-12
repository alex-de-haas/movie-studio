import { beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { writingDeskIssues } from './writingDesk';
import { captureSnapshot } from '../persistence/runtime';
import { workspaceSchema } from '../persistence/schema';

beforeEach(()=>useStudioStore.getState().reset());
describe('connected writing desk',()=>{
  it('starts exactly one canonical project without an upfront charge',()=>{
    const store=useStudioStore.getState();store.ensureWritingDesk();
    const draft=useStudioStore.getState().ui.writingDesk!;
    expect(writingDeskIssues(draft,useStudioStore.getState().ui)).toEqual([]);
    const count=store.ui.timeline.length,balance=store.ui.topBar.balance;
    const id=store.commissionWritingDesk();
    expect(useStudioStore.getState().ui.topBar.balance).toBe(balance);
    expect(store.commissionWritingDesk()).toBe(id);
    expect(useStudioStore.getState().ui.timeline).toHaveLength(count+1);
    expect(useStudioStore.getState().ui.writingDesk?.submittedProjectId).toBe(id);
    const p=useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)!;
    expect(p.requiredTags).toEqual(draft.requiredTags);expect(p.scriptWriterId).toBe(draft.writerId);
    store.updateWritingDesk({...draft,title:'Late rewrite'});
    expect(useStudioStore.getState().ui.writingDesk?.title).toBe(draft.title);
    expect(useStudioStore.getState().ui.topBar.balance).toBe(balance);
  });
  it('rejects missing cards without losing a draft',()=>{
    const store=useStudioStore.getState();store.ensureWritingDesk();
    const draft=useStudioStore.getState().ui.writingDesk!;
    useStudioStore.setState(s=>({ui:{...s.ui,topBar:{...s.ui.topBar,balance:1}}}));
    const before=useStudioStore.getState().ui.timeline.length;
    store.updateWritingDesk({...draft,requiredTags:{...draft.requiredTags,protagonist:'missing-card'}});
    expect(()=>store.commissionWritingDesk()).toThrow(/valid protagonist/);
    expect(useStudioStore.getState().ui.timeline).toHaveLength(before);
    expect(useStudioStore.getState().ui.writingDesk?.id).toEqual(draft.id);
    useStudioStore.setState(s=>({ui:{...s.ui,topBar:{...s.ui.topBar,balance:100000}}}));
    store.updateWritingDesk({...draft,requiredTags:{...draft.requiredTags,protagonist:'missing-card'}});
    expect(()=>store.commissionWritingDesk()).toThrow(/valid protagonist/);
  });
  it('revalidates writer availability when the commission is accepted',()=>{
    const store=useStudioStore.getState();store.ensureWritingDesk();const draft=useStudioStore.getState().ui.writingDesk!;
    store.createScript({...draft,preselectedWriterId:draft.writerId});
    expect(()=>store.commissionWritingDesk()).toThrow(/already working/);
  });
  it('keeps the project identity and accumulated spending when preparation begins',()=>{
    const store=useStudioStore.getState();store.ensureWritingDesk();const id=store.commissionWritingDesk();
    const source=useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)!;
    const spent=source.totalSpent+5000;
    useStudioStore.setState(s=>({ui:{...s.ui,timeline:s.ui.timeline.map(p=>p.projectId===id?{...p,scriptStatus:'ready',writeDaysLeft:0,totalSpent:spent}:p)}}));
    store.launchProject({scriptId:source.scriptId,producerId:'fixture-producer',directorId:'fixture-director',dopId:'fixture-dop',castIds:['fixture-actor'],scenePlan:[{sceneId:'fixture-scene',locationType:'pavilion',allowedLocationTypes:['pavilion']}]});
    const prepared=useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)!;
    expect(prepared.stage).toBe('preprod');expect(prepared.totalSpent).toBe(spent);expect(prepared.stageStartSpent).toBe(spent);
    expect(prepared.writeCost).toBe(source.writeCost);expect(prepared.requiredTags).toEqual(source.requiredTags);
  });
  it('round trips drafts and submission references while allowing older saves',()=>{
    const store=useStudioStore.getState();store.ensureWritingDesk();const draft=useStudioStore.getState().ui.writingDesk!;
    store.updateWritingDesk({...draft,title:'Persisted composition',optionalTagsByAct:{act1:['loyal_friend'],act2:['disgraced_modifier'],act3:[]}});
    const snapshot=captureSnapshot();
    const workspace={schemaVersion:1,activeCampaignId:'one',library:{employees:snapshot.employees,catalogs:snapshot.catalogs},campaigns:[{id:'one',name:'First',updatedAt:new Date().toISOString(),snapshot}]};
    expect(workspaceSchema.parse(workspace).campaigns[0].snapshot.ui.writingDesk).toEqual(snapshot.ui.writingDesk);
    const id=store.commissionWritingDesk();workspace.campaigns[0].snapshot=captureSnapshot();
    expect(workspaceSchema.parse(workspace).campaigns[0].snapshot.ui.writingDesk?.submittedProjectId).toBe(id);
    delete workspace.campaigns[0].snapshot.ui.writingDesk;
    expect(()=>workspaceSchema.parse(workspace)).not.toThrow();
    store.startNewWritingDesk();expect(useStudioStore.getState().ui.writingDesk?.id).not.toBe(draft.id);
    store.reset();expect(useStudioStore.getState().ui.writingDesk).toBeUndefined();
  });
});
