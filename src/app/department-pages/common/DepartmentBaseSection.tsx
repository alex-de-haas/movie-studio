import { experienceThreshold } from '@/domain/personnelExperience';
import { BuildingUpgradeControl } from '@/app/runtime/BuildingUpgradeControl';
import { money } from "@/lib/format";
import type { DepartmentAction, DepartmentViewModel, ManagerProfile } from "@/domain/uiTypes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EmployeeCard } from "@/components/employee/EmployeeCard";
import type { ReactNode } from "react";

interface DepartmentBaseSectionProps {
  selectedDepartment: DepartmentViewModel;
  managerProfile: ManagerProfile | null;
  departmentOperational: boolean;
  readyScriptsCount: number;
  formatLevel: (value: number) => string;
  onFireManager: (departmentId: DepartmentViewModel["departmentId"]) => void;
  onOpenHireManager: () => void;
  onDepartmentAction: (action: DepartmentAction) => void;
  extraActions?: ReactNode;
}

export function DepartmentBaseSection({
  selectedDepartment,
  managerProfile,
  departmentOperational,
  readyScriptsCount,
  formatLevel,
  onFireManager,
  onOpenHireManager,
  onDepartmentAction,
  extraActions
}: DepartmentBaseSectionProps) {
  return (
    <>
      <BuildingUpgradeControl id={selectedDepartment.departmentId}/>
      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="bg-background/50 border-border/60">
          <CardContent className={managerProfile ? "p-1.5" : "pt-4 space-y-3"}>
            {managerProfile ? (
              <>
                <EmployeeCard personId={managerProfile.id}
                  name={managerProfile.name}
                  role={managerProfile.role}
                  gender={managerProfile.gender}
                  age={managerProfile.age}
                  level={Number(formatLevel(managerProfile.level))}
                  dailyCost={managerProfile.dailyCost}
                  experience={managerProfile.experience ?? 0}
                  experienceToNextLevel={experienceThreshold(managerProfile.level)}
                  compact
                  className="border-none bg-transparent shadow-none"
                  contentClassName="px-1.5 py-2 space-y-2"
                  actions={[
                    { label: "Change manager", onClick: onOpenHireManager },
                    {
                      label: "Unassign to reserve",
                      onClick: () => onFireManager(selectedDepartment.departmentId),
                      destructive: false
                    }
                  ]}
                />
              </>
            ) : (
              <div className="space-y-3">
                <div className="text-sm text-muted-foreground">Не назначен</div>
                <Button type="button" variant="outline" className="w-full" onClick={onOpenHireManager}>
                  Assign manager
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-background/50 border-border/60">
          <CardContent className="pt-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-xs text-muted-foreground cursor-default">Обслуживание/день</div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
                Ежедневные постоянные расходы на поддержание отдела и инфраструктуры в рабочем состоянии.
              </TooltipContent>
            </Tooltip>
            <div className="text-xl font-semibold">{money(selectedDepartment.kpi.upkeepCostPerDay)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {selectedDepartment.actions
          .filter((action) => !(selectedDepartment.departmentId === "script" && action.id === "open-ready-scripts"))
          .map((action) => (
            <Button
              key={action.id}
              type="button"
              variant="outline"
              disabled={!action.enabled || !departmentOperational}
              onClick={() => onDepartmentAction(action)}
            >
              {action.id === "open-ready-scripts" ? (
                <span className="inline-flex items-center gap-2">
                  <span>{action.label}</span>
                  <Badge variant="secondary" className="h-5 min-w-5 px-1.5 leading-none">
                    {readyScriptsCount}
                  </Badge>
                </span>
              ) : (
                action.label
              )}
            </Button>
          ))}
        {extraActions}
      </div>

    </>
  );
}
