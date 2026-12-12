import { useState } from 'react';
import { useStudioStore } from '@/store/useStudioStore';
import { contractDailySalary, contractRenewalDue, type ContractYears } from '@/domain/employmentContracts';
import { managerContractEnd } from '@/domain/managerContracts';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { money } from '@/lib/format';

export function EmploymentContractDialog({id, onClose}: {id: string; onClose: () => void}) {
  const person = useStudioStore(state => state.employeeMarket.find(p => p.id === id && p.studioId === 'player'));
  const date = useStudioStore(state => state.ui.topBar.currentDate);
  const [years, setYears] = useState<ContractYears>(1);
  const [error, setError] = useState('');
  if (!person) return null;
  const salary = contractDailySalary(person.level, years);
  return <Dialog open onOpenChange={open => {if (!open) onClose();}}><DialogContent className="employment-contract-dialog">
    <DialogHeader><DialogTitle>Renew {person.name}’s contract</DialogTitle><DialogDescription>The previous agreement has ended. Choose a new term at the employee’s current level.</DialogDescription></DialogHeader>
    <label className="personnel-contract-term">Contract length<select aria-label="Contract length" value={years} onChange={event => setYears(Number(event.target.value) as ContractYears)}>{[1,2,3,4,5].map(term => <option key={term} value={term}>{term} {term === 1 ? 'year · base salary' : `years · +${(term - 1) * 5}% salary`}</option>)}</select></label>
    <dl className="employment-contract-quote"><div><dt>Current daily rate</dt><dd>{money(person.dailyCost)}</dd></div><div><dt>New daily rate · Level {person.level.toFixed(1)}</dt><dd>{money(salary)}</dd></div><div><dt>New contract ends</dt><dd>{managerContractEnd(date,years)}</dd></div></dl>
    <p>The new rate starts today and stays fixed for the selected term. Until you renew, the employee continues at the previous rate.</p>
    {error && <p role="alert">{error}</p>}
    <button className="sw-primary" disabled={!contractRenewalDue(person,date)} onClick={() => {try {useStudioStore.getState().renewEmploymentContract(id,years);onClose();} catch (reason) {setError(reason instanceof Error ? reason.message : 'Unable to renew this contract.');}}}>Renew · {money(salary)} / day</button>
  </DialogContent></Dialog>;
}
