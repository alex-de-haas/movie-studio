import { useBuildingConstruction } from './useBuildingConstruction';
import { StudioBuildings, type StudioArea } from './StudioBuildings';
import { StudioCalendar, StudioEventRibbon, scheduleIcons } from './StudioCalendar';
import { studioSchedule } from './studioSchedule';
import type { BuildingId } from '@/domain/buildings';
import { FlaskConical } from 'lucide-react';
import { BuildingConstructionCard } from './BuildingConstructionCard';
import { isDepartmentOperational } from '@/domain/departmentOperations';
import { flushSave, usePersistence } from '@/persistence/runtime';
import { buildingDefinitions, buildingConstruction, ownsBuilding } from '@/domain/buildings';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useStudioStore } from '@/store/useStudioStore';
import { navigateConnected } from './navigation';
import type { DepartmentId, StudioUiModel } from '@/domain/uiTypes';
import { buildingArtwork } from './buildingArtwork';
import './studio-hud.css';
import { Layers, CalendarDays, Wallet, Star, Landmark, Users, Clapperboard, BookOpen, Menu, Minus, Plus, Play, Pause, CircleAlert, Clock3, Save, LoaderCircle } from 'lucide-react';
import { ControlTooltip } from '@/components/ui/control-tooltip';
import { hudProjectStatus, isProjectVisibleInFacilityShelf } from './hudProjectStatus';

