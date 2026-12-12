import { PersonnelViewButton } from '@/components/employee/PersonnelInspector';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { StaffRef, TimelineProject } from "@/domain/uiTypes";
import { money } from "@/lib/format";
import { Clapperboard, Clock3, FilePenLine, Film, Megaphone, Wrench } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { EmployeeCard } from "@/components/employee/EmployeeCard";
import { ProjectSummaryCard } from "@/components/project/ProjectSummaryCard";

const stageIcon: Record<string, typeof FilePenLine> = {
  script: FilePenLine,
  preprod: Wrench,
  prod: Clapperboard,
  post: Film,
  release: Megaphone
};
const stageProgressPerDay: Record<string, number> = {
  script: 0.05,
  preprod: 0.04,
  prod: 0.03,
  post: 0.04,
  release: 0.03
};

const getStageDaysLeft = (stage: string, progress: number) => {
  const speed = stageProgressPerDay[stage] ?? 0.03;
  return Math.max(0, Math.ceil((1 - progress) / speed));
};

const compareIsoDates = (left: string, right: string) => {
  if (left === right) return 0;
  return left < right ? -1 : 1;
};

const diffDaysInclusive = (startDateIso: string, endDateIso: string) => {
  const [startYear, startMonth, startDay] = startDateIso.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDateIso.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const end = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.floor((end - start) / 86_400_000) + 1;
};

const getReleaseWeekIndex = (startDateIso: string, currentDateIso: string) => {
  const [startYear, startMonth, startDay] = startDateIso.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = currentDateIso.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const current = Date.UTC(currentYear, currentMonth - 1, currentDay);
  return Math.max(0, Math.floor((current - start) / 86_400_000 / 7));
};

interface DepartmentProjectsCardProps {
  departmentProjects: TimelineProject[];
  formatLevel: (value: number) => string;
  headerAction?: ReactNode;
  postSpecialists?: StaffRef[];
  onAssignPostTeam?: (projectId: string, role: "editor" | "composer") => void;
  onConfigureRelease?: (projectId: string) => void;
  onOpenReleaseResults?: (projectId: string) => void;
  onOpenProjectDetails?: (projectId: string) => void;
  currentDate?: string;
}

