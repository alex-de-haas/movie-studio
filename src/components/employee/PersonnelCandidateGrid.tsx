import type { StaffRef } from '@/domain/uiTypes';
import { PersonnelActionCard } from './PersonnelActionCard';
import { usePersonnelInspector } from './PersonnelInspector';
import type { ReactNode } from 'react';

interface Props {
  people: StaffRef[];
  action: (person: StaffRef) => { label: string; disabled?: boolean; note?: string; activity?: string; onClick: () => void };
  children?: ReactNode;
}

export function PersonnelCandidateGrid({people, action, children}: Props) {
  const inspect = usePersonnelInspector();
  return <div className="employee-gallery-grid sr-hire-cards">{people.map(person => {
    const choice = action(person);
    return <article className="employee-gallery-entry" key={person.id} data-hire-id={person.id}>
      <PersonnelActionCard person={person} role={person.role} compact={false} activity={choice.activity} reverseInfo={choice.note ?? person.role} actions={[
        {id:'details',label:'View details',onSelect:() => inspect(person.id)},
        {id:'context',label:choice.label,disabled:choice.disabled,onSelect:choice.onClick},
      ]}/>
    </article>;
  })}{children}</div>;
}
