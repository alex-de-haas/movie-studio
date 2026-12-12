import { useEffect, useRef, useState } from 'react';
import { Building2, Layers, Search, Users } from 'lucide-react';
import type { EmployeeMarketRecord } from '@/domain/employeeMarket';
import { buildingDefinitions } from '@/domain/buildings';
import type { getScriptTagCatalog } from '@/domain/scriptTags';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { StorySelectionCard } from '@/components/story/StorySelectionCard';
import { storyCardKindLabel } from '@/components/story/StoryCard';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { BuildingPlanCard } from './BuildingPlanCard';
import { buildingArtwork } from './buildingArtwork';
import { navigateConnected } from './navigation';
import './collection.css';

type Category = 'story' | 'people' | 'buildings';
const categories = [
  { id: 'story', label: 'Story cards', Icon: Layers },
  { id: 'people', label: 'Employees', Icon: Users },
  { id: 'buildings', label: 'Buildings', Icon: Building2 },
] as const;
function categoryFromUrl(): Category {
  const value = new URLSearchParams(location.search).get('category');
  return value === 'people' || value === 'buildings' ? value : 'story';
}

/** Browsing the prototype library never grants employment or building ownership. */
export function CollectionPage({ people, storyCards }: {
  people: (EmployeeMarketRecord & { age: number })[];
  storyCards: ReturnType<typeof getScriptTagCatalog>;
}) {
  const [category, setCategory] = useState(categoryFromUrl);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [rarity, setRarity] = useState('all');
  const gallery = useRef<HTMLDivElement>(null);
  const inspect = usePersonnelInspector();
  useEffect(() => {
    const update = () => { setCategory(categoryFromUrl()); setQuery(''); setKind('all'); setRarity('all'); };
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  useEffect(() => { gallery.current?.scrollTo({ top: 0 }); }, [category, query, kind, rarity]);
  const search = query.trim().toLocaleLowerCase();
  const matches = (text: string, type: string, grade = 'common') => (!search || text.toLocaleLowerCase().includes(search)) && (kind === 'all' || kind === type) && (rarity === 'all' || rarity === grade);
  const stories = storyCards.filter(card => matches(`${card.label} ${card.id} ${card.description}`, storyCardKindLabel(card), card.rarity)).sort((a,b) => a.label.localeCompare(b.label));
  const employees = people.filter(person => matches(`${person.name} ${person.role}`, person.role, person.rarity)).sort((a,b) => a.name.localeCompare(b.name));
  const buildings = buildingDefinitions.filter(plan => matches(`${plan.name} ${plan.description}`, plan.group));
  const totals = { story: storyCards.length, people: people.length, buildings: buildingDefinitions.length };
  const count = { story: stories.length, people: employees.length, buildings: buildings.length }[category];
  const types = [...new Set(category === 'story' ? storyCards.map(storyCardKindLabel) : category === 'people' ? people.map(p => p.role) : buildingDefinitions.map(p => p.group))].sort();
  return <section className="collection-page" aria-label="Card collection">
    <header className="collection-heading"><div><span className="collection-eyebrow">Your library</span><h1>Collection</h1></div><p>{totals.story + totals.people + totals.buildings} cards <span>All unlocked</span></p></header>
    <nav className="collection-categories" aria-label="Collection categories">{categories.map(({id,label,Icon}) => <a key={id} href={`/collection?category=${id}`} aria-current={category === id ? 'page' : undefined} onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigateConnected(event.currentTarget.getAttribute('href')!); } }}><Icon size={19} aria-hidden="true"/>{label}<span>{totals[id]}</span></a>)}</nav>
    <div className="collection-tools"><label className="collection-search"><Search size={17} aria-hidden="true"/><span className="sr-only">Find a collection card</span><input type="search" placeholder="Find a card…" value={query} onChange={event => setQuery(event.target.value)}/></label><span role="status">{count} / {totals[category]} cards</span></div>
    <div className="collection-filters"><div role="group" aria-label="Card type"><button aria-pressed={kind === 'all'} onClick={() => setKind('all')}>All types</button>{types.map(type => <button key={type} aria-pressed={kind === type} onClick={() => setKind(type)}>{type}</button>)}</div>{category !== 'buildings' && <div role="group" aria-label="Card rarity"><button aria-pressed={rarity === 'all'} onClick={() => setRarity('all')}>All rarities</button>{Object.entries(cardRarityPresentation).map(([id,grade]) => <button key={id} aria-pressed={rarity === id} onClick={() => setRarity(id)}><i style={{background:grade.color}}/>{grade.label}</button>)}</div>}</div>
    <div className="collection-gallery" ref={gallery} role="region" aria-label={`${categories.find(c => c.id === category)!.label} collection`} tabIndex={0}>
      <div className="collection-grid" key={category}>
        {category === 'story' && stories.map(card => <div className="collection-entry" data-unlocked="true" key={card.id}><StorySelectionCard id={card.id}/></div>)}
        {category === 'people' && employees.map(person => <div className="collection-entry" data-unlocked="true" data-collection-person={person.id} key={person.id}><PersonnelActionCard person={person} role={person.role} compact={false} reverseInfo="In your collection" actions={[{id:'details',label:'View details',onSelect:() => inspect(person.id)}]}/></div>)}
        {category === 'buildings' && buildings.map(plan => <div className="collection-entry" data-unlocked="true" key={plan.id}><BuildingPlanCard plan={{...plan,art:buildingArtwork[plan.id]}} onRead={() => navigateConnected(`/encyclopedia?building=${plan.id}`)}/></div>)}
      </div>
      {!count && <div className="collection-empty"><Layers size={32} aria-hidden="true"/><p>No cards match these filters.</p><button onClick={() => { setQuery(''); setKind('all'); setRarity('all'); }}>Clear filters</button></div>}
    </div>
  </section>;
}
