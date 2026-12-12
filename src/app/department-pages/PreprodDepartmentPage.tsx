import type { ContractYears } from '@/domain/employmentContracts';
import { ProducerStaffStrip } from './ProducerStaffStrip';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { producerHireIssue } from '@/domain/producerEmployment';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import type { EmployeeMarketRecord } from '@/domain/employeeMarket';
import { PersonnelViewButton, usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { PersonnelArtCard } from '@/components/employee/PersonnelArtCard';
import { SceneSequence, LocationDeck, useSceneCards } from './SceneLocationCards';
import './preparation-board.css';
import './script-creation-wizard.css';
import './preparation-wizard.css';
import { forecastScenes, sceneLocationProblem, locationCards } from '@/domain/scenePlanning';
import type {
  DepartmentAction,
  DepartmentViewModel,
  EmployeeTraitRef,
  ManagerProfile,
  PersonGender,
  SceneLocationPlan,
  StaffRef,
  TimelineProject,
  StudioUiModel
} from "@/domain/uiTypes";
import type { ScriptCastRequirements, ScriptCastSlot } from "@/domain/scriptTags";
import { PreprodDepartmentBoard } from './PreprodDepartmentBoard';
import { Mars, Venus } from "lucide-react";
import { useEffect, useRef, useMemo, useState, type DragEvent } from "react";

const GenderMark = ({ gender }: { gender: PersonGender }) =>
  gender === "female" ? (
    <Venus className="size-4 text-pink-400" />
  ) : (
    <Mars className="size-4 text-sky-400" />
  );


interface CrewMemberOption {
  id: string;
  name: string;
  gender: PersonGender;
  birthDate: string;
  age: number;
  level: number;
  dailyCost: number;
  traits?: EmployeeTraitRef[];
}

const money = (value:number) => '$'+Math.round(value).toLocaleString('en-US');
function PreparationPersonCard({person,role}:{person:CrewMemberOption;role:string}) {
  const inspect = usePersonnelInspector();
  return <PersonnelActionCard person={person} role={role} compact={false} actions={[{id:'details',label:'View details',onSelect:() => inspect(person.id)}]}/>;
}

type PickerTarget = "producer" | "director" | "dop" | { type: "actor"; slotId: string };
type HireRoleTab = "producer" | "director" | "dop" | "actor";

interface PreprodDepartmentPageProps {
  studio: StudioUiModel;
  preparationProject: TimelineProject | null;
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  departmentOperational: boolean;
  readyScriptsCount: number;
  departmentProjects: TimelineProject[];
  sortedStaff: StaffRef[];
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel["departmentId"]) => void;
  onOpenHireManager: () => void;
  onDepartmentAction: (action: DepartmentAction) => void;
  onAssignPostTeam?: (projectId: string, role: "editor" | "composer") => void;
  onOpenProjectDetails?: (projectId: string) => void;
  launchPageOpen: boolean;
  launchScriptTitle: string;
  preparationSummary: {balance:number;spent:number;freeStages:number;totalStages:number};
  onRefreshScenes: () => void;
  launchCastRequirements: ScriptCastRequirements;
  launchCastSlots: ScriptCastSlot[];
  selectedCastIds: string[];
  castAssignmentBySlotId: Record<string, string>;
  scenePlan: SceneLocationPlan[];
  producerId: string;
  directorId: string;
  dopId: string;
  launchValidationError: string;
  marketPeople: (EmployeeMarketRecord & {age: number})[];
  ownedPeople: (EmployeeMarketRecord & {age: number})[];
  onHireCrew: (payload: {role: HireRoleTab; staffId: string; years?: ContractYears }) => boolean;
  crewOptions: {
    producers: CrewMemberOption[];
    directors: CrewMemberOption[];
    dops: CrewMemberOption[];
    cast: CrewMemberOption[];
  };
  setProducerId: (value: string) => void;
  setDirectorId: (value: string) => void;
  setDopId: (value: string) => void;
  setCastAssignmentBySlotId: (value: Record<string, string> | ((current: Record<string, string>) => Record<string, string>)) => void;
  setScenePlan: (value: SceneLocationPlan[]) => void;
  onCancelLaunchPage: () => void;
  onStartLaunch: () => void;
  onOpenPreparation: (scriptId: string) => void;
}

