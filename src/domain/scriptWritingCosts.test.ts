import { beforeEach, expect, it, vi } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { newWritingDesk } from './writingDesk';
import { accrueScriptWritingCosts, legacyScriptWritingCosts, totalScriptWritingCosts, estimateMinimumWritingCost } from './scriptWritingCosts';
import { scriptSalePrice } from '../lib/scriptEconomy';
import { captureSnapshot } from '../persistence/runtime';
import { snapshotSchema } from '../persistence/schema';
const state = () => useStudioStore.getState();
function commission(index = 0) {
  const writer = state().ui.departments.find(d => d.departmentId === 'script')!.staff[index];
  return state().createScript({ ...newWritingDesk(state().ui), preselectedWriterId: writer.id })!;
}
const project = (id: string) => state().ui.timeline.find(p => p.projectId === id)!;
beforeEach(() => { state().reset(); useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: [], stageCompletionEvents: [] } })); });
it('attributes the already charged daily costs without a second balance deduction', () => {
  const id = commission(), ui = state().ui, dept = ui.departments.find(d => d.departmentId === 'script')!;
  const writer = dept.staff.find(w => w.id === project(id).scriptWriterId)!;
  const manager = ui.managers.find(m => m.id === dept.managerId)!;
  const payroll = ui.departments.flatMap(d => d.staff).reduce((n,w) => n + w.dailyCost, 0) + ui.managers.reduce((n,m) => n + m.dailyCost, 0);
  const upkeep = ui.departments.reduce((n,d) => n + d.kpi.upkeepCostPerDay, 0);
  state().advanceDay();
  const cost = project(id).scriptWritingCosts!;
  expect(cost).toEqual({ commission: project(id).writeCost, elapsedDays: 1, writerPayroll: writer.dailyCost, managerPayroll: manager.dailyCost, departmentUpkeep: dept.kpi.upkeepCostPerDay, projectOperations: 0, completeHistory: true });
  expect(state().ui.topBar.balance).toBe(ui.topBar.balance - payroll - upkeep);
  expect(totalScriptWritingCosts(cost)).toBe(cost.commission + writer.dailyCost + manager.dailyCost + dept.kpi.upkeepCostPerDay);
});
it('shares overhead by day, includes the completion day and freezes the finished report', () => {
  const one = commission(0), two = commission(1);
  const ui = state().ui, dept = ui.departments.find(d => d.departmentId === 'script')!;
  const manager = ui.managers.find(m => m.id === dept.managerId)!;
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => p.projectId === one ? { ...p, writeDaysLeft: 1 } : p) } }));
  state().advanceDay();
  const frozen = project(one).scriptWritingCosts!;
  expect(project(one).scriptStatus).toBe('ready');
  expect(frozen.managerPayroll).toBe(manager.dailyCost / 2);
  expect(frozen.departmentUpkeep).toBe(dept.kpi.upkeepCostPerDay / 2);
  state().advanceDay();
  expect(project(one).scriptWritingCosts).toEqual(frozen);
  expect(project(two).scriptWritingCosts?.managerPayroll).toBe(manager.dailyCost * 1.5);
  expect(project(two).scriptWritingCosts?.departmentUpkeep).toBe(dept.kpi.upkeepCostPerDay * 1.5);
  expect(snapshotSchema.parse(captureSnapshot()).ui.timeline.find(p => p.projectId === one)?.scriptWritingCosts).toEqual(frozen);
});
it('tracks changed salaries and assigned writers during stopped department days', () => {
  const id = commission();
  const old = project(id).scriptWriterId;
  useStudioStore.setState(s => ({ ui: { ...s.ui, departments: s.ui.departments.map(d => d.departmentId === 'script' ? { ...d, managerId: null, staff: d.staff.map(w => ({ ...w, dailyCost: 777 })) } : d) } }));
  const days = project(id).writeDaysLeft;
  state().advanceDay();expect(project(id).writeDaysLeft).toBe(days);
  expect(project(id).scriptWritingCosts?.writerPayroll).toBe(777);expect(project(id).scriptWritingCosts?.managerPayroll).toBe(0);
  const next = state().ui.departments.find(d => d.departmentId === 'script')!.staff.find(w => w.id !== old)!;
  state().assignScriptWriter({ scriptId: project(id).scriptId, writerId: next.id });state().advanceDay();
  expect(project(id).scriptWritingCosts?.writerPayroll).toBe(1554);
});
it('allocates rounding remainders in cents and labels legacy estimates honestly', () => {
  commission(0);commission(1);commission(2);
  const ui = state().ui, dept = ui.departments.find(d => d.departmentId === 'script')!;
  const changed = { ...ui, managers: ui.managers.map(m => m.id === dept.managerId ? { ...m, dailyCost: 100 } : m) };
  const costs = [...accrueScriptWritingCosts(changed).values()];
  expect(Math.round(costs.reduce((n,c) => n + c.managerPayroll, 0) * 100)).toBe(10000);
  const sample = ui.timeline[0];
  const estimate = legacyScriptWritingCosts({ ...sample, writeDaysTotal: 10, writeDaysLeft: 0 }, ui);
  expect(estimate.completeHistory).toBe(false);expect(estimate.projectOperations).toBe(12000);expect(estimate.managerPayroll).toBe(0);
  const legacy = captureSnapshot();legacy.ui.timeline.forEach(p => delete p.scriptWritingCosts);
  expect(() => snapshotSchema.parse(legacy)).not.toThrow();
});
it('uses exactly the quoted sale price, including legacy quality fallback', () => {
  const id = commission();
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => ({ ...p, scriptStatus: 'ready', boxOfficePotentialForecast: undefined, artisticValueForecast: undefined, boxOfficePotentialLevel: 6.7, artisticValueLevel: 7.3 })) } }));
  const quote = scriptSalePrice(project(id)), balance = state().ui.topBar.balance;
  state().sellScript(project(id).scriptId);
  expect(state().ui.topBar.balance).toBe(balance + quote);
});

