import { CardViewer } from '@/components/cards/CardViewer';
import { reverseCardClick } from '@/components/cards/reverseCardClick';
import { useId, useRef, useState } from 'react';
import { BookOpen, Clock3, Hammer } from 'lucide-react';
import type { BuildingDefinition } from '@/domain/buildings';
import './building-plan-card.css';

const money = (value: number) => '$' + value.toLocaleString('en-US');

export function BuildingPlanCard({ plan, busy, disabled, insufficientFunds, onBuild, onRead }: {
  plan: BuildingDefinition & { art: string }; busy?: boolean; disabled?: boolean; insufficientFunds?: boolean;
  onBuild?: () => void; onRead: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const reverseId = useId();
  const turnBack = () => {
    setFlipped(false);
    requestAnimationFrame(() => { if (card.current?.contains(document.activeElement)) front.current?.focus({preventScroll:true}); });
  };
  return <><div className="building-plan-flip" data-building-plan={plan.id} data-card-reversible="true" data-flipped={flipped} ref={card}
    onPointerLeave={event => { if (event.pointerType === 'mouse' && flipped) turnBack(); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFlipped(false); }}
    onKeyDown={event => { if (flipped && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); turnBack(); } }}>
    <div className="building-plan-turn">
      <button type="button" ref={front} className="building-plan-card building-plan-front" aria-label={`Read building card: ${plan.name}`} aria-expanded={flipped} aria-controls={reverseId} aria-hidden={flipped} tabIndex={flipped ? -1 : 0} onClick={() => {
        setFlipped(true);
        requestAnimationFrame(() => { details.current?.scrollTo({top:0}); details.current?.focus({preventScroll:true}); });
      }}><img src={plan.art} alt="" draggable={false}/><span><small>{plan.kind} · Level 1</small><strong>{plan.name}</strong><small className="building-plan-price">{money(plan.constructionCost)}</small></span></button>
      <div id={reverseId} className="building-plan-back" aria-hidden={!flipped} onClick={event => reverseCardClick(event, turnBack)}>
        <div className="building-plan-description" role="region" aria-label={`Building details: ${plan.name}`} ref={details} tabIndex={flipped ? 0 : -1}>
          <h3>{plan.name}</h3><p>{plan.description}</p>
          <p className="building-plan-cost">{money(plan.constructionCost)}</p>
          <span className="building-plan-duration"><Clock3 size={14} aria-hidden="true"/>{plan.constructionDays} game days</span>
          <p className="building-plan-terms">One per studio · Paid once at construction start</p>
        </div>
        <div className="building-plan-actions">
          <button type="button" tabIndex={flipped ? 0 : -1} onClick={() => setViewOpen(true)}>View details</button>
          <button type="button" tabIndex={flipped ? 0 : -1} onClick={onRead} aria-label={`Read about ${plan.name} in encyclopedia`}><BookOpen size={15} aria-hidden="true"/>Encyclopedia</button>
          {onBuild && <button type="button" className="building-construct" tabIndex={flipped ? 0 : -1} disabled={disabled || insufficientFunds} onClick={onBuild} aria-label={`Build ${plan.name}`}><Hammer size={15} aria-hidden="true"/>{busy ? 'Building…' : insufficientFunds ? 'Insufficient funds' : 'Build · ' + money(plan.constructionCost)}</button>}
        </div>
      </div>
    </div>
  </div><CardViewer open={viewOpen} onClose={() => setViewOpen(false)} origin={front} title={plan.name}
    front={<span className="card-viewer-building"><img src={plan.art} alt="" draggable={false}/><span><small>{plan.kind} · Level 1</small><strong>{plan.name}</strong><small>{money(plan.constructionCost)}</small></span></span>}
    back={<><small>{plan.group}</small><h2>{plan.name}</h2><p>{plan.description}</p><h3>Purpose</h3><p>{plan.purpose}</p><dl><dt>Construction time</dt><dd>{plan.constructionDays} game days</dd><dt>Availability</dt><dd>{plan.availability.fromDate ? `From ${plan.availability.fromDate}` : 'Any period'}</dd><dt>Research</dt><dd>{plan.availability.requiredTechnologyIds.length ? plan.availability.requiredTechnologyIds.join(', ') : 'No research required'}</dd></dl><p>One per studio. Construction is paid once, when work starts.</p></>}/></>;
}
