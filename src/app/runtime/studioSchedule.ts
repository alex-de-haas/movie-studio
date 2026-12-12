import type { StudioUiModel, ProjectStageUi } from '../../domain/uiTypes';
import { addCalendarDays, stageProgressPerDay } from '../../domain/productionTiming';
import { buildingDefinitions } from '../../domain/buildings';
import { filmProjectDetails, filmStageLabels } from './filmProjectDetails';
import { hudProjectStatus } from './hudProjectStatus';

export interface ScheduleBlock {
  id: string; row: string; title: string; stage: ProjectStageUi | 'building';
  start: string; end: string; planned: boolean; note: string; route: string;
}
export const dayDistance = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
/** Retains estimated starts while a stage is active. Historical dates are not stored by the current engine. */
export function studioSchedule(ui: StudioUiModel, starts: Map<string, string>): ScheduleBlock[] {
  const today = ui.topBar.currentDate;
  const blocks: ScheduleBlock[] = [];
  const remember = (id: string, start: string) => {
    if (!starts.has(id)) starts.set(id, start);
    return starts.get(id)!;
  };
  for (const film of ui.timeline) {
    if (film.stage === 'script' && film.scriptStatus !== 'in_progress') continue;
    const remaining = ['preprod','prod','post'].includes(film.stage) ? Math.max(0,Math.ceil((1-film.progress)/stageProgressPerDay[film.stage]-1e-8)) : filmProjectDetails(film, today).daysLeft;
    if (remaining === null) continue;
    const id = `${film.projectId}:${film.stage}`;
    const elapsed = film.stage === 'script' ? Math.max(0, (film.writeDaysTotal ?? remaining) - remaining) : Math.floor(Math.max(0, film.progress) / stageProgressPerDay[film.stage]);
    const start = film.stage === 'release' && film.releasePlan ? film.releasePlan.startDate : remember(id, addCalendarDays(today, -elapsed));
    const end = film.stage === 'release' && film.releasePlan ? addCalendarDays(film.releasePlan.endDate, 1) : addCalendarDays(today, Math.max(1, remaining));
    const status = hudProjectStatus(film, ui);
    blocks.push({id, row: film.projectId, title: film.title, stage: film.stage, start, end, planned: start > today,
      note: `${filmStageLabels[film.stage]} · ${status.label}${film.stage !== 'release' ? ' · Estimated dates' : ''}`, route: `/film/${encodeURIComponent(film.projectId)}`});
    // Only forecast subsequent production stages; release requires a real booking plan.
    let cursor = end;
    const following: ProjectStageUi[] = film.stage === 'preprod' ? ['prod','post'] : film.stage === 'prod' ? ['post'] : [];
    for (const stage of following) {
      const until = addCalendarDays(cursor, Math.ceil(1 / stageProgressPerDay[stage]));
      blocks.push({id:`${film.projectId}:${stage}:planned`, row:film.projectId, title:film.title, stage, start:cursor, end:until, planned:true,
        note:`${filmStageLabels[stage]} · Planned estimate · Subject to staffing and completion decisions`, route:`/film/${encodeURIComponent(film.projectId)}`});
      cursor = until;
    }
  }
  for (const [kind, orders] of [['construction',ui.buildingConstruction ?? []],['upgrade',ui.buildingUpgrades ?? []]] as const) {
    for (const order of orders) {
      const plan = buildingDefinitions.find(b => b.id === order.buildingId)!;
      const id = `${kind}:${plan.id}`;
      blocks.push({id,row:id,title:plan.name,stage:'building',planned:false,
        start:remember(id,addCalendarDays(today,-Math.max(0,order.totalDays-order.daysRemaining))),end:addCalendarDays(today,Math.max(1,order.daysRemaining)),
        note:kind === 'upgrade' ? 'Building upgrade' : 'Construction',route:`/encyclopedia?building=${plan.id}`});
    }
  }
  const active = new Set(blocks.map(block=>block.id));
  for (const key of starts.keys()) if (!active.has(key)) starts.delete(key);
  return blocks;
}
