import { useState } from 'react';
import { ArrowUpCircle, BookOpen, DoorOpen, Plus } from 'lucide-react';
import { buildingConstruction, buildingDefinitions, buildingLevel, nextBuildingUpgrade, ownsBuilding, type BuildingId } from '@/domain/buildings';
import type { StudioUiModel } from '@/domain/uiTypes';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { buildingArtwork } from './buildingArtwork';
import { BuildingUpgradeControl } from './BuildingUpgradeControl';
import { navigateConnected } from './navigation';

import { areaBuildings, departmentOpeningPlan, type StudioArea } from './studioAreas';
export type { StudioArea } from './studioAreas';
export function StudioBuildings({ui,area,onBuild}:{ui:StudioUiModel;area:StudioArea;onBuild:(ids:readonly BuildingId[])=>void}) {
  const [selected,setSelected]=useState<BuildingId|null>(null);
  const [upgrade,setUpgrade]=useState(false);
  const entries=buildingDefinitions.filter(b=>areaBuildings[area].includes(b.id));
  const owned=entries.filter(b=>ownsBuilding(ui,b)||buildingConstruction(ui,b.id));
  const available=entries.filter(b=>!ownsBuilding(ui,b)&&!buildingConstruction(ui,b.id));
  const plan=buildingDefinitions.find(b=>b.id===selected);
  const pending=plan&&buildingConstruction(ui,plan.id);
  const inspect=(id:BuildingId)=>{setSelected(id);setUpgrade(false);};
  if (departmentOpeningPlan(ui, area)) return null;
  return <>
    <aside className="studio-building-rail" aria-label="Department buildings">
      {owned.map(b=>{const construction=buildingConstruction(ui,b.id);const upgrading=ui.buildingUpgrades?.find(order=>order.buildingId===b.id);return <button key={b.id} className={`studio-building-card${construction?' is-building':''}`} aria-label={`Inspect ${b.name}`} onClick={()=>inspect(b.id)}><img src={buildingArtwork[b.id]} alt=""/><span><strong>{b.name}</strong><small>{construction?`Under construction · ${construction.daysRemaining} days`:upgrading?`Upgrading · ${upgrading.daysRemaining} days`:`Level ${buildingLevel(ui,b.id)}`}</small></span></button>;})}
      {available.length>0&&<button className="studio-building-card studio-building-add" aria-label={`Build a facility · ${available.length} available`} onClick={()=>onBuild(areaBuildings[area])}><Plus size={28}/><small>{available.length} available</small></button>}
    </aside>
    <Dialog open={Boolean(plan)} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent className="studio-building-inspector">
      {plan&&<><DialogHeader className="sr-only"><DialogTitle>{plan.name}</DialogTitle><DialogDescription>{plan.description}</DialogDescription></DialogHeader>
        <article className="studio-building-portrait"><img src={buildingArtwork[plan.id]} alt=""/><div><h2>{plan.name}</h2><p>{pending?`Under construction · ${pending.daysRemaining} days left`:`Level ${buildingLevel(ui,plan.id)}`}</p><p>{plan.description}</p>{pending&&<progress aria-label="Construction progress" max={pending.totalDays} value={pending.totalDays-pending.daysRemaining}/>}</div></article>
        <div className="studio-building-context">
          <button aria-label="Read building encyclopedia" title="Building encyclopedia" onClick={()=>{setSelected(null);navigateConnected(`/encyclopedia?building=${plan.id}`);}}><BookOpen size={21}/></button>
          {!pending&&nextBuildingUpgrade(ui,plan.id)&&<button aria-label="Upgrade building" title="Upgrade building" onClick={()=>setUpgrade(!upgrade)}><ArrowUpCircle size={21}/></button>}
          {plan.id==='pavilion'&&<button aria-label="Open sound stages" title="Open sound stages" onClick={()=>{setSelected(null);navigateConnected('/game/pavilion');}}><DoorOpen size={21}/></button>}
        </div>
        {(upgrade||ui.buildingUpgrades?.some(order=>order.buildingId===plan.id))&&<div className="studio-building-upgrade"><BuildingUpgradeControl id={plan.id}/></div>}
      </>}
    </DialogContent></Dialog>
  </>;
}

/** Actual construction data on the support table; no fictional research/recovery jobs. */
export function StudioSupportDesk({ui,research}:{ui:StudioUiModel;research:boolean}) {
  const orders=research?(ui.buildingConstruction??[]).filter(o=>o.buildingId==='research'):(ui.buildingConstruction??[]);
  return <section className="studio-support-desk" aria-label={research?'Research department':'Administration department'}>
    <div className="studio-support-intro"><h1>{research?'Research & development':'Administration'}</h1><p>{research?'Research projects and engineer teams are not available yet.':'Studio construction and facility work.'}</p></div>
    <div className="studio-work-orders">{orders.map(order=>{const plan=buildingDefinitions.find(b=>b.id===order.buildingId)!;return <article className="sw-paper studio-work-order" key={order.buildingId}><span>Construction</span><h2>{plan.name}</h2><p>{plan.description}</p><button className="studio-work-attachment" aria-label={`Read about ${plan.name}`} onClick={()=>navigateConnected(`/encyclopedia?building=${plan.id}`)}><img src={buildingArtwork[plan.id]} alt=""/></button><div><progress aria-label={`${plan.name} construction`} max={order.totalDays} value={order.totalDays-order.daysRemaining}/><small>{order.daysRemaining} days remaining</small></div></article>;})}</div>
    {!orders.length&&<p className="studio-support-empty">{research?'Inspect the laboratory or its building plan on the right.':'No construction in progress.'}</p>}
  </section>;
}
