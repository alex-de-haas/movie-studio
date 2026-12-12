import { Check, Dices, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { randomStudioName } from '@/domain/studioNames';
import { ControlTooltip } from '@/components/ui/control-tooltip';
import { startScenarios, type StartScenario } from '@/persistence/scenarios';
import { navigateConnected } from './navigation';
import { useEffect, useState, useRef, type ReactNode } from 'react';
import { initializePersistence, usePersistence, createCampaign, switchCampaign, deleteCampaign, downloadSave, flushSave, importSave, legacyCatalogsAvailable, importLegacyCatalogs } from '../../persistence/runtime';
import { startClock, advanceTime } from '../../runtime/clock';
import { useStudioStore } from '../../store/useStudioStore';

export function PersistenceShell({ children }: { children: ReactNode }) {
  const persistence = usePersistence();
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!rail.current) return;
    const observer = new ResizeObserver(entries => {
      const height = entries[0].borderBoxSize[0]?.blockSize ?? entries[0].contentRect.height;
      // Department banners occupy the workspace column, not the building shelf.
      const departmentBannerHeight = [...rail.current!.querySelectorAll('.department-stopped-banner')].reduce((sum, banner) => sum + banner.getBoundingClientRect().height, 0);
      document.documentElement.style.setProperty('--studio-rail-height', `${height}px`);
      document.documentElement.style.setProperty('--studio-facility-top', `${height - departmentBannerHeight}px`);
    });
    observer.observe(rail.current); return () => observer.disconnect();
  }, [persistence.workspace !== null]);
  useEffect(() => { void initializePersistence(); return startClock(); }, []);
  useEffect(() => {
    const debug = window as Window & { render_game_to_text?: () => string; advanceTime?: (ms: number) => void };
    debug.advanceTime = advanceTime;
    debug.render_game_to_text = () => JSON.stringify({ route: location.pathname, selectedProjectTitle: document.querySelector('.bureau-inspector h2')?.textContent ?? null, selectedDossierSection: document.querySelector('.bureau-tabs [aria-selected=true]')?.textContent ?? null, save: usePersistence.getState().status, campaign: usePersistence.getState().workspace?.activeCampaignId, ...useStudioStore.getState().ui.topBar, buildingLevels: useStudioStore.getState().ui.buildingLevels ?? {}, buildingConstruction: useStudioStore.getState().ui.buildingConstruction ?? [], buildingUpgrades: useStudioStore.getState().ui.buildingUpgrades ?? [], continuousWriting: useStudioStore.getState().ui.continuousWriting ?? [], writingDesk: useStudioStore.getState().ui.writingDesk ?? null, preparation: useStudioStore.getState().ui.timeline.find(p => p.projectId === useStudioStore.getState().ui.activePreparationProjectId)?.preparationDraft ?? null, projects: useStudioStore.getState().ui.timeline.map(project => ({ id: project.projectId, title: project.title, stage: project.stage, scriptStatus: project.scriptStatus, writerId: project.scriptWriterId, writeDaysLeft: project.writeDaysLeft, progress: project.progress, blockers: project.blockingReasons })), pendingEvents: useStudioStore.getState().ui.stageCompletionEvents.length, coordinateSystem: 'CSS pixels; origin top-left; x right, y down' });
    return () => { delete debug.advanceTime; delete debug.render_game_to_text; };
  }, []);
  const signInUrl = persistence.recovery?.corePublicOrigin ? `${persistence.recovery.corePublicOrigin}/api/apps/${encodeURIComponent(persistence.recovery.appId)}/open?redirectUri=${encodeURIComponent(location.origin + location.pathname)}` : null;
  if (!persistence.workspace) return <main className="startup-panel"><h1>Movie Studio</h1><p role="status">{persistence.status === 'loading' ? 'Opening your studio…' : persistence.error}</p>{persistence.status !== 'loading' && <button onClick={() => void initializePersistence()}>Retry</button>}{signInUrl && <a href={signInUrl} target="_blank" rel="noreferrer">Open through Hosty</a>}</main>;
  return <>
    <div className="studio-chrome" ref={rail}><div id="studio-hud-root"/>
      {(persistence.status === 'error' || persistence.status === 'conflict') && <div role="alert" className="save-error">{persistence.error} <button onClick={downloadSave}>Export unsaved changes</button>{persistence.status === 'error' && <button onClick={() => void flushSave().catch(() => {})}>Retry saving</button>}{signInUrl && <a href={signInUrl} target="_blank" rel="noreferrer">Sign in through Hosty</a>}<button onClick={() => location.reload()}>Reload saved version</button></div>}
    </div>
    {children}
  </>;
}