export function PreprodDepartmentPage({
  studio,
  preparationProject,
  selectedDepartment,
  managerProfile,
  departmentOperational,
  departmentProjects,
  formatLevel,
  onFireManager,
  onOpenHireManager,
  onDepartmentAction,
  onOpenProjectDetails,
  launchPageOpen,
  launchScriptTitle,
  preparationSummary,
  onRefreshScenes,
  launchCastRequirements,
  launchCastSlots,
  selectedCastIds,
  castAssignmentBySlotId,
  scenePlan,
  producerId,
  directorId,
  dopId,
  launchValidationError,
  crewOptions,
  marketPeople,
  ownedPeople,
  onHireCrew,
  setProducerId,
  setDirectorId,
  setDopId,
  setCastAssignmentBySlotId,
  setScenePlan,
  onCancelLaunchPage,
  onStartLaunch,
  onOpenPreparation
}: PreprodDepartmentPageProps) {
  const [step, setStep] = useState(0);
  const workspace = useRef<HTMLDivElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const steps = ['Team & cast', 'Plan the shoot', 'Review & start'];
  const go = (next: number, selector?: string) => {
    setStep(next);
    setDraggedId(null);
    sceneController.setDraggedId(null);
    requestAnimationFrame(() => {
      workspace.current?.scrollTo({ top: 0 });
      sidebar.current?.scrollTo({ top: 0 });
      const target = selector ? workspace.current?.querySelector<HTMLElement>(selector) : null;
      if (target) { target.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true }); }
      else stepHeading.current?.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    setStep(0);
    setPickerTarget(null);
    setPickerOpen(false);
    setDraggedId(null);
    sceneController.setSelectedId(null);
    sceneController.setDraggedId(null);
  }, [preparationProject?.projectId, launchPageOpen]);
  const inspect = usePersonnelInspector();
  const sceneContext = { ui: studio, project: preparationProject, plan: scenePlan, onChange: setScenePlan };
  const sceneController = useSceneCards(sceneContext);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deckRole, setDeckRole] = useState<HireRoleTab>('actor');
  const [query, setQuery] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [deckMessage, setDeckMessage] = useState('Choose a place on the table, then a card. Or drag a card directly into a role.');
  const roleLabels = { producer: 'Producers', director: 'Directors', dop: 'Camera', actor: 'Actors' };
  const targetKey = (target: PickerTarget) => typeof target === 'string' ? target : target.slotId;
  const selectTarget = (target: PickerTarget) => {

    setPickerTarget(target);
    setPickerOpen(true);
    setDeckRole(typeof target === 'string' ? target : 'actor');
    setQuery('');
    setDeckMessage('Choose a card below to fill the highlighted place.');
  };
  const rejectionFor = (personId: string, target: PickerTarget) => {
    const pool = target === 'producer' ? crewOptions.producers : target === 'director' ? crewOptions.directors : target === 'dop' ? crewOptions.dops : crewOptions.cast;
    const person = pool.find(candidate => candidate.id === personId);
    if (!person) return 'This card is not available for this profession.';
    if (typeof target === 'object') {
      const slot = launchCastSlots.find(entry => entry.slotId === target.slotId);
      if (!slot) return 'This role is no longer in the screenplay.';
      if (slot.requiredGender && person.gender !== slot.requiredGender) return `This screenplay role requires a ${slot.requiredGender} performer.`;
      if (Object.entries(castAssignmentBySlotId).some(([id, actor]) => id !== slot.slotId && actor === personId)) return 'This actor already has another role in this film.';
    }
    return null;
  };
  const assignTo = (personId: string, target: PickerTarget) => {
    const rejection = rejectionFor(personId, target);
    if (rejection) { setDeckMessage(rejection); return; }
    commitSelection(personId, target);
  };
  const commitSelection = (personId: string, target: PickerTarget) => {
    if (target === 'producer') setProducerId(personId);
    else if (target === 'director') setDirectorId(personId);
    else if (target === 'dop') setDopId(personId);
    else setCastAssignmentBySlotId(current => ({ ...current, [target.slotId]: personId }));
    setDeckMessage('Card assigned. Your film draft keeps this selection.');
    setPickerTarget(null);
    setPickerOpen(false);
  };
  const slotProps = (target: PickerTarget) => ({
    'data-preparation-slot': targetKey(target),
    'data-active': pickerTarget !== null && targetKey(pickerTarget) === targetKey(target),
    'data-drop': draggedId ? (rejectionFor(draggedId, target) ? 'blocked' : 'allowed') : undefined,
    'aria-pressed': pickerTarget !== null && targetKey(pickerTarget) === targetKey(target),
    onClick: () => selectTarget(target),
    onDragOver: (event: DragEvent<HTMLElement>) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; },
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      const id = event.dataTransfer.getData('application/x-moviestudio-person');
      if (id) assignTo(id, target);
      setDraggedId(null);
    }
  });
  const clearRole = (target: PickerTarget) => {
    if (target === 'producer') setProducerId('');
    else if (target === 'director') setDirectorId('');
    else if (target === 'dop') setDopId('');
    else setCastAssignmentBySlotId(current => ({...current, [target.slotId]: ''}));
    setPickerTarget(null);
    setPickerOpen(false);
  };
  const assignedSlot = (person: CrewMemberOption, role: string, target: PickerTarget) => {
    const {onClick, 'aria-pressed': pressed, ...dropProps} = slotProps(target);
    return <div className="pp-slot" tabIndex={-1} {...dropProps}>
      <PersonnelActionCard key={person.id} person={person} role={role} compact={false} reverseInfo={role} actions={[
        {id:'details', label:'View details', onSelect:() => inspect(person.id)},
        {id:'change', label:`Change ${role.toLowerCase()}`, onSelect:() => selectTarget(target)},
        {id:'clear', label:`Clear ${role.toLowerCase()}`, onSelect:() => clearRole(target)}
      ]}/>
    </div>;
  };
  const selectedProducer = crewOptions.producers.find((person) => person.id === producerId) ?? null;
  const selectedDirector = crewOptions.directors.find((person) => person.id === directorId) ?? null;
  const selectedDop = crewOptions.dops.find((person) => person.id === dopId) ?? null;

  const selectedActorBySlotId = useMemo(
    () =>
      launchCastSlots.reduce<Record<string, CrewMemberOption | null>>((acc, slot) => {
        const actorId = castAssignmentBySlotId[slot.slotId];
        acc[slot.slotId] = actorId ? crewOptions.cast.find((person) => person.id === actorId) ?? null : null;
        return acc;
      }, {}),
    [launchCastSlots, castAssignmentBySlotId, crewOptions.cast]
  );

  const assignedPersonIds = useMemo(
    () => new Set([producerId, directorId, dopId, ...selectedCastIds].filter(Boolean)),
    [producerId, directorId, dopId, selectedCastIds]
  );
  const pickerOptions = useMemo(() => {
    const pool = pickerTarget === "producer" ? crewOptions.producers
      : pickerTarget === "director" ? crewOptions.directors
      : pickerTarget === "dop" ? crewOptions.dops
      : pickerTarget ? crewOptions.cast : [];
    const slot = typeof pickerTarget === "object" && pickerTarget
      ? launchCastSlots.find(entry => entry.slotId === pickerTarget.slotId) : null;
    if (typeof pickerTarget === "object" && pickerTarget && !slot) return [];
    return pool.filter(person => !assignedPersonIds.has(person.id)
      && (!slot?.requiredGender || person.gender === slot.requiredGender));
  }, [pickerTarget, crewOptions, launchCastSlots, assignedPersonIds]);

  const pickerRoleLabel =
    pickerTarget === "producer"
      ? "Продюсер"
      : pickerTarget === "director"
        ? "Режиссер"
        : pickerTarget === "dop"
        ? "Оператор"
        : "Актер";

  const matchesPickerRole = (person: EmployeeMarketRecord) => {
    const kind = pickerTarget === 'dop' ? 'operator' : typeof pickerTarget === 'string' ? pickerTarget : 'actor';
    const slot = typeof pickerTarget === 'object' && pickerTarget ? launchCastSlots.find(slot => slot.slotId === pickerTarget.slotId) : null;
    return person.roleKind === kind && (!slot?.requiredGender || slot.requiredGender === person.gender);
  };

  const applyPickerSelection = (personId: string) => {
    if (pickerTarget) assignTo(personId, pickerTarget);
    else setDeckMessage('First choose a place on the table, or drag this card onto a role.');
  };

  const clearPickerSelection = () => {
    setPickerOpen(false);
    if (pickerTarget === "producer") {
      setProducerId("");
      setPickerTarget(null);
      return;
    }
    if (pickerTarget === "director") {
      setDirectorId("");
      setPickerTarget(null);
      return;
    }
    if (pickerTarget === "dop") {
      setDopId("");
      setPickerTarget(null);
      return;
    }
    if (pickerTarget) {
      setCastAssignmentBySlotId((current) => ({
        ...current,
        [pickerTarget.slotId]: ""
      }));
      setPickerTarget(null);
    }
  };

  const hasCurrentSelection =
    (pickerTarget === "producer" && producerId !== "") ||
    (pickerTarget === "director" && directorId !== "") ||
    (pickerTarget === "dop" && dopId !== "") ||
    (typeof pickerTarget === "object" && pickerTarget !== null && (castAssignmentBySlotId[pickerTarget.slotId] ?? "") !== "");
  const deckPool = pickerTarget ? pickerOptions : deckRole === 'producer' ? crewOptions.producers : deckRole === 'director' ? crewOptions.directors : deckRole === 'dop' ? crewOptions.dops : crewOptions.cast;
  const deckCards = deckPool.filter(person => ownedPeople.some(employee => employee.id === person.id) && !assignedPersonIds.has(person.id) && person.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const chosenPeople = [...new Map([selectedProducer, selectedDirector, selectedDop, ...Object.values(selectedActorBySlotId)].filter((person): person is CrewMemberOption => Boolean(person)).map(person=>[person.id,person])).values()];
  const locations = locationCards(studio.pavilion);
  const timings = preparationProject ? forecastScenes(preparationProject, scenePlan, studio.topBar.currentDate) : [];
  const teamGaps = [
    ...(!selectedProducer ? [{ key: 'producer', label: 'producer' }] : []),
    ...(!selectedDirector ? [{ key: 'director', label: 'director' }] : []),
    ...(!selectedDop ? [{ key: 'dop', label: 'cinematographer' }] : []),
    ...launchCastSlots.filter(slot => !selectedActorBySlotId[slot.slotId]).map(slot => ({ key: slot.slotId, label: slot.label })),
  ];
  const sceneProblems = scenePlan.map(scene => scene.locationCardId === null ? 'Choose a location' : scene.locationCardId && preparationProject ? sceneLocationProblem(studio, preparationProject, scenePlan, scene.sceneId, scene.locationCardId) : null);
  return (
    <>
      {launchPageOpen ? (
        <section className="pp-root scw pw-root" aria-label="Film preparation">
          <div className="pw-staff sw-room"><ProducerStaffStrip manager={managerProfile} onDismissManager={() => onFireManager(selectedDepartment.departmentId)} onHireManager={onOpenHireManager} onDetails={onOpenProjectDetails}/></div>
          <header className="scw-header"><div><p>Pre-production · Saved film draft</p><h1>{launchScriptTitle}</h1></div><button className="scw-button" onClick={onCancelLaunchPage}>Leave preparation</button></header>
          <nav className="scw-steps" aria-label="Preparation steps">{steps.map((label, index) => <button key={label} aria-current={step === index ? 'step' : undefined} onClick={() => go(index)}><span>{index + 1}</span>{label}</button>)}</nav>
          <div className="pp-layout pw-layout"><div className="pp-workspace" ref={workspace}>
            <h2 className="pw-step-heading" ref={stepHeading} tabIndex={-1}>{steps[step]}</h2>
            <div className="pw-panel" hidden={step !== 0}>
            <section className="pp-team"><div className="pp-section-heading"><h2>The people behind the picture</h2><span>Producer · Director · Cinematographer</span></div>
              <div className="pp-crew-grid">{([
                {key:'producer',label:'Producer',person:selectedProducer,id:producerId,action:'Выбрать продюсера'},
                {key:'director',label:'Director',person:selectedDirector,id:directorId,action:'Выбрать режиссера'},
                {key:'dop',label:'Cinematographer',person:selectedDop,id:dopId,action:'Выбрать оператора'}
              ] as const).map(slot => <div key={slot.key}><h3>{slot.label}</h3>
                {slot.person ? assignedSlot(slot.person, slot.label, slot.key) : <>
                  <button type="button" className="pp-slot" aria-label={slot.action} {...slotProps(slot.key)}><span className="pp-vacancy"><b>+</b><strong>{slot.id ? 'Replace unavailable selection' : `Choose ${slot.label.toLowerCase()}`}</strong><small>Drop a card here or choose from the deck</small></span></button>
                  {slot.id && <button className="pp-clear" onClick={() => clearRole(slot.key)}>Clear {slot.label.toLowerCase()}</button>}
                </>}
              </div>)}</div>
            </section>
            <section className="pp-casting"><div className="pp-section-heading"><h2>Cast the story</h2><span>{launchCastRequirements.total} required roles</span></div>
              <p className="pp-note">Protagonists {launchCastRequirements.protagonist} · Antagonists {launchCastRequirements.antagonist} · Supporting {launchCastRequirements.supporting}</p>
              <div className="pp-cast-grid">{launchCastSlots.map(slot => <div key={slot.slotId}><h3>{slot.label} {slot.requiredGender && <GenderMark gender={slot.requiredGender}/>}</h3><p className="pp-source">{slot.sourceTagPart} / {slot.sourceTagLabel}</p>
                {selectedActorBySlotId[slot.slotId] ? assignedSlot(selectedActorBySlotId[slot.slotId]!, 'Actor', {type:'actor',slotId:slot.slotId}) : <>
                  <button type="button" className="pp-slot" aria-label="Choose an actor" {...slotProps({type:'actor',slotId:slot.slotId})}><span className="pp-vacancy"><b>+</b><strong>{castAssignmentBySlotId[slot.slotId] ? 'Replace unavailable actor' : 'Choose an actor'}</strong><small>One performer per required role</small></span></button>
                  {castAssignmentBySlotId[slot.slotId] && <button className="pp-clear" aria-label={`Clear ${slot.label}`} onClick={() => clearRole({type:'actor',slotId:slot.slotId})}>Clear actor</button>}
                </>}
              </div>)}</div>
            </section>
            </div>
            <div className="pw-panel" hidden={step !== 1}><SceneSequence {...sceneContext} controller={sceneController} onSelect={()=>{}} onRefresh={onRefreshScenes}/></div>
            <div className="pw-panel" hidden={step !== 2}>
          <aside className="pp-summary"><h2>Before the first take</h2><p>Build the team and scene plan, then start preparation.</p><dl><dt>Assigned people</dt><dd>{chosenPeople.length}</dd><dt>Selected team rates</dt><dd>{money(chosenPeople.reduce((sum,p)=>sum+p.dailyCost,0))} / day</dd><dt>Already spent</dt><dd>{money(preparationSummary.spent)}</dd><dt>Studio cash</dt><dd>{money(preparationSummary.balance)}</dd><dt>Scene plan</dt><dd>{scenePlan.length} scenes</dd><dt>Sound stage scenes</dt><dd>{scenePlan.filter(s=>s.locationType==='pavilion').length}</dd><dt>Sound stage cards</dt><dd>{preparationSummary.totalStages}</dd></dl><p className="pp-note">Team rates are a reference, not a quote for the whole film. Existing salaries and studio operations follow the shared calendar.</p><p className="pp-note">Drafts do not reserve people. Stage choices contribute to planning forecasts; actual scene scheduling is not active yet.</p>{launchValidationError?<p className="pp-issue" role="status">{launchValidationError}</p>:<p className="pp-ready">The team and scene plan are ready.</p>}<p className="pp-note">Start continues this film into preparation. Your story and accumulated spending stay with it.</p></aside>
            <section className="pw-review"><div className="pp-section-heading"><h2>The film team</h2><button className="pp-clear" onClick={() => go(0)}>Edit team</button></div>
              <div className="pw-review-people">{chosenPeople.map(person => <div key={person.id}><PreparationPersonCard person={person} role={person.id === producerId ? 'Producer' : person.id === directorId ? 'Director' : person.id === dopId ? 'Cinematographer' : 'Actor'}/></div>)}</div>
              {teamGaps.map(gap => <button className="pw-fix" key={gap.key} onClick={() => { selectTarget(gap.key === 'producer' || gap.key === 'director' || gap.key === 'dop' ? gap.key : { type: 'actor', slotId: gap.key }); go(0, `[data-preparation-slot="${gap.key}"]`); }}>Assign {gap.label}</button>)}
            </section>
            <section className="pw-review"><div className="pp-section-heading"><h2>Shooting schedule</h2><button className="pp-clear" onClick={() => go(1)}>Edit locations</button></div>
              <p className="pp-note">Estimated shooting window: {timings[0]?.start ?? 'Not planned'} — {timings[timings.length - 1]?.end ?? 'Not planned'} · {timings.reduce((sum, scene) => sum + scene.days, 0)} shooting days. Delays may shift these dates.</p>
              <ol className="pw-review-scenes">{scenePlan.map((scene, index) => <li key={scene.sceneId}><button onClick={() => { sceneController.setSelectedId(scene.sceneId); go(1, `[data-scene-slot="${scene.sceneId}"]`); }}><strong>{String(index + 1).padStart(2, '0')} · {scene.title ?? scene.sceneId}</strong><span>{timings[index]?.start} — {timings[index]?.end} · {timings[index]?.days} days</span><small>{sceneProblems[index] ?? locations.find(card => card.id === scene.locationCardId)?.name ?? (scene.locationType === 'pavilion' ? 'Any sound stage' : 'On location')}</small></button></li>)}</ol>
            </section>
            </div></div>
          <aside ref={sidebar} className="pp-deck" aria-label="Preparation card deck">
            {step === 2 ? <><header><h2>Ready for preparation?</h2><p>Your selections are saved with this film. You can return to any step.</p></header><p className="pp-deck-guidance" role="status">{launchValidationError || 'The team and scene plan are ready.'}</p><button className="scw-button" onClick={() => go(0)}>Check team · {teamGaps.length} unfilled</button><button className="scw-button" onClick={() => go(1)}>Check locations · {sceneProblems.filter(Boolean).length} to resolve</button><p className="location-deck-note">Start moves this film into preparation. It does not immediately begin shooting.</p></> : step === 1 ? <LocationDeck {...sceneContext} controller={sceneController}/> : <>

            <header><h2>Your casting deck</h2><p>Available people for this picture</p></header>
            <div className="pp-deck-tabs" aria-label="Card professions">{(Object.keys(roleLabels) as HireRoleTab[]).map(role => <button key={role} aria-pressed={deckRole === role} onClick={() => { setDeckRole(role); setPickerTarget(null); setQuery(''); setDeckMessage('Drag a card onto a role, or select a place on the table first.'); }}>{roleLabels[role]}</button>)}</div>
            <label className="pp-deck-search">Find a card<input type="search" placeholder="Employee name" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <div className="pp-deck-guidance"><p role="status">{deckMessage}</p>{pickerTarget && <div><strong>{typeof pickerTarget === 'string' ? pickerRoleLabel : launchCastSlots.find(slot => slot.slotId === pickerTarget.slotId)?.label}</strong><button className="pp-clear" onClick={() => setPickerOpen(true)}>Enlarge cards</button>{hasCurrentSelection && <button className="pp-clear" onClick={clearPickerSelection}>Clear selection</button>}</div>}</div>
            <div className="pp-deck-count">{deckCards.length} available cards</div>
            <div className="pp-deck-cards">{deckCards.map(person => <div key={person.id}><button type="button" className="pp-deck-card" data-person-id={person.id} draggable onDragStart={event => { event.dataTransfer.setData('application/x-moviestudio-person', person.id); event.dataTransfer.effectAllowed = 'copy'; setDraggedId(person.id); }} onDragEnd={() => setDraggedId(null)} onClick={() => applyPickerSelection(person.id)} aria-label={`Assign ${person.name}`}><PersonnelArtCard person={person} role={roleLabels[deckRole]} compact /></button><PersonnelViewButton personId={person.id} name={person.name}/></div>)}{!deckCards.length && <p className="pp-deck-empty">No unassigned matching cards. Clear an assignment to return its card, or try another name or role.</p>}</div>
            <footer>Demo portraits · current campaign data</footer></>}
          </aside></div>
          <footer className="scw-footer"><span>Step {step + 1} of 3 · Selections save automatically</span><div>{step > 0 && <button className="scw-button" onClick={() => go(step - 1)}>Back</button>}{step < 2 ? <button className="scw-button scw-primary" onClick={() => go(step + 1)}>{step === 0 ? 'Next: shooting plan' : 'Next: review'}</button> : <button className="scw-button scw-primary" disabled={launchValidationError !== ''} onClick={onStartLaunch}>Start preparation</button>}</div></footer>
        </section>
      ) : (
        <PreprodDepartmentBoard studio={studio} department={selectedDepartment} manager={managerProfile} operational={departmentOperational} projects={departmentProjects} formatLevel={formatLevel} onDismissManager={() => onFireManager(selectedDepartment.departmentId)} onHireManager={onOpenHireManager} onAction={onDepartmentAction} onDetails={onOpenProjectDetails} onLaunch={onOpenPreparation}/>

      )}



      <PersonnelPickerDialog key={pickerTarget ? targetKey(pickerTarget) : 'crew'}
        open={pickerOpen} onOpenChange={setPickerOpen}
        profession={pickerTarget === 'producer' ? 'a producer' : pickerTarget === 'director' ? 'a director' : pickerTarget === 'dop' ? 'a cinematographer' : 'an actor'}
        status={pickerTarget === 'producer' ? producerHireIssue(studio, [...ownedPeople, ...marketPeople]) : undefined}
        description={`Film: ${launchScriptTitle}. Choose an employee for this role.`}
        owned={ownedPeople.filter(matchesPickerRole)} market={marketPeople.filter(matchesPickerRole)}
        footer={hasCurrentSelection && <button onClick={clearPickerSelection}>Clear selection</button>}
        action={(person, mode) => ({
          label: mode === 'market' ? `Hire and assign ${person.name}` : `Assign ${person.name}`,
          disabled: !pickerOptions.some(option => option.id === person.id) || (pickerTarget === 'producer' && mode === 'market' && Boolean(producerHireIssue(studio, [...ownedPeople, ...marketPeople]))),
          note: !pickerOptions.some(option => option.id === person.id) ? 'Already assigned or unavailable for this role.' : mode === 'market' ? 'Daily salary starts immediately.' : 'Available for this role.',
          onClick: () => {
            if (!pickerTarget) return;
            const issue = rejectionFor(person.id, pickerTarget);
            if (issue) throw new Error(issue);
            if (mode === 'market') {
              if (!onHireCrew({role: typeof pickerTarget === 'string' ? pickerTarget : 'actor', staffId: person.id, years: person.contractYears})) throw new Error('This candidate is no longer available.');
              commitSelection(person.id, pickerTarget);
            } else applyPickerSelection(person.id);
          }
        })}/>

    </>
  );
}
