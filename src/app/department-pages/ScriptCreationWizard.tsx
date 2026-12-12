import { estimateMinimumWritingCost } from '@/domain/scriptWritingCosts';
import { automaticWriters } from '@/domain/automaticWriting';
import { useRef, useState, type ReactNode } from 'react';
import type { ManagerProfile, ScriptDraft, StaffRef } from '@/domain/uiTypes';
import { useStudioStore } from '@/store/useStudioStore';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { writerCapacity, writerHireIssue } from '@/domain/buildings';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { ControlTooltip } from '@/components/ui/control-tooltip';
import { Dices, X } from 'lucide-react';
import { ScriptStaffStrip } from './ScriptStaffStrip';
import { money } from '@/lib/format';
import noirArt from '../../../docs/design/assets/genre-noir.png';
import dramaArt from '../../../docs/design/assets/genre-drama.png';
import westernArt from '../../../docs/design/assets/genre-western.png';
import './script-creation-wizard.css';

interface Props {
  manager: ManagerProfile | null; writing: ScriptDraft[];
  onDismissManager: () => void; onHireManager: () => void;
  title: string; genre: string; rating: string;
  writers: StaffRef[]; busyWriterIds: Set<string>; writerId: string;
  setTitle: (value: string) => void; setGenre: (value: string) => void; setWriter: (id: string) => void;
  onGenerateTitle: () => void; onGenerateTags: () => void; onHireWriter: () => void; onFireWriter: (id: string) => void;
  onCancel: () => void; onCreate: () => void;
  tags: ReactNode; forecastDetails: ReactNode;
  storyComplete: boolean; error: string; operational: boolean;
  forecast: { days: number; boxOfficePotential: number; artisticValue: number };
  balance: number;
}
const steps = ['Title & writer', 'Story cards', 'Forecast'];
const genres = [{name:'Noir',art:noirArt},{name:'Drama',art:dramaArt},{name:'Western',art:westernArt}];
const dragType = 'application/x-moviestudio-writer';

