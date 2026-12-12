import { beforeEach, describe, expect, it } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { buildCrewPoolsFromMarket } from './employeeMarket';
import { estimateScriptCastSlots } from './scriptTags';
import { preparationIssues, preparationStory } from './preparation';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';

beforeEach(() => {
  useStudioStore.getState().reset();
  useStudioStore.setState(s => ({ui:{...s.ui,timeline:s.ui.timeline.filter(p=>p.stage==='script')}}));
  useStudioStore.getState().selectDepartment('preprod');
});

function readyDraft() {
  const state=useStudioStore.getState();
  const source=state.ui.timeline.find(p=>p.scriptStatus==='ready')!;
  state.openPreparation(source.projectId);
  const draft=structuredClone(useStudioStore.getState().ui.timeline.find(p=>p.projectId===source.projectId)!.preparationDraft!);
  const pools=buildCrewPoolsFromMarket(state.ui.topBar.currentDate,'player',state.employeeMarket);
  draft.scenePlan = draft.scenePlan.map(scene => ({...scene, locationCardId: scene.locationType === 'outdoor' ? 'outdoor' : `${state.ui.pavilion.pavilionId}:stage:1`}));
  draft.producerId=pools.producers[0].id;draft.directorId=pools.directors[0].id;draft.dopId=pools.dops[0].id;
  for(const slot of estimateScriptCastSlots(preparationStory(source)!)) {
    const person=pools.cast.find(p=>(!slot.requiredGender||p.gender===slot.requiredGender)&&!Object.values(draft.castAssignmentBySlotId).includes(p.id))!;
    draft.castAssignmentBySlotId[slot.slotId]=person.id;
  }
  state.updatePreparation(source.projectId,draft);
  return {id:source.projectId,draft};
}

describe('saved film preparation',()=>{
  it('resumes per-film drafts without spending funds or reserving personnel',()=>{
    const before=captureSnapshot(), {id,draft}=readyDraft(), state=useStudioStore.getState();
    state.closePreparation();expect(useStudioStore.getState().ui.activePreparationProjectId).toBeUndefined();
    const another=state.ui.timeline.find(p=>p.projectId!==id&&['ready','purchased'].includes(p.scriptStatus??''))!;
    state.openPreparation(another.projectId);
    expect(useStudioStore.getState().ui.timeline.find(p=>p.projectId===another.projectId)!.preparationDraft!.producerId).toBe('');
    state.openPreparation(id);
    expect(useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)!.preparationDraft).toEqual(draft);
    expect(useStudioStore.getState().ui.topBar.balance).toBe(before.ui.topBar.balance);
    expect(useStudioStore.getState().employeeMarket).toEqual(before.employees);
    const snapshot=snapshotSchema.parse(captureSnapshot());
    expect(snapshot.ui.activePreparationProjectId).toBe(id);
    expect(snapshot.ui.timeline.find(p=>p.projectId===id)!.preparationDraft).toEqual(draft);
    const old=captureSnapshot();delete old.ui.activePreparationProjectId;
    for(const p of old.ui.timeline)delete p.preparationDraft;
    expect(()=>snapshotSchema.parse(old)).not.toThrow();
  });
  it('commits the same film once and retains its accumulated spending and selected scenes',()=>{
    const {id,draft}=readyDraft(), state=useStudioStore.getState();
    const before=state.ui.timeline.find(p=>p.projectId===id)!;
    expect(preparationIssues(before,state.ui,state.employeeMarket)).toEqual([]);
    state.confirmPreparation(id);
    const after=useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)!;
    expect(after.stage).toBe('preprod');expect(after.scenePlan).toEqual(draft.scenePlan);
    expect(after.team.producerId).toBe(draft.producerId);expect(after.preparationDraft).toBeUndefined();
    expect(after.totalSpent).toBe(Math.max(before.totalSpent,before.writeCost??0));
    expect(useStudioStore.getState().ui.activePreparationProjectId).toBeUndefined();
    expect(()=>state.confirmPreparation(id)).toThrow();
    expect(useStudioStore.getState().ui.timeline.find(p=>p.projectId===id)).toEqual(after);
  });
  it.each(['unavailable crew','wrong role','missing actor','missing scenes','invalid location','stage conflict','busy producer','missing manager','unfinished screenplay'])('rejects %s without clearing saved work',(reason)=>{
    const {id,draft}=readyDraft();
    useStudioStore.setState(s=>{
      const next=structuredClone(s.ui), employees=structuredClone(s.employeeMarket), project=next.timeline.find(p=>p.projectId===id)!;
      if(reason==='unavailable crew')employees.find(p=>p.id===draft.producerId)!.studioId='another-studio';
      if(reason==='wrong role')employees.find(p=>p.id===draft.directorId)!.roleKind='actor';
      if(reason==='missing actor')project.preparationDraft!.castAssignmentBySlotId={};
      if(reason==='missing scenes')project.preparationDraft!.scenePlan=[];
      if(reason==='invalid location')project.preparationDraft!.scenePlan[0].allowedLocationTypes=[];
      if(reason==='stage conflict')next.timeline.push({...structuredClone(project),projectId:'competing-film',title:'Competing film',stage:'preprod',progress:0,scenePlan:draft.scenePlan,team:{castIds:[]}});
      if(reason==='busy producer')next.timeline.push({...structuredClone(project),projectId:'other-film',stage:'preprod',team:{producerId:draft.producerId,castIds:[]}});
      if(reason==='missing manager')next.departments.find(d=>d.departmentId==='preprod')!.managerId=null;
      if(reason==='unfinished screenplay')project.scriptStatus='in_progress';
      return {ui:next,employeeMarket:employees};
    });
    const before=captureSnapshot();
    expect(()=>useStudioStore.getState().confirmPreparation(id)).toThrow();
    expect(captureSnapshot()).toEqual(before);
  });
});