export function DepartmentProjectsCard({
  departmentProjects,
  formatLevel,
  headerAction,
  postSpecialists = [],
  onAssignPostTeam,
  onConfigureRelease,
  onOpenReleaseResults,
  onOpenProjectDetails,
  currentDate
}: DepartmentProjectsCardProps) {
  const postSpecialistById = new Map(postSpecialists.map((person) => [person.id, person]));
  const openProjectDetails = (projectId: string) => onOpenProjectDetails?.(projectId);
  const stopCardClickPropagation = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
  };
  return (
    <Card className="bg-background/45 border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">Проекты в работе отдела</CardTitle>
          {headerAction}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {departmentProjects.length === 0 ? (
          <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
            В этом отделе сейчас нет активных проектов.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {departmentProjects.map((project) => {
              const postTeamMissing = project.stage === "post" && (!project.team.editorId || !project.team.composerId);
              const releasePlanMissing = project.stage === "release" && !project.releasePlan;
              const StageIcon = stageIcon[project.stage] ?? FilePenLine;
              const progressPercent = Math.max(0, Math.min(100, Math.round(project.progress * 100)));
              const isReleaseStage = project.stage === "release";
              const releasePlan = project.releasePlan;
              const releaseNotStartedYet =
                isReleaseStage && releasePlan && currentDate ? compareIsoDates(currentDate, releasePlan.startDate) < 0 : false;
              const cardProgressPercent = releaseNotStartedYet ? 0 : progressPercent;
              const releaseStatusText = (() => {
                if (!isReleaseStage) return null;
                if (!releasePlan || !currentDate) return null;
                if (compareIsoDates(currentDate, releasePlan.startDate) < 0) {
                  return `До старта проката: ${diffDaysInclusive(currentDate, releasePlan.startDate) - 1} дн`;
                }
                if (compareIsoDates(currentDate, releasePlan.endDate) > 0) {
                  return "Прокат завершён";
                }
                return `До завершения проката: ${diffDaysInclusive(currentDate, releasePlan.endDate) - 1} дн`;
              })();
              const releaseWeekTheaters =
                isReleaseStage && releasePlan && currentDate && compareIsoDates(currentDate, releasePlan.startDate) >= 0
                  ? releasePlan.weeklyTheaters[Math.min(getReleaseWeekIndex(releasePlan.startDate, currentDate), releasePlan.weeklyTheaters.length - 1)] ??
                    null
                  : null;
              const factualReleaseRevenue =
                isReleaseStage && releasePlan && currentDate && compareIsoDates(currentDate, releasePlan.startDate) < 0
                  ? 0
                  : project.releaseRevenueTotal;
              const releaseProfit = factualReleaseRevenue - project.totalSpent;
              const financeFooter = (
                <div className="space-y-2">
                  {isReleaseStage ? (
                    <div className="space-y-1 text-sm">
                      {releasePlan && (
                        <div>
                          <span className="text-muted-foreground">Период проката:</span> {releasePlan.startDate} - {releasePlan.endDate}
                        </div>
                      )}
                      {releaseWeekTheaters !== null && (
                        <div>
                          <span className="text-muted-foreground">Кинотеатров/нед:</span> {releaseWeekTheaters}
                        </div>
                      )}
                      {releaseStatusText && <div className="text-muted-foreground">{releaseStatusText}</div>}
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock3 className="size-3.5" />
                        {getStageDaysLeft(project.stage, project.progress)} дн
                      </span>
                    </div>
                  )}
                  {isReleaseStage && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:max-w-md">
                      {!releasePlan ? (
                        <Button
                          type="button"
                          variant="secondary"
                          className="w-full"
                          onClick={(event) => {
                            stopCardClickPropagation(event);
                            onConfigureRelease?.(project.projectId);
                          }}
                        >
                          Настроить прокат
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={(event) => {
                            stopCardClickPropagation(event);
                            onOpenReleaseResults?.(project.projectId);
                          }}
                        >
                          Результаты проката
                        </Button>
                      )}
                    </div>
                  )}
                  {onAssignPostTeam && project.stage === "post" && (
                    <div className="grid max-w-xl grid-cols-2 gap-2">
                      {(["editor", "composer"] as const).map((role) => {
                        const assignedId = role === "editor" ? project.team.editorId : project.team.composerId;
                        const assigned = assignedId ? postSpecialistById.get(assignedId) ?? null : null;
                        const roleLabel = role === "editor" ? "Монтажёр" : "Композитор";
                        if (!assigned) {
                          return (
                            <button
                              key={`${project.projectId}-${role}-empty`}
                              type="button"
                              className="h-20 rounded-md border border-destructive/70 bg-destructive/10 p-2 text-left transition-colors hover:bg-destructive/15"
                              onClick={(event) => {
                                stopCardClickPropagation(event);
                                onAssignPostTeam(project.projectId, role);
                              }}
                              title={`Выбрать: ${roleLabel}`}
                            >
                              <div className="flex h-full items-center justify-between gap-2">
                                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{roleLabel}</span>
                                <span className="text-base font-medium text-destructive">EMPTY</span>
                              </div>
                            </button>
                          );
                        }
                        return (
                          <div key={`${project.projectId}-${role}-${assigned.id}`}><button
                            type="button"
                            className="w-full text-left transition-colors hover:opacity-90"
                            onClick={(event) => {
                              stopCardClickPropagation(event);
                              onAssignPostTeam(project.projectId, role);
                            }}
                            title={`Сменить: ${roleLabel}`}
                          >
                            <EmployeeCard
                              name={assigned.name}
                              role={roleLabel}
                              gender={assigned.gender}
                              level={assigned.level}
                              compact
                              showMetaSection={false}
                            />
                          </button><PersonnelViewButton personId={assigned.id} name={assigned.name}/></div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
              return (
                <ProjectSummaryCard
                  key={project.projectId}
                  title={project.title}
                  stageIcon={StageIcon}
                  boxOfficeLabel={formatLevel(project.boxOfficePotentialLevel)}
                  artisticLabel={formatLevel(project.artisticValueLevel)}
                  needsAttention={postTeamMissing || releasePlanMissing || project.blockingReasons.length > 0}
                  progressPercent={cardProgressPercent}
                  showFinance
                  totalSpentLabel={money(project.totalSpent)}
                  showReleaseFinance={isReleaseStage}
                  releaseRevenueLabel={money(factualReleaseRevenue)}
                  releaseProfitLabel={money(releaseProfit)}
                  releaseProfitPositive={releaseProfit >= 0}
                  footerContent={financeFooter}
                  className={`bg-background/55 ${postTeamMissing || releasePlanMissing ? "border-destructive/70 bg-destructive/5" : "border-border/70"} ${
                    onOpenProjectDetails ? "cursor-pointer transition-colors hover:bg-background/70" : ""
                  }`}
                  onClick={onOpenProjectDetails ? () => openProjectDetails(project.projectId) : undefined}
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
