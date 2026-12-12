import { BookOpen, Clock3, Hammer } from 'lucide-react';
import { ControlTooltip } from '@/components/ui/control-tooltip';
import type { BuildingDefinition } from '@/domain/buildings';
import './building-plan-card.css';

export function BuildingConstructionCard({ plan, busy, disabled, insufficientFunds, onBuild, onRead }: {
  plan: BuildingDefinition & { art: string };
  busy: boolean;
  disabled: boolean;
  insufficientFunds: boolean;
  onBuild: () => void;
  onRead: () => void;
}) {
  const price = '$' + plan.constructionCost.toLocaleString('en-US');
  return <article className="building-construction-choice" data-building-plan={plan.id} aria-label={plan.name}>
    <div className="building-plan-card building-construction-portrait">
      <img src={plan.art} alt="" draggable={false}/>
      <span><small>{plan.kind} · Level 1</small><strong>{plan.name}</strong>
        <small className="building-construction-duration"><Clock3 size={14} aria-hidden="true"/>{plan.constructionDays} days</small>
      </span>
    </div>
    <ControlTooltip text={`Read about ${plan.name} in encyclopedia`}>
      <button type="button" className="building-construction-reference" aria-label={`Read about ${plan.name} in encyclopedia`} onClick={onRead}><BookOpen size={19} aria-hidden="true"/></button>
    </ControlTooltip>
    <button type="button" className="building-construction-buy" disabled={disabled || insufficientFunds} onClick={onBuild} aria-label={`Build ${plan.name} · ${price}`}>
      <Hammer size={17} aria-hidden="true"/>{busy ? 'Building…' : 'Build'} · {price}
    </button>
    {insufficientFunds && <small className="building-construction-unavailable">Insufficient funds</small>}
  </article>;
}
