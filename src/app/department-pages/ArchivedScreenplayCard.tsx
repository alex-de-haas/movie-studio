import { BookOpen, Clapperboard, Feather, Popcorn, UserRound } from 'lucide-react';
import type { ScriptDraft } from '@/domain/uiTypes';
import { getScriptTagInfo } from '@/domain/scriptTags';
import { recordedWritingCost } from '@/domain/scriptWritingCosts';
import { estimateScriptSalePrice } from '@/lib/scriptEconomy';
import { money } from '@/lib/format';
import { ControlTooltip } from '@/components/ui/control-tooltip';
import { ContinuousWritingMark } from './ContinuousWritingMark';

export function ArchivedScreenplayCard({ script, author, qualityLabel, onDetails, onLaunch, onSell }: {
  script: ScriptDraft; author?: string; qualityLabel: (value: number) => string;
  onDetails: () => void; onLaunch: () => void; onSell: () => void;
}) {
  const purchased = script.status === 'purchased' || script.scriptOrigin === 'purchased';
  const cost = recordedWritingCost(script);
  const sale = estimateScriptSalePrice(script.boxOfficePotentialForecast, script.artisticValueForecast);
  const completeCosts = purchased || script.scriptWritingCosts?.completeHistory === true;
  const difference = sale - cost;
  const tags = [...new Set([script.requiredTags.protagonist, script.requiredTags.coreConflict, script.requiredTags.setting].filter(Boolean))];
  const costNote = completeCosts
    ? purchased ? 'Recorded purchase price.' : 'Includes recorded writer pay, manager pay and department upkeep shares. Other studio costs are excluded.'
    : 'Older record: the saved costs may omit past salaries and department expenses. This difference is not a complete profit estimate.';
  return <article className="sw-finished" data-ready-script={script.scriptId} aria-label={script.title}>
    <div className="sw-finished-heading"><span>{script.genre} · {script.ageRating}</span>{script.scriptOrigin === 'automatic' ? <ContinuousWritingMark label="Automatically generated screenplay"/> : purchased ? <span>Purchased</span> : null}</div>
    <button className="sw-title" onClick={onDetails}>{script.title}</button>
    <div className="sw-finished-author"><UserRound size={14} aria-hidden="true"/><span title={author}>{author ? `By ${author}` : 'Author not recorded'}</span>{script.scriptWritingCosts?.completeHistory && <small>{script.scriptWritingCosts.elapsedDays} days</small>}</div>
    <div className="sw-story-notes">{tags.map(id => <span key={id}>{getScriptTagInfo(id).label}</span>)}</div>
    <div className="sw-finished-scores">
      <ControlTooltip text="Box-office potential"><span tabIndex={0} aria-label={`Box-office potential: ${qualityLabel(script.boxOfficePotentialForecast)} out of 10`}><Popcorn size={21} aria-hidden="true"/><strong>{qualityLabel(script.boxOfficePotentialForecast)}</strong><small>/ 10</small></span></ControlTooltip>
      <ControlTooltip text="Artistic value"><span tabIndex={0} aria-label={`Artistic value: ${qualityLabel(script.artisticValueForecast)} out of 10`}><Feather size={21} aria-hidden="true"/><strong>{qualityLabel(script.artisticValueForecast)}</strong><small>/ 10</small></span></ControlTooltip>
    </div>
    <dl className="sw-finished-finances">
      <div><dt>{purchased ? 'Purchase cost' : completeCosts ? 'Writing cost' : 'Recorded costs'}</dt><dd>{money(cost)}</dd></div>
      <div><dt>Sale price</dt><dd>{money(sale)}</dd></div>
      <div className="sw-finished-result" data-positive={difference >= 0}><dt>{completeCosts ? difference >= 0 ? 'Profit if sold' : 'Loss if sold' : 'Difference (partial)'}</dt><dd>{difference < 0 ? '−' : '+'}{money(Math.abs(difference))}</dd></div>
    </dl>
    <p className="sw-finished-cost-note">{costNote}</p>
    <div className="sw-finished-actions"><button onClick={onDetails}><BookOpen size={15} aria-hidden="true"/>Read screenplay</button><button className="sw-primary" onClick={onLaunch}><Clapperboard size={15} aria-hidden="true"/>Prepare this film</button><button className="sw-text-button" onClick={onSell}>Sell screenplay · {money(sale)}</button></div>
  </article>;
}
