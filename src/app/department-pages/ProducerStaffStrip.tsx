import { StaffVacancyCard } from './common/StaffVacancyCard';
import { useState } from 'react';
import type { ManagerProfile } from '@/domain/uiTypes';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { producerCapacity, producerHireIssue, studioProducers } from '@/domain/producerEmployment';
import { useStudioStore } from '@/store/useStudioStore';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';

interface Props {
  manager: ManagerProfile | null;
  onDismissManager: () => void;
  onHireManager: () => void;
  onDetails?: (id: string) => void;
}

export function ProducerStaffStrip(props: Props) {
  const ui = useStudioStore(state => state.ui);
  const people = useStudioStore(state => state.employeeMarket);
  const inspect = usePersonnelInspector();
  const [hireOpen, setHireOpen] = useState(false);
  const producers = studioProducers(people);
  const issue = producerHireIssue(ui, people);
  const withAge = (person: typeof people[number]) => ({...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate)});
  return <div className="sw-staff-strip">
    <DepartmentBoardHeader actionsBesideManager title="The pre-production department" manager={props.manager} onDismissManager={props.onDismissManager} onHireManager={props.onHireManager}>{null}</DepartmentBoardHeader>
    <aside className="sw-staff-writers" aria-label="Producers"><div className="sw-staff-hand"><div className="sw-writer-deck">
      {producers.map(producer => {
        const film = ui.timeline.find(project => project.stage !== 'script' && project.team.producerId === producer.id);
        const draft = ui.timeline.find(project => project.stage === 'script' && project.preparationDraft?.producerId === producer.id);
        const assignment = film ?? draft;
        const activity = film ? `${film.stage === 'preprod' ? 'Preparing' : 'Film'}: ${film.title}` : draft ? `Planning: ${draft.title}` : 'Available';
        return <div key={producer.id} data-producer-id={producer.id}><PersonnelActionCard person={withAge(producer)} role="Producer" compact activity={activity} reverseInfo={activity} actions={[
          {id:'details', label:'View details', onSelect:() => inspect(producer.id)},
          ...(assignment && props.onDetails ? [{id:'film', label:'View film', onSelect:() => props.onDetails?.(assignment.projectId)}] : [])
        ]}/></div>;
      })}
      {!issue && <StaffVacancyCard className="sw-hire-writer-card" label="Hire producer" aria-label="Hire another producer" disabled={Boolean(issue)} title={issue ?? undefined} aria-haspopup="dialog" onClick={() => setHireOpen(true)}/>}
    </div></div></aside>
    <PersonnelPickerDialog open={hireOpen} onOpenChange={setHireOpen} profession="a producer" hireOnly
      market={people.filter(person => person.roleKind === 'producer' && person.studioId === null).map(withAge)}
      status={`${producers.length}/${producerCapacity(ui)} producers · ${issue ?? 'Space available'}`}
      action={person => ({label:`Hire ${person.name}`, disabled:Boolean(issue), note:'Joins pre-production. Daily salary starts immediately.', onClick:() => {useStudioStore.getState().hireProducer(person.id, person.contractYears);setHireOpen(false);}})}/>
  </div>;
}
