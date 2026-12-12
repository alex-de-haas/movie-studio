import { StaffVacancyCard } from './StaffVacancyCard';
import { managerContractDaysLeft } from '@/domain/managerContracts';
import type { ReactNode } from 'react';
import type { ManagerProfile } from '@/domain/uiTypes';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { useStudioStore } from '@/store/useStudioStore';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import '../script-department-board.css';

interface Props {
  actionsBesideManager?: boolean;
  title: string; manager: ManagerProfile | null;
  onDismissManager: () => void; onHireManager: () => void; children: ReactNode;
}
export function DepartmentBoardHeader(props: Props) {
  const inspect = usePersonnelInspector();
  const date = useStudioStore(state => state.ui.topBar.currentDate);
  const contractDays = props.manager?.contractEndsOn ? managerContractDaysLeft(props.manager.contractEndsOn,date) : null;
  return (
    <header className={`sw-heading${props.actionsBesideManager ? ' sw-heading--actions-by-manager' : ''}`}>
      <div className="sw-manager-card">
        {props.manager ? <PersonnelActionCard key={props.manager.id} person={props.manager} role="Department manager" reverseInfo={<span className="manager-card-contract" title={props.manager.contractEndsOn ? `Contract ends ${props.manager.contractEndsOn}` : 'Contract end date is not recorded'}><span className="sr-only">Contract · </span>{contractDays === null ? 'Date unknown' : contractDays === 0 ? 'Expired' : `${contractDays.toLocaleString('en-US')} days left`}</span>} actions={[
          {id:'change',label:'Change',onSelect:props.onHireManager},
          {id:'reserve',label:'Unassign',onSelect:props.onDismissManager},
          {id:'dismiss',label:'Dismiss',destructive:true,onSelect:() => useStudioStore.getState().dismissManager(props.manager!.id)},
          {id:'inspect',label:'View details',onSelect:() => inspect(props.manager!.id)},
        ]}/> : <StaffVacancyCard className="sw-manager-vacancy" label="Assign manager" aria-haspopup="dialog" onClick={props.onHireManager}/>}
      </div>
      <div className={props.actionsBesideManager ? 'sr-only' : 'sw-department-identity'}>
        <h1 className={props.actionsBesideManager ? 'sr-only' : undefined}>{props.title}</h1>

      </div> <div className="sw-heading-actions">{props.children}</div></header>
  );
}
