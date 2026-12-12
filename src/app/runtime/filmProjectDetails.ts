import type { TimelineProject } from '../../domain/uiTypes';
import { stageProgressPerDay } from '../../domain/productionTiming';

export const filmStageLabels = { script: 'Screenplay', preprod: 'Pre-production', prod: 'Production', post: 'Post-production', release: 'Distribution' };

export function filmProjectDetails(project: TimelineProject, currentDate: string) {
  const completed = (['preprod', 'prod', 'post', 'release'] as const)
    .map(stage => ({ stage, spent: project.stageSpentByCompletedStage?.[stage] ?? 0 }))
    .filter(row => row.spent > 0);
  const scriptCost = project.stage === 'script' ? Math.max(0, project.totalSpent)
    : Math.max(0, project.stageStartSpent - completed.reduce((sum, row) => sum + row.spent, 0));
  const costs = [
    { stage: 'script' as const, spent: scriptCost }, ...completed,
    ...(project.stage === 'script' ? [] : [{ stage: project.stage, spent: Math.max(0, project.totalSpent - project.stageStartSpent) }]),
  ];
  const revenue = project.stage === 'release' && project.releasePlan && currentDate < project.releasePlan.startDate ? 0 : project.releaseRevenueTotal;
  const daysLeft = project.stage === 'script'
    ? project.scriptStatus === 'ready' || project.scriptStatus === 'purchased' ? 0 : project.writeDaysLeft ?? Math.max(0, Math.ceil((1 - project.progress) / stageProgressPerDay.script))
    : project.stage === 'release'
      ? project.releasePlan ? Math.max(0, Math.round((Date.parse(project.releasePlan.endDate) - Date.parse(currentDate)) / 86400000)) : null
      : Math.max(0, Math.ceil((1 - project.progress) / stageProgressPerDay[project.stage]));
  const assignedTags = new Set(Object.values(project.optionalTagsByAct ?? {}).flat());
  return { costs, revenue, profit: revenue - project.totalSpent, daysLeft,
    unassignedTags: [...new Set(project.optionalTags ?? [])].filter(id => !assignedTags.has(id)) };
}