export function ScriptCreationWizard(props: Props) {
  const minimumCost = useStudioStore(state => estimateMinimumWritingCost(state.ui, props.writerId, props.forecast.days));
  const inspect = usePersonnelInspector();
  const [step, setStep] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const writer = props.writers.find(p => p.id === props.writerId);
  const writerReady = Boolean(writer && !props.busyWriterIds.has(writer.id));
  const basicsReady = Boolean(props.title.trim() && writerReady);
  const ui = useStudioStore(state => state.ui);
  const records = useStudioStore(state => state.employeeMarket);
  const market = records.filter(person => person.roleKind === 'screenwriter' && person.studioId === null).map(person => ({...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate)}));
  const choose = (id: string) => {
    const { ui } = useStudioStore.getState();
    const employed = ui.departments.find(d => d.departmentId === 'script')?.staff.some(p => p.id === id);
    const busy = automaticWriters(ui).some(a => a.writerId === id) || ui.timeline.some(p => p.stage === 'script' && p.scriptStatus === 'in_progress' && p.scriptWriterId === id);
    if (!employed || busy) { setFeedback('This writer is no longer available. Choose another card.'); return; }
    props.setWriter(id); setFeedback(''); setPickerOpen(false);
  };
  const go = (next: number) => {
    setStep(next); setFeedback('');
    requestAnimationFrame(() => { workspace.current?.scrollTo({ top: 0 }); heading.current?.focus({ preventScroll: true }); });
  };
  return <section className="scw scw-desk sw-room" aria-label="Screenplay creation wizard">
    <ScriptStaffStrip manager={props.manager} writers={props.writers} writing={props.writing} selectedWriterId={props.writerId}
      onDismissManager={props.onDismissManager} onHireManager={props.onHireManager} onHireWriter={props.onHireWriter} onFireWriter={props.onFireWriter} onChooseWriter={choose}/>
    <nav className="scw-steps" aria-label="Screenplay creation steps">{steps.map((label, index) => <button key={label} aria-current={index === step ? 'step' : undefined} disabled={index > 0 && (!basicsReady || (index > 1 && !props.storyComplete))} onClick={() => go(index)}><span>{index + 1}</span>{label}</button>)}<ControlTooltip text="Back to department"><button className="scw-close" aria-label="Back to department" onClick={props.onCancel}><X size={18}/></button></ControlTooltip></nav>
    <main className="scw-workspace"><h1 className="sr-only">Create a screenplay</h1><h2 className="sr-only" tabIndex={-1} ref={heading}>{steps[step]}</h2>
      <div className="scw-desk-layout"><div className="scw-draft-content" ref={workspace}>
        {step === 0 && <><label className="sr-only" htmlFor="script-title">Working title</label><div className="scw-title-input"><input id="script-title" value={props.title} onChange={event => props.setTitle(event.target.value)} placeholder="Screenplay title"/><ControlTooltip text="Generate a title"><button className="scw-button scw-title-dice" aria-label="Generate a title" onClick={props.onGenerateTitle}><Dices size={21} aria-hidden="true"/></button></ControlTooltip></div>
          <fieldset className="scw-genres"><legend className="sr-only">Genre</legend><div>{genres.map(genre => <label key={genre.name} className="scw-genre-button" data-selected={props.genre === genre.name}>
            <input type="radio" aria-label={genre.name} name="screenplay-genre" value={genre.name} checked={props.genre === genre.name} onChange={() => props.setGenre(genre.name)}/><img src={genre.art} alt="" draggable={false}/><span>{genre.name}</span>
          </label>)}</div></fieldset></>}
        {step === 1 && <><div className="scw-tags-heading"><button className="scw-button scw-primary" disabled={!writerReady} onClick={props.onGenerateTags} title="Replace the current story cards using the selected writer's level.">Auto-select tags</button></div><div className="scw-tags">{props.tags}</div></>}
        {step === 2 && <div className="scw-forecast-details">{props.forecastDetails}</div>}
      </div><aside className="scw-author" aria-label="Screenplay summary">
        <div className="scw-draft-summary"><strong>{props.title || 'Untitled screenplay'}</strong><span>{props.genre} · <output aria-label="Age rating">{props.rating}</output></span></div>
        <div className="scw-forecast" aria-label="Live screenplay forecast" aria-live="polite" aria-atomic="true">
          <div><span>Writing time</span><strong data-testid="wizard-days">{props.forecast.days} days</strong></div>
          <div><span>Writing cost</span><strong className="scw-cost-estimate" data-testid="wizard-cost">{minimumCost === null ? '—' : `From ${money(minimumCost)}`}</strong></div>
          <div><span>Box-office potential</span><strong data-testid="wizard-box-office">{props.forecast.boxOfficePotential} / 100</strong></div>
          <div><span>Artistic value</span><strong data-testid="wizard-artistic">{props.forecast.artisticValue} / 100</strong></div>
        </div>
        <p className="scw-forecast-note" title="Minimum at current rates: writing days × (writer salary + manager salary and building upkeep divided by all employed screenwriters). Assumes all writers are busy. Idle colleagues, delays and staff or pay changes affect the final cost. Salaries and upkeep are paid daily; starting a script is free.">Paid daily · no upfront charge</p>
        <div className="scw-writer-drop" onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) { event.preventDefault(); event.dataTransfer.dropEffect='copy'; } }} onDrop={event => { event.preventDefault(); choose(event.dataTransfer.getData(dragType)); }}>
          {writer ? <PersonnelActionCard key={writer.id} person={writer} role="Screenwriter" compact reverseInfo="Screenplay author" actions={[
            {id:'clear',label:'Clear writer',onSelect:() => { props.setWriter(''); go(0); }},
            {id:'details',label:'View details',onSelect:() => inspect(writer.id)}
          ]}/> : <button className="scw-writer-slot is-empty" aria-label="Choose screenplay writer" aria-haspopup="dialog" onClick={() => setPickerOpen(true)}><span><b aria-hidden="true">＋</b>Choose writer</span></button>}
        </div>
      </aside></div>
      <div className="scw-messages" role="status">{feedback && <p>{feedback}</p>}{!writerReady && props.writerId && <p className="scw-error">The selected writer is unavailable. Choose another writer.</p>}{!props.operational && <p className="scw-error">The department needs a manager before writing can begin.</p>}{step > 0 && !props.storyComplete && <p>Complete the story core: protagonist, setting, finale and opposition.</p>}{props.error && <p className="scw-error">{props.error}</p>}</div>
    </main>
    <footer className="scw-footer"><span>{step === 2 ? `Studio funds ${money(props.balance)}` : ''}</span><div>{step > 0 && <button className="scw-button" onClick={() => go(step-1)}>Previous step</button>}{step < 2 ? <button className="scw-button scw-primary" disabled={!basicsReady || (step === 1 && !props.storyComplete)} onClick={() => go(step+1)}>{step === 0 ? 'Next: story cards' : 'Next: forecast'}</button> : <button className="scw-button scw-primary" disabled={!basicsReady || !props.storyComplete || !props.operational} onClick={props.onCreate}>Start writing</button>}</div></footer>
    <PersonnelPickerDialog open={pickerOpen} onOpenChange={setPickerOpen} profession="a screenwriter"
      owned={props.writers} market={market}
      status={`${props.writers.length}/${writerCapacity(ui)} writers · ${writerHireIssue(ui) ?? 'Space available'}`}
      action={(person, mode) => ({label: mode === 'market' ? `Hire and assign ${person.name}` : `Assign ${person.name}`,
        disabled: mode === 'market' ? Boolean(writerHireIssue(ui)) : props.busyWriterIds.has(person.id),
        note: mode === 'market' ? 'Daily salary starts immediately.' : props.busyWriterIds.has(person.id) ? 'Busy writing another screenplay.' : 'Available for this draft.',
        onClick: () => {if(mode === 'market') useStudioStore.getState().hireScriptWriter({writer: person});choose(person.id);}
      })}/>

  </section>;
}
