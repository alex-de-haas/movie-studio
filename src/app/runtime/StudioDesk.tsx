import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DepartmentId, StudioUiModel, TimelineProject } from '../../domain/uiTypes';
import type { EmployeeMarketRecord } from '../../domain/employeeMarket';
import { hudProjectStatus } from './hudProjectStatus';
import { filmProjectDetails, filmStageLabels } from './filmProjectDetails';
import { navigateConnected } from './navigation';
import { money } from '../../lib/format';

const stages = [
  { id: 'script', label: 'Writing' }, { id: 'preprod', label: 'Preparation' },
  { id: 'prod', label: 'Shooting' }, { id: 'post', label: 'Editing' }, { id: 'release', label: 'Release' }
] as const;
const rowHeight = 94;
function readFilters() {
  const query = new URLSearchParams(location.search);
  return { stage: stages.some(stage => stage.id === query.get('stage')) ? query.get('stage')! : 'all', archived: query.get('view') === 'archive' };
}

export function StudioDesk({ ui, employees, onDepartment, onProject }: { ui: StudioUiModel; employees: EmployeeMarketRecord[]; onDepartment: (id: DepartmentId) => void; onProject: (id: string) => void }) {
  const [filters, setFilters] = useState(readFilters);
  const [search, setSearch] = useState('');
  useEffect(() => {
    const update = () => { setFilters(readFilters()); setSearch(''); };
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const changeFilters = (stage: string, archived: boolean) => {
    const query = new URLSearchParams();
    if (stage !== 'all') query.set('stage', stage);
    if (archived) query.set('view', 'archive');
    navigateConnected(`/desk${query.size ? `?${query}` : ''}`);
  };
  const projects = (filters.archived ? ui.archivedProjects : ui.timeline).filter(project =>
    (filters.stage === 'all' || project.stage === filters.stage) && project.title.toLowerCase().includes(search.trim().toLowerCase()));
  const status = (project: TimelineProject) => {
    if (filters.archived) return { percent: 100, label: 'Archived', tone: 'archived' };
    const result = hudProjectStatus(project, ui);
    if (project.stage === 'post' && result.tone === 'working' && (!project.team.editorId || !project.team.composerId))
      return { ...result, label: 'Needs post-production team', tone: 'attention' };
    return result;
  };
  const percent = (project: TimelineProject) => status(project).percent;
  const attention = (project: TimelineProject) => {
    const state = status(project);
    return ['attention', 'ready'].includes(state.tone) ? project.blockingReasons.join(' · ') || state.label : '';
  };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'team' | 'finances'>('overview');
  const [width, setWidth] = useState(700);
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const selected = projects.find(project => project.projectId === selectedId) ?? projects[0];
  const titleWidth = Math.max(168, Math.min(230, width * .3));
  const trackWidth = width - titleWidth - 32;
  const stageWidth = trackWidth / 5;
  const height = Math.max(1, projects.length) * rowHeight;
  useLayoutEffect(() => {
    if (!surface.current) return;
    const observer = new ResizeObserver(entries => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(surface.current); return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const element = canvas.current, context = element?.getContext('2d');
    if (!element || !context || !width) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    element.width = width * ratio; element.height = height * ratio; context.scale(ratio, ratio);
    context.fillStyle = '#fbfbf7'; context.fillRect(0, 0, width, height);
    projects.forEach((project, index) => {
      const y = index * rowHeight;
      if (selected?.projectId === project.projectId) {
        context.fillStyle = '#e7eff0'; context.fillRect(0, y, width, rowHeight);
        context.fillStyle = '#387d85'; context.fillRect(0, y, 4, rowHeight);
      }
      context.fillStyle = '#d8deda'; context.fillRect(0, y + rowHeight - 1, width, 1);
      const current = stages.findIndex(stage => stage.id === project.stage);
      stages.forEach((_, stageIndex) => {
        const x = titleWidth + stageIndex * stageWidth;
        context.fillStyle = stageIndex < current ? '#c6d7d6' : stageIndex === current ? '#d0e2e2' : '#e9ede8';
        context.beginPath(); context.roundRect(x, y + 32, stageWidth - 6, 30, 2); context.fill();
        if (stageIndex === current) {
          context.fillStyle = status(project).tone === 'attention' ? '#aa7836' : '#387d85';
          context.fillRect(x, y + 32, (stageWidth - 6) * percent(project) / 100, 30);
        }
      });
    });
  }, [projects, ui, filters.archived, selected?.projectId, width, height, titleWidth, stageWidth]);
  const stage = stages.find(item => item.id === selected?.stage);
  const records = new Map(employees.map(person => [person.id, person]));
  const teamIds = selected ? [...new Set([selected.scriptWriterId, selected.scriptAuthorId, selected.team.producerId, selected.team.directorId, selected.team.dopId, selected.team.editorId, selected.team.composerId, ...selected.team.castIds].filter((id): id is string => Boolean(id)))] : [];
  const details = selected ? filmProjectDetails(selected, ui.topBar.currentDate) : null;
  const decisions = projects.filter(project => attention(project));
  const unmatchedDecisions = ui.stageCompletionEvents.filter(event => !ui.timeline.some(project => event.projectId === project.projectId || (event.scriptId && event.scriptId === project.scriptId)));
  return <section className="studio-desk" aria-label="Studio production plan">
    <div className="bureau-workspace">
      <div className="bureau-heading"><div><h1>Production plan</h1><p>{projects.length} {filters.archived ? 'archived' : 'active'} films · {ui.topBar.currentDate}</p></div></div>
      <div className="bureau-filters">
        <div className="bureau-scope" aria-label="Project collection"><button aria-pressed={!filters.archived} onClick={() => changeFilters('all', false)}>In development <span>{ui.timeline.length}</span></button><button aria-pressed={filters.archived} onClick={() => changeFilters('all', true)}>Archive <span>{ui.archivedProjects.length}</span></button></div>
        <input aria-label="Find a film" placeholder="Find a film" value={search} onChange={event => setSearch(event.target.value)} />
        <select aria-label="Filter by stage" value={filters.stage} onChange={event => changeFilters(event.target.value, filters.archived)}><option value="all">All stages</option>{stages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
      </div>
      <div className="bureau-board">
        <div className="bureau-board-heading" style={{ gridTemplateColumns: `${titleWidth}px 1fr` }}><span>Film</span><div>{stages.map(item => <button key={item.id} onClick={() => onDepartment(item.id)} aria-label={`Open ${item.label.toLowerCase()} department`}>{item.label}</button>)}</div></div>
        <div ref={surface} className="bureau-board-surface" style={{ height }}>
          <canvas ref={canvas} style={{ width: '100%', height }} aria-hidden="true" />
          {projects.map((project, index) => <button key={project.projectId} data-project-id={project.projectId} data-tone={status(project).tone} className="bureau-film" style={{ top: index * rowHeight, height: rowHeight, gridTemplateColumns: `${titleWidth}px 1fr` }} onClick={() => { setSelectedId(project.projectId); setTab('overview'); }} aria-pressed={selected?.projectId === project.projectId} aria-label={`${project.title}, ${project.stage}, ${percent(project)} percent. Select project.`}>
            <span className="bureau-film-name"><strong>{project.title}</strong><small title={attention(project) || status(project).label}>{attention(project) || status(project).label}</small></span>
            <span className="bureau-progress-labels">{stages.map(item => <span key={item.id} className={project.stage === item.id && percent(project) > 55 ? 'filled' : ''}>{project.stage === item.id ? `${percent(project)}%` : ''}</span>)}</span>
          </button>)}
          {!projects.length && <div className="bureau-empty"><p>{search || filters.stage !== 'all' ? 'No films match these filters.' : filters.archived ? 'No archived films yet.' : 'Your production plan is empty.'}</p>{!filters.archived && !ui.timeline.length && <button onClick={() => onDepartment('script')}>Open writing department</button>}</div>}
        </div>
      </div>
      <div className="bureau-legend"><span><i />Current stage</span><span><i className="complete" />Completed stage</span><span><i className="planned" />Later stage</span></div>
      {decisions.length > 0 && <section className="bureau-decisions"><h2>Needs attention <span>{decisions.length} projects</span></h2><div>{decisions.map(project => <button key={project.projectId} onClick={() => { setSelectedId(project.projectId); setTab('overview'); }}><strong>{project.title}</strong><span>{attention(project)}</span></button>)}</div></section>}
      {!filters.archived && unmatchedDecisions.length > 0 && <section className="bureau-decisions"><h2>Pending decisions</h2><div>{unmatchedDecisions.map(event => <button key={event.eventId} onClick={() => onDepartment(event.stageTo ?? event.stageFrom ?? 'script')}><strong>{event.title}</strong><span>Open department to review</span></button>)}</div></section>}
      <p className="bureau-board-note">Select a film to inspect its team and finances. Open a department to manage its projects.</p>
    </div>
    <aside className="bureau-inspector" aria-label="Selected film">
      {selected ? <><div><span className="bureau-stage">{filters.archived ? 'Archived · ' : ''}{stage?.label}</span><h2>{selected.title}</h2><p className="bureau-dossier">Project dossier</p></div>
        <div className="bureau-tabs" role="tablist" aria-label="Project dossier sections">{(['overview', 'team', 'finances'] as const).map(item => <button role="tab" key={item} id={`dossier-tab-${item}`} aria-controls="dossier-panel" aria-selected={tab === item} tabIndex={tab === item ? 0 : -1} onKeyDown={event => {
          const tabs = ['overview', 'team', 'finances'] as const;
          const index = tabs.indexOf(item);
          const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
          if (next !== null) { event.preventDefault(); setTab(tabs[next]); document.getElementById(`dossier-tab-${tabs[next]}`)?.focus(); }
        }} onClick={() => setTab(item)}>{item === 'overview' ? 'Overview' : item === 'team' ? 'Team' : 'Finances'}</button>)}</div>
        <div id="dossier-panel" role="tabpanel" aria-labelledby={`dossier-tab-${tab}`}>
          {tab === 'overview' && <><dl className="bureau-facts"><dt>Status</dt><dd>{status(selected).label}</dd><dt>Stage progress</dt><dd>{percent(selected)}%</dd><dt>Spent to date</dt><dd>{money(selected.totalSpent)}</dd><dt>Box-office potential</dt><dd>{selected.boxOfficePotentialLevel.toFixed(1)}</dd><dt>Artistic value</dt><dd>{selected.artisticValueLevel.toFixed(1)}</dd>{!filters.archived && details?.daysLeft !== null && <><dt>Estimated days left</dt><dd>{details?.daysLeft}</dd></>}<dt>Production stage</dt><dd>{stages.findIndex(item => item.id === selected.stage) + 1} of 5</dd>{selected.genre && <><dt>Genre</dt><dd>{selected.genre}</dd></>}{selected.ageRating && <><dt>Age rating</dt><dd>{selected.ageRating}</dd></>}</dl>{attention(selected) && <p className="bureau-attention">{attention(selected)}</p>}{selected.stage === 'script' && selected.scriptWriterId && <p className="bureau-person-note">Writer: {records.get(selected.scriptWriterId)?.name ?? selected.scriptWriterId}</p>}</>}
          {tab === 'team' && <div className="bureau-team">{teamIds.length ? teamIds.map(id => { const person = records.get(id); return <article key={id}><div className="bureau-monogram" aria-hidden="true">{person?.name.split(' ').slice(0, 2).map(part => part[0]).join('') || '?'}</div><div><strong>{person?.name ?? id}</strong><small>{person?.role ?? 'Assigned person'}</small>{person && <span>{money(person.dailyCost)} / day</span>}</div></article>; }) : <p>No team assigned. Open the department to select staff.</p>}</div>}
          {tab === 'finances' && <dl className="bureau-facts"><dt>Spent to date</dt><dd>{money(selected.totalSpent)}</dd><dt>Release revenue</dt><dd>{money(details?.revenue ?? 0)}</dd><dt>Net result</dt><dd>{money(details?.profit ?? 0)}</dd>{details?.costs.map((item, index) => <div className="bureau-fact-row" key={`${item.stage}-${index}`}><dt>{filmStageLabels[item.stage]}</dt><dd>{money(item.spent)}</dd></div>)}</dl>}
        </div>
        <div className="bureau-inspector-actions">{!filters.archived && <button className="bureau-primary" onClick={() => onDepartment(selected.stage)}>Open {stage?.label.toLowerCase()} department</button>}<button className="bureau-secondary" onClick={() => onProject(selected.projectId)}>Full project details</button></div>
        <p className="bureau-inspector-note">Manage assignments and stage decisions in the department. Detailed charts and story settings remain in the project dossier.</p>
      </> : <p>Select or create a film to view its dossier.</p>}
    </aside>
  </section>;
}