export function SavedGamesMenu() {
  const persistence = usePersistence();
  const [name, setName] = useState('');
  const [scenario, setScenario] = useState<StartScenario>('sandbox');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [campaignsOpen, setCampaignsOpen] = useState(false);
  const [newGameOpen, setNewGameOpen] = useState(false);
  const campaignMenu = useRef<HTMLDivElement>(null);
  const campaignTrigger = useRef<HTMLButtonElement>(null);
  const openNewGame = () => { setCampaignsOpen(false); setMessage(''); setScenario('sandbox'); setNewGameOpen(true); };
  useEffect(() => {
    if (!campaignsOpen) return;
    campaignMenu.current?.querySelector<HTMLButtonElement>('[role="menu"] button:not(:disabled)')?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !campaignMenu.current?.contains(event.target)) setCampaignsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [campaignsOpen]);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; scenario: string; date: string } | null>(null);
  const run = async (action: () => Promise<unknown>, success = '') => { setBusy(true); setMessage(''); try { await action(); setMessage(success); } catch (error) { setMessage(error instanceof Error ? error.message : 'Operation failed.'); } finally { setBusy(false); } };
  const active = persistence.workspace?.campaigns.find(campaign => campaign.id === persistence.workspace?.activeCampaignId);
  if (!persistence.workspace) return null;
  return <>
      <div className="campaign-switcher" ref={campaignMenu} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCampaignsOpen(false);
      }} onKeyDown={event => {
        if (event.key === 'Escape') { setCampaignsOpen(false); campaignTrigger.current?.focus(); event.stopPropagation(); }
        if (!campaignsOpen && event.key === 'ArrowDown') { event.preventDefault(); setCampaignsOpen(true); }
        else if (campaignsOpen && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          const buttons = Array.from(campaignMenu.current?.querySelectorAll<HTMLButtonElement>('[role="menu"] button:not(:disabled)') ?? []);
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
          buttons[next]?.focus();
        }
      }}>
        <button ref={campaignTrigger} onClick={() => { setMessage(''); setCampaignsOpen(!campaignsOpen); }} aria-label={`Saved games: ${active?.name}`} aria-haspopup="menu" aria-controls={campaignsOpen ? 'saved-games-menu' : undefined} aria-expanded={campaignsOpen}>{active?.name} <span aria-hidden>▾</span></button>
        {campaignsOpen && <div id="saved-games-menu" className="campaign-dropdown" role="menu" aria-label="Saved games">
          <p className="campaign-menu-title" role="presentation">Saved games</p>
          <div className="campaign-menu-list" role="group" aria-label="Studios">{persistence.workspace.campaigns.map(campaign => <div className="campaign-entry" role="presentation" key={campaign.id} data-current={campaign.id === active?.id ? 'true' : undefined}>
            <button role="menuitemradio" aria-checked={campaign.id === active?.id} className="campaign-select" disabled={busy || campaign.id === active?.id} onClick={() => void run(async () => { await switchCampaign(campaign.id); setCampaignsOpen(false); campaignTrigger.current?.focus(); })}>
              <span>{campaign.name}{campaign.id === active?.id && <Check size={14} aria-hidden="true"/>}</span>
              <small>{campaign.snapshot.ui.startScenario === 'sandbox' ? 'Sandbox · ' : 'Developer · '}{campaign.snapshot.ui.topBar.currentDate}{campaign.id === active?.id ? ' · Current' : ''}</small>
            </button>
            {campaign.id !== active?.id && <button role="menuitem" className="campaign-delete" disabled={busy} aria-label={`Delete campaign ${campaign.name}`} title="Delete campaign" onClick={() => { setMessage(''); setCampaignsOpen(false); setDeleteTarget({id:campaign.id,name:campaign.name,scenario:campaign.snapshot.ui.startScenario === 'sandbox' ? 'Sandbox' : 'Developer',date:campaign.snapshot.ui.topBar.currentDate}); }}><Trash2 size={16} aria-hidden="true"/></button>}
          </div>)}</div>
          {message && <p className="campaign-menu-message" role="alert">{message}</p>}
          <button role="menuitem" className="campaign-new-game" disabled={busy} onClick={openNewGame}><Plus size={16} aria-hidden="true"/> New game</button>
        </div>}
      </div>
      <span role="status" aria-live="polite">{({ saved: 'Saved', pending: 'Unsaved changes', saving: 'Saving…', error: 'Save failed', conflict: 'Save conflict', loading: 'Opening…' })[persistence.status]}{persistence.savedAt && persistence.status === 'saved' ? ` · ${new Date(persistence.savedAt).toLocaleTimeString()}` : ''}</span>
    <Dialog open={newGameOpen} onOpenChange={open => { if (!busy) setNewGameOpen(open); }}>
      <DialogContent className="new-game-dialog" onCloseAutoFocus={event => { event.preventDefault(); campaignTrigger.current?.focus(); }}>
        <DialogHeader><DialogTitle>New game</DialogTitle><DialogDescription>Choose a starting scenario for your new studio.</DialogDescription></DialogHeader>
        <div className="campaign-panel">
      <form className="new-campaign-form" onSubmit={event => { event.preventDefault(); void run(async () => { await createCampaign(name, scenario); setName(''); setNewGameOpen(false); navigateConnected('/desk'); }); }}><fieldset className="scenario-picker"><legend>Choose a starting scenario</legend>{startScenarios.map(item => <label key={item.id} className={scenario === item.id ? 'is-selected' : ''}><input type="radio" name="start-scenario" value={item.id} checked={scenario === item.id} onChange={() => setScenario(item.id)} disabled={busy}/><span><strong>{item.name}</strong><small>{item.description}</small><b>{item.capital} · Jan 1, 1920</b></span></label>)}</fieldset><div className="new-campaign-details"><label htmlFor="new-game-name">Studio name</label><div className="new-campaign-name-row"><input disabled={busy} id="new-game-name" aria-label="New campaign name" value={name} maxLength={80} onChange={event => setName(event.target.value)} placeholder="Name your studio"/><ControlTooltip text="Generate a studio name"><button type="button" className="studio-name-dice" aria-label="Generate a studio name" disabled={busy} onClick={() => setName(randomStudioName([name, ...persistence.workspace!.campaigns.map(campaign => campaign.name)]))}><Dices size={21} aria-hidden="true"/></button></ControlTooltip><button type="submit" disabled={busy || !name.trim()}>Start game</button></div></div></form>
      <div className="campaign-actions"><button onClick={downloadSave}>Export saves</button><label className="file-action">Import saves<input type="file" accept="application/json,.json" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (file) void run(async () => importSave(JSON.parse(await file.text())), 'Imported as separate campaigns.'); event.target.value = ''; }}/></label>{legacyCatalogsAvailable() && <button disabled={busy} onClick={() => void run(importLegacyCatalogs, 'Browser catalogs imported into this campaign.')}>Import old browser catalogs</button>}</div>
      <p role="status">{message}</p>
        </div>
      </DialogContent>
    </Dialog>
    <Dialog open={deleteTarget !== null} onOpenChange={open => { if (!open && !busy) setDeleteTarget(null); }}><DialogContent className="campaign-delete-dialog" onCloseAutoFocus={event => { event.preventDefault(); campaignTrigger.current?.focus(); }}><DialogHeader><DialogTitle>Delete campaign “{deleteTarget?.name}”?</DialogTitle><DialogDescription>{deleteTarget?.scenario} · {deleteTarget?.date}. This removes this studio and its saved progress. It cannot be undone.</DialogDescription></DialogHeader><div className="campaign-delete-actions"><button disabled={busy} onClick={() => setDeleteTarget(null)}>Cancel</button><button className="campaign-delete-confirm" disabled={busy || deleteTarget?.id === active?.id} onClick={() => { if (deleteTarget) void run(async () => { await deleteCampaign(deleteTarget.id); setDeleteTarget(null); }, 'Campaign deleted.'); }}>{busy ? 'Deleting…' : 'Delete campaign'}</button></div>{message && <p role="alert">{message}</p>}</DialogContent></Dialog>
  </>;
}
