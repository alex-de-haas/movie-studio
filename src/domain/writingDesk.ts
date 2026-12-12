import { automaticWriters } from './automaticWriting';
import { isDepartmentOperational } from './departmentOperations';
import type { ScriptAct, ScriptTags, StudioUiModel } from './uiTypes';
import { buildScriptMvpNarrativeProfile, getScriptTagCatalogResource, hasRequiredStoryCore, validateScriptMvpNarrativeProfile } from './scriptTags';

export interface WritingDeskDraft {
  id: string;
  title: string;
  genre: string;
  requiredTags: ScriptTags;
  optionalTagsByAct: Record<ScriptAct, string[]>;
  writerId: string | null;
  submittedProjectId?: string;
}
export function newWritingDesk(ui: StudioUiModel): WritingDeskDraft {
  const catalog = getScriptTagCatalogResource();
  const pick = (id: string) => catalog[id] ? id : '';
  const busy = new Set(ui.timeline.filter(p => p.stage === 'script' && p.scriptStatus === 'in_progress').map(p => p.scriptWriterId));
  automaticWriters(ui).forEach(a => busy.add(a.writerId));
  return {
    id: crypto.randomUUID(), title: 'The city keeps its secrets', genre: 'Noir',
    requiredTags: { protagonist: pick('detective'), antagonist: '', coreConflict: pick('blackmail'), setting: pick('rainy_city'), finale: pick('ambiguous_verdict') },
    optionalTagsByAct: { act1: [], act2: [], act3: [] },
    writerId: ui.departments.find(d => d.departmentId === 'script')?.staff.find(p => !busy.has(p.id))?.id ?? null,
  };
}
export function writingDeskIssues(draft: WritingDeskDraft, ui: StudioUiModel): string[] {
  const issues: string[] = [];
  if (!draft.title.trim()) issues.push('Give this screenplay a title.');
  const catalog = getScriptTagCatalogResource();
  const requiredTypes = { protagonist: 'PROTAGONIST', antagonist: 'ANTAGONIST', coreConflict: 'CONFLICT', setting: 'SETTING', finale: 'FINALE' };
  for (const [slot,id] of Object.entries(draft.requiredTags)) if(id && catalog[id]?.tagType !== requiredTypes[slot as keyof ScriptTags]) issues.push(`Choose a valid ${slot} card.`);
  if (!hasRequiredStoryCore(draft.requiredTags)) issues.push('Choose a protagonist, setting, finale and opposition (antagonist or conflict).');
  const optional = Object.values(draft.optionalTagsByAct).flat();
  if (optional.some(id => !catalog[id] || !['THEME','CONFLICT','ANTAGONIST'].includes(catalog[id].tagType))) issues.push('An act contains a missing or incompatible card.');
  if(new Set(optional).size !== optional.length) issues.push('Use each optional card only once.');
  const department = ui.departments.find(d => d.departmentId === 'script');
  if (!isDepartmentOperational(ui, 'script')) issues.push(ui.buildingConstruction?.some(order => order.buildingId === 'script') ? 'Wait for writing department construction to complete.' : 'Assign a manager to the writing department.');
  if (!draft.writerId || !department?.staff.some(p=>p.id===draft.writerId)) issues.push('Choose an employed writer from the writing department.');
  if (draft.writerId && automaticWriters(ui).some(a => a.writerId === draft.writerId)) issues.push('This writer is assigned to continuous writing.');
  if(ui.timeline.some(p=>p.stage==='script'&&p.scriptStatus==='in_progress'&&p.scriptWriterId===draft.writerId)) issues.push('This writer is already working on another screenplay.');
  if(!issues.length) issues.push(...validateScriptMvpNarrativeProfile(buildScriptMvpNarrativeProfile({requiredTags:draft.requiredTags,optionalTags:optional,optionalTagsByAct:draft.optionalTagsByAct})).blockingIssues);
  return issues;
}
