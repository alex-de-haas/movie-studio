import { producerCapacity, studioProducers } from '@/domain/producerEmployment';
import { useState } from 'react';
import { ArrowUpCircle, Clock3 } from 'lucide-react';
import { buildingLevel, buildingConstruction, nextBuildingUpgrade, writerCapacity, stageCapacityAtLevel, type BuildingId } from '@/domain/buildings';
import { useStudioStore } from '@/store/useStudioStore';
import { flushSave } from '@/persistence/runtime';
import { money } from '@/lib/format';
import './building-upgrade.css';

export function BuildingUpgradeControl({id}: {id: BuildingId}) {
  const ui = useStudioStore(state => state.ui);
  const people = useStudioStore(state => state.employeeMarket);
  const producers = `${studioProducers(people).length}/${producerCapacity(ui)} producers`;
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const level = buildingLevel(ui, id);
  const next = nextBuildingUpgrade(ui, id);
  const pending = ui.buildingUpgrades?.find(order => order.buildingId === id);
  const construction = buildingConstruction(ui, id);
  if (construction) return <div className="building-upgrade" data-building-upgrade={id}><span><strong>Level 1 · Under construction</strong>{id === 'preprod' && <small>{producers}</small>}{id === 'script' && <small>{ui.departments.find(d => d.departmentId === 'script')?.staff.length ?? 0}/{writerCapacity(ui)} writers</small>}</span></div>;
  if (!level) return null;
  const capacity = id === 'script' ? `${ui.departments.find(d => d.departmentId === 'script')?.staff.length ?? 0}/${writerCapacity(ui)} writers`
    : id === 'preprod' ? producers : id === 'pavilion' ? `${ui.pavilion.stagesTotal} ${ui.pavilion.stagesTotal === 1 ? 'stage' : 'stages'} · Quality ${ui.pavilion.qualityLevel}` : '';
  const benefit = next ? (id === 'script' || id === 'preprod') ? `Capacity: ${next.targetLevel === 2 ? 5 : 10} ${id === 'script' ? 'writers' : 'producers'}` : `${stageCapacityAtLevel(next.targetLevel)} stages · Quality ${next.targetLevel}` : '';
  return <div className="building-upgrade" data-building-upgrade={id}>
    <span><strong>Level {level}</strong>{capacity && <small>{capacity}</small>}</span>
    {pending ? <span className="building-upgrade-pending" role="status"><Clock3 size={15}/> Level {pending.targetLevel} · {pending.daysRemaining} {pending.daysRemaining === 1 ? 'day' : 'days'} left<progress aria-label="Building upgrade progress" max={pending.totalDays} value={pending.totalDays-pending.daysRemaining}/></span>
      : next ? <button type="button" title={`${benefit}. ${next.days} days. Operations continue at the current level.${ui.topBar.balance < next.cost ? ' Not enough funds.' : ''}`} disabled={busy || ui.topBar.balance < next.cost} onClick={async () => {
        setBusy(true);setError('');
        try {await flushSave();useStudioStore.getState().upgradeBuilding(id);await flushSave();}
        catch (reason) {setError(reason instanceof Error ? reason.message : 'Could not save the upgrade.');}
        finally {setBusy(false);}
      }}><ArrowUpCircle size={16}/><span>Upgrade to level {next.targetLevel}<small>{money(next.cost)} · {next.days} days · {benefit}</small></span></button>
      : (id === 'script' || id === 'preprod' || id === 'pavilion') && <small>Maximum level</small>}
    {error && <span role="alert">{error}</span>}
  </div>;
}
