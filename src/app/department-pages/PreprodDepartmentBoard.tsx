import { BuildingUpgradeControl } from '../runtime/BuildingUpgradeControl';
import { useState } from 'react';
import { Feather, Popcorn, Search } from 'lucide-react';
import { isDepartmentOperational } from '@/domain/departmentOperations';
import type { DepartmentAction, DepartmentViewModel, ManagerProfile, StudioUiModel, TimelineProject } from '@/domain/uiTypes';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { useStudioStore } from '@/store/useStudioStore';
import { getScriptTagInfo } from '@/domain/scriptTags';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { stageProgressPerDay } from '@/domain/productionTiming';
import { money } from '@/lib/format';
import { ProducerStaffStrip } from './ProducerStaffStrip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import './preprod-department-board.css';

interface Props {
  studio: StudioUiModel; department: DepartmentViewModel; manager: ManagerProfile | null;
  operational: boolean; projects: TimelineProject[];
  onDismissManager: () => void; onHireManager: () => void;
  onAction: (action: DepartmentAction) => void; onDetails?: (id: string) => void;
  onLaunch: (scriptId: string) => void; formatLevel: (value: number) => string;
}

export function PreprodDepartmentBoard(props: Props) {
  const inspect = usePersonnelInspector();
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const people = useStudioStore(state => state.employeeMarket);
  const marketOpen = useStudioStore(state => state.ui.modals.buyScriptOpen);
  const ready = props.studio.timeline.filter(p => p.stage === 'script' && ['ready', 'purchased'].includes(p.scriptStatus ?? ''));
  const drafts = ready.filter(p => p.preparationDraft);
  const available = ready.filter(p => !p.preparationDraft);
  const filtered = available.filter(project => project.title.toLowerCase().includes(search.trim().toLowerCase()));
  const canBuy = props.operational && isDepartmentOperational(props.studio, 'script');
  const openLibrary = () => { setSearch(''); setLibraryOpen(true); };
  const canPlan = props.operational && props.department.actions.some(a => a.id === 'plan-preprod' && a.enabled);
  const openPlan = (project: TimelineProject) => { if (canPlan) { setLibraryOpen(false); props.onLaunch(project.scriptId); } };
  const readyCard = (project: TimelineProject) => <article className="sw-finished po-ready-card" data-ready-project={project.projectId} key={project.projectId}>
    <span>{project.genre || 'Screenplay'}{project.ageRating ? ` · ${project.ageRating}` : ''}</span>
    <button className="sw-title" onClick={() => { setLibraryOpen(false); props.onDetails?.(project.projectId); }}>{project.title}</button>
    {project.requiredTags?.protagonist && <p>{getScriptTagInfo(project.requiredTags.protagonist).label}</p>}
    <dl><dt><Popcorn size={16} aria-hidden="true"/>Box-office potential</dt><dd>{props.formatLevel(project.boxOfficePotentialLevel)} / 10</dd><dt><Feather size={16} aria-hidden="true"/>Artistic value</dt><dd>{props.formatLevel(project.artisticValueLevel)} / 10</dd></dl>
    <button className="sw-primary" disabled={!canPlan} onClick={() => openPlan(project)}>{project.preparationDraft ? 'Continue planning' : 'Plan this film'}</button>
  </article>;
  return <section className="sw-room po-room" aria-label="Pre-production department">
    <div className="studio-department-toolbar"><button aria-haspopup="dialog" disabled={!canPlan} onClick={openLibrary}>Plan a new film</button></div>
    <ProducerStaffStrip manager={props.manager} onDismissManager={props.onDismissManager} onHireManager={props.onHireManager} onDetails={props.onDetails}/>
    <div className="sw-layout sw-layout--full-table"><div className="sw-table po-table">
      <div className="sw-section-title"><BuildingUpgradeControl id="preprod"/><span>{drafts.length} plans · {props.projects.length} in preparation</span></div>
      <p className="sw-hint">Plan the cast and locations, then follow each film through preparation.</p>
      <div className="po-projects">{[...drafts, ...props.projects].map(project => {
        const draft = project.stage === 'script' ? project.preparationDraft : undefined;
        const progress = Math.max(0, Math.min(100, Math.round(project.progress * 100)));
        const days = Math.max(0, Math.ceil((1 - project.progress) / stageProgressPerDay.preprod - 1e-8));
        const team = draft ?? project.team;
        const scenes = draft?.scenePlan ?? project.scenePlan;
        const teamIds = [...new Set([team.producerId, team.directorId, team.dopId, ...(draft ? Object.values(draft.castAssignmentBySlotId) : project.team.castIds)].filter(Boolean))];
        const crew = teamIds.map(id => people.find(person => person.id === id)).filter(person => person !== undefined);
        return <article className="po-project" key={project.projectId} data-preprod-project={project.projectId}>
          <div className="sw-paper po-paper"><span>{draft ? 'Planning the film' : 'Preparation underway'}</span>
            <button className="sw-title" onClick={() => props.onDetails?.(project.projectId)}>{project.title}</button>
            <p className="po-genre">{project.genre || 'Film'}{project.ageRating ? ` · ${project.ageRating}` : ''}</p>
            <dl><dt>Box office potential</dt><dd>{props.formatLevel(project.boxOfficePotentialLevel)}</dd><dt>Artistic value</dt><dd>{props.formatLevel(project.artisticValueLevel)}</dd><dt>Spent so far</dt><dd>{money(project.totalSpent)}</dd><dt>Scene plan</dt><dd>{scenes.length} scenes</dd></dl>
            {draft ? <p className="po-status">Your cast and location choices are saved. Preparation has not started.</p> : <div className="sw-writing-progress"><span>{project.blockingReasons.length || !props.operational ? 'Preparation paused' : `${days} days left, estimated`}<b>{progress}%</b></span><progress aria-label={`Preparation progress for ${project.title}`} value={progress} max={100}/></div>}
            {!!project.blockingReasons.length && <ul className="po-blockers">{project.blockingReasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul>}
            <button className="po-project-action" disabled={Boolean(draft) && !canPlan} onClick={() => draft ? openPlan(project) : props.onDetails?.(project.projectId)}>{draft ? 'Continue planning' : 'View film details'}</button>
          </div>
          <div className="po-team"><h3>{crew.length ? `Film team · ${crew.length}` : 'Build the film team'}</h3><div className="po-team-cards">{crew.filter(person => person.id === team.producerId).slice(0, 1).map(person => <div key={person.id}><PersonnelActionCard person={{...person, age: calculateAgeAtDate(props.studio.topBar.currentDate, person.birthDate)}} role={person.role} compact reverseInfo={person.role} actions={[{id:'details',label:'View details',onSelect:() => inspect(person.id)}]}/></div>)}</div>{!crew.length && <p>Choose a producer, director, camera crew and cast in the film's preparation board.</p>}{crew.length > 3 && <button className="sw-text-button" onClick={() => props.onDetails?.(project.projectId)}>View all {crew.length} people</button>}</div>
        </article>;
      })}      </div>
      {!drafts.length && !props.projects.length && <p className="sw-empty-message">No films are being prepared. Choose a finished screenplay to build its team.</p>}

    </div></div>
    <Dialog open={libraryOpen && !marketOpen} onOpenChange={setLibraryOpen}>
      <DialogContent className="sw-library-dialog sw-room po-library-dialog">
        <DialogHeader><DialogTitle>Choose a screenplay</DialogTitle><DialogDescription>Select a finished story to plan its cast and shooting locations. Existing plans stay on the table.</DialogDescription></DialogHeader>
        <div className="po-library-tools">
          <label className="po-library-search"><Search size={17} aria-hidden="true"/><input aria-label="Find a ready screenplay" placeholder="Find a screenplay…" value={search} onChange={event => setSearch(event.target.value)}/></label>
          <button className="sw-primary" disabled={!canBuy} onClick={() => props.onAction({id:'buy-script', label:'Buy a screenplay', enabled:true})}>Buy a screenplay</button>
          {!canBuy && <p className="po-library-note">A working writing department with a manager is required to buy screenplays.</p>}
        </div>
        <div className="po-library-results">
          <div className="sw-archive">{filtered.map(readyCard)}</div>
          {!available.length && <p className="po-library-empty">No screenplays available for a new film. Finish a story or buy one from the market.</p>}
          {!!available.length && !filtered.length && <p className="po-library-empty">No screenplays match this title.</p>}
        </div>
      </DialogContent>
    </Dialog>
  </section>;
}
