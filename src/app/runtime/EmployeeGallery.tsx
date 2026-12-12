import { personnelDescriptions } from '@/components/employee/personnelDescriptions';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { useRef, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useStudioStore } from '@/store/useStudioStore';
import { employeeRemovalIssue } from '@/runtime/personnel';
import type { EmployeeMarketRecord } from '@/domain/employeeMarket';
import { PersonnelArtCard } from '@/components/employee/PersonnelArtCard';
import { Button } from '@/components/ui/button';
import './employee-gallery.css';


export function EmployeeGallery({ people, studioNames, onCreate, onEdit, mode = 'catalog' }: {
  mode?: 'catalog' | 'roster';
  people: (EmployeeMarketRecord & { age: number })[];
  studioNames: Record<string, string>;
  onCreate: () => void;
  onEdit: (id: string) => void;
}) {
  const inspect = usePersonnelInspector();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [removalId, setRemovalId] = useState<string | null>(null);
  const [removalError, setRemovalError] = useState('');
  const [notice, setNotice] = useState('');
  const removalOpener = useRef<HTMLButtonElement | null>(null);
  const galleryHeading = useRef<HTMLHeadingElement>(null);
  const ui = useStudioStore(state => state.ui);
  const removalPerson = people.find(person => person.id === removalId);
  const removalIssue = removalId ? employeeRemovalIssue(ui, removalPerson) : null;
  const remove = () => {
    if (!removalId) return;
    const issue = useStudioStore.getState().deleteEmployeeCard(removalId);
    if (issue) { setRemovalError(issue); return; }
    setNotice(`${removalPerson?.name ?? 'Employee card'} was deleted from this campaign's bank.`);
    setRemovalId(null);
  };
  const roles = [...new Map(people.map(person => [person.roleKind, person.role])).entries()];
  const visible = people.filter(person => (role === 'all' || person.roleKind === role) && `${person.name} ${person.role}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section className="employee-gallery" aria-label={mode==='roster'?'Studio employees':'Employee card bank'}>
    <header className="employee-gallery-heading"><div><h2 ref={galleryHeading} tabIndex={-1}>{mode==='roster'?'Your studio team':"The studio's faces"}</h2><p>{mode==='roster'?'Everyone currently employed by your studio. Open a card to inspect their work.':'The entire employee catalog. Open a card to inspect it, or use the pencil to edit.'}</p></div>{mode==='catalog'&&<Button onClick={onCreate}>Добавить сотрудника</Button>}</header>
    <div className="employee-gallery-tools"><label>Find a person<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name or profession" /></label><label>Profession<select aria-label="Profession" value={role} onChange={event => setRole(event.target.value)}><option value="all">All professions</option>{roles.map(([id,label]) => <option value={id} key={id}>{label}</option>)}</select></label><span role="status">{visible.length} / {people.length} cards</span></div>
    <p className="employee-gallery-note">Distinct demo faces assigned to the current cast. All names, contracts and characteristics come from this campaign.</p>
    {notice && <p className="employee-gallery-note" role="status">{notice}</p>}
    <div className="employee-gallery-grid">{visible.map(person => <article key={person.id} className="employee-gallery-entry" data-employee-id={person.id}>
      <button className="employee-gallery-card" onClick={() => inspect(person.id)} aria-label={`Inspect ${person.name}`}><PersonnelArtCard person={person} role={person.role} /></button>
      {mode==='catalog'&&<div className="employee-gallery-actions">
        <button aria-label={`Edit ${person.name}`} title="Edit employee" onClick={() => onEdit(person.id)}><Pencil size={16} aria-hidden /></button>
        <button aria-label={`Delete ${person.name}`} title="Delete employee card" onClick={event => { removalOpener.current = event.currentTarget; setRemovalError(''); setRemovalId(person.id); }}><Trash2 size={16} aria-hidden /></button>
      </div>}
      <p className="employee-gallery-description">{personnelDescriptions[person.roleKind]}</p><p className="employee-gallery-contract">{person.studioId ? studioNames[person.studioId] ?? person.studioId : 'Available on the labor market'}</p>
    </article>)}</div>
    {!visible.length && <div className="employee-gallery-empty"><p>{people.length ? 'No employees match these filters.' : 'The employee bank is empty.'}</p>{Boolean(people.length) && <Button variant="outline" onClick={() => { setQuery(''); setRole('all'); }}>Show all employees</Button>}</div>}
    <Dialog open={removalId !== null} onOpenChange={open => { if (!open) setRemovalId(null); }}>
      <DialogContent className="employee-removal-dialog" onCloseAutoFocus={event => { event.preventDefault(); (removalOpener.current?.isConnected ? removalOpener.current : galleryHeading.current)?.focus({ preventScroll: true }); }}>
        <DialogTitle>Delete employee card</DialogTitle>
        <DialogDescription>{removalIssue ?? 'Delete this unused card from the current campaign? This does not dismiss an employee. This action cannot be undone.'}</DialogDescription>
        {removalPerson && <div className="employee-removal-preview"><PersonnelArtCard person={removalPerson} role={removalPerson.role}/></div>}
        {removalError && <p role="alert">{removalError}</p>}
        <div className="employee-removal-buttons"><Button variant="outline" onClick={() => setRemovalId(null)}>Keep card</Button><Button variant="destructive" disabled={Boolean(removalIssue)} onClick={remove}>Delete card</Button></div>
      </DialogContent>
    </Dialog>
  </section>;
}
