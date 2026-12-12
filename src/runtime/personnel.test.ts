import { beforeEach, expect, test } from 'vitest';
import { useStudioStore } from '../store/useStudioStore';
import { employeeRemovalIssue } from './personnel';

beforeEach(() => useStudioStore.getState().reset());
const unused = () => {
  const source = useStudioStore.getState().employeeMarket[0];
  const person = { ...source, id: 'unused-card', studioId: null, departmentId: null };
  useStudioStore.getState().updateEmployeeMarket(people => [...people, person]);
  return person;
};

test('deletes an unused market card without changing films, money or staff', () => {
  const person = unused();
  const before = useStudioStore.getState().ui;
  expect(useStudioStore.getState().deleteEmployeeCard(person.id)).toBeNull();
  expect(useStudioStore.getState().employeeMarket.some(p => p.id === person.id)).toBe(false);
  expect(useStudioStore.getState().ui).toEqual(before);
  expect(useStudioStore.getState().deleteEmployeeCard(person.id)).toMatch(/no longer exists/);
});

test('rechecks employment at deletion time and leaves state intact', () => {
  const person = unused();
  expect(employeeRemovalIssue(useStudioStore.getState().ui, person)).toBeNull();
  useStudioStore.getState().updateEmployeeMarket(people => people.map(p => p.id === person.id ? { ...p, studioId: 'rival' } : p));
  const before = useStudioStore.getState();
  expect(before.deleteEmployeeCard(person.id)).toMatch(/employed/);
  expect(useStudioStore.getState()).toBe(before);
});

test.each(['author', 'cast', 'crew', 'preparation', 'archive'] as const)('keeps an unemployed card referenced by %s', kind => {
  const person = unused();
  const ui = structuredClone(useStudioStore.getState().ui);
  const project = ui.timeline[0];
  if (kind === 'author') project.scriptAuthorId = person.id;
  if (kind === 'cast') project.team.castIds = [person.id];
  if (kind === 'crew') project.team.dopId = person.id;
  if (kind === 'preparation') project.preparationDraft = { producerId: '', directorId: '', dopId: '', castAssignmentBySlotId: { lead: person.id }, scenePlan: [] };
  if (kind === 'archive') { project.team.editorId = person.id; ui.archivedProjects.push(project); ui.timeline = []; }
  useStudioStore.setState({ ui });
  const before = useStudioStore.getState();
  expect(before.deleteEmployeeCard(person.id)).toMatch(/used by/);
  expect(useStudioStore.getState()).toBe(before);
});

test('removes an unused manager candidate from both catalogs only', () => {
  const before = useStudioStore.getState();
  const person = before.employeeMarket.find(p => p.roleKind === 'manager' && !p.studioId)!;
  expect(before.ui.managerMarket.some(p => p.id === person.id)).toBe(true);
  expect(before.deleteEmployeeCard(person.id)).toBeNull();
  expect(useStudioStore.getState().ui).toEqual({ ...before.ui, managerMarket: before.ui.managerMarket.filter(p => p.id !== person.id) });
});
