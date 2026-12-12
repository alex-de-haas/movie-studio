import { experienceThreshold } from '@/domain/personnelExperience';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Eye } from 'lucide-react';
import { useStudioStore } from '@/store/useStudioStore';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { getEmployeeTraitDefinition, getEmployeeTraitTooltip } from '@/domain/employeeTraits';
import { CardViewer } from '@/components/cards/CardViewer';
import { PersonnelArtCard, PersonnelExperienceRing } from './PersonnelArtCard';
import { personnelDescriptions } from './personnelDescriptions';
import './personnel-inspector.css';

type Inspect = (id: string) => void;
const InspectorContext = createContext<Inspect | null>(null);
export function usePersonnelInspector() {
  const inspect = useContext(InspectorContext);
  if (!inspect) throw new Error('Personnel cards require PersonnelInspectorProvider.');
  return inspect;
}

export function PersonnelViewButton({ personId, name }: { personId: string; name: string }) {
  const inspect = usePersonnelInspector();
  return <button type="button" className="personnel-view-button" aria-label={`View card: ${name}`} aria-haspopup="dialog" onClick={event => { event.stopPropagation(); inspect(personId); }}><Eye size={14} aria-hidden="true"/>View card</button>;
}

// Inspection selection is transient and resets at the campaign boundary.
export function PersonnelInspectorProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<{ id: string } | null>(null);
  const origin = useRef<HTMLElement | null>(null);
  const inspect = useCallback<Inspect>(id => { origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setSelection({ id }); }, []);
  return <InspectorContext.Provider value={inspect}>{children}
    <PersonnelInspectorView key={selection?.id ?? 'closed'} personId={selection?.id} open={Boolean(selection)} onClose={() => setSelection(null)} origin={origin}/>
  </InspectorContext.Provider>;
}

/** Shared detail faces for contextual personnel cards and standalone inspection. */
export function PersonnelInspectorView({personId, open, onClose, origin, front, footer}: {
  personId?: string; open: boolean; onClose: () => void;
  origin?: {current: HTMLElement | null}; front?: ReactNode; footer?: ReactNode;
}) {
  const ui = useStudioStore(state => state.ui);
  const records = useStudioStore(state => state.employeeMarket);
  const record = records.find(item => item.id === personId);
  const person = record ? { ...record, age: calculateAgeAtDate(ui.topBar.currentDate, record.birthDate) } : null;
  const department = person ? ui.departments.find(d => d.managerId === person.id || d.staff.some(p => p.id === person.id)) : null;
  const employed = person?.studioId === 'player';
  const projects = person ? ui.timeline.flatMap(project => {
    const assigned = [project.scriptWriterId, project.scriptAuthorId, project.team.producerId, project.team.directorId, project.team.dopId, project.team.editorId, project.team.composerId, ...project.team.castIds].includes(person.id);
    const draft = project.preparationDraft;
    const planned = draft && [draft.producerId, draft.directorId, draft.dopId, ...Object.values(draft.castAssignmentBySlotId)].includes(person.id);
    return assigned || planned ? [{ project, planned: !assigned && Boolean(planned) }] : [];
  }) : [];
  const rarity = cardRarityPresentation[person?.rarity ?? 'common'];
  const threshold = person ? person.experienceToNextLevel ?? experienceThreshold(person.level) : 1;
  return <CardViewer open={open} onClose={onClose} origin={origin} compact footer={footer}
      title={person?.name ?? 'Person no longer available'} borderColor={rarity.color}
      front={front ?? (person ? <PersonnelArtCard person={person} role={person.role} showExperience/> : <span>This employee is no longer available.</span>)}
      back={person ? <>
        <small>{rarity.label} · {person.role}</small><h2>{person.name}</h2>
        <p>{personnelDescriptions[person.roleKind]}</p>
        <div className="card-viewer-xp"><PersonnelExperienceRing person={person}/><span>{person.experience ?? 0} / {threshold} XP<small>Toward the next level</small></span></div>
        <dl><dt>Born</dt><dd>{person.birthDate}</dd><dt>Employment</dt><dd>{employed ? 'Your studio' : person.studioId ? 'Another studio' : 'On the labor market'}</dd><dt>Department</dt><dd>{department?.name ?? 'Not assigned'}</dd>{employed && person.contractYears && <><dt>Contract term</dt><dd>{person.contractYears} years</dd></>}{employed && person.contractEndsOn && <><dt>Contract ends</dt><dd>{person.contractEndsOn}</dd></>}</dl>
        <h3>Traits and effects</h3>{person.traits?.length ? person.traits.map(trait => <p key={trait.id}><strong>{getEmployeeTraitDefinition(trait.id)?.label ?? trait.id}</strong><br/>{getEmployeeTraitTooltip(trait)}</p>) : <p>No active traits.</p>}
        <h3>Current projects</h3>{projects.length ? <ul>{projects.map(({ project, planned }) => <li key={project.projectId}><strong>{project.title}</strong><br/><small>{planned ? 'Preparation draft · not a reservation' : project.stage}</small></li>)}</ul> : <p>No current film assignments.</p>}
      </> : <p>This employee is no longer in the current campaign catalog.</p>}/>;
}
