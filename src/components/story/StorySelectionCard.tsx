import { CardViewer } from '@/components/cards/CardViewer';
import { reverseCardClick } from '@/components/cards/reverseCardClick';
import { useId, useRef, useState, type CSSProperties } from 'react';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { getCastRolesForTag, getScriptTagInfo, getScriptTagMvpInfluenceAreas, getScriptTagSceneLocationRequirement, getTagWriteComplexity } from '@/domain/scriptTags';
import { StoryCard, storyCardKindLabel, storyLocationLabels } from './StoryCard';
import './story-selection-card.css';

/** Read the reverse before choosing a card; its footprint remains fixed in the gallery. */
export function StorySelectionCard({ id, onSelect }: { id: string; onSelect?: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const reverseId = useId();
  const info = getScriptTagInfo(id);
  const rarity = cardRarityPresentation[info.rarity ?? 'common'];
  const cast = getCastRolesForTag(info);
  const influence = getScriptTagMvpInfluenceAreas(id);
  const showFront = () => {
    setFlipped(false);
    requestAnimationFrame(() => {
      if (card.current?.contains(document.activeElement)) front.current?.focus({ preventScroll: true });
    });
  };
  const showBack = (moveFocus = false) => {
    setFlipped(true);
    requestAnimationFrame(() => { details.current?.scrollTo({ top: 0 }); if (moveFocus) details.current?.focus({ preventScroll: true }); });
  };
  return <><div className="story-selection-card" data-card-reversible="true" ref={card} data-flipped={flipped} style={{ '--story-selection-border': rarity.color } as CSSProperties}
    onPointerLeave={event => { if (event.pointerType === 'mouse' && flipped) showFront(); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFlipped(false); }}
    onKeyDown={event => { if (flipped && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); showFront(); } }}>
    <div className="story-selection-turn">
      <button className="story-selection-front" type="button" ref={front} aria-label={`Read story card: ${info.label}`} aria-expanded={flipped} aria-controls={reverseId} aria-hidden={flipped} tabIndex={flipped ? -1 : 0} onClick={() => showBack(true)}>
        <StoryCard id={id} iconMetrics/>
      </button>
      <div className="story-selection-back" id={reverseId} aria-hidden={!flipped} onClick={event => reverseCardClick(event, showFront)}>
        <div className="story-selection-details" role="region" aria-label={`Story details: ${info.label}`} ref={details} tabIndex={flipped ? 0 : -1}>
          <small>{storyCardKindLabel(info)} · {rarity.label}</small>
          <h3>{info.label}</h3>
          <p>{info.description}</p>
          <dl><dt>Writing complexity</dt><dd>{getTagWriteComplexity(info)}</dd><dt>Scene location</dt><dd>{storyLocationLabels[getScriptTagSceneLocationRequirement(id)]}</dd>{info.minAgeRating && <><dt>Minimum age rating</dt><dd>{info.minAgeRating}</dd></>}</dl>
          {(['protagonist', 'antagonist', 'supporting'] as const).filter(role => (cast[role] ?? 0) > 0).map(role => {
            const range = info.castRoleRange?.[role];
            return <p className="story-selection-cast" key={role}><strong>{({ protagonist: 'Lead actors', antagonist: 'Antagonist actors', supporting: 'Supporting actors' })[role]}</strong><br/>{range ? `${range.min}–${range.max}` : cast[role]} · {info.castGender?.[role] ?? 'Any gender'}</p>;
          })}
          {info.modifierOps?.length ? <><h4>Modifiers</h4>{info.modifierOps.map((op, index) => <p key={index}>{op.target}: {op.op} {op.field} {op.value ?? `${op.min ?? '…'}–${op.max ?? '…'}`}</p>)}</> : null}
          {influence.length > 0 && <><h4>Story effects</h4><ul>{influence.map(area => <li key={area}>{area}</li>)}</ul></>}
        </div>
        <button type="button" className="story-selection-choose story-selection-inspect" tabIndex={flipped ? 0 : -1} onClick={() => setViewOpen(true)}>View details</button>
        {onSelect && <button type="button" className="story-selection-choose" tabIndex={flipped ? 0 : -1} onClick={onSelect} aria-label={`Choose story card: ${info.label}`}>Choose card</button>}
      </div>
    </div>
  </div><CardViewer open={viewOpen} onClose={() => setViewOpen(false)} origin={front} title={info.label} borderColor={rarity.color}
    front={<StoryCard id={id} iconMetrics/>} back={<>
      <small>{storyCardKindLabel(info)} · {rarity.label}</small><h2>{info.label}</h2><p>{info.description}</p>
      <h3>Cast requirements</h3>
      {Object.values(cast).some(count => count && count > 0) ? (['protagonist', 'antagonist', 'supporting'] as const).filter(role => (cast[role] ?? 0) > 0).map(role => {
        const range = info.castRoleRange?.[role];
        return <p key={role}><strong>{({ protagonist: 'Lead actors', antagonist: 'Antagonist actors', supporting: 'Supporting actors' })[role]}</strong><br/>{range ? `${range.min}–${range.max}` : cast[role]} · {info.castGender?.[role] ?? 'Any gender'}</p>;
      }) : <p>No additional actors required.</p>}
      {info.modifierOps?.length ? <><h3>Modifiers</h3>{info.modifierOps.map((op, index) => <p key={index}>{op.target}: {op.op} {op.field} {op.value ?? `${op.min ?? '…'}–${op.max ?? '…'}`}</p>)}</> : null}
      {influence.length > 0 && <><h3>Story effects</h3><ul>{influence.map(area => <li key={area}>{area}</li>)}</ul></>}
    </>}/></>;
}
