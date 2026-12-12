import { ProductionStaffHand } from './ProductionStaffHand';
import { Clapperboard, Feather, Popcorn, Wallet } from 'lucide-react';
import type { DepartmentViewModel, ManagerProfile, StudioUiModel, TimelineProject } from '@/domain/uiTypes';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { useStudioStore } from '@/store/useStudioStore';
import { BuildingUpgradeControl } from '@/app/runtime/BuildingUpgradeControl';
import { filmProjectDetails } from '@/app/runtime/filmProjectDetails';
import { hudProjectStatus } from '@/app/runtime/hudProjectStatus';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';
import { money } from '@/lib/format';
import './preprod-department-board.css';
import './production-department.css';

interface ProdDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  studio: StudioUiModel;
  departmentProjects: TimelineProject[];
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel['departmentId']) => void;
  onOpenHireManager: () => void;
  onOpenProjectDetails?: (projectId: string) => void;
  onOpenPreproduction: () => void;
}

export function ProdDepartmentPage(props: ProdDepartmentPageProps) {
  const people = useStudioStore(state => state.employeeMarket);
  const inspect = usePersonnelInspector();
  return <section className="sw-room pd-room" aria-label="Production department">
    <div className="sw-staff-strip">
      <DepartmentBoardHeader actionsBesideManager title="Production department" manager={props.managerProfile}
        onDismissManager={() => props.onFireManager('prod')} onHireManager={props.onOpenHireManager}>{null}</DepartmentBoardHeader>
      <ProductionStaffHand/>
    </div>
    <div className="sw-table pd-table">
      <div className="sw-section-title"><BuildingUpgradeControl id="prod"/><div className="pd-upkeep"><Wallet size={15} aria-hidden="true"/><span><strong>{money(props.selectedDepartment.kpi.upkeepCostPerDay)}</strong> / day<small>Building upkeep</small></span></div></div>
      <div className="pd-project-scroll" role="region" aria-label="Films in production" tabIndex={0}>
        <div className="pd-project-heading"><span>{props.departmentProjects.length} {props.departmentProjects.length === 1 ? 'film' : 'films'} in production</span>{props.departmentProjects.length > 0 && <button className="sw-text-button" onClick={props.onOpenPreproduction}>Open pre-production</button>}</div>
        <div className="po-projects">{props.departmentProjects.map(project => {
          const status = hudProjectStatus(project, props.studio);
          const details = filmProjectDetails(project, props.studio.topBar.currentDate);
          const teamIds = [...new Set([project.team.producerId, project.team.directorId, project.team.dopId, ...project.team.castIds].filter(Boolean))];
          const crew = teamIds.map(id => people.find(person => person.id === id)).filter(person => person !== undefined);
          return <article className="po-project" key={project.projectId} aria-label={project.title}>
            <div className="sw-paper po-paper">
              <span>{status.label}</span>
              <button className="sw-title" onClick={() => props.onOpenProjectDetails?.(project.projectId)}>{project.title}</button>
              <p className="po-genre">{project.genre || 'Film'}{project.ageRating ? ` · ${project.ageRating}` : ''}</p>
              <div className="sw-writing-progress"><span>{details.daysLeft} days of shooting left · Estimate</span><strong>{status.percent}%</strong><progress aria-label={`Shooting progress for ${project.title}`} value={status.percent} max={100}/></div>
              <dl><dt><Popcorn size={15} aria-hidden="true"/>Box-office potential</dt><dd>{props.formatLevel(project.boxOfficePotentialLevel)}</dd><dt><Feather size={15} aria-hidden="true"/>Artistic value</dt><dd>{props.formatLevel(project.artisticValueLevel)}</dd><dt>Production spent</dt><dd>{money(Math.max(0, project.totalSpent - project.stageStartSpent))}</dd><dt>Total spent</dt><dd>{money(project.totalSpent)}</dd><dt>Scene plan</dt><dd>{project.scenePlan.length} scenes</dd></dl>
              {project.blockingReasons.length > 0 && <ul className="po-blockers">{project.blockingReasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>}
              <button className="po-project-action" onClick={() => props.onOpenProjectDetails?.(project.projectId)}>View film details</button>
            </div>
            <div className="po-team"><h3>Film team · {crew.length}</h3><div className="po-team-cards">{crew.filter(person => person.id === project.team.directorId).slice(0, 1).map(person => <PersonnelActionCard key={person.id} person={{...person, age:calculateAgeAtDate(props.studio.topBar.currentDate, person.birthDate)}} role={person.role} compact reverseInfo={`Shooting: ${project.title}`} actions={[{id:'details',label:'View details',onSelect:() => inspect(person.id)}]}/>)}</div>{crew.length > 3 && <button className="sw-text-button" onClick={() => props.onOpenProjectDetails?.(project.projectId)}>View all {crew.length} people</button>}{!crew.length && <p>No crew recorded for this film.</p>}</div>
          </article>;
        })}</div>
        {!props.departmentProjects.length && <div className="pd-empty"><Clapperboard size={36} aria-hidden="true"/><h2>No films in production</h2><p>Films arrive here after pre-production is complete.</p><button className="sw-primary" onClick={props.onOpenPreproduction}>Open pre-production</button></div>}
      </div>
    </div>
  </section>;
}
