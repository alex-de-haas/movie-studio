import { useState } from 'react';
import stageArt from '../../../docs/design/assets/building-stage.png';
import outdoorArt from '../../../docs/design/assets/workshop-rainy-city.png';
import { getScriptTagInfo } from '@/domain/scriptTags';
import { forecastScenes, locationCards, sceneLocationProblem, type LocationCard } from '@/domain/scenePlanning';
import type { SceneLocationPlan, StudioUiModel, TimelineProject } from '@/domain/uiTypes';
import './scene-location-cards.css';

type SceneContext = { ui: StudioUiModel; project: TimelineProject | null; plan: SceneLocationPlan[]; onChange: (plan: SceneLocationPlan[]) => void };
export function useSceneCards({ ui, project, plan, onChange }: SceneContext) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [message, setMessage] = useState('Select a scene, then choose a card. You can also drag a location directly onto a scene.');
  const assign = (sceneId: string, cardId: string) => {
    if (!project) return;
    const problem = sceneLocationProblem(ui, project, plan, sceneId, cardId);
    if (problem) { setMessage(problem); return; }
    const card = locationCards(ui.pavilion).find(item => item.id === cardId)!;
    onChange(plan.map(scene => scene.sceneId === sceneId ? { ...scene, locationType: card.type, locationCardId: card.id } : scene));
    setMessage(`${card.name} assigned. Dates are estimates and will be checked again before preparation starts.`);
    setSelectedId(sceneId);
  };
  const move = (sceneId: string, direction: -1 | 1) => {
    const index = plan.findIndex(scene => scene.sceneId === sceneId), next = index + direction;
    if (index < 0 || next < 0 || next >= plan.length) return;
    const copy = [...plan]; [copy[index], copy[next]] = [copy[next], copy[index]];
    onChange(copy); setMessage('Shooting order changed. Check the recalculated dates and any conflicts.');
  };
  return { selectedId, setSelectedId, draggedId, setDraggedId, message, setMessage, assign, move };
}
type Controller = ReturnType<typeof useSceneCards>;
type Props = SceneContext & { controller: Controller };

function LocationArtwork({ card, legacy = false }: { card: LocationCard; legacy?: boolean }) {
  return <span className="location-art-card"><img src={card.type === 'pavilion' ? stageArt : outdoorArt} alt="" draggable={false}/><span className="location-art-caption"><small>{card.type === 'pavilion' ? 'Studio facility' : 'Exterior shooting'}</small><strong>{card.name}</strong><span>{legacy ? 'Earlier type-only plan' : card.type === 'pavilion' ? `Quality ${card.quality} · reusable location` : 'No sound stage needed'}</span></span></span>;
}

