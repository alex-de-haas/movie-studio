import type { EmployeeMarketRecord } from './employeeMarket';
import type { StudioUiModel } from './uiTypes';

/** Historical authorship is not a current job. Only the employee's active stage counts. */
export function personnelActivity(ui: StudioUiModel, person: EmployeeMarketRecord) {
  const home = ui.departments.find(d => person.roleKind === 'manager' ? d.managerId === person.id : d.staff.some(p => p.id === person.id))
    ?? (person.roleKind !== 'manager' ? ui.departments.find(d => d.departmentId === person.departmentId) : undefined);
  if (person.roleKind === 'manager') return {label: home ? `Managing · ${home.name}` : 'Not assigned · In reserve', departmentId: home?.departmentId, idle: !home};
  const project = ui.timeline.find(p => {
    switch (person.roleKind) {
      case 'screenwriter': return p.stage === 'script' && p.progress < 100 && p.scriptWriterId === person.id;
      case 'producer': return p.stage !== 'script' && p.team.producerId === person.id;
      case 'director': return ['preprod','prod'].includes(p.stage) && p.team.directorId === person.id;
      case 'operator': return ['preprod','prod'].includes(p.stage) && p.team.dopId === person.id;
      case 'actor': return ['preprod','prod'].includes(p.stage) && p.team.castIds.includes(person.id);
      case 'editor': return p.stage === 'post' && p.team.editorId === person.id;
      case 'composer': return p.stage === 'post' && p.team.composerId === person.id;
      default: return false;
    }
  });
  if (project) return {label: `${({script:'Writing',preprod:'Preparing',prod:'Shooting',post:'Finishing',release:'Releasing'})[project.stage]} · ${project.title}`, departmentId: project.stage, projectId: project.projectId, idle: false};
  const draft = ui.timeline.find(p => p.stage === 'script' && p.preparationDraft && [p.preparationDraft.producerId,p.preparationDraft.directorId,p.preparationDraft.dopId,...Object.values(p.preparationDraft.castAssignmentBySlotId)].includes(person.id));
  if (draft) return {label: `Planning · ${draft.title}`, departmentId: 'preprod' as const, projectId: draft.projectId, idle: false};
  return {label: 'Available · No current assignment', departmentId: home?.departmentId, idle: true};
}
