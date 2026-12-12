import type { StaffRef } from "@/domain/uiTypes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReactNode } from "react";
import { EmployeeCard } from "@/components/employee/EmployeeCard";

interface DepartmentStaffCardProps {
  sortedStaff: StaffRef[];
  formatLevel: (value: number) => string;
  title?: string;
  emptyText?: string;
  onFireStaff?: (staffId: string) => void;
  headerAction?: ReactNode;
}

export function DepartmentStaffCard({
  sortedStaff,
  formatLevel,
  title = "Сотрудники",
  emptyText = "В этом отделе пока нет назначенного персонала.",
  onFireStaff,
  headerAction
}: DepartmentStaffCardProps) {
  return (
    <Card className="bg-background/45 border-border/60">
      <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {headerAction}
      </CardHeader>
      <CardContent className="pt-0">
        {sortedStaff.length === 0 ? (
          <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
            {emptyText}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {sortedStaff.map((member) => (
              <EmployeeCard personId={member.id}
                key={member.id}
                name={member.name}
                role={member.role}
                gender={member.gender}
                age={member.age}
                level={Number(formatLevel(member.level))}
                dailyCost={member.dailyCost}
                actions={
                  onFireStaff
                    ? [
                        {
                          label: "Уволить",
                          onClick: () => onFireStaff(member.id),
                          destructive: true
                        }
                      ]
                    : []
                }
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