it('starts manual drafts with optional cards and continuous writing without an upfront charge even at zero funds', async () => {
  useStudioStore.setState(s => ({ ui: { ...s.ui, topBar: { ...s.ui.topBar, balance: 0 } } }));
  state().ensureWritingDesk();
  const draft = state().ui.writingDesk!;
  state().updateWritingDesk({ ...draft, optionalTagsByAct: { act1: ['loyal_friend'], act2: ['disgraced_modifier'], act3: [] } });
  const id = state().commissionWritingDesk()!;
  expect(project(id).writeCost).toBe(0);
  expect(project(id).totalSpent).toBe(0);
  expect(state().ui.topBar.balance).toBe(0);
  const otherWriter = state().ui.departments.find(d => d.departmentId === 'script')!.staff.find(w => w.id !== draft.writerId)!;
  expect(state().assignAutomaticWriter(otherWriter.id)).toBeNull();
  expect(state().ui.timeline).toHaveLength(2);
  expect(state().ui.topBar.balance).toBe(0);
  const auto = state().ui.timeline.find(p => p.scriptOrigin === 'automatic')!;
  expect(auto.writeCost).toBe(0);
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => p.projectId === auto.projectId ? { ...p, writeDaysLeft: 1 } : p) } }));
  state().advanceDay();
  const event = state().ui.stageCompletionEvents.find(e => e.projectId === auto.projectId)!;
  const balance = state().ui.topBar.balance;
  state().dismissStageCompletionEvent(event.eventId);
  expect(state().ui.topBar.balance).toBe(balance);
  await vi.waitFor(() => expect(state().ui.timeline.filter(p => p.scriptOrigin === 'automatic')).toHaveLength(2), { timeout: 20_000 });
  expect(state().ui.topBar.balance).toBe(balance);
}, 60_000);
it('estimates overhead across all hired writers and records the higher actual share when colleagues are idle', () => {
  const id = commission(), ui = state().ui;
  const dept = ui.departments.find(d => d.departmentId === 'script')!;
  const writer = dept.staff.find(w => w.id === project(id).scriptWriterId)!;
  const manager = ui.managers.find(m => m.id === dept.managerId)!;
  const overhead = manager.dailyCost + dept.kpi.upkeepCostPerDay;
  const minimum = estimateMinimumWritingCost(ui, writer.id, 10)!;
  expect(minimum).toBe(Math.floor(10 * (writer.dailyCost + overhead / dept.staff.length) * 100) / 100);
  expect(estimateMinimumWritingCost(ui, 'not-employed', 10)).toBeNull();
  state().advanceDay();
  expect(project(id).totalSpent).toBe(writer.dailyCost + overhead);
  expect(totalScriptWritingCosts(project(id).scriptWritingCosts!)).toBe(project(id).totalSpent);
  expect(project(id).totalSpent * 10).toBeGreaterThan(minimum);
  const fewerStaff = { ...ui, departments: ui.departments.map(d => d.departmentId === 'script' ? { ...d, staff: [writer] } : d) };
  expect(estimateMinimumWritingCost(fewerStaff, writer.id, 10)).toBe(10 * (writer.dailyCost + overhead));
});
it('preserves paid historical charges, adds only new salary/upkeep and never charges ready projects', () => {
  const id = commission();
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => ({ ...p, writeCost: 16000, totalSpent: 18400, scriptWritingCosts: { ...p.scriptWritingCosts!, commission: 16000, projectOperations: 2400 } })) } }));
  state().advanceDay();
  const current = project(id), costs = current.scriptWritingCosts!;
  expect(costs.commission).toBe(16000);expect(costs.projectOperations).toBe(2400);
  expect(current.totalSpent).toBe(18400 + costs.writerPayroll + costs.managerPayroll + costs.departmentUpkeep);
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => ({ ...p, scriptStatus: 'ready' })) } }));
  state().advanceDay();
  expect(project(id).totalSpent).toBe(current.totalSpent);
  expect(project(id).scriptWritingCosts).toEqual(costs);
});

it('starts daily tracking for an old unfinished script without extending its retired fee history', () => {
  const id = commission();
  useStudioStore.setState(s => ({ ui: { ...s.ui, timeline: s.ui.timeline.map(p => ({ ...p, writeCost: 16000, totalSpent: 18400, writeDaysTotal: 12, writeDaysLeft: 10, scriptWritingCosts: undefined })) } }));
  const ui = state().ui, before = legacyScriptWritingCosts(project(id), ui);
  state().advanceDay();
  const after = project(id);
  expect(after.scriptWritingCosts?.completeHistory).toBe(false);
  expect(after.scriptWritingCosts?.projectOperations).toBe(2400);
  expect(after.totalSpent).toBe(18400 + totalScriptWritingCosts(after.scriptWritingCosts!) - totalScriptWritingCosts(before));
  state().advanceDay();
  expect(project(id).scriptWritingCosts?.projectOperations).toBe(2400);
});
