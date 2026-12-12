import { normalizeBuildingLevels } from '../domain/buildings';
import type { Workspace } from './schema';

/** Repair ownership stripped by the pre-sandbox server without replacing campaign progress. */
export function migrateBuildingOwnership(source: Workspace): { workspace: Workspace; changed: boolean } {
  let changed = false;
  const campaigns = source.campaigns.map(campaign => {
    const ui = campaign.snapshot.ui;
    const departments = ui.departments.map(department => {
      if (department.built !== undefined) return department;
      changed = true;
      return { ...department, built: ui.startScenario !== 'sandbox' };
    });
    const leveled = normalizeBuildingLevels({ ...ui, departments });
    if (leveled.buildingLevels !== ui.buildingLevels) changed = true;
    return { ...campaign, snapshot: { ...campaign.snapshot, ui: leveled } };
  });
  return { workspace: changed ? { ...source, campaigns } : source, changed };
}
