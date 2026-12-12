import type { DepartmentAction, DepartmentViewModel, ManagerProfile, StaffRef, TimelineProject } from "@/domain/uiTypes";
import { DepartmentBaseSection } from "@/app/department-pages/common/DepartmentBaseSection";
import { DepartmentProjectsCard } from "@/app/department-pages/common/DepartmentProjectsCard";
import { DepartmentStaffCard } from "@/app/department-pages/common/DepartmentStaffCard";

interface StandardDepartmentPageProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  departmentOperational: boolean;
  readyScriptsCount: number;
  departmentProjects: TimelineProject[];
  sortedStaff: StaffRef[];
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel["departmentId"]) => void;
  onOpenHireManager: () => void;
  onDepartmentAction: (action: DepartmentAction) => void;
  onAssignPostTeam?: (projectId: string, role: "editor" | "composer") => void;
  onOpenProjectDetails?: (projectId: string) => void;
  showStaffSection?: boolean;
}

export function StandardDepartmentPage({
  selectedDepartment,
  managerProfile,
  departmentOperational,
  readyScriptsCount,
  departmentProjects,
  sortedStaff,
  formatLevel,
  onFireManager,
  onOpenHireManager,
  onDepartmentAction,
  onAssignPostTeam,
  onOpenProjectDetails,
  showStaffSection = true
}: StandardDepartmentPageProps) {
  return (
    <>
      <DepartmentBaseSection
        selectedDepartment={selectedDepartment}
        managerProfile={managerProfile}
        departmentOperational={departmentOperational}
        readyScriptsCount={readyScriptsCount}
        formatLevel={formatLevel}
        onFireManager={onFireManager}
        onOpenHireManager={onOpenHireManager}
        onDepartmentAction={onDepartmentAction}
      />
      <DepartmentProjectsCard
        departmentProjects={departmentProjects}
        formatLevel={formatLevel}
        onAssignPostTeam={onAssignPostTeam}
        onOpenProjectDetails={onOpenProjectDetails}
      />
      {showStaffSection && <DepartmentStaffCard sortedStaff={sortedStaff} formatLevel={formatLevel} />}
    </>
  );
}
