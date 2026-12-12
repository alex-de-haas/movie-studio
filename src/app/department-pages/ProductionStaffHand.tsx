import { useStudioStore } from '@/store/useStudioStore';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { personnelActivity } from '@/domain/personnelActivity';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { navigateConnected } from '@/app/runtime/navigation';

export function ProductionStaffHand() {
  const ui=useStudioStore(state=>state.ui);
  const people=useStudioStore(state=>state.employeeMarket);
  const inspect=usePersonnelInspector();
  const crew=people.filter(p=>p.studioId==='player'&&['director','operator','actor'].includes(p.roleKind));
  return <aside className="sw-staff-writers" aria-label="Production crew"><div className="sw-staff-hand"><div className="sw-writer-deck">{crew.map(person=>{const activity=personnelActivity(ui,person);return <div key={person.id}><PersonnelActionCard person={{...person,age:calculateAgeAtDate(ui.topBar.currentDate,person.birthDate)}} role={person.role} compact activity={activity.label} reverseInfo={activity.label} actions={[
    {id:'details',label:'View details',onSelect:()=>inspect(person.id)},
    ...(activity.projectId?[{id:'film',label:'View film',onSelect:()=>navigateConnected(`/film/${encodeURIComponent(activity.projectId!)}`)}]:[])
  ]}/></div>;})}</div></div>{!crew.length&&<p className="sw-staff-note">No production crew hired yet.</p>}<button className="sw-text-button" onClick={()=>navigateConnected('/team')}>Manage cast & crew</button></aside>;
}