export function SceneSequence({ ui, project, plan, onChange, controller, onSelect, onRefresh }: Props & { onSelect: () => void; onRefresh: () => void }) {
  if (!project) return null;
  const timings = forecastScenes(project, plan, ui.topBar.currentDate);
  const cards = locationCards(ui.pavilion);
  return <section className="pp-scene-section" aria-label="Scene shooting plan">
    <div className="pp-section-heading"><h2>Plan the shoot</h2><button className="pp-clear" onClick={onRefresh}>Refresh scene plan</button></div>
    <p className="scene-plan-intro">Place a location card on each scene. Move scenes earlier or later to arrange the shooting order; their screenplay acts stay the same.</p>
    <div className="scene-estimate"><strong>{timings[0]?.start} — {timings[timings.length - 1]?.end}</strong><span>Estimated shooting window · {timings.reduce((sum,item) => sum + item.days,0)} days</span><p>Assumes uninterrupted preparation and shooting. Delays may shift every date.</p></div>
    <ol className="scene-card-sequence">{plan.map((scene,index) => {
      const card = cards.find(item => item.id === scene.locationCardId);
      const legacy = scene.locationCardId === undefined;
      const legacyCard: LocationCard = { id:'legacy', type:scene.locationType, name:scene.locationType === 'outdoor' ? 'On location' : 'Any sound stage', quality:ui.pavilion.qualityLevel };
      const timing = timings[index];
      const problem = scene.locationCardId ? sceneLocationProblem(ui, project, plan, scene.sceneId, scene.locationCardId) : null;
      const dragProblem = controller.draggedId ? sceneLocationProblem(ui,project,plan,scene.sceneId,controller.draggedId) : null;
      return <li key={scene.sceneId} data-scene-id={scene.sceneId}>
        <div className="scene-sequence-number"><span>{String(index + 1).padStart(2,'0')}</span><div><button aria-label={`Move ${scene.sceneId} earlier`} disabled={index===0} onClick={()=>controller.move(scene.sceneId,-1)}>←</button><button aria-label={`Move ${scene.sceneId} later`} disabled={index===plan.length-1} onClick={()=>controller.move(scene.sceneId,1)}>→</button></div></div>
        <h3>{scene.title ?? `Scene ${index + 1}`}</h3>
        <p className="scene-source">{scene.sourceTags?.length ? scene.sourceTags.map(id=>getScriptTagInfo(id).label).join(' · ') : 'Screenplay structure'} · {scene.allowedLocationTypes.length === 1 ? `${scene.allowedLocationTypes[0] === 'pavilion' ? 'Sound stage' : 'Outdoor'} required` : 'Sound stage or outdoor'}</p>
        <button className="scene-location-slot" data-scene-slot={scene.sceneId} data-active={controller.selectedId===scene.sceneId} data-drop={controller.draggedId ? dragProblem ? 'blocked' : 'allowed' : undefined} aria-label={`Choose location for ${scene.sceneId}`} aria-pressed={controller.selectedId===scene.sceneId} onClick={()=>{controller.setSelectedId(scene.sceneId);controller.setMessage('Choose an available card for the selected scene.');onSelect();}} onDragOver={event=>{event.preventDefault();event.dataTransfer.dropEffect='copy';}} onDrop={event=>{event.preventDefault();const id=event.dataTransfer.getData('application/x-moviestudio-location');if(id)controller.assign(scene.sceneId,id);controller.setDraggedId(null);onSelect();}}>
          {card || legacy ? <LocationArtwork card={card ?? legacyCard} legacy={legacy}/> : <span className="scene-location-empty"><b>+</b><strong>{scene.locationCardId ? 'Replace unavailable location' : 'Place a location'}</strong><small>{scene.allowedLocationTypes.length===1 ? `${scene.allowedLocationTypes[0] === 'pavilion' ? 'Sound stage' : 'Outdoor'} card required` : 'Sound stage or outdoor card'}</small></span>}
        </button>
        <div className="scene-date-range"><strong>{timing.days} shooting days</strong><span>{timing.start} — {timing.end}</span></div>
        {problem && <p className="scene-card-problem" role="status">{problem}</p>}
        {(card || legacy) && <button className="pp-clear" aria-label={`Clear location for ${scene.sceneId}`} onClick={()=>onChange(plan.map(item=>item.sceneId===scene.sceneId?{...item,locationCardId:null}:item))}>Remove card</button>}
      </li>;
    })}</ol>
    {plan.some(scene => scene.locationCardId === undefined) && <p className="pp-note">Earlier plans retain their location types until you assign specific cards.</p>}
  </section>;
}

export function LocationDeck({ ui, project, plan, controller }: Props) {
  const selected = plan.find(scene=>scene.sceneId===controller.selectedId);
  const timing = project && selected ? forecastScenes(project,plan,ui.topBar.currentDate).find(item=>item.sceneId===selected.sceneId) : null;
  return <>
    <header><h2>Location cards</h2><p>{ui.pavilion.name} · {ui.pavilion.stagesTotal} sound stages</p></header>
    <p className="location-deck-note">Each stage uses the complex's current quality. Availability below is a forecast for the selected scene.</p>
    <div className="pp-deck-guidance"><p role="status">{controller.message}</p>{selected && <strong>{selected.title ?? selected.sceneId}</strong>}{timing && <p>{timing.start} — {timing.end}</p>}</div>
    <div className="pp-deck-cards location-deck-cards">{locationCards(ui.pavilion).map(card=>{
      const problem = project && selected ? sceneLocationProblem(ui,project,plan,selected.sceneId,card.id) : null;
      return <div className="location-deck-entry" key={card.id}><button className="pp-deck-card" data-location-card={card.id} aria-label={`Assign ${card.name}`} aria-disabled={Boolean(problem)} draggable={!problem} onDragStart={event=>{if(problem){event.preventDefault();return;}event.dataTransfer.setData('application/x-moviestudio-location',card.id);event.dataTransfer.effectAllowed='copy';controller.setDraggedId(card.id);}} onDragEnd={()=>controller.setDraggedId(null)} onClick={()=>{if(problem){controller.setMessage(problem);return;}if(selected)controller.assign(selected.sceneId,card.id);else controller.setMessage('Choose a scene first, or drag this card onto a compatible scene.');}}><LocationArtwork card={card}/></button>{problem ? <p className="location-unavailable">{problem}</p> : <p className="location-available">{selected ? 'Fits current forecast' : 'Select a scene to check dates'}</p>}</div>;
    })}</div>
    <footer>Estimated dates · rechecked before preparation</footer>
  </>;
}
