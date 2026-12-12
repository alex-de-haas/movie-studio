import { contractDailySalary, type ContractYears } from '@/domain/employmentContracts';
import { HireContractDialog } from './HireContractDialog';
import { useStudioStore } from '@/store/useStudioStore';
import { useState, type ReactNode } from 'react';
import type { StaffRef } from '@/domain/uiTypes';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PersonnelCandidateGrid } from './PersonnelCandidateGrid';
import '@/app/runtime/employee-gallery.css';
import '@/app/runtime/studio-roster.css';
import './personnel-picker.css';

export type PersonnelPickerMode = 'owned' | 'market';
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profession: string;
  description?: string;
  owned?: StaffRef[];
  market: StaffRef[];
  hireOnly?: boolean;
  status?: ReactNode;
  tools?: ReactNode;
  footer?: ReactNode;
  action: (person: StaffRef, mode: PersonnelPickerMode) => {
    label: string;
    disabled?: boolean;
    note?: string;
    activity?: string;
    onClick: () => void;
  };
}

/** One shell for assignment and recruitment; a closed picker starts fresh next time. */
export function PersonnelPickerDialog(props: Props) {
  return <Dialog open={props.open} onOpenChange={props.onOpenChange}>
    {props.open && <PersonnelPickerContent {...props}/>}
  </Dialog>;
}

function PersonnelPickerContent({profession, description, owned = [], market, hireOnly, status, tools, footer, action}: Props) {
  const [mode, setMode] = useState<PersonnelPickerMode>(hireOnly || !owned.length ? 'market' : 'owned');
  const [offer, setOffer] = useState<StaffRef | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const people = mode === 'market' ? market.map(person => ({...person, contractYears: 1 as ContractYears, dailyCost: contractDailySalary(person.level, 1)})) : owned;
  const candidates = people.filter(person => person.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const changeMode = (next: PersonnelPickerMode) => { setMode(next); setQuery(''); setError(''); };
  const selected = offer ? market.find(person => person.id === offer.id) : undefined;
  return <><DialogContent className="sw-room sr-hire-dialog personnel-picker" onEscapeKeyDown={event => {
    if (event.target instanceof Element && event.target.closest('[data-card-reversible][data-flipped="true"]')) event.preventDefault();
  }}>
    <DialogHeader>
      <p className="personnel-picker-source">{mode === 'market' ? 'Labor market' : 'Your studio'}</p>
      <DialogTitle>{mode === 'market' ? 'Hire' : 'Choose'} {profession}</DialogTitle>
      <DialogDescription>{description ?? (mode === 'market' ? 'Choose an employee, then review their contract. Listed salaries are for a one-year term.' : 'Choose an employee for this assignment, or hire another person.')}</DialogDescription>
    </DialogHeader>
    <div className="personnel-picker-controls">
      {mode === 'market' && !hireOnly && owned.length > 0 && <button className="personnel-picker-back" onClick={() => changeMode('owned')}>Back to your employees</button>}
      {tools}
      <div className="sr-hire-tools"><label>Find an employee<input type="search" placeholder="Employee name" value={query} onChange={event => setQuery(event.target.value)}/></label><span role="status">{candidates.length} / {people.length}</span></div>
      {status && <div className="personnel-picker-status" role="status">{status}</div>}
      {error && <p role="alert">{error}</p>}
    </div>
    <div className="personnel-picker-gallery" key={mode}>
      <PersonnelCandidateGrid people={candidates} action={person => {
        const choice = action(person, mode);
        return {...choice, onClick: () => {
          if (mode === 'market') {setOffer(person);return;}
          try { setError(''); choice.onClick(); }
          catch (reason) { setError(reason instanceof Error ? reason.message : 'This employee is no longer available.'); }
        }};
      }}>
        {mode === 'owned' && <button className="personnel-picker-hire" onClick={() => changeMode('market')}><span aria-hidden="true">＋</span>Hire another employee</button>}
      </PersonnelCandidateGrid>
      {!candidates.length && <p className="sr-hire-empty">{query ? 'No employees match this search.' : mode === 'market' ? 'No matching employees are available on the labor market.' : 'No matching employees are available in your studio.'}</p>}
    </div>
    {footer && <div className="personnel-picker-footer">{footer}</div>}
  </DialogContent>
    {offer && <HireContractDialog key={offer.id} person={selected ?? offer} available={Boolean(selected && !action(selected,'market').disabled)} onClose={() => setOffer(null)} onHire={years => {
      const current = useStudioStore.getState().employeeMarket.find(person => person.id === offer.id && person.studioId === null);
      if (!selected || !current) throw new Error('This employee is no longer available on the labor market.');
      const choice = action({...selected, ...current, contractYears:years, dailyCost:contractDailySalary(current.level,years)},'market');
      if (choice.disabled) throw new Error(choice.note ?? 'This employee cannot be hired for this assignment.');
      choice.onClick();
    }}/>}
  </>;
}
