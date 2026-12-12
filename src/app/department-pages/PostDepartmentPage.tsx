import { StaffVacancyCard } from './common/StaffVacancyCard';
import { Feather, Film, Plus, Popcorn, Wallet } from 'lucide-react';
import type { DepartmentViewModel, ManagerProfile, StaffRef, StudioUiModel, TimelineProject } from '@/domain/uiTypes';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { BuildingUpgradeControl } from '@/app/runtime/BuildingUpgradeControl';
import { filmProjectDetails } from '@/app/runtime/filmProjectDetails';
import { hudProjectStatus } from '@/app/runtime/hudProjectStatus';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';
import { money } from '@/lib/format';
import './preprod-department-board.css';
import './production-department.css';
import './post-department.css';

interface PostDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  studio: StudioUiModel;
  departmentProjects: TimelineProject[];
  postSpecialists: StaffRef[];
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel['departmentId']) => void;
  onOpenHireManager: () => void;
  onOpenHirePostSpecialist: () => void;
  onFirePostSpecialist: (staffId: string) => void;
  onAssignPostTeam: (projectId: string, role: 'editor' | 'composer') => void;
  onOpenProjectDetails: (projectId: string) => void;
  onOpenProduction: () => void;
}

const specialistRole = (person: StaffRef) => /монтаж|editor/i.test(person.role) ? 'Editor' : /композ|composer/i.test(person.role) ? 'Composer' : person.role;

export function PostDepartmentPage(props: PostDepartmentPageProps) {
  const inspect = usePersonnelInspector();
  const staffById = new Map(props.postSpecialists.map(person => [person.id, person]));
  return <section className="sw-room pd-room post-room" aria-label="Post-production department">
    <div className="sw-staff-strip">
      <DepartmentBoardHeader actionsBesideManager title="Post-production department" manager={props.managerProfile}
        onDismissManager={() => props.onFireManager('post')} onHireManager={props.onOpenHireManager}>{null}</DepartmentBoardHeader>
      <aside className="sw-staff-writers" aria-label="Editors and composers"><div className="sw-staff-hand"><div className="sw-writer-deck">
        {props.postSpecialists.map(person => {
          const films = props.studio.timeline.filter(project => project.stage === 'post' && (project.team.editorId === person.id || project.team.composerId === person.id));
          const activity = films.length ? `Post-production: ${films.map(film => film.title).join(', ')}` : 'Available';
          return <div key={person.id}><PersonnelActionCard person={person} role={specialistRole(person)} compact activity={activity} reverseInfo={activity} actions={[
            { id: 'details', label: 'View details', onSelect: () => inspect(person.id) },
            ...(films.length === 1 ? [{ id: 'film', label: 'View film', onSelect: () => props.onOpenProjectDetails(films[0].projectId) }] : []),
            { id: 'dismiss', label: 'Dismiss employee', destructive: true, onSelect: () => props.onFirePostSpecialist(person.id) },
          ]}/></div>;
        })}
        <StaffVacancyCard className="sw-hire-writer-card" label="Hire specialist" aria-label="Hire a post-production specialist" aria-haspopup="dialog" onClick={props.onOpenHirePostSpecialist}/>
      </div></div></aside>
    </div>
    <div className="sw-table pd-table">
      <div className="sw-section-title"><BuildingUpgradeControl id="post"/><div className="pd-upkeep"><Wallet size={15} aria-hidden="true"/><span><strong>{money(props.selectedDepartment.kpi.upkeepCostPerDay)}</strong> / day<small>Building upkeep</small></span></div></div>
      <div className="pd-project-scroll" role="region" aria-label="Films in post-production" tabIndex={0}>
        <div className="pd-project-heading"><span>{props.departmentProjects.length} {props.departmentProjects.length === 1 ? 'film' : 'films'} in post-production</span>{props.departmentProjects.length > 0 && <button type="button" className="sw-text-button" onClick={props.onOpenProduction}>Open production</button>}</div>
        <div className="po-projects">{props.departmentProjects.map(project => {
          const status = hudProjectStatus(project, props.studio);
          const details = filmProjectDetails(project, props.studio.topBar.currentDate);
          const missingTeam = !staffById.has(project.team.editorId ?? '') || !staffById.has(project.team.composerId ?? '');
          return <article className="po-project" key={project.projectId} aria-label={project.title}>
            <div className="sw-paper po-paper">
              <span>{missingTeam ? 'Needs post-production team' : status.label}</span>
              <button type="button" className="sw-title" onClick={() => props.onOpenProjectDetails(project.projectId)}>{project.title}</button>
              <p className="po-genre">{project.genre || 'Film'}{project.ageRating ? ` · ${project.ageRating}` : ''}</p>
              <div className="sw-writing-progress"><span>{details.daysLeft} days of post-production left · Estimate</span><strong>{status.percent}%</strong><progress aria-label={`Post-production progress for ${project.title}`} value={status.percent} max={100}/></div>
              <dl><dt><Popcorn size={15} aria-hidden="true"/>Box-office potential</dt><dd>{props.formatLevel(project.boxOfficePotentialLevel)}</dd><dt><Feather size={15} aria-hidden="true"/>Artistic value</dt><dd>{props.formatLevel(project.artisticValueLevel)}</dd><dt>Post-production spent</dt><dd>{money(Math.max(0, project.totalSpent - project.stageStartSpent))}</dd><dt>Total spent</dt><dd>{money(project.totalSpent)}</dd></dl>
              {project.blockingReasons.length > 0 && <ul className="po-blockers">{project.blockingReasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>}
              <button type="button" className="po-project-action" onClick={() => props.onOpenProjectDetails(project.projectId)}>View film details</button>
            </div>
            <div className="po-team"><h3>Post-production team</h3><div className="post-team-slots">{(['editor', 'composer'] as const).map(role => {
              const person = staffById.get((role === 'editor' ? project.team.editorId : project.team.composerId) ?? '');
              const label = role === 'editor' ? 'Editor' : 'Composer';
              return <div key={role} className="post-team-slot"><span>{label}</span>{person
                ? <PersonnelActionCard key={person.id} person={person} role={label} compact reverseInfo={`Post-production: ${project.title}`} actions={[
                  {id:'change',label:`Change ${role}`,onSelect:() => props.onAssignPostTeam(project.projectId,role)},
                  {id:'details',label:'View details',onSelect:() => inspect(person.id)},
                ]}/>
                : <button type="button" className="post-team-vacancy" aria-label={`Choose ${role} for ${project.title}`} aria-haspopup="dialog" onClick={() => props.onAssignPostTeam(project.projectId,role)}><Plus size={24} aria-hidden="true"/><span>Choose {role}</span></button>}</div>;
            })}</div></div>
          </article>;
        })}</div>
        {!props.departmentProjects.length && <div className="pd-empty"><Film size={36} aria-hidden="true"/><h2>No films in post-production</h2><p>Films arrive here after shooting. You can hire editors and composers above.</p><button type="button" className="sw-primary" onClick={props.onOpenProduction}>Open production</button></div>}
      </div>
    </div>
  </section>;
}
