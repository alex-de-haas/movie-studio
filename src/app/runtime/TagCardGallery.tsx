import { cardRarities, cardRarityPresentation } from '@/domain/cardRarity';
import { useRef, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { StoryCard, storyCardKind, storyCardKindLabel, storyLocationLabels } from '@/components/story/StoryCard';
import { getCastRolesForTag, getScriptTagDisplayKindLabel, getScriptTagMvpInfluenceAreas, getScriptTagSceneLocationRequirement, getScriptTagSceneTemplateCatalogResource, getTagWriteComplexity, type ScriptTagInfo } from '@/domain/scriptTags';
import './tag-card-gallery.css';

type CatalogCard = ScriptTagInfo & { id: string };
const roles = ['protagonist', 'antagonist', 'supporting'] as const;
export function TagCardGallery({ catalog, onCreate, onEdit }: { catalog: CatalogCard[]; onCreate: () => void; onEdit: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [rarity, setRarity] = useState('all');
  const [kind, setKind] = useState('all');
  const [complexity, setComplexity] = useState('all');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const editAfterClose = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const inspected = catalog.find(tag => tag.id === inspectedId);
  const kinds = [...new Map(catalog.map(tag => [storyCardKind(tag), storyCardKindLabel(tag)])).entries()];
  const cards = catalog.filter(tag => (kind === 'all' || storyCardKind(tag) === kind)
    && (rarity === 'all' || (tag.rarity ?? 'common') === rarity)
    && (complexity === 'all' || String(getTagWriteComplexity(tag)) === complexity)
    && `${tag.id} ${tag.label} ${tag.description} ${getScriptTagDisplayKindLabel(tag)}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const cast = inspected ? getCastRolesForTag(inspected) : {};
  const scene = inspected ? getScriptTagSceneTemplateCatalogResource()[inspected.id] : undefined;
  return <section className="tag-card-gallery" aria-label="Story tag catalog">
    <header className="tag-gallery-heading"><div><h2 ref={heading} tabIndex={-1}>The cards behind the story</h2><p>Build a protagonist, introduce pressure, shape the ending.</p></div><Button onClick={onCreate}><Plus size={16} />New story card</Button></header>
    <div className="tag-gallery-tools">
      <label>Find a story card<input aria-label="Find a story card" type="search" placeholder="Name, description or code" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Card type<select aria-label="Card type" value={kind} onChange={event => setKind(event.target.value)}><option value="all">All card types</option>{kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Rarity<select aria-label="Rarity" value={rarity} onChange={event => setRarity(event.target.value)}><option value="all">All rarities</option>{cardRarities.map(value => <option key={value} value={value}>{cardRarityPresentation[value].label}</option>)}</select></label>
      <label>Complexity<select aria-label="Complexity" value={complexity} onChange={event => setComplexity(event.target.value)}><option value="all">Any complexity</option>{[1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
      <span role="status">{cards.length} / {catalog.length} cards</span>
    </div>
    <p className="tag-gallery-note">Open a card for its full description and requirements. Illustrations are shared by card type until individual artwork is added.</p>
    <div className="tag-gallery-grid">{cards.map(tag => <article className="tag-gallery-entry" key={tag.id} data-tag-id={tag.id}>
      <StoryCard id={tag.id} onClick={() => { opener.current = document.activeElement as HTMLButtonElement; setInspectedId(tag.id); }} />
      <button className="tag-gallery-edit" aria-label={`Edit story card: ${tag.label}`} title="Edit story card" onClick={() => onEdit(tag.id)}><Pencil size={15} /></button>
    </article>)}</div>
    {!cards.length && <div className="tag-gallery-empty"><p>{catalog.length ? 'No story cards match these filters.' : 'Your story catalog is empty.'}</p>{Boolean(catalog.length) && <Button variant="outline" onClick={() => { setQuery(''); setKind('all'); setComplexity('all'); setRarity('all'); }}>Clear filters</Button>}</div>}
    <Dialog open={Boolean(inspected)} onOpenChange={open => { if (!open) setInspectedId(null); }}>
      <DialogContent className="story-card-inspector" onCloseAutoFocus={event => {
        event.preventDefault();
        const editId = editAfterClose.current; editAfterClose.current = null;
        if (editId) onEdit(editId);
        else (opener.current?.isConnected ? opener.current : heading.current)?.focus({ preventScroll: true });
      }}>
        <DialogTitle>{inspected?.label || 'Story card'}</DialogTitle>
        <DialogDescription>{inspected ? getScriptTagDisplayKindLabel(inspected) : 'Card details'}</DialogDescription>
        {inspected && <div className="story-inspector-layout"><StoryCard id={inspected.id} /><div className="story-inspector-notes">
          <p>{inspected.description}</p>
          <dl><dt>Card rarity</dt><dd>{cardRarityPresentation[inspected.rarity ?? 'common'].label}</dd><dt>Complexity</dt><dd>{getTagWriteComplexity(inspected)}</dd><dt>Minimum age rating</dt><dd>{inspected.minAgeRating || 'Not specified'}</dd><dt>Scene location</dt><dd>{storyLocationLabels[getScriptTagSceneLocationRequirement(inspected.id)]}</dd><dt>Influence</dt><dd>{getScriptTagMvpInfluenceAreas(inspected.id, inspected.tagType).join(', ') || 'None'}</dd></dl>
          <h3>Casting requirements</h3>
          {roles.some(role => (cast[role] ?? 0) > 0) ? <dl>{roles.filter(role => (cast[role] ?? 0) > 0).map(role => <div className="story-detail-row" key={role}><dt>{role}</dt><dd>{inspected.castRoleRange?.[role] ? `${inspected.castRoleRange[role]!.min}–${inspected.castRoleRange[role]!.max}` : cast[role]} · {inspected.castGender?.[role] || 'Any gender'}</dd></div>)}</dl> : <p>No additional cast required.</p>}
          {scene && <><h3>Attached scene</h3><p>{scene.title} · {scene.act?.replace('act', 'Act ') || 'Any act'} · {storyLocationLabels[getScriptTagSceneLocationRequirement(inspected.id)]}</p></>}
          {Boolean(inspected.modifierOps?.length) && <><h3>Modifier effects</h3><p>{getScriptTagDisplayKindLabel(inspected)}</p><ul>{inspected.modifierOps?.map((op, index) => <li key={index}>{op.target}: {op.op} {op.field} {op.value ?? `${op.min ?? '…'}–${op.max ?? '…'}`}</li>)}</ul></>}
          {inspected.impactVector && <><h3>Base story parameters</h3><dl>{Object.entries(inspected.impactVector).map(([key, value]) => <div className="story-detail-row" key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></>}
          <Button variant="outline" onClick={() => { editAfterClose.current = inspected.id; setInspectedId(null); }}><Pencil size={15} />Edit story card</Button>
        </div></div>}
      </DialogContent>
    </Dialog>
  </section>;
}
