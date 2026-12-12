import { experienceThreshold } from '@/domain/personnelExperience';
import { useStudioStore } from '@/store/useStudioStore';
import { cardRarityPresentation } from '@/domain/cardRarity';
import { PersonnelViewButton } from './PersonnelInspector';
import { useMemo, type ReactNode } from "react";
import { Cake, Mars, MoreHorizontal, Star, Venus, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { money } from "@/lib/format";
import type { PersonGender } from "@/domain/uiTypes";
import { Progress } from "@/components/ui/progress";

interface EmployeeCardAction {
  label: string;
  onClick: () => void;
  destructive?: boolean;
}

interface EmployeeCardProps {
  personId?: string;
  name: string;
  role: string;
  gender: PersonGender;
  level: number;
  age?: number;
  dailyCost?: number;
  experience?: number;
  experienceBefore?: number;
  experienceToNextLevel?: number;
  levelBefore?: number;
  projects?: string[];
  studioName?: string;
  showMetaSection?: boolean;
  showProjectsSection?: boolean;
  showStudioSection?: boolean;
  showExperienceInMeta?: boolean;
  showModifiersSection?: boolean;
  modifiersContent?: ReactNode;
  compact?: boolean;
  actions?: EmployeeCardAction[];
  className?: string;
  contentClassName?: string;
}

const GenderMark = ({ gender }: { gender: PersonGender }) =>
  gender === "female" ? (
    <Venus className="size-4 text-pink-400" />
  ) : (
    <Mars className="size-4 text-sky-400" />
  );

export function EmployeeCard({
  personId,
  name,
  role,
  gender,
  level,
  age,
  dailyCost,
  experience,
  experienceBefore,
  experienceToNextLevel,
  levelBefore,
  projects = [],
  studioName,
  showMetaSection = true,
  showProjectsSection = false,
  showStudioSection = false,
  showExperienceInMeta = false,
  showModifiersSection = false,
  modifiersContent,
  compact = false,
  actions = [],
  className,
  contentClassName
}: EmployeeCardProps) {
  const rarity = useStudioStore(state => state.employeeMarket.find(person => person.id === personId)?.rarity) ?? 'common';
  const levelLabel = useMemo(() => level.toFixed(1), [level]);
  const safeExperienceToNext = Math.max(1, experienceToNextLevel ?? experienceThreshold(level));
  const safeExperience = Math.max(0, experience ?? 0);
  const experienceProgress = Math.max(0, Math.min(100, Math.round((safeExperience / safeExperienceToNext) * 100)));
  const hasExperienceDelta = typeof experienceBefore === "number";
  const hasLevelBefore = typeof levelBefore === "number";
  const safeExperienceBefore = Math.max(0, experienceBefore ?? safeExperience);
  const experienceBeforeProgress = Math.max(0, Math.min(100, (safeExperienceBefore / safeExperienceToNext) * 100));
  const levelDelta = hasLevelBefore ? level - (levelBefore ?? level) : 0;
  const levelSteps = Math.max(0, Math.round(levelDelta * 10));
  const gainedExperienceRaw = safeExperience - safeExperienceBefore;
  const gainedExperienceTotal = Math.max(0, Math.round(gainedExperienceRaw + levelSteps * safeExperienceToNext));
  const levelDeltaLabel = hasLevelBefore && levelDelta > 0 ? `+${levelDelta.toFixed(1)} ур.` : null;
  const gainedPercent = hasExperienceDelta
    ? levelDelta > 0
      ? Math.max(0, 100 - experienceBeforeProgress)
      : Math.max(0, experienceProgress - experienceBeforeProgress)
    : 0;

  return (
    <Card data-rarity={rarity} style={{ borderColor: cardRarityPresentation[rarity].color }} className={`bureau-employee bg-background/55 border-border/70 ${className ?? ""}`}>
      <CardContent className={`${compact ? "px-2.5 py-2.5" : "px-3 pt-4"} space-y-3 ${contentClassName ?? ""}`}>
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className={`${compact ? "text-sm" : "text-base"} font-medium truncate inline-flex min-w-0 items-center gap-2`}>
                  <span className="truncate">{name}</span>
                  <GenderMark gender={gender} />
                </div>
                <div className={`${compact ? "text-xs" : "text-sm"} text-muted-foreground`}>{role}</div>
              </div>
              <div className={`inline-flex items-center gap-1 ${compact ? "text-xs" : "text-sm"} text-muted-foreground shrink-0`}>
                <Star className="size-3.5" />
                <span>{levelLabel}</span>
              </div>
            </div>
          </div>
          {actions.length > 0 && (
            <details className="relative shrink-0">
              <summary aria-label={`Actions for ${name}`} className="list-none inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-background/70 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                <MoreHorizontal className="size-4" />
              </summary>
              <div className="absolute right-0 top-8 z-20 min-w-36 rounded-md border border-border/70 bg-background/95 p-1 shadow-lg">
                {actions.map((action) => (
                  <button
                    key={`${name}-${action.label}`}
                    type="button"
                    className={`w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted/60 ${
                      action.destructive ? "text-destructive" : ""
                    }`}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
        {showMetaSection && (
          <div className="space-y-2">
            {(typeof age === "number" || typeof dailyCost === "number") && (
              <div className={`inline-flex flex-wrap items-center gap-4 ${compact ? "text-xs" : "text-sm"} text-muted-foreground`}>
                {typeof age === "number" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Cake className="size-3.5" />
                    <span>{age}</span>
                  </span>
                )}
                {typeof dailyCost === "number" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="size-3.5" />
                    <span>{money(dailyCost)} / день</span>
                  </span>
                )}
              </div>
            )}
            {showExperienceInMeta && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>XP</span>
                  {hasExperienceDelta ? (
                    <span>
                      {levelDeltaLabel ? `${levelDeltaLabel} ` : ""}
                      ({`+${gainedExperienceTotal}`} XP)
                    </span>
                  ) : (
                    <span>
                      {Math.floor(safeExperience)} / {safeExperienceToNext}
                    </span>
                  )}
                </div>
                {hasExperienceDelta ? (
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="absolute inset-y-0 left-0 rounded-l-full bg-primary/85"
                      style={{ width: `${Math.min(100, experienceBeforeProgress)}%` }}
                      aria-label="XP было"
                    />
                    {gainedPercent > 0 && (
                      <div
                        className="absolute inset-y-0 bg-emerald-400/60"
                        style={{
                          left: `${Math.min(100, experienceBeforeProgress)}%`,
                          width: `${Math.max(0, Math.min(100 - experienceBeforeProgress, gainedPercent))}%`,
                          backgroundImage:
                            "repeating-linear-gradient(135deg, rgba(16,185,129,.85) 0 6px, rgba(16,185,129,.35) 6px 12px)"
                        }}
                        aria-label="Полученный XP"
                      />
                    )}
                  </div>
                ) : (
                  <Progress value={experienceProgress} />
                )}
              </div>
            )}
          </div>
        )}
        {showProjectsSection && (
          <div className="text-xs text-muted-foreground">
            Проекты: {projects.length > 0 ? projects.join(", ") : "—"}
          </div>
        )}
        {showStudioSection && (
          <div className="text-xs text-muted-foreground">Студия: {studioName ?? "—"}</div>
        )}
        {showModifiersSection && modifiersContent && (
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">Модификаторы</div>
            <div className="flex flex-wrap gap-1">{modifiersContent}</div>
          </div>
        )}
        {personId && <PersonnelViewButton personId={personId} name={name}/>}
      </CardContent>
    </Card>
  );
}
