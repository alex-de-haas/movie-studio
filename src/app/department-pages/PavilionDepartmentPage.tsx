import { CalendarDays, Clapperboard, Wallet } from 'lucide-react';
import type { DepartmentViewModel, ManagerProfile, StudioUiModel } from '@/domain/uiTypes';
import { buildingConstruction } from '@/domain/buildings';
import { forecastReservations, locationCards } from '@/domain/scenePlanning';
import { BuildingUpgradeControl } from '@/app/runtime/BuildingUpgradeControl';
import { DepartmentBoardHeader } from './common/DepartmentBoardHeader';
import { money } from '@/lib/format';
import stageArt from '../../../docs/design/assets/building-stage.png';
import './pavilion-department.css';

interface PavilionDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  departmentOperational: boolean;
  studio: StudioUiModel;
  onFireManager: (departmentId: DepartmentViewModel['departmentId']) => void;
  onOpenHireManager: () => void;
  onOpenProjectDetails?: (projectId: string) => void;
}

const dateLabel = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});

export function PavilionDepartmentPage({ selectedDepartment, managerProfile, departmentOperational, studio,
  onFireManager, onOpenHireManager, onOpenProjectDetails }: PavilionDepartmentPageProps) {
  const construction = buildingConstruction(studio, 'pavilion');
  const stages = locationCards(construction ? { ...studio.pavilion, stagesTotal: 1, qualityLevel: 1 } : studio.pavilion).filter(card => card.type === 'pavilion');
  const reservations = forecastReservations(studio, '').sort((a, b) => a.start.localeCompare(b.start) || a.film.localeCompare(b.film));
  const filmCount = new Set(reservations.map(row => row.projectId)).size;

  return <section className="sw-room pv-room" aria-label="Sound stage complex">
    <div className="sw-staff-strip">
      <DepartmentBoardHeader actionsBesideManager title="Sound stage complex" manager={managerProfile}
        onDismissManager={() => onFireManager('pavilion')} onHireManager={onOpenHireManager}>{null}</DepartmentBoardHeader>
      <div className="pv-department-note">
        <Clapperboard size={22} aria-hidden="true"/>
        <p>Assign sound stages to scenes while preparing a film.</p>
        <span>Upgrade the complex to add stages and improve their quality.</span>
      </div>
    </div>
    <div className="sw-table pv-table">
      <div className="sw-section-title">
        <BuildingUpgradeControl id="pavilion"/>
        <div className="pv-upkeep"><Wallet size={15} aria-hidden="true"/><span><strong>{money(selectedDepartment.kpi.upkeepCostPerDay)}</strong> / day<small>Building upkeep</small></span></div>
      </div>
      <div className="pv-stage-scroll" role="region" aria-label="Sound stages and planned scenes" tabIndex={0}>
        <div className="pv-stage-heading"><h2>Sound stages</h2><span>{filmCount} {filmCount === 1 ? 'film' : 'films'} with planned scenes</span></div>
        <p className="sw-hint">Dates are forecasts from film plans. Assignments and progress can change them.</p>
        <div className="pv-stages">
          {stages.map(stage => {
            const scenes = reservations.filter(row => row.cardId === stage.id);
            return <article className="pv-stage" key={stage.id} aria-label={stage.name}>
              <div className="pv-stage-art">
                <img src={stageArt} alt=""/>
                <span className="pv-stage-status">{construction ? 'Under construction' : departmentOperational ? 'Operational' : 'Operations paused'}</span>
                <div><h3>{stage.name}</h3><span>Quality {stage.quality}</span></div>
              </div>
              <div className="pv-stage-plan">
                <div className="pv-plan-heading"><h4><CalendarDays size={15} aria-hidden="true"/>Planned use</h4><span>{scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}</span></div>
                {scenes.length ? <ul>{scenes.map(row => {
                  const project = studio.timeline.find(item => item.projectId === row.projectId);
                  const plan = project?.stage === 'script' ? project.preparationDraft?.scenePlan : project?.scenePlan;
                  const sceneIndex = plan?.findIndex(item => item.sceneId === row.sceneId) ?? -1;
                  const scene = sceneIndex >= 0 ? plan?.[sceneIndex] : undefined;
                  return <li key={`${row.projectId}-${row.sceneId}`}>
                    {onOpenProjectDetails ? <button type="button" onClick={() => onOpenProjectDetails(row.projectId)}>{row.film}</button> : <strong>{row.film}</strong>}
                    <span>{scene?.title || (sceneIndex >= 0 ? `Scene ${sceneIndex + 1}` : 'Scene')}</span>
                    <small>{dateLabel(row.start)} – {dateLabel(row.end)}</small>
                    {(row.provisional || row.automatic) && <em>{[row.provisional && 'Preparation draft', row.automatic && 'Estimated stage assignment'].filter(Boolean).join(' · ')}</em>}
                  </li>;
                })}</ul> : <div className="pv-stage-empty"><Clapperboard size={25} aria-hidden="true"/><strong>No scenes planned</strong><span>{construction ? 'This stage opens when construction is complete.' : 'Choose this stage for a scene in pre-production.'}</span></div>}
              </div>
            </article>;
          })}
          {!stages.length && <p className="sw-hint">Sound stages will appear when construction is complete.</p>}
        </div>
      </div>
    </div>
  </section>;
}
