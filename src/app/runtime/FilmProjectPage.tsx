import { useRef, useState } from 'react';
import type { DepartmentId, TimelineProject } from '@/domain/uiTypes';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { estimateScriptCastRequirements, getScriptTagInfo } from '@/domain/scriptTags';
import { useStudioStore } from '@/store/useStudioStore';
import { StoryCard, storyCardKindLabel } from '@/components/story/StoryCard';
import { PersonnelArtCard } from '@/components/employee/PersonnelArtCard';
import { PersonnelViewButton } from '@/components/employee/PersonnelInspector';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { money } from '@/lib/format';
import { hudProjectStatus } from './hudProjectStatus';
import { filmProjectDetails, filmStageLabels } from './filmProjectDetails';
import writingArt from '../../../docs/design/assets/building-writing.png';
import stageArt from '../../../docs/design/assets/building-stage.png';
import './film-project-page.css';

export function FilmProjectPage({ project, name, blocked, onDepartment, onLaunch }: {
  project: TimelineProject; name: string; blocked: boolean;
  onDepartment: (id: DepartmentId) => void; onLaunch: (id: string) => void;
}) {
  const { ui, employeeMarket } = useStudioStore();
  const tagOrigin = useRef<HTMLElement | null>(null);
  const [tagId, setTagId] = useState<string | null>(null);
  const details = filmProjectDetails(project, ui.topBar.currentDate);
  const status = hudProjectStatus(project, ui);
  const archived = ui.archivedProjects.some(p => p.projectId === project.projectId);
  const tag = tagId ? getScriptTagInfo(tagId) : null;
  const roles = [
    { label: 'Screenwriter', id: project.scriptAuthorId ?? project.scriptWriterId },
    { label: 'Producer', id: project.team.producerId }, { label: 'Director', id: project.team.directorId },
    { label: 'Cinematographer', id: project.team.dopId }, { label: 'Editor', id: project.team.editorId },
    { label: 'Composer', id: project.team.composerId },
    ...project.team.castIds.map((id, index) => ({ label: `Actor ${index + 1}`, id })),
  ];
  const cards = (ids: string[]) => <div className="fp-card-grid">{ids.map((id, index) => <StoryCard key={`${id}-${index}`} id={id} onClick={() => { tagOrigin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setTagId(id); }}/>)}</div>;
  return <article className="fp-page" aria-label="Film project details">
    <header className="cs-heading"><div><p>{name} / Film project{archived ? ' / Archive' : ''}</p><h1>{project.title}</h1><p>{project.genre ?? 'Genre not specified'} · {project.ageRating ?? 'Rating not specified'} · {filmStageLabels[project.stage]}</p></div><button className="cs-secondary" onClick={() => onDepartment(project.stage)}>Open department</button></header>
    <div className="cs-film-layout"><main>
      <section className="cs-project-hero" aria-label="Stage overview"><img src={project.stage === 'script' ? writingArt : stageArt} alt=""/><div><p>{filmStageLabels[project.stage]} · {archived ? 'Archived' : status.label}</p><h2>{details.daysLeft === null ? 'Release plan needed' : `${details.daysLeft} days left`}</h2><progress aria-label="Film stage progress" max={100} value={status.percent}/><p>{status.percent}% complete{project.stage !== 'script' && project.stage !== 'release' ? ' · Estimated remaining time' : ''}</p><dl className="fp-quality"><div><dt>Box-office potential</dt><dd>{project.boxOfficePotentialLevel.toFixed(1)}</dd></div><div><dt>Artistic value</dt><dd>{project.artisticValueLevel.toFixed(1)}</dd></div></dl></div></section>
      <section className="fp-section" aria-label="Story cards"><h2>The screenplay</h2>{cards(Object.values(project.requiredTags ?? {}).filter(Boolean))}
        {(['act1', 'act2', 'act3'] as const).map((act, index) => <section className="fp-act" key={act}><h3>Act {['I', 'II', 'III'][index]}</h3>{project.optionalTagsByAct?.[act]?.length ? cards(project.optionalTagsByAct[act]) : <p className="cs-muted">No optional cards.</p>}</section>)}
        {details.unassignedTags.length > 0 && <section className="fp-act"><h3>Additional story cards</h3>{cards(details.unassignedTags)}</section>}
      </section>
      <section className="fp-section" aria-label="Project team"><h2>People on this picture</h2><div className="fp-card-grid">{roles.map((slot, index) => {
        const person = employeeMarket.find(p => p.id === slot.id);
        // Keep legacy staff visible even if they no longer have a catalog record.
        const legacy = !person && [...ui.managers, ...ui.departments.flatMap(d => d.staff)].find(p => p.id === slot.id);
        return <div className="fp-person" key={`${slot.label}-${index}`} data-team-role={slot.label}>{person ? <><PersonnelArtCard person={{ ...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate) }} role={slot.label}/><PersonnelViewButton personId={person.id} name={person.name}/></> : <div className="fp-vacant"><h3>{slot.label}</h3>{legacy ? <p>{legacy.name}<br/>{legacy.gender} · Level {legacy.level.toFixed(1)}</p> : <p>{slot.id ? `Employee unavailable · ${slot.id}` : slot.label === 'Screenwriter' && project.scriptStatus === 'purchased' ? 'Purchased screenplay' : 'Not assigned'}</p>}</div>}</div>;
      })}</div>{!project.team.castIds.length && <p className="cs-muted">Cast not assigned.</p>}</section>
    </main><aside className="cs-side">
      <h2>The next decision</h2>{archived ? <p className="cs-muted">This film is archived. Its story and results remain part of this campaign.</p> : project.stage === 'script' ? project.scriptStatus === 'in_progress' ? <button className="cs-primary" onClick={() => onDepartment('script')}>Manage writing</button> : <button className="cs-primary" disabled={blocked} onClick={() => onLaunch(project.scriptId)}>Prepare this film</button> : <button className="cs-primary" onClick={() => onDepartment(project.stage)}>Open current department</button>}
      {project.blockingReasons.length > 0 && <section className="cs-error" aria-label="Blocking reasons"><h3>Needs attention</h3>{project.blockingReasons.map((reason, index) => <p key={index}>{reason}</p>)}</section>}
      <section className="fp-section" aria-label="Project finances"><h2>Project finances</h2><dl className="cs-facts">{details.costs.map((row, index) => <div className="fp-fact" key={index}><dt>{filmStageLabels[row.stage]}</dt><dd>{money(row.spent)}</dd></div>)}<dt>Total spent</dt><dd>{money(project.totalSpent)}</dd><dt>Release revenue</dt><dd>{money(details.revenue)}</dd>{project.stage === 'release' && <><dt>Project profit</dt><dd>{money(details.profit)}</dd></>}</dl></section>
      {project.releasePlan && <section aria-label="Release plan"><h2>Release plan</h2><dl className="cs-facts"><dt>Starts</dt><dd>{project.releasePlan.startDate}</dd><dt>Ends</dt><dd>{project.releasePlan.endDate}</dd><dt>Weeks planned</dt><dd>{project.releasePlan.weeklyTheaters.length}</dd></dl></section>}
      <section aria-label="Production requirements"><h2>Production</h2><dl className="cs-facts"><dt>Assigned cast</dt><dd>{project.team.castIds.length}</dd><dt>Required cast</dt><dd>{project.requiredTags ? estimateScriptCastRequirements({ requiredTags: project.requiredTags, optionalTags: project.optionalTags ?? [] }).total : 'See scene plan'}</dd><dt>Scene plan</dt><dd>{project.scenePlan.length} scenes</dd><dt>Free stages now</dt><dd>{ui.pavilion.stagesTotal - ui.pavilion.stagesBusy} / {ui.pavilion.stagesTotal}</dd></dl></section>
    </aside></div>
    <Dialog open={Boolean(tag)} onOpenChange={open => { if (!open) setTagId(null); }}><DialogContent className="fp-tag-dialog" onCloseAutoFocus={event => { event.preventDefault(); tagOrigin.current?.focus(); }}><DialogHeader><DialogTitle>{tag?.label}</DialogTitle><DialogDescription>{tag ? storyCardKindLabel(tag) : 'Story card'}</DialogDescription></DialogHeader>{tag && tagId && <div className="fp-tag-detail"><StoryCard id={tagId}/><p>{tag.description}</p></div>}</DialogContent></Dialog>
  </article>;
}
