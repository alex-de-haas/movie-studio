import { navigateConnected } from '../runtime/navigation';
import { recordedWritingCost } from '@/domain/scriptWritingCosts';
import { automaticWriters } from '@/domain/automaticWriting';
import { ContinuousWritingMark } from './ContinuousWritingMark';
import { ScriptStaffStrip } from './ScriptStaffStrip';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { useEffect, useState } from 'react';
import type { DepartmentAction, ManagerProfile, ScriptDraft, StaffRef } from '@/domain/uiTypes';
import { getScriptTagCatalog, getScriptTagInfo } from '@/domain/scriptTags';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { ArchivedScreenplayCard } from './ArchivedScreenplayCard';
import { money } from '@/lib/format';
import { useStudioStore } from '@/store/useStudioStore';
import { usePersistence } from '@/persistence/runtime';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { BuildingUpgradeControl } from '../runtime/BuildingUpgradeControl';
import { Archive, Layers } from 'lucide-react';
import './script-department-board.css';

interface Props {
  writing: ScriptDraft[]; ready: ScriptDraft[]; writers: StaffRef[];
  operational: boolean;
  actions: DepartmentAction[]; onAction: (action: DepartmentAction) => void;
  manager: ManagerProfile | null;
  onDismissManager: () => void; onHireManager: () => void;
  onHire: () => void; onFire: (id: string) => void;
  onDetails: (id: string) => void; onWriterDialog: (id: string) => void;
  onLaunch: (id: string) => void; onSell: (id: string) => void;
  catalog: ReturnType<typeof getScriptTagCatalog>;
  qualityLabel: (value: number) => string;
}
const dragType = 'application/x-moviestudio-writer';
export function ScriptDepartmentBoard(props: Props) {
  const { writing, ready, writers } = props;
  const people = useStudioStore(state => state.employeeMarket);
  const continuous = useStudioStore(state => automaticWriters(state.ui));
  const [panel, setPanel] = useState<'ready' | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const inspect = usePersonnelInspector();
  const campaign = usePersistence(state => state.workspace?.activeCampaignId);
  useEffect(() => { setTarget(null); setMessage(''); setPanel(null); }, [campaign]);
  const activeTarget = writing.find(script => script.scriptId === target);
  const busy = new Map(writing.filter(s => s.scriptWriterId).map(s => [s.scriptWriterId!, s]));
  const assign = (scriptId: string, writerId: string) => {
    // Validate again on drop: dataTransfer content and stale selections are not trusted.
    const state = useStudioStore.getState();
    const script = state.ui.timeline.find(p => p.scriptId === scriptId && p.stage === 'script' && p.scriptStatus === 'in_progress');
    const writer = state.ui.departments.find(d => d.departmentId === 'script')?.staff.find(p => p.id === writerId);
    if (automaticWriters(state.ui).some(a => a.writerId === writerId)) { setMessage('Remove this writer from continuous writing first.'); return; }
    if (!script || !writer) { setMessage('This screenplay or writer is no longer available.'); return; }
    const conflict = state.ui.timeline.find(p => p.stage === 'script' && p.scriptStatus === 'in_progress' && p.scriptId !== scriptId && p.scriptWriterId === writerId);
    if (conflict) { setMessage(`${writer.name} is already writing ${conflict.title}.`); return; }
    state.assignScriptWriter({ scriptId, writerId });
    setTarget(null); setMessage(`${writer.name} is now writing ${script.title}.`);
  };
  return <section className="sw-room" aria-label="Writing department">
    <div className="studio-department-toolbar"><button className="studio-new-screenplay" disabled={!props.operational || !props.actions.some(a => a.id === 'write-script' && a.enabled)} onClick={() => { const action=props.actions.find(a=>a.id==='write-script'); if(action)props.onAction(action); }}>Write new screenplay</button><div className="sw-table-utilities"><button aria-haspopup="dialog" onClick={() => setPanel('ready')}><Archive size={15} aria-hidden="true"/>Screenplay archive <span className="sw-action-count">{ready.length}</span></button><button onClick={() => navigateConnected('/collection?category=story')}><Layers size={15} aria-hidden="true"/>Story cards <span className="sw-action-count">{props.catalog.length}</span></button>{props.actions.filter(a => a.id === 'buy-script').map(action => <button className="sw-primary" key={action.id} disabled={!action.enabled || !props.operational} onClick={() => props.onAction(action)}>{action.id === 'write-script' ? 'New screenplay' : action.id === 'buy-script' ? 'Buy a screenplay' : action.label}</button>)}</div></div>
    <ScriptStaffStrip showUpgrade={false} manager={props.manager} writers={writers} writing={writing}
      onDismissManager={props.onDismissManager} onHireManager={props.onHireManager} onHireWriter={props.onHire} onFireWriter={props.onFire}
      onChooseWriter={writerId => { if (activeTarget) assign(activeTarget.scriptId,writerId); else setMessage('Select a manuscript writer slot first.'); }}
      note={activeTarget ? `Assign a voice to “${activeTarget.title}”.` : undefined} feedback={message}/>


    <div className="sw-layout sw-layout--full-table"><div className="sw-table">
      <><div className="sw-section-title"><BuildingUpgradeControl id="script"/><span>{writing.length} in progress · {writers.filter(w => !busy.has(w.id) && !continuous.some(a => a.writerId === w.id)).length} writers free</span></div><div className="sw-manuscripts">{writing.map(script => {
        const writer = writers.find(w => w.id === script.scriptWriterId);
        const task = continuous.find(a => a.writerId === writer?.id);
        const progress = script.writeDaysTotal > 0 ? Math.max(0, Math.min(100, Math.round((1-script.writeDaysLeft/script.writeDaysTotal)*100))) : 0;
        return <article className={`sw-manuscript ${writer ? 'has-writer' : ''} ${activeTarget?.scriptId === script.scriptId ? 'is-selected' : ''}`} key={script.scriptId} data-script-id={script.scriptId}>
          <div className="sw-paper"><span className="sw-paper-meta">{script.genre} · {script.ageRating}{script.scriptOrigin === 'automatic' && <ContinuousWritingMark label="Automatically generated screenplay"/>}</span><button className="sw-title" onClick={() => props.onDetails(script.scriptId)}>{script.title}</button><div className="sw-story-notes">{[script.requiredTags.protagonist,script.requiredTags.coreConflict,script.requiredTags.setting].filter(Boolean).map((id,index) => <span key={`${index}-${id}`}>{getScriptTagInfo(id).label}</span>)}</div><div className="sw-writing-progress"><span>{writer ? `${script.writeDaysLeft} days left` : 'Waiting for a writer'}<b>{progress}%</b></span><progress aria-label={`Writing progress for ${script.title}`} value={progress} max={100}/><small>Spent so far {money(recordedWritingCost(script))}</small></div><button className="sw-text-button" onClick={() => props.onDetails(script.scriptId)}>Read screenplay details</button></div>
          <div className="sw-assignment" onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) { event.preventDefault(); event.dataTransfer.dropEffect='copy'; } }} onDrop={event => { event.preventDefault(); assign(script.scriptId,event.dataTransfer.getData(dragType)); }}>
            {writer ? <PersonnelActionCard key={writer.id} person={writer} role="Screenwriter" compact reverseInfo={task ? <span title="Stopping discards the unfinished screenplay without a refund.">Continuous writing</span> : `Writing: ${script.title}`} actions={[
              {id:'details',label:'View details',onSelect:() => inspect(writer.id)},
              task ? {id:'stop',label:'Stop continuous writing',destructive:true,onSelect:() => useStudioStore.getState().stopAutomaticWriting(task.writerId)} : {id:'change',label:'Change / unassign',onSelect:() => props.onWriterDialog(script.scriptId)}
            ]}/> : <button className="sw-writer-slot is-empty" aria-label={`Choose writer for ${script.title}`} aria-pressed={activeTarget?.scriptId === script.scriptId} aria-haspopup="dialog" onClick={() => { setTarget(script.scriptId); props.onWriterDialog(script.scriptId); }}><span><b>＋</b><small>Assign<br/>Screenwriter</small></span></button>}
          </div>
        </article>;
      })}</div></>


    </div></div>
    <Dialog open={panel === 'ready'} onOpenChange={open => { if(!open)setPanel(null); }}>
      <DialogContent className="sw-library-dialog sw-room sw-archive-dialog" onKeyDown={event => { if(event.key === 'Escape'){event.stopPropagation();setPanel(null);} }}>
        <DialogHeader><DialogTitle>Screenplay archive</DialogTitle><DialogDescription>Read a finished screenplay, sell it or prepare its first film.</DialogDescription></DialogHeader>
        <div><div className="sw-table">
      {panel === 'ready' && <><div className="sw-section-title"><h2>Ready for the screen</h2><span>{ready.length} completed screenplays</span></div><div className="sw-archive">{ready.map(script => <ArchivedScreenplayCard key={script.scriptId} script={script} author={people.find(person => person.id === (script.scriptAuthorId ?? script.scriptWriterId))?.name} qualityLabel={props.qualityLabel} onDetails={() => { setPanel(null); props.onDetails(script.scriptId); }} onLaunch={() => { setPanel(null); props.onLaunch(script.scriptId); }} onSell={() => props.onSell(script.scriptId)}/>)}</div>{!ready.length && <p className="sw-empty-message">Completed screenplays will appear here. Keep writing and advance the studio calendar.</p>}</>}
        </div></div>
      </DialogContent>
    </Dialog>
  </section>;
}
