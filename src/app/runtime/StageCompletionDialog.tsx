import type { ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Clapperboard, Feather, Film, Megaphone, Popcorn, ScrollText, Wallet, Wrench } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { ProjectStageUi, StageCompletionEvent } from '@/domain/uiTypes';
import { CompletionStaffCard } from './CompletionStaffCard';
import './script-completion.css';
import './stage-completion.css';

const stages = {
  script: { label: 'Screenplay', icon: ScrollText },
  preprod: { label: 'Pre-production', icon: Wrench },
  prod: { label: 'Production', icon: Clapperboard },
  post: { label: 'Post-production', icon: Film },
  release: { label: 'Release', icon: Megaphone },
} satisfies Record<ProjectStageUi, { label: string; icon: typeof Film }>;
const costMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format;

function ScoreChange({ label, before, after, icon }: { label: string; before: number; after: number; icon: ReactNode }) {
  // Round the displayed scores first so the change agrees with the visible before/after values.
  const previous = Math.round(before);
  const current = Math.round(after);
  const change = current - previous;
  const Direction = change > 0 ? ArrowUp : ArrowDown;
  return <div className="stage-score">
    <h4>{icon}{label}</h4>
    <div className="stage-score-values"><span><small>Before</small>{(previous / 10).toFixed(1)}</span><ArrowRight size={17} aria-hidden="true"/><span><small>After</small><strong>{(current / 10).toFixed(1)}</strong></span></div>
    <p className="stage-score-change" data-direction={change > 0 ? 'up' : change < 0 ? 'down' : 'flat'}>
      {change !== 0 && <Direction size={14} aria-hidden="true"/>}
      {change === 0 ? 'No change' : `${change > 0 ? '+' : '−'}${(Math.abs(change) / 10).toFixed(1)} ${change > 0 ? 'improvement' : 'decrease'}`}
    </p>
  </div>;
}

export function StageCompletionDialog({ event, title, genre, ageRating, nextTeam, onDismiss }: {
  event: StageCompletionEvent; title?: string; genre?: string; ageRating?: string;
  nextTeam?: ReactNode; onDismiss: () => void;
}) {
  const from = event.stageFrom ? stages[event.stageFrom] : null;
  const to = event.stageTo ? stages[event.stageTo] : null;
  const StageIcon = from?.icon ?? Clapperboard;
  const date = new Date(`${event.date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return <Dialog open onOpenChange={open => { if (!open) onDismiss(); }}>
    <DialogContent className="script-completion-dialog stage-completion-dialog" onEscapeKeyDown={event => {
      if (event.target instanceof Element && event.target.closest('[data-card-reversible][data-flipped="true"]')) event.preventDefault();
    }}>
      <DialogHeader><DialogTitle>{from ? `${from.label} complete` : 'Stage complete'}</DialogTitle><DialogDescription>{to ? `The film has moved to ${to.label.toLowerCase()}.` : 'Review the results of this stage.'}</DialogDescription></DialogHeader>
      <div className="script-completion-body stage-completion-body">
        <div className="stage-completion-results">
          <section className="completion-manuscript" aria-label="Stage financial report">
            <StageIcon size={26} aria-hidden="true"/>
            <time className="completion-date" dateTime={event.date}>{date}</time>
            <h3>{title ?? event.title.replace(/^Этап завершен:\s*/, '')}</h3>
            {genre && <p>{genre}{ageRating && ` · ${ageRating}`}</p>}
            {event.budget ? <section className="completion-finance stage-finance" aria-label="Recorded project costs">
              <div className="stage-cost"><span><Wallet size={16} aria-hidden="true"/>This stage</span><strong>{costMoney(event.budget.spent)}</strong></div>
              <dl><div><dt>Before this stage</dt><dd>{costMoney(event.budget.before)}</dd></div><div className="completion-cost-total"><dt>Total project spending</dt><dd>{costMoney(event.budget.after)}</dd></div></dl>
              <p>Recorded project costs. Studio payroll and building upkeep are not allocated to this stage.</p>
            </section> : <p className="stage-report-unavailable">No cost breakdown was recorded for this stage.</p>}
          </section>
          <div className="stage-completion-outcomes">
            <section className="stage-quality" aria-label="Changes in film ratings">
              <h3>How the film changed <small>Ratings out of 10</small></h3>
              {event.score ? <div className="stage-score-grid">
                <ScoreChange label="Box-office potential" icon={<Popcorn size={17} aria-hidden="true"/>} before={event.score.boxOfficeBefore} after={event.score.boxOfficeAfter}/>
                <ScoreChange label="Artistic value" icon={<Feather size={17} aria-hidden="true"/>} before={event.score.artisticBefore} after={event.score.artisticAfter}/>
              </div> : <p>No rating changes were recorded.</p>}
            </section>
            {event.staffChanges.length > 0 && <section className="stage-experience" aria-label="Employee progress"><h3>Experience earned</h3><div className="completion-people">{event.staffChanges.map(delta => <CompletionStaffCard key={`${event.eventId}-${delta.staffId}`} delta={delta} date={event.date}/>)}</div></section>}
          </div>
        </div>
        {nextTeam && <section className="stage-next-team" aria-label="Team for the next stage"><h3>Ready for post-production</h3><p>Assign an editor and composer to continue work. You can also do this later in the department.</p>{nextTeam}</section>}
      </div>
      <footer className="completion-actions"><span className="stage-next-label">{from && to && <><from.icon size={16} aria-hidden="true"/>{from.label}<ArrowRight size={15} aria-hidden="true"/><to.icon size={16} aria-hidden="true"/>{to.label}</>}</span><div className="completion-next"><button type="button" className="completion-primary" onClick={onDismiss}>Continue</button></div></footer>
    </DialogContent>
  </Dialog>;
}
