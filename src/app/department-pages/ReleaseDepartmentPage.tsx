import { CalendarDays, Feather, Megaphone, Popcorn, Wallet } from 'lucide-react';
import type { DepartmentViewModel, ManagerProfile, StudioUiModel, TimelineProject } from '@/domain/uiTypes';
import { BuildingUpgradeControl } from '@/app/runtime/BuildingUpgradeControl';
import { filmProjectDetails } from '@/app/runtime/filmProjectDetails';
import { hudProjectStatus } from '@/app/runtime/hudProjectStatus';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';
import { money } from '@/lib/format';
import './preprod-department-board.css';
import './production-department.css';
import './release-department.css';

interface ReleaseDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  studio: StudioUiModel;
  departmentProjects: TimelineProject[];
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel['departmentId']) => void;
  onOpenHireManager: () => void;
  onConfigureRelease: (projectId: string) => void;
  onOpenReleaseResults: (projectId: string) => void;
  onOpenProjectDetails: (projectId: string) => void;
  onOpenPostproduction: () => void;
}

const dateLabel = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' });
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

export function ReleaseDepartmentPage(props: ReleaseDepartmentPageProps) {
  const today = props.studio.topBar.currentDate;
  return <section className="sw-room pd-room release-room" aria-label="Distribution department">
    <div className="sw-staff-strip">
      <DepartmentBoardHeader actionsBesideManager title="Distribution department" manager={props.managerProfile}
        onDismissManager={() => props.onFireManager('release')} onHireManager={props.onOpenHireManager}>{null}</DepartmentBoardHeader>
      <div className="pd-department-note"><Megaphone size={22} aria-hidden="true"/><p>Bring your films to the audience.</p><span>Plan screenings and follow each film’s box office.</span></div>
    </div>
    <div className="sw-table pd-table">
      <div className="sw-section-title"><BuildingUpgradeControl id="release"/><div className="pd-upkeep"><Wallet size={15} aria-hidden="true"/><span><strong>{money(props.selectedDepartment.kpi.upkeepCostPerDay)}</strong> / day<small>Building upkeep</small></span></div></div>
      <div className="pd-project-scroll" role="region" aria-label="Films in distribution" tabIndex={0}>
        <div className="pd-project-heading"><span>{props.departmentProjects.length} {props.departmentProjects.length === 1 ? 'film' : 'films'} in distribution</span>{props.departmentProjects.length > 0 && <button type="button" className="sw-text-button" onClick={props.onOpenPostproduction}>Open post-production</button>}</div>
        <div className="po-projects">{props.departmentProjects.map(project => {
          const plan = project.releasePlan;
          const scheduled = Boolean(plan && today < plan.startDate);
          const finished = Boolean(plan && today > plan.endDate);
          const status = hudProjectStatus(project, props.studio);
          const financials = filmProjectDetails(project, today);
          const percent = !plan || scheduled ? 0 : finished ? 100 : status.percent;
          const week = plan ? Math.max(0, Math.floor(daysBetween(plan.startDate, today) / 7)) : 0;
          const screenings = plan && !scheduled && !finished ? plan.weeklyTheaters[Math.min(week, plan.weeklyTheaters.length - 1)] ?? 0 : null;
          const daysLeft = plan ? daysBetween(today, scheduled ? plan.startDate : plan.endDate) : 0;
          const timing = !plan ? 'Choose a release period and screenings.' : finished ? 'Release finished' : scheduled ? `Opens in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}` : daysLeft === 0 ? 'Final day of release' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} until release ends`;
          return <article className="po-project" key={project.projectId} aria-label={project.title}>
            <div className="sw-paper po-paper release-paper">
              <span>{status.label}</span>
              <button type="button" className="sw-title" onClick={() => props.onOpenProjectDetails(project.projectId)}>{project.title}</button>
              <p className="po-genre">{project.genre || 'Film'}{project.ageRating ? ` · ${project.ageRating}` : ''}</p>
              <div className="release-schedule"><CalendarDays size={17} aria-hidden="true"/><div>{plan && <p><time dateTime={plan.startDate}>{dateLabel(plan.startDate)}</time><span> – </span><time dateTime={plan.endDate}>{dateLabel(plan.endDate)}</time></p>}<span>{timing}</span></div></div>
              {plan && <div className="sw-writing-progress"><span>{scheduled ? 'Scheduled release' : finished ? 'Release complete' : 'Release progress'}</span><strong>{percent}%</strong><progress aria-label={`Release progress for ${project.title}`} value={percent} max={100}/></div>}
              <dl><dt><Popcorn size={15} aria-hidden="true"/>Box-office potential</dt><dd>{props.formatLevel(project.boxOfficePotentialLevel)}</dd><dt><Feather size={15} aria-hidden="true"/>Artistic value</dt><dd>{props.formatLevel(project.artisticValueLevel)}</dd>
                {plan && <><dt>Planned release</dt><dd>{plan.weeklyTheaters.length} {plan.weeklyTheaters.length === 1 ? 'week' : 'weeks'}</dd></>}
                {screenings !== null && <><dt>Screenings this week</dt><dd>{screenings.toLocaleString('en-US')}</dd></>}
              </dl>
              <dl className="release-finances"><dt>Box-office revenue</dt><dd>{money(financials.revenue)}</dd><dt>Total project spending</dt><dd>{money(project.totalSpent)}</dd><dt className="release-net">{finished ? 'Net result' : 'Net result to date'}</dt><dd className="release-net" data-positive={financials.profit >= 0}>{financials.profit < 0 ? '−' : '+'}{money(Math.abs(financials.profit))}</dd></dl>
              {project.blockingReasons.length > 0 && <ul className="po-blockers">{project.blockingReasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>}
              <button type="button" className="po-project-action" onClick={() => plan ? props.onOpenReleaseResults(project.projectId) : props.onConfigureRelease(project.projectId)}>{plan ? 'View release results' : 'Plan release'}</button>
              <button type="button" className="sw-text-button release-details" onClick={() => props.onOpenProjectDetails(project.projectId)}>View film details</button>
            </div>
          </article>;
        })}</div>
        {!props.departmentProjects.length && <div className="pd-empty"><Megaphone size={36} aria-hidden="true"/><h2>No films ready for release</h2><p>Films arrive here after post-production is complete.</p><button type="button" className="sw-primary" onClick={props.onOpenPostproduction}>Open post-production</button></div>}
      </div>
    </div>
  </section>;
}
