import { StaffVacancyCard } from './common/StaffVacancyCard';
import { BuildingUpgradeControl } from '../runtime/BuildingUpgradeControl';
import { writerHireIssue, buildingConstruction } from '@/domain/buildings';
import { useState } from 'react';
import { automaticWriters } from '@/domain/automaticWriting';
import { useStudioStore } from '@/store/useStudioStore';
import type { ManagerProfile, ScriptDraft, StaffRef } from '@/domain/uiTypes';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';
import './script-department-board.css';

interface Props {
  manager: ManagerProfile | null;
  writers: StaffRef[]; writing: ScriptDraft[]; selectedWriterId?: string;
  onDismissManager: () => void; onHireManager: () => void;
  onHireWriter: () => void; onFireWriter: (id: string) => void; onChooseWriter: (id: string) => void;
  note?: string; feedback?: string; showUpgrade?: boolean;
}

/** Shared personnel hand above the writing desk and its creation workspace. */
export function ScriptStaffStrip(props: Props) {
  const underConstruction = useStudioStore(state => Boolean(buildingConstruction(state.ui, 'script')));
  const hireIssue = useStudioStore(state => writerHireIssue(state.ui));
  const inspect = usePersonnelInspector();
  const [actionError, setActionError] = useState('');
  const continuous = useStudioStore(state => automaticWriters(state.ui));
  const busy = new Map(props.writing.filter(script => script.scriptWriterId).map(script => [script.scriptWriterId!, script]));
  return <div className="sw-staff-strip">
    <DepartmentBoardHeader actionsBesideManager title="The writing department" manager={props.manager} onDismissManager={props.onDismissManager} onHireManager={props.onHireManager}>{null}</DepartmentBoardHeader>
    <aside className="sw-staff-writers" aria-label="Screenwriters"><div className="sw-staff-hand"><div className="sw-writer-deck">
      {props.writers.map(writer => {
        const assignment = busy.get(writer.id);
        const task = continuous.find(a => a.writerId === writer.id);
        const activity = assignment ? `Writing: ${assignment.title}` : task ? (task.issue ? 'Writing paused' : task.projectId ? 'Awaiting your decision' : 'Preparing next story') : props.selectedWriterId === writer.id ? 'Selected for this draft' : 'Available';
        return <div key={writer.id} data-writer-id={writer.id}><PersonnelActionCard person={writer} role="Screenwriter" compact activity={activity}
          dragData={!assignment && !task ? {type:'application/x-moviestudio-writer',value:writer.id} : undefined}
          onSelectShortcut={() => props.onChooseWriter(writer.id)} reverseInfo={task ? <span title={task.issue ?? 'Stopping discards the unfinished screenplay. Salaries and upkeep already paid remain spent.'}>{task.issue ? (task.issue.includes('manager') ? 'Manager required' : 'Check story cards') : 'Continuous writing'}</span> : activity}
          actions={[
            ...(task ? [{id:'stop',label:'Stop continuous writing',destructive:true,onSelect:() => useStudioStore.getState().stopAutomaticWriting(writer.id)}] : !assignment ? [{id:'continuous',label:'Start continuous writing',disabled:underConstruction,onSelect:() => setActionError(useStudioStore.getState().assignAutomaticWriter(writer.id) ?? '')}] : []),
            ...(task?.issue ? [{id:'retry',label:'Retry writing',onSelect:() => useStudioStore.getState().resumeAutomaticWriting(writer.id)}] : []),
            {id:'details',label:'View details',onSelect:() => inspect(writer.id)},
            ...(!task?.issue ? [{id:'dismiss',label:'Dismiss writer',destructive:true,onSelect:() => props.onFireWriter(writer.id)}] : [])
          ]}/></div>;
      })}
      {!hireIssue && <StaffVacancyCard className="sw-hire-writer-card" label="Hire writer" aria-label="Hire another writer" disabled={Boolean(hireIssue)} title={hireIssue ?? undefined} aria-haspopup="dialog" onClick={props.onHireWriter}/>}
    </div></div>{props.note && <p className="sw-staff-note">{props.note}</p>}<p className="sw-feedback" role="status">{actionError || props.feedback}</p></aside>
    {props.showUpgrade !== false && <BuildingUpgradeControl id="script"/>}
  </div>;
}
