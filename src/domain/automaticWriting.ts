import type { StudioUiModel } from './uiTypes';
import type { WritingDeskDraft } from './writingDesk';
import { generateScriptTagsByGenreAndWriterLevel, generateScriptTagsCooperatively } from './scriptTags';
import { randomScriptTitle, scriptTitleParts } from './scriptTitles';

/** A writer task retains its completed project until the report is resolved. */
export interface AutomaticWritingAssignment {
  writerId: string;
  projectId?: string;
  pendingDraft?: WritingDeskDraft;
  issue?: string;
}
export function randomWritingDraft(ui: StudioUiModel, writerId: string): WritingDeskDraft {
  const writer = ui.departments.find(d => d.departmentId === 'script')!.staff.find(p => p.id === writerId)!;
  const genres = Object.keys(scriptTitleParts);
  const genre = genres[Math.floor(Math.random() * genres.length)];
  const generated = generateScriptTagsByGenreAndWriterLevel({ genre, writerLevel: writer.level });
  return { id: crypto.randomUUID(), writerId, genre,
    title: randomScriptTitle(genre, [...ui.timeline, ...ui.archivedProjects].map(p => p.title)),
    requiredTags: generated.requiredTags, optionalTagsByAct: generated.optionalTagsByAct };
}
export async function randomWritingDraftCooperatively(getUi: () => StudioUiModel, writerId: string, isCurrent: () => boolean): Promise<WritingDeskDraft | null> {
  const writer = getUi().departments.find(d => d.departmentId === 'script')!.staff.find(p => p.id === writerId)!;
  const genres = Object.keys(scriptTitleParts);
  const genre = genres[Math.floor(Math.random() * genres.length)];
  const generated = await generateScriptTagsCooperatively({ genre, writerLevel: writer.level }, isCurrent);
  if (!generated || !isCurrent()) return null;
  const ui = getUi();
  return { id: crypto.randomUUID(), writerId, genre,
    title: randomScriptTitle(genre, [...ui.timeline, ...ui.archivedProjects].map(p => p.title)),
    requiredTags: generated.requiredTags, optionalTagsByAct: generated.optionalTagsByAct };
}
const emptyAssignments: AutomaticWritingAssignment[] = [];
export function automaticWriters(ui: StudioUiModel): AutomaticWritingAssignment[] {
  return ui.continuousWriting ?? (ui.automaticWriting ? [ui.automaticWriting] : emptyAssignments);
}
export function withAutomaticWriters(ui: StudioUiModel, assignments: AutomaticWritingAssignment[]): StudioUiModel {
  return { ...ui, automaticWriting: undefined, continuousWriting: assignments };
}
/** Retain the old slot's in-flight commission and its cost when loading an existing game. */
export function migrateAutomaticWriting(ui: StudioUiModel): StudioUiModel {
  if (!ui.automaticWriting) return ui;
  const legacy = ui.automaticWriting;
  const assignments = ui.continuousWriting ?? [legacy];
  return { ...withAutomaticWriters(ui, assignments), timeline: ui.timeline.map(p => p.projectId === legacy.projectId ? { ...p, scriptOrigin: p.scriptOrigin ?? 'automatic' } : p) };
}
export function clearAutomaticWriting(ui: StudioUiModel, writerId: string): StudioUiModel {
  const assignments = automaticWriters(ui);
  const projectId = assignments.find(a => a.writerId === writerId)?.projectId;
  return { ...withAutomaticWriters(ui, assignments.filter(a => a.writerId !== writerId)),
    timeline: ui.timeline.filter(p => p.projectId !== projectId || p.stage !== 'script' || p.scriptStatus !== 'in_progress') };
}
