import type { BuildingDefinition } from '@/domain/buildings';
import { BuildingConstructionCard } from './BuildingConstructionCard';
import { buildingArtwork } from './buildingArtwork';
import { navigateConnected } from './navigation';
import { useBuildingConstruction } from './useBuildingConstruction';
import type { StudioArea } from './studioAreas';

export function DepartmentOpening({ area, plan, balance }: {
  area: StudioArea; plan: BuildingDefinition; balance: number;
}) {
  const construction = useBuildingConstruction();
  const title = area === 'administration' ? 'Administration' : area === 'research' ? 'Research & development' : plan.name;
  return <section className="department-opening" aria-labelledby="department-opening-title">
    <div className="department-opening-copy">
      <h1 id="department-opening-title">{title}</h1>
      <p>{area === 'administration' ? 'Oversee studio facilities and support your staff.' : plan.description}</p>
      <h2>Start with your first building</h2>
      <p>Build {plan.name === title ? 'the department' : `the ${plan.name.toLowerCase()}`} to establish this part of your studio.</p>
      <p className="department-opening-next">{plan.departmentId
        ? 'Once construction starts, you can assign a manager and prepare your team. Work begins when the building is ready.'
        : area === 'research' ? 'The laboratory can be built now. Research projects and engineer staffing are not available yet.'
        : 'The retreat can be built now. Recovery services and staffing are not available yet.'}</p>
    </div>
    <div className="department-opening-building">
      <BuildingConstructionCard plan={{...plan, art: buildingArtwork[plan.id]}} busy={construction.busy}
        disabled={construction.disabled} insufficientFunds={balance < plan.constructionCost}
        onBuild={() => void construction.build(plan)} onRead={() => navigateConnected(`/encyclopedia?building=${plan.id}`)}/>
      {construction.message && <p role="alert">{construction.message}</p>}
    </div>
  </section>;
}
