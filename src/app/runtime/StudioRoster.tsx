import type { ContractYears } from '@/domain/employmentContracts';
import { personnelActivity } from '@/domain/personnelActivity';
import { contractRenewalDue } from '@/domain/employmentContracts';
import { EmploymentContractDialog } from '@/components/employee/EmploymentContractDialog';
import { buildingConstruction, writerCapacity, writerHireIssue } from '@/domain/buildings';
import { producerHireIssue } from '@/domain/producerEmployment';
import { navigateConnected } from './navigation';
import { useStudioStore } from '@/store/useStudioStore';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import { useState } from 'react';
import type { EmployeeMarketRecord, EmployeeRoleKind } from '@/domain/employeeMarket';
import type { StudioUiModel, StaffRef } from '@/domain/uiTypes';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { money } from '@/lib/format';
import './employee-gallery.css';
import '../department-pages/script-department-board.css';
import './studio-roster.css';

type CrewRole = 'producer' | 'director' | 'dop' | 'actor';
type HireRole = CrewRole | 'manager' | 'screenwriter' | 'composer' | 'editor';
const crewRoles: { id: HireRole; kind: EmployeeRoleKind; label: string }[] = [
  { id: 'manager', kind: 'manager', label: 'Managers' },
  { id: 'screenwriter', kind: 'screenwriter', label: 'Screenwriters' },
  { id: 'producer', kind: 'producer', label: 'Producers' },
  { id: 'director', kind: 'director', label: 'Directors' },
  { id: 'dop', kind: 'operator', label: 'Camera' },
  { id: 'actor', kind: 'actor', label: 'Actors' },
  { id: 'composer', kind: 'composer', label: 'Composers' },
  { id: 'editor', kind: 'editor', label: 'Editors' },
];
type Person = EmployeeMarketRecord & { age: number };
interface Props {
  people: Person[]; ui: StudioUiModel;
  onHireCrew: (payload: { role: CrewRole; staffId: string; years?: ContractYears }) => boolean;
  onProject: (id: string) => void;
}
export function StudioRoster({ people, ui, onHireCrew, onProject }: Props) {
  const inspect = usePersonnelInspector();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [departmentId, setDepartmentId] = useState('all');
  const [hireOpen, setHireOpen] = useState(false);
  const [hireRole, setHireRole] = useState<HireRole>('manager');
  const [renewId, setRenewId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const employed = people.filter(person => person.studioId === 'player');
  const departmentFor = (person: Person) => ui.departments.find(d => d.departmentId === personnelActivity(ui, person).departmentId);
  const professions = [...new Map(employed.map(person => [person.roleKind, person.role])).entries()];
  const matchesName = (person: Person, text: string) => `${person.name} ${person.role}`.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase());
  const visible = employed.filter(person => matchesName(person, query) && (role === 'all' || person.roleKind === role) && (departmentId === 'all' || (departmentFor(person)?.departmentId ?? 'none') === departmentId));
  const kind = crewRoles.find(item => item.id === hireRole)!.kind;
  const candidates = people.filter(person => person.studioId === null && person.roleKind === kind);
  const clearFilters = () => { setQuery(''); setRole('all'); setDepartmentId('all'); };
  const hiringIssue = (state: StudioUiModel, employees: EmployeeMarketRecord[]) => {
    if (hireRole === 'screenwriter') return writerHireIssue(state);
    if (hireRole === 'producer') return producerHireIssue(state, employees);
    if ((hireRole === 'editor' || hireRole === 'composer') && !state.departments.some(d => d.departmentId === 'post' && d.built !== false) && !buildingConstruction(state, 'post')) return 'Build the post-production department before hiring editors or composers.';
    return null;
  };
  const issue = hiringIssue(ui, people);
  const hireNote = hireRole === 'screenwriter' ? 'Joins the writing department. Daily salary starts immediately.'
    : hireRole === 'editor' || hireRole === 'composer' ? 'Joins the post-production department. Daily salary starts immediately.'
    : 'Daily salary starts immediately, including time in reserve.';
  const hire = (person: StaffRef) => {
    const state = useStudioStore.getState();
    const current = state.employeeMarket.find(candidate => candidate.id === person.id && candidate.studioId === null && candidate.roleKind === kind);
    if (!current) throw new Error('This candidate is no longer available. Choose another card.');
    const currentIssue = hiringIssue(state.ui, state.employeeMarket);
    if (currentIssue) throw new Error(currentIssue);
    const staff = {...current, age: person.age, contractYears: person.contractYears};
    if (hireRole === 'screenwriter') state.hireScriptWriter({ writer: staff });
    else if (hireRole === 'editor' || hireRole === 'composer') state.hirePostSpecialist({ specialist: staff });
    else if (!(hireRole === 'manager' ? state.hireManager(current.id, person.contractYears) : onHireCrew({ role: hireRole, staffId: current.id, years: person.contractYears }))) throw new Error('This candidate is no longer available. Choose another card.');
    clearFilters(); setHireOpen(false); setNotice(`${person.name} joined your studio.`);
  };
  const dismiss = (person: Person) => {
    const state = useStudioStore.getState();
    const current = state.employeeMarket.find(item => item.id === person.id && item.studioId === 'player');
    if (!current) return;
    if (current.roleKind === 'manager') state.dismissManager(current.id);
    else if (current.roleKind === 'screenwriter') state.fireScriptWriter({ writerId: current.id });
    else if (current.roleKind === 'editor' || current.roleKind === 'composer') state.firePostSpecialist({ staffId: current.id });
    setNotice(`${person.name} left your studio.`);
  };
  return <section className="sw-room sr-room" aria-label="Studio employees">
    <header className="sw-heading"><div className="sr-identity"><h1>Your studio team</h1><p>The people behind your films. Open a card to manage their work.</p></div><div className="sw-heading-actions"><button onClick={() => navigateConnected('/collection?category=people')}>Employee collection</button><button className="sw-primary" aria-haspopup="dialog" onClick={() => { setHireOpen(true); }}>Hire crew</button></div></header>
    <dl className="sr-summary"><div><dt>Studio employees</dt><dd>{employed.length}</dd></div><div><dt>Daily payroll</dt><dd>{money(employed.reduce((sum, person) => sum + person.dailyCost, 0))}<small> / day</small></dd></div><div><dt>Professions represented</dt><dd>{professions.length}</dd></div></dl>
    <div className="sw-table sr-table">
      <div className="sr-tools"><label>Find a person<input type="search" aria-label="Find a studio employee" placeholder="Name or profession" value={query} onChange={event => setQuery(event.target.value)}/></label><label>Profession<select aria-label="Profession" value={role} onChange={event => setRole(event.target.value)}><option value="all">All professions</option>{professions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><label>Department<select aria-label="Department" value={departmentId} onChange={event => setDepartmentId(event.target.value)}><option value="all">All departments</option>{ui.departments.map(department => <option key={department.departmentId} value={department.departmentId}>{department.name}</option>)}<option value="none">Not assigned</option></select></label><span role="status">{visible.length} / {employed.length} employees</span></div>
      {notice && <p className="sr-notice" role="status">{notice}</p>}
      {employed.some(person => contractRenewalDue(person,ui.topBar.currentDate)) && <p className="sr-notice" role="status">{employed.filter(person => contractRenewalDue(person,ui.topBar.currentDate)).length} {employed.filter(person => contractRenewalDue(person,ui.topBar.currentDate)).length === 1 ? 'contract needs' : 'contracts need'} renewal. Open an employee card to review the new terms.</p>}
      <div className="employee-gallery-grid sr-cards">{visible.map(person => {
        const department = departmentFor(person);
        const activity = personnelActivity(ui,person);
        const renewalDue = contractRenewalDue(person,ui.topBar.currentDate);
        return <article className="employee-gallery-entry sr-person" key={person.id} data-employee-id={person.id} data-idle={activity.idle}>
          <PersonnelActionCard person={person} role={person.role} compact={false} activity={activity.label} reverseInfo={<div className="sr-contract"><span>{activity.label}</span><span>{person.contractYears ?? 1}-year contract</span><span className={renewalDue ? 'sr-contract-due' : undefined}>{renewalDue ? 'Renewal due' : 'Contract ends'} · {person.contractEndsOn ?? 'Not recorded'}</span></div>} actions={[
            { id: 'details', label: 'View details', onSelect: () => inspect(person.id) },
            ...(activity.departmentId ? [{id:'department', label:'Open department', onSelect:() => navigateConnected(`/game/${activity.departmentId}`)}] : []),
            ...(activity.projectId ? [{id:'project', label:'Open film', onSelect:() => onProject(activity.projectId!)}] : []),
            ...(renewalDue ? [{id:'renew', label:'Renew contract', onSelect:() => setRenewId(person.id)}] : []),
            ...((person.roleKind === 'manager' || Boolean(department) && ['screenwriter', 'editor', 'composer'].includes(person.roleKind)) ? [{ id: 'dismiss', label: 'Dismiss employee', destructive: true, onSelect: () => dismiss(person) }] : [])
          ]}/>
        </article>;
      })}</div>
      {!visible.length && <div className="sr-empty"><h2>{employed.length ? 'No matching employees' : 'Build your studio team'}</h2><p>{employed.length ? 'Try another name, profession or department.' : 'Hire your first crew member to start building the team.'}</p>{employed.length > 0 && <button onClick={clearFilters}>Show all employees</button>}</div>}
    </div>
    {renewId && <EmploymentContractDialog key={renewId} id={renewId} onClose={() => setRenewId(null)}/>}
    <PersonnelPickerDialog key={hireRole} open={hireOpen} onOpenChange={setHireOpen} profession="crew" hireOnly market={candidates}
      tools={<div className="sr-role-buttons" aria-label="Crew profession">{crewRoles.map(item => <button key={item.id} aria-pressed={hireRole === item.id} onClick={() => setHireRole(item.id)}>{item.label}</button>)}</div>}
      status={hireRole === 'screenwriter' ? `${ui.departments.find(d => d.departmentId === 'script')?.staff.length ?? 0}/${writerCapacity(ui)} writers · ${issue ?? 'Space available'}` : issue}
      action={person => ({disabled: Boolean(issue), label: `Hire ${person.name}`, note: hireNote, onClick: () => hire(person)})}/>
  </section>;
}
