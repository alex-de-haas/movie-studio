import { calculateAgeAtDate, type EmployeeMarketRecord } from '../domain/employeeMarket';
import type { StaffRef, StudioUiModel } from '../domain/uiTypes';

export function syncPersonnel(previous: StudioUiModel, next: StudioUiModel, market: EmployeeMarketRecord[]): EmployeeMarketRecord[] {
  const previousIds = new Set([...previous.managers, ...previous.departments.flatMap(department => department.staff)].map(person => person.id));
  const active = new Map<string, { person: StaffRef; departmentId: EmployeeMarketRecord['departmentId'] }>();
  // Employment belongs to the studio; an assignment is optional.
  next.managers.forEach(person => active.set(person.id, { person, departmentId: null }));
  for (const department of next.departments) {
    department.staff.forEach(person => active.set(person.id, { person, departmentId: department.departmentId }));
    const manager = next.managers.find(person => person.id === department.managerId);
    if (manager) active.set(manager.id, { person: manager, departmentId: department.departmentId });
  }
  return market.map(record => {
    const entry = active.get(record.id);
    if (entry) return { ...record, ...entry.person, studioId: 'player', departmentId: entry.departmentId };
    if (previousIds.has(record.id)) return { ...record, studioId: null, departmentId: null };
    return record;
  });
}

export function applyEmployeeEdits(ui: StudioUiModel, market: EmployeeMarketRecord[]): StudioUiModel {
  const byId = new Map(market.map(person => [person.id, person]));
  const patch = <T extends StaffRef>(person: T): T => {
    const record = byId.get(person.id);
    return record ? { ...person, name: record.name, rarity: record.rarity, role: record.role, gender: record.gender, birthDate: record.birthDate, age: calculateAgeAtDate(ui.topBar.currentDate, record.birthDate), level: record.level, experience: record.experience, experienceToNextLevel: record.experienceToNextLevel, dailyCost: record.dailyCost, contractYears: record.contractYears ?? person.contractYears, contractEndsOn: record.contractEndsOn } : person;
  };
  const candidates = market.filter(person => person.roleKind === 'manager' && person.studioId === null).map(person => ({ ...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate), contractYears: person.contractYears ?? 3 }));
  return { ...ui, departments: ui.departments.map(department => ({ ...department, staff: department.staff.map(patch) })), managers: ui.managers.map(patch), managerMarket: candidates };
}

export const hasBlockingDecision = (ui: StudioUiModel) => ui.stageCompletionEvents.length > 0 || ui.timeline.some(project => project.stage === 'release' && project.releasePlan && ui.topBar.currentDate > project.releasePlan.endDate);

export function employeeRemovalIssue(ui: StudioUiModel, person?: EmployeeMarketRecord): string | null {
  if (!person) return 'This employee card no longer exists.';
  const id = person.id;
  if (person.studioId || person.departmentId || ui.managers.some(p => p.id === id) || ui.departments.some(d => d.managerId === id || d.staff.some(p => p.id === id))) {
    return 'This person is employed by a studio. End their employment before deleting the card.';
  }
  for (const project of [...ui.timeline, ...ui.archivedProjects]) {
    const draft = project.preparationDraft;
    const references = [project.scriptWriterId, project.scriptAuthorId, ...Object.values(project.team).flat(), ...(draft ? [draft.producerId, draft.directorId, draft.dopId, ...Object.values(draft.castAssignmentBySlotId)] : [])];
    if (references.includes(id)) return `This card is used by “${project.title}”. Cards linked to films or preparation drafts must be kept.`;
  }
  if (ui.writingDesk?.writerId === id) return 'Remove this writer from the card workshop draft before deleting the card.';
  if (ui.stageCompletionEvents.some(event => event.staffChanges.some(change => change.staffId === id))) return 'This card is part of a pending production report. Review the report before deleting it.';
  return null;
}
