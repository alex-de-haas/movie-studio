import { useRef } from 'react';
import { legacyScriptWritingCosts, totalScriptWritingCosts } from '@/domain/scriptWritingCosts';
import { estimateScriptSalePrice, scriptSalePrice } from '@/lib/scriptEconomy';
import { money } from '@/lib/format';
import { preproductionStartIssue } from './preproductionStartIssue';
import { Feather, Popcorn, ScrollText } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useStudioStore } from '@/store/useStudioStore';
import type { ScriptDraft, StageCompletionEvent } from '@/domain/uiTypes';
import { CompletionStaffCard } from './CompletionStaffCard';
import './script-completion.css';
import './screenplay-completion.css';
const costMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format;


export function ScriptCompletionDialog({ event, script, onDismiss, onSell, onStart }: {
  event: StageCompletionEvent; script: ScriptDraft | null;
  onDismiss: () => void; onSell: () => void; onStart: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const ui = useStudioStore(state => state.ui);
  const issue = preproductionStartIssue(ui);
  const costs = script ? script.scriptWritingCosts ?? legacyScriptWritingCosts(script, ui) : null;
  const missingLegacySalary = Boolean(script && !script.scriptWritingCosts && !ui.departments.flatMap(d => d.staff).some(p => p.id === (script.scriptWriterId ?? script.scriptAuthorId)));
  const totalCost = costs ? totalScriptWritingCosts(costs) : 0;
  const canonical = ui.timeline.find(p => p.scriptId === script?.scriptId);
  const salePrice = canonical ? scriptSalePrice(canonical) : script ? estimateScriptSalePrice(script.boxOfficePotentialForecast, script.artisticValueForecast) : 0;
  const saleResult = salePrice - totalCost;
  const title = script?.title ?? event.title.replace(/^Сценарий завершен:\s*/, '');
  const date = new Date(event.date + 'T00:00:00Z').toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  return <Dialog open onOpenChange={open => { if (!open) onDismiss(); }}>
    <DialogContent ref={dialogRef} className="script-completion-dialog screenplay-completion" onOpenAutoFocus={event => { event.preventDefault(); dialogRef.current?.focus(); }} onEscapeKeyDown={event => {
      if (event.target instanceof Element && event.target.closest('[data-card-reversible][data-flipped="true"]')) event.preventDefault();
    }}>
      <DialogDescription className="sr-only">Review the completed screenplay and employee experience, then archive, sell or start pre-production.</DialogDescription>
      <div className="script-completion-body">
        <div className="screenplay-completion-project">
        <section className="completion-manuscript" aria-label="Completed screenplay">
          <div className="screenplay-completion-heading"><DialogTitle><ScrollText size={16} aria-hidden="true"/>Screenplay complete</DialogTitle><time className="completion-date" dateTime={event.date}>{date}</time></div>
          <h3>{title}</h3>
          {script && <p>{script.genre} · {script.ageRating}</p>}
          {event.score && <div className="completion-scores">
            <div><span><Popcorn size={16} aria-hidden="true"/>Box-office potential</span><strong>{(event.score.boxOfficeAfter / 10).toFixed(1)}<small> / 10</small></strong></div>
            <div><span><Feather size={16} aria-hidden="true"/>Artistic value</span><strong>{(event.score.artisticAfter / 10).toFixed(1)}<small> / 10</small></strong></div>
          </div>}
          {costs && <section className="completion-finance" aria-label="Screenplay finances">
            <dl>
              {costs.commission > 0 && <div><dt>Previous writing charge</dt><dd>{costMoney(costs.commission)}</dd></div>}
              <div><dt>Writer salary{!costs.completeHistory && ' (estimated)'}</dt><dd>{missingLegacySalary ? 'Unavailable' : costMoney(costs.writerPayroll)}</dd></div>
              {costs.projectOperations > 0 && <div><dt>Previous project charges</dt><dd>{costMoney(costs.projectOperations)}</dd></div>}
              {(costs.completeHistory || costs.managerPayroll + costs.departmentUpkeep > 0) && <><div><dt>Manager share</dt><dd>{costMoney(costs.managerPayroll)}</dd></div><div><dt>Building upkeep share</dt><dd>{costMoney(costs.departmentUpkeep)}</dd></div></>}
              <div className="completion-cost-total"><dt>{costs.completeHistory ? 'Total writing cost' : 'Estimated writing cost'}</dt><dd>{costMoney(totalCost)}</dd></div>
              <div className="completion-sale-result" data-positive={saleResult >= 0}><dt>{saleResult >= 0 ? 'Profit' : 'Loss'} if sold{!costs.completeHistory && ' (est.)'}</dt><dd>{saleResult < 0 ? '−' : '+'}{costMoney(Math.abs(saleResult))}</dd></div>
            </dl>
            <p>{costs.completeHistory ? 'Includes the daily share of manager pay and department upkeep. Other studio costs are excluded.' : missingLegacySalary ? 'Older save: writer salary and past department shares are unavailable. The estimate excludes these costs.' : 'Older save: salary uses recorded duration and current pay; retired project charges are estimated from the old daily rate. Past department shares are unavailable; this is not a full actual-cost total.'}</p>
          </section>}
        </section>
      <footer className="completion-actions">
        <button type="button" onClick={onDismiss}>Keep in archive</button>
        <button type="button" disabled={!script} onClick={onSell}>Sell screenplay{script && ` · ${money(salePrice)}`}</button>
        <div className="completion-next"><button type="button" className="completion-primary" aria-describedby={issue ? 'completion-preprod-issue' : undefined} disabled={!script || Boolean(issue)} onClick={() => {
          if (script && !preproductionStartIssue(useStudioStore.getState().ui)) onStart();
        }}>Start pre-production</button>{issue && <p id="completion-preprod-issue">{issue}</p>}</div>
      </footer>
        </div>
        <section className="screenplay-completion-staff" aria-label="Employee progress">
          <h3>Employee progress</h3>
          <div className="completion-people">
            {event.staffChanges.map(delta => <CompletionStaffCard key={`${event.eventId}-${delta.staffId}`} delta={delta} date={event.date}/>)}
            {!event.staffChanges.length && <p>No employee experience changes.</p>}
          </div>
        </section>
      </div>
    </DialogContent>
  </Dialog>;
}
