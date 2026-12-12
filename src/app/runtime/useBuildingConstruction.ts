import { useRef, useState } from 'react';
import type { BuildingDefinition } from '@/domain/buildings';
import { buildingConstruction } from '@/domain/buildings';
import { flushSave, usePersistence } from '@/persistence/runtime';
import { useStudioStore } from '@/store/useStudioStore';

export function useBuildingConstruction() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const inFlight = useRef(false);
  const saveStatus = usePersistence(state => state.status);
  const disabled = busy || ['error', 'conflict', 'loading'].includes(saveStatus);
  const build = async (plan: BuildingDefinition) => {
    if (inFlight.current || disabled) return false;
    inFlight.current = true;
    setBusy(true);
    setMessage('');
    try {
      await flushSave();
      useStudioStore.getState().buildBuilding(plan.id);
      if (!buildingConstruction(useStudioStore.getState().ui, plan.id)) {
        setMessage('Construction could not start. Check your balance and available buildings.');
        return false;
      }
      await flushSave();
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save construction.');
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return { build, busy, disabled, message, clearMessage: () => setMessage('') };
}
