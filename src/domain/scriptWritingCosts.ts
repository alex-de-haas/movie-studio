import type { StudioUiModel, TimelineProject } from './uiTypes';

/** Historical fallback only: old saves without a breakdown paid this retired fee. */
const LEGACY_PROJECT_OPERATING_COST_PER_DAY = 1200;
export interface ScriptWritingCosts {
  commission: number;
  writerPayroll: number;
  managerPayroll: number;
  departmentUpkeep: number;
  projectOperations: number;
  elapsedDays: number;
  completeHistory: boolean;
}
export const newScriptWritingCosts = (commission = 0): ScriptWritingCosts => ({
  commission, writerPayroll: 0, managerPayroll: 0, departmentUpkeep: 0, projectOperations: 0, elapsedDays: 0, completeHistory: true
});
export const totalScriptWritingCosts = (costs: ScriptWritingCosts) => Math.round((costs.commission + costs.writerPayroll + costs.managerPayroll + costs.departmentUpkeep + costs.projectOperations) * 100) / 100;

/** Legacy saves have no salary/assignment history. Never present reconstruction as actuals. */
export function legacyScriptWritingCosts(project: Pick<TimelineProject, 'writeCost' | 'writeDaysTotal' | 'writeDaysLeft' | 'scriptWriterId' | 'scriptAuthorId'>, ui: StudioUiModel): ScriptWritingCosts {
  const days = Math.max(0, (project.writeDaysTotal ?? 0) - (project.writeDaysLeft ?? 0));
  const writer = ui.departments.flatMap(d => d.staff).find(p => p.id === (project.scriptWriterId ?? project.scriptAuthorId));
  return { ...newScriptWritingCosts(project.writeCost ?? 0), elapsedDays: days, completeHistory: false,
    writerPayroll: days * (writer?.dailyCost ?? 0), projectOperations: days * LEGACY_PROJECT_OPERATING_COST_PER_DAY };
}

/** Stable cent allocation makes all shares add up to the actual daily studio charge. */
function share(amount: number, ids: string[], id: string): number {
  const cents = Math.round(amount * 100), index = ids.indexOf(id);
  return index < 0 ? 0 : (Math.floor(cents / ids.length) + (index < cents % ids.length ? 1 : 0)) / 100;
}
export function accrueScriptWritingCosts(ui: StudioUiModel): Map<string, ScriptWritingCosts> {
  const active = ui.timeline.filter(p => p.stage === 'script' && p.scriptStatus === 'in_progress');
  const ids = active.map(p => p.projectId).sort();
  const department = ui.departments.find(d => d.departmentId === 'script');
  const manager = ui.managers.find(p => p.id === department?.managerId);
  return new Map(active.map(project => {
    const before = project.scriptWritingCosts ?? legacyScriptWritingCosts(project, ui);
    const writer = department?.staff.find(p => p.id === project.scriptWriterId);
    const writerProjects = active.filter(p => p.scriptWriterId === writer?.id).map(p => p.projectId).sort();
    const add = (a: number, b: number) => Math.round((a + b) * 100) / 100;
    return [project.projectId, { ...before, elapsedDays: before.elapsedDays + 1,
      writerPayroll: add(before.writerPayroll, writer ? share(writer.dailyCost, writerProjects, project.projectId) : 0),
      managerPayroll: add(before.managerPayroll, share(manager?.dailyCost ?? 0, ids, project.projectId)),
      departmentUpkeep: add(before.departmentUpkeep, share(department?.kpi.upkeepCostPerDay ?? 0, ids, project.projectId)) }];
  }));
}

/** Full-utilization estimate, not a charge or an affordability requirement. */
export function estimateMinimumWritingCost(ui: StudioUiModel, writerId: string, days: number): number | null {
  const department = ui.departments.find(d => d.departmentId === 'script');
  const writer = department?.staff.find(p => p.id === writerId);
  if (!department || !writer) return null;
  const manager = ui.managers.find(p => p.id === department.managerId);
  const dailyShare = ((manager?.dailyCost ?? 0) + department.kpi.upkeepCostPerDay) / department.staff.length;
  return Math.floor(Math.max(0, days) * (writer.dailyCost + dailyShare) * 100) / 100;
}

export function recordedWritingCost(script: { writeCost?: number; scriptWritingCosts?: ScriptWritingCosts }): number {
  return script.scriptWritingCosts ? totalScriptWritingCosts(script.scriptWritingCosts) : script.writeCost ?? 0;
}
