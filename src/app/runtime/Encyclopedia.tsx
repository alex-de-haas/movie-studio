import { buildingLevel } from '@/domain/buildings';
import { money } from '@/lib/format';
import { useEffect, useState } from 'react';
import { BookOpen, Building2, CalendarDays, FlaskConical, Check, Circle, Search } from 'lucide-react';
import { buildingDefinitions, buildingAvailability, buildingConstruction, ownsBuilding, type BuildingDefinition } from '@/domain/buildings';
import type { StudioUiModel } from '@/domain/uiTypes';
import { buildingArtwork } from './buildingArtwork';
import './encyclopedia.css';

function readLocation() {
  const params = new URLSearchParams(location.search);
  return {section: params.get('section') === 'technologies' ? 'technologies' : 'buildings', id: params.get('building') ?? 'script'};
}

export function Encyclopedia({ui}: {ui: StudioUiModel}) {
  const [locationState, setLocationState] = useState(readLocation);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All buildings');
  useEffect(() => {
    const sync = () => setLocationState(readLocation());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const navigate = (section: string, id = locationState.id) => {
    const params = new URLSearchParams(section === 'technologies' ? {section} : {building:id});
    history.pushState(null, '', `/encyclopedia?${params}`);
    setLocationState({section,id});
  };
  const selected = buildingDefinitions.find(item => item.id === locationState.id) ?? buildingDefinitions[0];
  const filtered = buildingDefinitions.filter(item => (group === 'All buildings' || item.group === group) && `${item.name} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  const requirements = buildingAvailability(selected);
  const selectRelated = (entry: BuildingDefinition) => {
    setQuery(''); setGroup('All buildings'); navigate('buildings', entry.id);
  };
  return <section className="encyclopedia">
    <header className="encyclopedia-heading"><div><h1><BookOpen aria-hidden="true"/> Studio encyclopedia</h1><p>Buildings, their purpose and the path to unlocking them.</p></div><span>Studio reference</span></header>
    <nav className="encyclopedia-tabs" aria-label="Encyclopedia sections">
      <button aria-current={locationState.section === 'buildings' ? 'page' : undefined} onClick={() => navigate('buildings')}><Building2 size={17}/> Buildings <span>{buildingDefinitions.length}</span></button>
      <button aria-current={locationState.section === 'technologies' ? 'page' : undefined} onClick={() => navigate('technologies')}><FlaskConical size={17}/> Technologies <small>Planned</small></button>
    </nav>
    {locationState.section === 'technologies' ? <div className="encyclopedia-research"><img src={buildingArtwork.research} alt="Research laboratory concept"/><div><span className="encyclopedia-status">In design</span><h2>Research & discoveries</h2><p>Technology topics and their requirements have not been defined yet. Building plans currently have no research or era restrictions.</p><p>As research is introduced, each entry will show where to study it, its prerequisites and the buildings or capabilities it unlocks. Different specialist research facilities are being considered.</p><button onClick={() => selectRelated(buildingDefinitions.find(item => item.id === 'research')!)}>Explore the research laboratory</button></div></div> : <>
      <div className="encyclopedia-tools"><label><Search size={17} aria-hidden="true"/><input aria-label="Find a building" placeholder="Find a building" value={query} onChange={event => setQuery(event.target.value)}/></label><select aria-label="Building category" value={group} onChange={event => setGroup(event.target.value)}>{['All buildings','Production','Facilities','Research & support'].map(value => <option key={value}>{value}</option>)}</select><span aria-live="polite">{filtered.length} / {buildingDefinitions.length} buildings</span></div>
      <div className="encyclopedia-layout"><div className="encyclopedia-gallery" aria-label="All game buildings">{filtered.map(entry => <button key={entry.id} className="encyclopedia-card" aria-pressed={selected.id === entry.id} onClick={() => navigate('buildings',entry.id)}><img src={buildingArtwork[entry.id]} alt=""/><span><small>{entry.group}</small><strong>{entry.name}</strong><em>{entry.departmentId ? 'Department' : 'Specialist functions planned'}</em></span></button>)}{!filtered.length && <p className="encyclopedia-empty">No matching buildings. Try another name or category.</p>}</div>
      <article className="encyclopedia-entry" aria-label={selected.name}><div className="encyclopedia-entry-art"><img src={buildingArtwork[selected.id]} alt={`${selected.name} interior`}/><span className="encyclopedia-status">{selected.departmentId ? 'Existing department' : 'Specialist functions planned'}</span></div><div className="encyclopedia-entry-body"><h2>{selected.name}</h2><p>{selected.description}</p><h3>Unlock conditions</h3><div className="encyclopedia-condition"><CalendarDays size={19}/><div><strong>{requirements.period}</strong><small>{selected.availability.fromDate ? 'The plan appears from this date.' : 'No era restriction currently applies.'}</small></div></div><div className="encyclopedia-condition"><FlaskConical size={19}/><div><strong>{requirements.research}</strong><small>{selected.availability.requiredTechnologyIds.length ? 'Complete the listed research before unlocking this plan.' : 'No research facility prerequisite.'}</small></div></div><div className="encyclopedia-condition"><Building2 size={19}/><div><strong>One per studio</strong><small>{selected.id === 'pavilion' ? 'Multiple shooting stages inside one complex.' : 'Already owned buildings are omitted from the construction catalog.'}</small></div></div><p className="encyclopedia-ownership">{ownsBuilding(ui,selected) ? <Check size={16}/> : <Circle size={16}/>} {ownsBuilding(ui,selected) ? 'Owned in this studio' : buildingConstruction(ui,selected.id) ? `Under construction · ${buildingConstruction(ui,selected.id)!.daysRemaining} days left` : 'Not owned · listed in the construction catalog'}</p><p className="encyclopedia-note">Construction costs ${selected.constructionCost.toLocaleString('en-US')}, paid once when construction starts, and takes {selected.constructionDays} game days. The full amount must be available before starting. Staff can be hired and managers assigned during construction. Operations and building upkeep begin after completion; hired staff salaries begin immediately.</p><h3>Building levels</h3><p>New buildings start at level 1.{ownsBuilding(ui,selected) ? ` Current level: ${buildingLevel(ui,selected.id)}.` : ''}</p>{(selected.id === 'script' || selected.id === 'preprod' || selected.id === 'pavilion') ? <table><thead><tr><th>Level</th><th>Capacity</th><th>One-time cost</th><th>Days</th></tr></thead><tbody>{[1,2,3].map(level => <tr key={level}><td>{level}</td><td>{(selected.id === 'script' || selected.id === 'preprod') ? `${[0,2,5,10][level]} ${selected.id === 'script' ? 'writers' : 'producers'}` : `${[0,1,3,5][level]} stages · Quality ${level}`}</td><td>{money(selected.constructionCost * (level === 1 ? 1 : level === 2 ? 2 : 4))}</td><td>{level === 1 ? selected.constructionDays : (selected.id === 'pavilion' ? 14 : 7) * (level === 2 ? 1 : 2)}</td></tr>)}</tbody></table> : <p>Higher-level benefits are not defined yet.</p>}{(selected.id === 'script' || selected.id === 'preprod' || selected.id === 'pavilion') && <p>Upgrade inside the building. Existing work continues at the current capacity until completion. New sound stages are included automatically; no separate stage construction is needed.</p>}<h3>{selected.departmentId ? 'In the studio' : 'Intended purpose'}</h3><p>{selected.purpose}</p><h3>Related buildings</h3><div className="encyclopedia-related">{selected.related.map(id => {const entry = buildingDefinitions.find(item => item.id === id)!; return <button key={id} onClick={() => selectRelated(entry)}><img src={buildingArtwork[id]} alt=""/><span>{entry.name}</span></button>;})}</div><small className="encyclopedia-note">Related buildings describe the workflow; they are not construction prerequisites.</small></div></article></div>
    </>}
  </section>;
}