const names: Record<DepartmentId,string> = {script:'Writing department',preprod:'Pre-production',prod:'Production',post:'Post-production',release:'Distribution',pavilion:'Sound stages'};
const money=(value:number)=>'$'+Math.round(value).toLocaleString('en-US');
const plans=buildingDefinitions.map(plan=>({...plan,art:buildingArtwork[plan.id]}));
export function StudioHud({ui,staffCount,onBudget,onNavigation,onDepartment,attention,activeDepartmentId,activeArea,onHireManager}: {
  activeDepartmentId?:DepartmentId;activeArea?:StudioArea;onHireManager:()=>void;
  ui:StudioUiModel;staffCount:number;onBudget:()=>void;onNavigation:()=>void;onDepartment:(id:DepartmentId)=>void;attention:Partial<Record<DepartmentId,boolean>>;
}) {
  const [host,setHost]=useState<HTMLElement|null>(null);
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [catalogIds,setCatalogIds]=useState<readonly BuildingId[]|null>(null);
  const starts=useRef(new Map<string,string>());
  const schedule=useMemo(()=>{const next=new Map(starts.current);return {blocks:studioSchedule(ui,next),starts:next};},[ui]);
  useEffect(()=>{starts.current=schedule.starts;},[schedule]);
  const blocks=schedule.blocks;
  const activeCampaign=usePersistence(state=>state.workspace?.campaigns.find(c=>c.id===state.workspace?.activeCampaignId)?.name ?? 'Movie Studio');
  const area=activeArea;
  const [panel,setPanel]=useState<'standing'|'construction'|null>(null);
  const construction=useBuildingConstruction();
  const catalogDialog=useRef<HTMLDivElement>(null);

  const saveStatus=usePersistence(state=>state.status);
  const savedAt=usePersistence(state=>state.savedAt);
  const [saveBusy,setSaveBusy]=useState(false);
  const saveLabel=({saved:'Saved',pending:'Unsaved changes',saving:'Saving…',error:'Save failed — retry',conflict:'Save conflict',loading:'Opening…'})[saveStatus];
  const saveDescription=`${saveLabel}${savedAt&&saveStatus==='saved'?` · ${new Date(savedAt).toLocaleTimeString()}`:''}`;
  const saveNow=async()=>{setSaveBusy(true);try{await flushSave();}catch{/* PersistenceShell displays recovery actions. */}finally{setSaveBusy(false);}};
  useEffect(()=>setHost(document.getElementById('studio-hud-root')),[]);
  useEffect(()=>{setPanel(null);},[ui.activePreparationProjectId]);
  const dayProgress=useStudioStore(state=>state.dayProgress);
  const state=useStudioStore.getState();
  const go=(route:string)=>{setPanel(null);navigateConnected(route);};
  const availablePlans=plans.filter(plan=>(!catalogIds||catalogIds.includes(plan.id))&&!ownsBuilding(ui,plan)&&!buildingConstruction(ui,plan.id));
  const openConstruction=(ids:readonly BuildingId[]|null=null)=>{setCatalogIds(ids);construction.clearMessage();setPanel('construction');};
  const buildSelected=async(plan: typeof plans[number])=>{
    if(await construction.build(plan))setPanel(null);
  };
  const pending=ui.stageCompletionEvents.length;
  const date=new Date(ui.topBar.currentDate+'T00:00:00Z').toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const stoppedDepartment = activeDepartmentId && ui.departments.find(department =>
    department.departmentId === activeDepartmentId && department.built !== false &&
    !buildingConstruction(ui, activeDepartmentId) && !isDepartmentOperational(ui, activeDepartmentId));
  if(!host)return null;
  return createPortal(<>
    <div className="studio-command-bar" aria-label="Studio dashboard">
      <ControlTooltip text="Studio menu — departments, projects and editors"><button className="hud-menu" aria-label="Open studio navigation" onClick={onNavigation}><Menu size={18} aria-hidden="true"/></button></ControlTooltip>
      <button className="studio-name" onClick={onNavigation}>{activeCampaign}</button>
      <ControlTooltip text="Studio balance — open the expense breakdown"><button className="hud-metric hud-budget" aria-label="Studio budget" onClick={onBudget}><Wallet size={17} aria-hidden="true"/><strong>{money(ui.topBar.balance)}</strong></button></ControlTooltip>
      <ControlTooltip text="Reputation — the studio’s standing in the film industry"><button className="hud-metric" aria-label="Studio reputation" onClick={()=>setPanel('standing')}><Star size={17} aria-hidden="true"/><strong>{ui.topBar.reputation}</strong></button></ControlTooltip>
      <ControlTooltip text="Influence — open studio standings"><button className="hud-metric" aria-label="Studio influence" onClick={()=>setPanel('standing')}><Landmark size={17} aria-hidden="true"/><strong>{ui.topBar.influence}</strong></button></ControlTooltip>
      <ControlTooltip text={`${staffCount} studio employees — open personnel management`}><button className="hud-metric" aria-label="Open studio employees" onClick={()=>go('/team')}><Users size={17} aria-hidden="true"/><strong>{staffCount}</strong></button></ControlTooltip>
      <ControlTooltip text="Studio calendar — all scheduled work"><button className="hud-metric hud-projects" aria-label="Open studio calendar" onClick={()=>setCalendarOpen(true)}><Clapperboard size={18} aria-hidden="true"/></button></ControlTooltip>
      <ControlTooltip text="Card collection"><button className="hud-metric" aria-label="Open collection" onClick={()=>go('/collection')}><Layers size={18} aria-hidden="true"/></button></ControlTooltip>
      <ControlTooltip text="Encyclopedia — buildings and technologies"><button className="hud-metric hud-encyclopedia" aria-label="Open encyclopedia" onClick={()=>go('/encyclopedia')}><BookOpen size={18} aria-hidden="true"/></button></ControlTooltip>
      <ControlTooltip text={`Save now · ${saveDescription}`}><button className="hud-metric hud-save" aria-label="Save now" data-save-status={saveStatus} disabled={saveBusy||saveStatus==='saving'||saveStatus==='loading'||saveStatus==='conflict'} onClick={()=>void saveNow()}>{saveBusy||saveStatus==='saving'?<LoaderCircle size={18} className="animate-spin" aria-hidden="true"/>:saveStatus==='error'||saveStatus==='conflict'?<CircleAlert size={18} aria-hidden="true"/>:<Save size={18} aria-hidden="true"/>}<span className="sr-only" role="status">{saveDescription}</span></button></ControlTooltip>
    </div>
    <div className="studio-time-ribbon"><div className="studio-date-controls">      <ControlTooltip text={`${date} · Production plan${pending?` · ${pending} pending decisions`:''}`}><button className="hud-metric hud-date" aria-label="Open studio calendar from date" onClick={()=>setCalendarOpen(true)}><CalendarDays size={16} aria-hidden="true"/><strong>{date}</strong><span className="hud-day-progress" role="progressbar" aria-label="Current day progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(dayProgress*100)}><i style={{width:`${dayProgress*100}%`}}/></span></button></ControlTooltip>
      <div className="hud-time" aria-label="Time controls"><ControlTooltip text="Decrease simulation speed"><button aria-label="Decrease speed" onClick={state.decreaseTimeSpeed}><Minus size={14} aria-hidden="true"/></button></ControlTooltip><ControlTooltip text={ui.topBar.timeSpeed===0?'Resume the studio calendar':'Pause the studio calendar'}><button aria-label={ui.topBar.timeSpeed===0?'Resume time':'Pause time'} onClick={state.togglePause}>{ui.topBar.timeSpeed===0?<Play size={15} aria-hidden="true"/>:<Pause size={15} aria-hidden="true"/>}{ui.topBar.timeSpeed>0&&<span>{ui.topBar.timeSpeed}×</span>}</button></ControlTooltip><ControlTooltip text="Increase simulation speed"><button aria-label="Increase speed" onClick={state.increaseTimeSpeed}><Plus size={14} aria-hidden="true"/></button></ControlTooltip></div>
</div><StudioEventRibbon blocks={blocks} today={ui.topBar.currentDate} onOpen={go}/></div>
    <nav className="studio-department-rail" aria-label="Studio departments">
      {(['script','preprod','prod','post','release'] as const).map(id=>{
        const plan=plans.find(p=>p.id===id)!;
        const Icon=scheduleIcons[id];
        const projects=ui.timeline.filter(project=>project.stage===id&&isProjectVisibleInFacilityShelf(project,ui));
        const construction=buildingConstruction(ui,id);
        const owned=ownsBuilding(ui,plan);
        const stopped=owned&&!construction&&!isDepartmentOperational(ui,id);
        return <section className="studio-department-card" data-facility-id={id} aria-current={area===id||(id==='prod'&&area==='pavilion')?'page':undefined} key={id}>
          <img src={plan.art} alt=""/>
          <button className="studio-department-title" aria-label={`Open ${names[id]}`} onClick={()=>onDepartment(id)}><Icon size={19}/><strong>{id==='script'?'Writing':names[id]}</strong>{(attention[id]||stopped)&&<span aria-label={stopped?'Operations stopped':'Needs attention'}>!</span>}</button>
          <div className="studio-department-projects">{construction?<span>Under construction · {construction.daysRemaining} days</span>:!owned?<button onClick={()=>onDepartment(id)}>Build department</button>:projects.slice(0,2).map(project=>{const status=hudProjectStatus(project,ui);return <button key={project.projectId} data-hud-project={project.projectId} aria-label={`Open film: ${project.title}`} title={`${project.title} · ${status.label}`} onClick={()=>go(`/film/${encodeURIComponent(project.projectId)}`)}><span><strong>{project.title}</strong><small>{status.percent}%</small></span><progress aria-label={`Stage progress for ${project.title}`} max={100} value={status.percent}/></button>;})}{owned&&!construction&&!projects.length&&<span>No active projects</span>}</div>
          {projects.length>2&&<button className="studio-department-more" onClick={()=>go(`/desk?stage=${id}`)}>+ {projects.length-2} more</button>}
        </section>;
      })}
      {(['administration','research'] as const).map(id=><section key={id} className="studio-department-card" aria-current={area===id?'page':undefined}><img src={buildingArtwork[id==='research'?'research':'wellbeing']} alt=""/><button className="studio-department-title" onClick={()=>go(`/game/${id}`)}>{id==='research'?<FlaskConical size={19}/>:<Landmark size={19}/>}<strong>{id==='research'?'R&D':'Administration'}</strong></button><div className="studio-department-projects"><span>{id==='research'?'Facilities':`${ui.buildingConstruction?.length??0} construction projects`}</span></div></section>)}
      <button className="studio-all-buildings" aria-label="Open building catalog" onClick={()=>openConstruction()}><Plus size={15}/> All building plans</button>
    </nav>
    {area&&<StudioBuildings key={area} ui={ui} area={area} onBuild={openConstruction}/>}
    <StudioCalendar open={calendarOpen} onOpenChange={setCalendarOpen} blocks={blocks} today={ui.topBar.currentDate} onOpen={go}/>
    {activeDepartmentId && buildingConstruction(ui, activeDepartmentId) && <div className="department-stopped-banner department-construction-banner" role="status"><Clock3 size={22}/><div><strong>Under construction · {buildingConstruction(ui, activeDepartmentId)!.daysRemaining} days left</strong><span>You can staff this department now. Work starts after construction. Hired staff receive their daily salary immediately.</span></div></div>}
    {stoppedDepartment && <div className="department-stopped-banner" role="alert">
      <CircleAlert size={22} aria-hidden="true"/>
      <div><strong>{names[stoppedDepartment.departmentId]} is stopped</strong><span>Assign a manager from your team or hire one to resume operations.</span></div>
      <button type="button" onClick={onHireManager}>Choose manager</button>
    </div>}
    <Dialog open={panel!==null} onOpenChange={open=>{if(!open)setPanel(null);}}><DialogContent ref={catalogDialog} onOpenAutoFocus={event=>{if(panel==='construction'){event.preventDefault();catalogDialog.current?.focus();}}} className={`hud-dialog${panel==='construction'?' building-catalog-dialog':''}`} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();setPanel(null);}}}><DialogHeader className={panel==='construction'?'sr-only':undefined}><DialogTitle>{panel==='construction'?'Grow your studio':'Studio standing'}</DialogTitle><DialogDescription>{panel==='construction'?'Choose a building to add to your studio.':'The current standing of this studio in the campaign.'}</DialogDescription></DialogHeader>
      {construction.message&&<p role="status">{construction.message}</p>}
      {panel==='standing'&&<div className="hud-standing"><div><span>Reputation</span><strong>{ui.topBar.reputation}</strong><p>The studio’s reputation in the film industry.</p></div><div><span>Influence</span><strong>{ui.topBar.influence}</strong><p>The studio’s influence in the industry.</p></div><button onClick={()=>go('/desk')}>Explore your films and their results</button></div>}
      {panel==='construction'&&<><div className="building-plan-cards">{availablePlans.map(plan=><BuildingConstructionCard key={plan.id} plan={plan} insufficientFunds={ui.topBar.balance < plan.constructionCost} busy={construction.busy} disabled={construction.disabled} onBuild={()=>void buildSelected(plan)} onRead={()=>go(`/encyclopedia?building=${plan.id}`)}/>)}</div>{!availablePlans.length&&<p>All building types are built or under construction.</p>}</>}
    </DialogContent></Dialog>
  </>,host);
}
