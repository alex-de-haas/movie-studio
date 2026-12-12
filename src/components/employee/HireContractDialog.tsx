import { useRef, useState } from 'react';
import type { StaffRef } from '@/domain/uiTypes';
import { contractDailySalary, type ContractYears } from '@/domain/employmentContracts';
import { managerContractEnd } from '@/domain/managerContracts';
import { useStudioStore } from '@/store/useStudioStore';
import { getEmployeeTraitDefinition, getEmployeeTraitTooltip } from '@/domain/employeeTraits';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PersonnelArtCard } from './PersonnelArtCard';
import { money } from '@/lib/format';

interface Props {
  person: StaffRef;
  available: boolean;
  onClose: () => void;
  onHire: (years: ContractYears) => void;
}

/** Review a single candidate before any employment or assignment mutation. */
export function HireContractDialog({person, available, onClose, onHire}: Props) {
  const date = useStudioStore(state => state.ui.topBar.currentDate);
  const [years, setYears] = useState<ContractYears>(1);
  const [error, setError] = useState('');
  const submitted = useRef(false);
  const origin = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const salary = contractDailySalary(person.level, years);
  const base = contractDailySalary(person.level, 1);
  return <Dialog open onOpenChange={open => {if (!open) onClose();}}>
    <DialogContent className="hire-contract-dialog" onCloseAutoFocus={event => {
      event.preventDefault();
      if (origin.current?.isConnected) origin.current.focus({preventScroll:true});
    }}>
      <DialogHeader><p className="personnel-picker-source">Employment offer</p><DialogTitle>Hire {person.name}</DialogTitle><DialogDescription>Review this employee and choose the contract before confirming the hire.</DialogDescription></DialogHeader>
      <div className="hire-contract-body">
        <div className="hire-contract-portrait"><PersonnelArtCard person={{...person,dailyCost:salary}} role={person.role} showExperience/></div>
        <div className="hire-contract-terms">
          <label className="personnel-contract-term">Contract length<select aria-label="Contract length" value={years} onChange={event => setYears(Number(event.target.value) as ContractYears)}>{[1,2,3,4,5].map(term => <option key={term} value={term}>{term} {term === 1 ? 'year · base salary' : `years · +${(term - 1) * 5}% salary`}</option>)}</select></label>
          <dl className="employment-contract-quote"><div><dt>Base daily salary</dt><dd>{money(base)}</dd></div><div><dt>Term premium</dt><dd>+{(years - 1) * 5}%</dd></div><div className="hire-contract-total"><dt>Agreed daily salary</dt><dd aria-live="polite">{money(salary)}</dd></div><div><dt>Contract ends</dt><dd>{managerContractEnd(date,years)}</dd></div></dl>
          <p>Salary starts after confirmation, including time in reserve. The daily rate stays fixed until renewal.</p>
          {person.traits?.length ? <div className="hire-contract-traits"><h3>Traits and effects</h3>{person.traits.map(trait => <p key={trait.id}><strong>{getEmployeeTraitDefinition(trait.id)?.label ?? trait.id}</strong><br/>{getEmployeeTraitTooltip(trait)}</p>)}</div> : null}
        </div>
      </div>
      {!available && <p role="alert">This candidate or assignment is no longer available. Return to the list to choose another employee.</p>}
      {error && <p role="alert">{error}</p>}
      <footer className="hire-contract-actions"><button type="button" onClick={onClose}>Back to candidates</button><button type="button" className="sw-primary" disabled={!available} onClick={() => {
        if (submitted.current) return;
        submitted.current = true;
        try {setError('');onHire(years);onClose();}
        catch (reason) {submitted.current = false;setError(reason instanceof Error ? reason.message : 'Unable to hire this employee.');}
      }}>Confirm hire · {money(salary)} / day</button></footer>
    </DialogContent>
  </Dialog>;
}
