import type { ContractYears } from '@/domain/employmentContracts';
import { canStaffDepartment } from '@/domain/departmentOperations';
import { availableManagerCandidates } from '@/domain/employeeMarket';
import type { DepartmentId, StudioUiModel } from '@/domain/uiTypes';
import { useStudioStore } from '@/store/useStudioStore';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import './employee-gallery.css';
import '../department-pages/script-department-board.css';
import './studio-roster.css';

export function ManagerAssignmentDialog({ui, departmentId, open, onOpenChange}: {
  ui: StudioUiModel; departmentId: DepartmentId; open: boolean; onOpenChange: (open: boolean) => void;
}) {
  const records = useStudioStore(state => state.employeeMarket);
  const market = availableManagerCandidates(ui.topBar.currentDate, records);
  const department = ui.departments.find(item => item.departmentId === departmentId)!;
  const current = ui.managers.find(manager => manager.id === department.managerId);
  const available = canStaffDepartment(ui, departmentId);
  const assign = (id: string, hire: boolean, years?: ContractYears) => {
    const state = useStudioStore.getState();
    if (hire) state.hireDepartmentManager({departmentId, managerId:id, years});
    else state.assignManager(departmentId,id);
    if (useStudioStore.getState().ui.departments.find(item => item.departmentId === departmentId)?.managerId !== id) throw new Error('This manager or department is no longer available.');
    onOpenChange(false);
  };
  return <PersonnelPickerDialog open={open} onOpenChange={onOpenChange} profession="a manager"
    description={`${department.name}. Replaced managers stay employed and continue receiving their daily salary.`}
    owned={ui.managers} market={market}
    status={!available ? 'Start construction before assigning a manager.' : undefined}
    footer={current && <div className="manager-current"><span>Current manager: <strong>{current.name}</strong></span><button type="button" onClick={() => {useStudioStore.getState().assignManager(departmentId,null);onOpenChange(false);}}>Unassign to reserve</button></div>}
    action={(person, mode) => {
      const owner = ui.departments.find(item => item.managerId === person.id);
      const selected = owner?.departmentId === departmentId;
      return { label: mode === 'market' ? `Hire and assign ${person.name}` : selected ? 'Currently assigned' : owner ? `Move from ${owner.name}` : `Assign ${person.name}`,
        disabled: !available || selected,
        activity: mode === 'market' ? undefined : owner ? `Managing · ${owner.name}` : 'Available · In reserve',
        note: mode === 'market' ? 'Joins your studio and starts receiving a daily salary.' : selected ? 'Managing this department.' : owner ? `${owner.name} will be left without a manager.` : 'In reserve · receiving a daily salary.',
        onClick: () => assign(person.id, mode === 'market', person.contractYears),
      };
    }}/>
}
