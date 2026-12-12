import type { ComponentType, CSSProperties, KeyboardEvent, ReactNode } from "react";
import { ArrowDown, ArrowUp, BadgeAlert, CircleDollarSign, Feather, Popcorn, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

type ProjectSummaryCardProps = {
  title: string;
  stageIcon: ComponentType<{ className?: string }>;
  boxOfficeLabel: string;
  artisticLabel: string;
  needsAttention: boolean;
  progressPercent: number;
  showQuality?: boolean;
  totalSpentLabel?: string;
  releaseRevenueLabel?: string;
  releaseProfitLabel?: string;
  releaseProfitPositive?: boolean;
  showFinance?: boolean;
  showReleaseFinance?: boolean;
  onClick?: () => void;
  footerContent?: ReactNode;
  className?: string;
};

export const ProjectSummaryCard = ({
  title,
  stageIcon: StageIcon,
  boxOfficeLabel,
  artisticLabel,
  needsAttention,
  progressPercent,
  showQuality = true,
  totalSpentLabel,
  releaseRevenueLabel,
  releaseProfitLabel,
  releaseProfitPositive,
  showFinance = false,
  showReleaseFinance = false,
  onClick,
  footerContent,
  className
}: ProjectSummaryCardProps) => {
  const normalizedProgress = Math.max(0, Math.min(100, progressPercent));
  const style: CSSProperties = {
    backgroundImage: `linear-gradient(90deg, rgba(148, 163, 184, 0.2) ${normalizedProgress}%, transparent ${normalizedProgress}%)`
  };

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold text-sm truncate inline-flex items-center gap-2 min-w-0">
          <StageIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{title}</span>
        </div>
        <div className="inline-flex items-center gap-1">
          {showQuality && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Popcorn className="size-3.5" />
                {boxOfficeLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Feather className="size-3.5" />
                {artisticLabel}
              </span>
            </span>
          )}
          {needsAttention && <BadgeAlert className="size-4 text-destructive" aria-label="Проект требует вмешательства" />}
        </div>
      </div>
      {showFinance && totalSpentLabel && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="size-3.5 text-muted-foreground" aria-label="Суммарные расходы" />
            <span>{totalSpentLabel}</span>
          </span>
          {showReleaseFinance && releaseRevenueLabel && releaseProfitLabel && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <CircleDollarSign className="size-3.5 text-muted-foreground" aria-label="Доход с проката" />
                <span>{releaseRevenueLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                {releaseProfitPositive ? (
                  <ArrowUp className="size-3.5 text-emerald-400" aria-label="Положительная прибыль" />
                ) : (
                  <ArrowDown className="size-3.5 text-destructive" aria-label="Отрицательная прибыль" />
                )}
                <span>{releaseProfitLabel}</span>
              </span>
            </>
          )}
        </div>
      )}
      {footerContent && <div className="mt-2">{footerContent}</div>}
    </>
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onClick();
  };

  if (onClick) {
    return (
      <div
        className={cn("rounded-lg border border-border/60 bg-background/40 px-3 py-3 text-left transition-colors hover:bg-background/60", className)}
        style={style}
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={handleKeyDown}
      >
        {content}
      </div>
    );
  }

  return (
    <div className={cn("rounded-lg border border-border/60 bg-background/40 px-3 py-3", className)} style={style}>
      {content}
    </div>
  );
};
