import { employmentContract, contractRenewalDue, type ContractYears } from '../domain/employmentContracts';
import { awardPersonnelExperience, experienceThreshold, normalizePersonnelExperience } from '../domain/personnelExperience';
import { hireStudioProducer } from '../domain/producerEmployment';
import { writerHireIssue, normalizeBuildingLevels } from '../domain/buildings';
import { availableManagerCandidates } from '../domain/employeeMarket';
import { accrueScriptWritingCosts, newScriptWritingCosts, legacyScriptWritingCosts, totalScriptWritingCosts } from '../domain/scriptWritingCosts';
import { automaticWriters, withAutomaticWriters, migrateAutomaticWriting, clearAutomaticWriting, randomWritingDraft, randomWritingDraftCooperatively } from '../domain/automaticWriting';
import { hireStudioManager, assignStudioManager, dismissStudioManager } from '../domain/managerEmployment';
import { isDepartmentOperational, canStaffDepartment, soundStageUnavailableReason } from '../domain/departmentOperations';
import { advanceBuildingConstruction, constructBuilding, upgradeBuilding } from '../domain/construction';
import type { BuildingId } from '../domain/buildings';
import { stageProgressPerDay } from '../domain/productionTiming';
import { newPreparation, preparationIssues, preparationStory, type PreparationDraft } from '../domain/preparation';
import { newWritingDesk, writingDeskIssues, type WritingDeskDraft } from '../domain/writingDesk';
import { create } from "zustand";
import { cloneEmployeeMarketResource, type EmployeeMarketRecord } from "../domain/employeeMarket";
import { applyEmployeeEdits, employeeRemovalIssue, hasBlockingDecision, syncPersonnel } from "../runtime/personnel";
import { getEmployeeTraitXpMultiplier, getWriterTraitQualityLevelBonus } from "../domain/employeeTraits";
import {
  buildScriptMvpNarrativeProfile,
  estimateScriptCastSlots,
  estimateScriptAgeRating,
  estimateScriptQualityV2,
  estimateScriptWriteDaysV2,
  hasRequiredStoryCore
} from "../domain/scriptTags";
import { initialStudioUiModel } from "../domain/uiSeed";
import { scriptSalePrice } from "../lib/scriptEconomy";
import type {
  DepartmentId,
  ReleasePlan,
  SceneLocationPlan,
  StaffRef,
  ScriptAct,
  StageCompletionEvent,
  StageCompletionStaffDelta,
  ScriptTags,
  StudioUiModel,
  TimeSpeed,
  UiTheme
} from "../domain/uiTypes";

interface WriteScriptInput {
  automatic?: boolean;
  sourceDraftId?: string;
  title: string;
  genre: string;
  requiredTags: ScriptTags;
  optionalTagsByAct: Record<ScriptAct, string[]>;
  preselectedWriterId?: string | null;
}

interface LaunchProjectInput {
  scriptId: string;
  producerId: string;
  directorId: string;
  dopId: string;
  castIds: string[];
  scenePlan: SceneLocationPlan[];
}

export interface StudioStore {
  buildBuilding: (id: BuildingId) => void;
  upgradeBuilding: (id: BuildingId) => void;
  employeeMarket: EmployeeMarketRecord[];
  dayProgress: number;
  setDayProgress: (value: number) => void;
  updateEmployeeMarket: (update: (current: EmployeeMarketRecord[]) => EmployeeMarketRecord[]) => void;
  deleteEmployeeCard: (id: string) => string | null;
  ui: StudioUiModel;
  previousTimeSpeed: Exclude<TimeSpeed, 0>;
  screenplayResumeSpeed: TimeSpeed;
  setTheme: (theme: UiTheme) => void;
  selectDepartment: (departmentId: DepartmentId) => void;
  setTimeSpeed: (speed: TimeSpeed) => void;
  togglePause: () => void;
  increaseTimeSpeed: () => void;
  decreaseTimeSpeed: () => void;
  advanceDay: () => void;
  dismissStageCompletionEvent: (eventId: string) => void;
  setModalOpen: (modal: keyof StudioUiModel["modals"], open: boolean) => void;
  assignAutomaticWriter: (writerId: string) => string | null;
  stopAutomaticWriting: (writerId: string) => void;
  resumeAutomaticWriting: (writerId?: string, background?: boolean) => void;
  createScript: (payload: WriteScriptInput) => string | null;
  ensureWritingDesk: () => void;
  updateWritingDesk: (draft: WritingDeskDraft) => void;
  startNewWritingDesk: () => void;
  commissionWritingDesk: () => string;
  buyScript: (payload: { title: string; genre: string; optionalTags: string[]; price: number }) => void;
  sellScript: (scriptId: string) => void;
  launchProject: (payload: LaunchProjectInput) => void;
  openPreparation: (projectId: string) => void;
  closePreparation: () => void;
  updatePreparation: (projectId: string, patch: Partial<PreparationDraft>) => void;
  confirmPreparation: (projectId: string) => void;
  assignPostProductionTeam: (payload: { projectId: string; editorId: string; composerId: string }) => void;
  assignPostProductionMember: (payload: { projectId: string; role: "editor" | "composer"; staffId: string }) => void;
  setProjectReleasePlan: (payload: { projectId: string; startDate: string; endDate: string; weeklyTheaters: number[] }) => void;
  extendProjectReleasePlan: (payload: { projectId: string; weeklyTheaters: number[] }) => void;
  archiveProject: (projectId: string) => void;
  assignScriptWriter: (payload: { scriptId: string; writerId: string | null }) => void;
  hireScriptWriter: (payload: { writer: StaffRef }) => void;
  fireScriptWriter: (payload: { writerId: string }) => void;
  hirePostSpecialist: (payload: { specialist: StaffRef }) => void;
  firePostSpecialist: (payload: { staffId: string }) => void;
  hireFilmCrew: (id: string, role: 'director' | 'dop' | 'actor', years?: ContractYears) => boolean;
  renewEmploymentContract: (id: string, years: ContractYears) => void;
  hireProducer: (id: string, years?: ContractYears) => boolean;
  hireManager: (managerId: string, years?: ContractYears) => boolean;
  assignManager: (departmentId: DepartmentId, managerId: string | null) => boolean;
  dismissManager: (managerId: string) => void;
  fireDepartmentManager: (departmentId: DepartmentId) => void;
  hireDepartmentManager: (payload: { departmentId: DepartmentId; managerId: string; years?: ContractYears }) => void;
  reset: () => void;
}

const cloneUiModel = (): StudioUiModel => JSON.parse(JSON.stringify(initialStudioUiModel)) as StudioUiModel;

const flattenOptionalTagsByAct = (optionalTagsByAct: Record<ScriptAct, string[]>) => [
  ...optionalTagsByAct.act1,
  ...optionalTagsByAct.act2,
  ...optionalTagsByAct.act3
];

const estimateWriteDays = (payload: WriteScriptInput) =>
  estimateScriptWriteDaysV2({
    requiredTags: payload.requiredTags,
    optionalTags: flattenOptionalTagsByAct(payload.optionalTagsByAct),
    writerLevel: 5
  });
const qualityToLevel = (quality: number) => Math.max(0, Math.min(10, quality / 10));
const levelToQuality = (level: number) => Math.round(Math.max(0, Math.min(10, level)) * 10);
export const applyWriterLevelToForecast = (baseForecast: number, writerLevel: number) =>
  clampQuality(baseForecast * Math.max(0, Math.min(10, writerLevel)) * 0.1);
const clampQuality = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
const clampStageLevel = (value: number) => Math.max(0, Math.min(10, Number(value.toFixed(1))));
const projectStageLabel: Record<"script" | "preprod" | "prod" | "post" | "release", string> = {
  script: "Сценарий",
  preprod: "Препродакшн",
  prod: "Продакшн",
  post: "Постпродакшн",
  release: "Прокат"
};
const stageCompletionQualityImpact: Record<"preprod" | "prod" | "post" | "release" | "script", { box: number; art: number }> = {
  script: { box: 0, art: 0 },
  preprod: { box: 0.2, art: 0.1 },
  prod: { box: 0.3, art: 0.15 },
  post: { box: 0.1, art: 0.35 },
  release: { box: 0, art: 0 }
};

const normalizeRequired = (requiredTags: ScriptTags) =>
  requiredTags.protagonist.trim() !== "" &&
  requiredTags.setting.trim() !== "" &&
  requiredTags.finale.trim() !== "" &&
  (requiredTags.antagonist.trim() !== "" || requiredTags.coreConflict.trim() !== "");

const addDaysToIsoDate = (isoDate: string, daysToAdd: number) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day));
  nextDate.setUTCDate(nextDate.getUTCDate() + daysToAdd);
  return nextDate.toISOString().slice(0, 10);
};

const calculateAgeAtDate = (currentDateIso: string, birthDateIso: string) => {
  const [currentYear, currentMonth, currentDay] = currentDateIso.split("-").map(Number);
  const [birthYear, birthMonth, birthDay] = birthDateIso.split("-").map(Number);
  const hadBirthdayThisYear = currentMonth > birthMonth || (currentMonth === birthMonth && currentDay >= birthDay);
  return currentYear - birthYear - (hadBirthdayThisYear ? 0 : 1);
};

const diffDaysInclusive = (startDateIso: string, endDateIso: string) => {
  const [startYear, startMonth, startDay] = startDateIso.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDateIso.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const end = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.floor((end - start) / 86_400_000) + 1;
};

const compareIsoDates = (left: string, right: string) => {
  if (left === right) return 0;
  return left < right ? -1 : 1;
};

const getReleaseWeekIndex = (startDateIso: string, currentDateIso: string) => {
  const [startYear, startMonth, startDay] = startDateIso.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = currentDateIso.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const current = Date.UTC(currentYear, currentMonth - 1, currentDay);
  return Math.max(0, Math.floor((current - start) / 86_400_000 / 7));
};

const getReleasePlanWeeks = (startDateIso: string, endDateIso: string) => Math.max(1, Math.ceil(diffDaysInclusive(startDateIso, endDateIso) / 7));

const normalizeReleasePlan = (plan: ReleasePlan) => {
  const startDate = plan.startDate;
  const endDate = plan.endDate;
  const weekCount = getReleasePlanWeeks(startDate, endDate);
  return {
    startDate,
    endDate,
    weeklyTheaters: Array.from({ length: weekCount }, (_, index) => Math.max(1, Math.round(plan.weeklyTheaters[index] ?? 0)))
  };
};



const nextStage: Record<string, "script" | "preprod" | "prod" | "post" | "release"> = {
  script: "preprod",
  preprod: "prod",
  prod: "post",
  post: "release",
  release: "release"
};

const speedLevels: TimeSpeed[] = [0, 1, 2, 3];
const managerMissingBlockReason = "Отдел остановлен: не назначен менеджер.";
const postTeamMissingBlockReason = "Этап постпродакшна ждёт назначения монтажёра и композитора.";
const releasePlanMissingBlockReason = "Перед прокатом настройте период и количество сеансов по неделям.";
const releasePlanFinishedBlockReason = "Прокат завершён. Продлите период, чтобы продолжить показы.";
const producerBusyBlockReason = "Продюсер занят в другом проекте.";
const directorBusyBlockReason = "Режиссёр занят в другом проекте.";
const dopBusyBlockReason = "Оператор занят в другом проекте.";
const castBusyForProdBlockReason = "Актерский состав занят на другом проекте в продакшне.";
const writerXpPerCompletedScript = 40;
const managerXpPerCompletedScript = 14;
const managerXpPerCompletedProjectStage = 9;
const releaseSessionCost = 50;
const totalWeeklySessionCapacity = 7_000;
const viewersPerSession = 100;
const ticketPrice = 5;
const initialInterestShare = 0.5;
const minWeeklyDemandDecay = 0.05;
const maxWeeklyDemandDecay = 0.3;
const weeklyDemandDecayByQuality = (qualityNorm: number) =>
  Math.max(minWeeklyDemandDecay, Math.min(maxWeeklyDemandDecay, 0.3 - qualityNorm * 0.2));
const stageDepartmentMap: Record<"script" | "preprod" | "prod" | "post" | "release", DepartmentId> = {
  script: "script",
  preprod: "preprod",
  prod: "prod",
  post: "post",
  release: "release"
};

export const useStudioStore = create<StudioStore>((rawSet, get) => {
  const draftJobs = new Map<string, object>();
  const set = (update: Partial<StudioStore> | ((state: StudioStore) => Partial<StudioStore>)) => rawSet(state => {
    const patch = typeof update === "function" ? update(state) : update;
    if (patch === state) return state;
    if (patch.ui) {
      patch.ui = migrateAutomaticWriting(patch.ui);
      for (const assignment of automaticWriters(patch.ui)) {
        if (!patch.ui.departments.find(d => d.departmentId === 'script')?.staff.some(p => p.id === assignment.writerId)) patch.ui = clearAutomaticWriting(patch.ui, assignment.writerId);
      }
    }
    if (patch.ui && !patch.employeeMarket) return { ...patch, employeeMarket: syncPersonnel(state.ui, patch.ui, state.employeeMarket) };
    return patch;
  });
  return ({
  employeeMarket: cloneEmployeeMarketResource(),
  dayProgress: 0,
  setDayProgress: (dayProgress) => set({ dayProgress }),
  updateEmployeeMarket: (update) => set(state => {
    const employeeMarket = update(state.employeeMarket).map(normalizePersonnelExperience);
    return { employeeMarket, ui: applyEmployeeEdits(state.ui, employeeMarket) };
  }),
  deleteEmployeeCard: (id) => {
    let issue: string | null = null;
    set(state => {
      issue = employeeRemovalIssue(state.ui, state.employeeMarket.find(person => person.id === id));
      if (issue) return state;
      const employeeMarket = state.employeeMarket.filter(person => person.id !== id);
      return { employeeMarket, ui: { ...state.ui, managerMarket: state.ui.managerMarket.filter(person => person.id !== id) } };
    });
    return issue;
  },
  upgradeBuilding: (id) => set(state => ({ui: upgradeBuilding(state.ui, id)})),
  buildBuilding: (id) => set(state => {
    const ui = constructBuilding(state.ui, id);
    return ui === state.ui ? state : { ui };
  }),
  ui: cloneUiModel(),
  previousTimeSpeed: 1,
  screenplayResumeSpeed: 0,
  setTheme: (theme) => {
    set((state) => ({
      ui: {
        ...state.ui,
        theme
      }
    }));
  },
  selectDepartment: (departmentId) => {
    set((state) => ({
      ui: {
        ...state.ui,
        selectedDepartmentId: departmentId
      }
    }));
  },
  setTimeSpeed: (speed) => {
    set((state) => hasBlockingDecision(state.ui) && speed !== 0 ? state : ({
      screenplayResumeSpeed: 0,
      previousTimeSpeed: speed === 0 ? state.previousTimeSpeed : speed,
      ui: {
        ...state.ui,
        topBar: {
          ...state.ui.topBar,
          timeSpeed: speed
        }
      }
    }));
  },
  togglePause: () => {
    set((state) => {
      if (hasBlockingDecision(state.ui)) return state;
      if (state.ui.topBar.timeSpeed === 0) {
        return {
          ui: {
            ...state.ui,
            topBar: {
              ...state.ui.topBar,
              timeSpeed: state.previousTimeSpeed
            }
          }
        };
      }

      return {
        previousTimeSpeed: state.ui.topBar.timeSpeed as Exclude<TimeSpeed, 0>,
        ui: {
          ...state.ui,
          topBar: {
            ...state.ui.topBar,
            timeSpeed: 0
          }
        }
      };
    });
  },
  increaseTimeSpeed: () => {
    set((state) => {
      if (hasBlockingDecision(state.ui)) return state;
      const current = state.ui.topBar.timeSpeed;
      const index = speedLevels.indexOf(current);
      const nextSpeed = speedLevels[Math.min(speedLevels.length - 1, index + 1)];
      return {
        previousTimeSpeed: nextSpeed === 0 ? state.previousTimeSpeed : (nextSpeed as Exclude<TimeSpeed, 0>),
        ui: {
          ...state.ui,
          topBar: {
            ...state.ui.topBar,
            timeSpeed: nextSpeed
          }
        }
      };
    });
  },
  decreaseTimeSpeed: () => {
    set((state) => {
      if (hasBlockingDecision(state.ui)) return state;
      const current = state.ui.topBar.timeSpeed;
      const index = speedLevels.indexOf(current);
      const nextSpeed = speedLevels[Math.max(0, index - 1)];
      return {
        previousTimeSpeed: nextSpeed === 0 ? state.previousTimeSpeed : (nextSpeed as Exclude<TimeSpeed, 0>),
        ui: {
          ...state.ui,
          topBar: {
            ...state.ui.topBar,
            timeSpeed: nextSpeed
          }
        }
      };
    });
  },
  advanceDay: () => {
    set((state) => {
      const nextCurrentDate = addDaysToIsoDate(state.ui.topBar.currentDate, 1);
      const scriptDepartmentOperational = isDepartmentOperational(state.ui, "script");
      const departmentById = new Map(state.ui.departments.map((department) => [department.departmentId, department]));
      const scriptDepartment = state.ui.departments.find((department) => department.departmentId === "script");
      const writerById = new Map((scriptDepartment?.staff ?? []).map((member) => [member.id, member]));
      const completedScriptByWriterId = new Map<string, number>();
      const scriptCompletionEventDrafts: Array<{
        scriptId: string;
        scriptTitle: string;
        writerId: string;
        boxOfficeBefore: number;
        artisticBefore: number;
        boxOfficeAfter: number;
        artisticAfter: number;
      }> = [];

      const managerById = new Map(state.ui.managers.map((manager) => [manager.id, manager]));
      const managerIdByDepartmentId = new Map<DepartmentId, string>();
      for (const department of state.ui.departments) {
        if (department.managerId) {
          managerIdByDepartmentId.set(department.departmentId, department.managerId);
        }
      }
      const projectStageCompletionDrafts: Array<{
        eventId: string;
        projectId: string;
        title: string;
        message: string;
        stageFrom: "script" | "preprod" | "prod" | "post" | "release";
        stageTo: "script" | "preprod" | "prod" | "post" | "release";
        score: { boxOfficeBefore: number; boxOfficeAfter: number; artisticBefore: number; artisticAfter: number };
        budget: { before: number; spent: number; after: number };
        managerId: string | null;
      }> = [];
      const writingCosts = accrueScriptWritingCosts(state.ui);
      const nextTimeline = state.ui.timeline.map((sourceProject) => {
        const project = writingCosts.has(sourceProject.projectId) ? { ...sourceProject, scriptWritingCosts: writingCosts.get(sourceProject.projectId) } : sourceProject;
        // Attribute today's salary/upkeep without deducting the balance again.
        const beforeCosts = sourceProject.scriptWritingCosts ?? legacyScriptWritingCosts(sourceProject, state.ui);
        const dailyWritingCost = writingCosts.has(project.projectId)
          ? totalScriptWritingCosts(writingCosts.get(project.projectId)!) - totalScriptWritingCosts(beforeCosts) : 0;
        const nextTotalSpent = Math.round((project.totalSpent + dailyWritingCost) * 100) / 100;
        if (project.stage === "script") {
          const hasWriter = !!project.scriptWriterId;
          const isInProgress = project.scriptStatus === "in_progress";
          if (!isInProgress || !scriptDepartmentOperational || !hasWriter) {
            return {
              ...project,
              totalSpent: nextTotalSpent
            };
          }
          const writeDaysLeft = Math.max(0, project.writeDaysLeft ?? 0);
          const nextDaysLeft = Math.max(0, writeDaysLeft - 1);
          const nextStatus: "ready" | "in_progress" = nextDaysLeft === 0 ? "ready" : "in_progress";
          let nextBoxOfficeForecast = project.boxOfficePotentialForecast ?? levelToQuality(project.boxOfficePotentialLevel);
          let nextArtisticForecast = project.artisticValueForecast ?? levelToQuality(project.artisticValueLevel);
          if (nextStatus === "ready" && project.scriptWriterId) {
            scriptCompletionEventDrafts.push({
              scriptId: project.scriptId,
              scriptTitle: project.title,
              writerId: project.scriptWriterId,
              boxOfficeBefore: project.boxOfficePotentialForecast ?? nextBoxOfficeForecast,
              artisticBefore: project.artisticValueForecast ?? nextArtisticForecast,
              boxOfficeAfter: nextBoxOfficeForecast,
              artisticAfter: nextArtisticForecast
            });
            completedScriptByWriterId.set(
              project.scriptWriterId,
              (completedScriptByWriterId.get(project.scriptWriterId) ?? 0) + 1
            );
          }
          const nextWriteDaysTotal = Math.max(1, project.writeDaysTotal ?? 1);
          return {
            ...project,
            totalSpent: nextTotalSpent,
            boxOfficePotentialForecast: nextBoxOfficeForecast,
            artisticValueForecast: nextArtisticForecast,
            boxOfficePotentialLevel: qualityToLevel(nextBoxOfficeForecast),
            artisticValueLevel: qualityToLevel(nextArtisticForecast),
            scriptAuthorId: nextStatus === "ready" ? project.scriptWriterId : (project.scriptAuthorId ?? null),
            scriptWriterId: nextStatus === "ready" ? null : project.scriptWriterId,
            writeDaysLeft: nextDaysLeft,
            scriptStatus: nextStatus,
            progress: Math.max(0, Math.min(1, (nextWriteDaysTotal - nextDaysLeft) / nextWriteDaysTotal))
          };
        }
        const stageSpentByCompletedStage = project.stageSpentByCompletedStage ?? {};
        const departmentOperational = isDepartmentOperational(state.ui, stageDepartmentMap[project.stage]);
        const hasManagerBlock = project.blockingReasons.includes(managerMissingBlockReason);
        const needsPostTeam = project.stage === "post" && (!project.team.editorId || !project.team.composerId);
        const hasPostTeamBlock = project.blockingReasons.includes(postTeamMissingBlockReason);
        const hasReleasePlanBlock = project.blockingReasons.includes(releasePlanMissingBlockReason);
        const hasReleaseFinishedBlock = project.blockingReasons.includes(releasePlanFinishedBlockReason);
        const hasProducerBusyBlock = project.blockingReasons.includes(producerBusyBlockReason);
        const hasDirectorBusyBlock = project.blockingReasons.includes(directorBusyBlockReason);
        const hasDopBusyBlock = project.blockingReasons.includes(dopBusyBlockReason);
        const hasCastBusyForProdBlock = project.blockingReasons.includes(castBusyForProdBlockReason);
        const producerBusyInOtherProject =
          !!project.team.producerId &&
          (project.stage === "preprod" || project.stage === "prod" || project.stage === "post" || project.stage === "release") &&
          state.ui.timeline.some(
            (otherProject) =>
              otherProject.projectId !== project.projectId &&
              (otherProject.stage === "preprod" ||
                otherProject.stage === "prod" ||
                otherProject.stage === "post" ||
                otherProject.stage === "release") &&
              otherProject.team.producerId === project.team.producerId
          );
        const directorBusyInOtherProject =
          !!project.team.directorId &&
          (project.stage === "preprod" || project.stage === "prod" || project.stage === "post") &&
          state.ui.timeline.some(
            (otherProject) =>
              otherProject.projectId !== project.projectId &&
              (otherProject.stage === "preprod" || otherProject.stage === "prod" || otherProject.stage === "post") &&
              otherProject.team.directorId === project.team.directorId
          );
        const dopBusyInOtherProject =
          !!project.team.dopId &&
          (project.stage === "preprod" || project.stage === "prod" || project.stage === "post") &&
          state.ui.timeline.some(
            (otherProject) =>
              otherProject.projectId !== project.projectId &&
              (otherProject.stage === "preprod" || otherProject.stage === "prod" || otherProject.stage === "post") &&
              otherProject.team.dopId === project.team.dopId
          );
        const preprodWillReachProdGate = project.stage === "preprod" && Math.min(1, project.progress + stageProgressPerDay.preprod) >= 1;
        const castBusyAtProdGate =
          preprodWillReachProdGate &&
          project.team.castIds.some((actorId) =>
            state.ui.timeline.some(
              (otherProject) =>
                otherProject.projectId !== project.projectId &&
                otherProject.stage === "prod" &&
                otherProject.team.castIds.includes(actorId)
            )
          );
        let blockingReasons = !departmentOperational
          ? hasManagerBlock
            ? project.blockingReasons
            : [...project.blockingReasons, managerMissingBlockReason]
          : hasManagerBlock
            ? project.blockingReasons.filter((reason) => reason !== managerMissingBlockReason)
            : project.blockingReasons;
        blockingReasons = needsPostTeam
          ? hasPostTeamBlock
            ? blockingReasons
            : [...blockingReasons, postTeamMissingBlockReason]
          : hasPostTeamBlock
            ? blockingReasons.filter((reason) => reason !== postTeamMissingBlockReason)
            : blockingReasons;

        const releasePlan = project.releasePlan ? normalizeReleasePlan(project.releasePlan) : undefined;
        const releaseNeedsPlan = project.stage === "release" && !releasePlan;
        const releaseFinished =
          project.stage === "release" && releasePlan ? compareIsoDates(nextCurrentDate, releasePlan.endDate) > 0 : false;
        blockingReasons = releaseNeedsPlan
          ? hasReleasePlanBlock
            ? blockingReasons
            : [...blockingReasons, releasePlanMissingBlockReason]
          : hasReleasePlanBlock
            ? blockingReasons.filter((reason) => reason !== releasePlanMissingBlockReason)
            : blockingReasons;
        blockingReasons = releaseFinished
          ? hasReleaseFinishedBlock
            ? blockingReasons
            : [...blockingReasons, releasePlanFinishedBlockReason]
          : hasReleaseFinishedBlock
            ? blockingReasons.filter((reason) => reason !== releasePlanFinishedBlockReason)
            : blockingReasons;
        blockingReasons = producerBusyInOtherProject
          ? hasProducerBusyBlock
            ? blockingReasons
            : [...blockingReasons, producerBusyBlockReason]
          : hasProducerBusyBlock
            ? blockingReasons.filter((reason) => reason !== producerBusyBlockReason)
            : blockingReasons;
        blockingReasons = directorBusyInOtherProject
          ? hasDirectorBusyBlock
            ? blockingReasons
            : [...blockingReasons, directorBusyBlockReason]
          : hasDirectorBusyBlock
            ? blockingReasons.filter((reason) => reason !== directorBusyBlockReason)
            : blockingReasons;
        blockingReasons = dopBusyInOtherProject
          ? hasDopBusyBlock
            ? blockingReasons
            : [...blockingReasons, dopBusyBlockReason]
          : hasDopBusyBlock
            ? blockingReasons.filter((reason) => reason !== dopBusyBlockReason)
            : blockingReasons;
        blockingReasons = castBusyAtProdGate
          ? hasCastBusyForProdBlock
            ? blockingReasons
            : [...blockingReasons, castBusyForProdBlockReason]
          : hasCastBusyForProdBlock
            ? blockingReasons.filter((reason) => reason !== castBusyForProdBlockReason)
            : blockingReasons;

        const needsSoundStage = project.stage === "prod" && project.scenePlan.some(scene => scene.locationType === "pavilion");
        blockingReasons = blockingReasons.filter(reason => reason !== soundStageUnavailableReason);
        if (needsSoundStage && !isDepartmentOperational(state.ui, "pavilion")) blockingReasons.push(soundStageUnavailableReason);

        if (blockingReasons.length > 0) {
          return {
            ...project,
            totalSpent: nextTotalSpent,
            releasePlan,
            blockingReasons
          };
        }

        if (project.stage === "release" && releasePlan) {
          if (compareIsoDates(nextCurrentDate, releasePlan.startDate) < 0) {
            return {
              ...project,
              totalSpent: nextTotalSpent,
              releasePlan,
              blockingReasons,
              progress: 0
            };
          }
          const totalDays = Math.max(1, diffDaysInclusive(releasePlan.startDate, releasePlan.endDate));
          const elapsedDays = Math.max(0, diffDaysInclusive(releasePlan.startDate, nextCurrentDate) - 1);
          return {
            ...project,
            totalSpent: nextTotalSpent,
            releasePlan,
            blockingReasons,
            progress: Math.max(0, Math.min(1, (elapsedDays + 1) / totalDays))
          };
        }

        const progressDelta = stageProgressPerDay[project.stage];
        const nextProgress = Math.min(1, project.progress + progressDelta);
        if (nextProgress < 1) {
          return {
            ...project,
            totalSpent: nextTotalSpent,
            blockingReasons,
            progress: nextProgress
          };
        }

        const nextProjectStage = nextStage[project.stage];
        let nextBoxOfficeLevel = project.boxOfficePotentialLevel;
        let nextArtisticLevel = project.artisticValueLevel;
        if (nextProjectStage !== project.stage) {
          const department = departmentById.get(stageDepartmentMap[project.stage]);
          const efficiencyBonus = department ? (department.kpi.efficiency - 50) / 100 : 0;
          const stageImpact = stageCompletionQualityImpact[project.stage];
          nextBoxOfficeLevel = clampStageLevel(project.boxOfficePotentialLevel + stageImpact.box + efficiencyBonus);
          nextArtisticLevel = clampStageLevel(project.artisticValueLevel + stageImpact.art + efficiencyBonus);
          projectStageCompletionDrafts.push({
            eventId: `evt_project_${project.projectId}_${project.stage}_${Date.now()}`,
            projectId: project.projectId,
            title: `Этап завершен: ${project.title}`,
            message: `Проект "${project.title}" завершил этап "${projectStageLabel[project.stage]}" и перешел в "${projectStageLabel[nextProjectStage]}".`,
            stageFrom: project.stage,
            stageTo: nextProjectStage,
            score: {
              boxOfficeBefore: project.boxOfficePotentialLevel * 10,
              boxOfficeAfter: nextBoxOfficeLevel * 10,
              artisticBefore: project.artisticValueLevel * 10,
              artisticAfter: nextArtisticLevel * 10
            },
            budget: {
              before: project.stageStartSpent,
              spent: nextTotalSpent - project.stageStartSpent,
              after: nextTotalSpent
            },
            managerId: managerIdByDepartmentId.get(stageDepartmentMap[project.stage]) ?? null
          });
        }

        return {
          ...project,
          totalSpent: nextTotalSpent,
          stageStartSpent: nextTotalSpent,
          stageSpentByCompletedStage:
            nextProjectStage !== project.stage
              ? {
                  ...stageSpentByCompletedStage,
                  [project.stage]:
                    (stageSpentByCompletedStage[project.stage] ?? 0) + (nextTotalSpent - project.stageStartSpent)
                }
              : stageSpentByCompletedStage,
          releasePlan,
          blockingReasons,
          stage: nextProjectStage,
          boxOfficePotentialLevel: nextBoxOfficeLevel,
          artisticValueLevel: nextArtisticLevel,
          progress: 0
        };
      });
      const updatedDepartments = state.ui.departments.map((department) => {
        if (department.departmentId !== "script") {
          return {
            ...department,
            staff: department.staff.map((member) => ({
              ...member,
              age: calculateAgeAtDate(nextCurrentDate, member.birthDate)
            }))
          };
        }

        return {
          ...department,
          staff: department.staff.map((member) => {
            const completedScripts = completedScriptByWriterId.get(member.id) ?? 0;
            const gainedXp = Math.round(writerXpPerCompletedScript * completedScripts * getEmployeeTraitXpMultiplier(member.traits));
            const progression = awardPersonnelExperience(member, gainedXp);

            return {
              ...member,
              age: calculateAgeAtDate(nextCurrentDate, member.birthDate),
              ...progression
            };
          })
        };
      });
      const updatedWriterById = new Map(
        (updatedDepartments.find((department) => department.departmentId === "script")?.staff ?? []).map((member) => [member.id, member])
      );
      const managerCompletionById = new Map<string, number>();
      const scriptManagerId = managerIdByDepartmentId.get("script");
      if (scriptManagerId) {
        const scriptCompletionsCount = scriptCompletionEventDrafts.length;
        if (scriptCompletionsCount > 0) {
          managerCompletionById.set(
            scriptManagerId,
            (managerCompletionById.get(scriptManagerId) ?? 0) + scriptCompletionsCount * managerXpPerCompletedScript
          );
        }
      }
      for (const draft of projectStageCompletionDrafts) {
        if (!draft.managerId) {
          continue;
        }
        managerCompletionById.set(
          draft.managerId,
          (managerCompletionById.get(draft.managerId) ?? 0) + managerXpPerCompletedProjectStage
        );
      }

      const updatedManagers = state.ui.managers.map((manager) => {
        const progression = awardPersonnelExperience(manager, managerCompletionById.get(manager.id) ?? 0);
        return {
          ...manager,
          age: calculateAgeAtDate(nextCurrentDate, manager.birthDate),
          ...progression
        };
      });
      const updatedManagerById = new Map(updatedManagers.map((manager) => [manager.id, manager]));
      const updatedManagerMarket = state.ui.managerMarket.map((manager) => ({
        ...manager,
        age: calculateAgeAtDate(nextCurrentDate, manager.birthDate)
      }));
      const scriptCompletionEvents: StageCompletionEvent[] = scriptCompletionEventDrafts.map((eventDraft) => {
        const beforeWriter = writerById.get(eventDraft.writerId);
        const afterWriter = updatedWriterById.get(eventDraft.writerId);
        const staffChanges: StageCompletionStaffDelta[] = [];
        if (beforeWriter && afterWriter) {
          staffChanges.push({
            staffId: beforeWriter.id,
            name: beforeWriter.name,
            role: beforeWriter.role,
            gender: beforeWriter.gender,
            levelBefore: beforeWriter.level,
            levelAfter: afterWriter.level,
            experienceBefore: beforeWriter.experience ?? 0,
            experienceAfter: afterWriter.experience ?? 0,
            experienceToNextLevel: experienceThreshold(afterWriter.level),
            experienceCurve: "linear"
          });
        }
        if (scriptManagerId) {
          const managerBefore = managerById.get(scriptManagerId);
          const managerAfter = updatedManagerById.get(scriptManagerId);
          if (managerBefore && managerAfter) {
            staffChanges.push({
              staffId: managerBefore.id,
              name: managerBefore.name,
              role: managerBefore.role,
              gender: managerBefore.gender,
              levelBefore: managerBefore.level,
              levelAfter: managerAfter.level,
              experienceBefore: managerBefore.experience ?? 0,
              experienceAfter: managerAfter.experience ?? 0,
              experienceToNextLevel: experienceThreshold(managerAfter.level),
              experienceCurve: "linear"
            });
          }
        }
        return {
          eventId: `evt_script_${eventDraft.scriptId}_${Date.now()}`,
          date: nextCurrentDate,
          kind: "script_completed",
          projectId: state.ui.timeline.find(p => p.scriptId === eventDraft.scriptId)?.projectId,
          scriptId: eventDraft.scriptId,
          title: `Сценарий завершен: ${eventDraft.scriptTitle}`,
          message: `Сценарий "${eventDraft.scriptTitle}" дописан и готов к запуску в производство.`,
          score: {
            boxOfficeBefore: eventDraft.boxOfficeBefore,
            boxOfficeAfter: eventDraft.boxOfficeAfter,
            artisticBefore: eventDraft.artisticBefore,
            artisticAfter: eventDraft.artisticAfter
          },
          staffChanges
        };
      });
      const projectStageCompletionEvents: StageCompletionEvent[] = projectStageCompletionDrafts.map((draft) => {
        const staffChanges: StageCompletionStaffDelta[] = [];
        if (draft.managerId) {
          const managerBefore = managerById.get(draft.managerId);
          const managerAfter = updatedManagerById.get(draft.managerId);
          if (managerBefore && managerAfter) {
            staffChanges.push({
              staffId: managerBefore.id,
              name: managerBefore.name,
              role: managerBefore.role,
              gender: managerBefore.gender,
              levelBefore: managerBefore.level,
              levelAfter: managerAfter.level,
              experienceBefore: managerBefore.experience ?? 0,
              experienceAfter: managerAfter.experience ?? 0,
              experienceToNextLevel: experienceThreshold(managerAfter.level),
              experienceCurve: "linear"
            });
          }
        }
        return {
          eventId: draft.eventId,
          date: nextCurrentDate,
          kind: "project_stage_completed",
          projectId: draft.projectId,
          title: draft.title,
          message: draft.message,
          stageFrom: draft.stageFrom,
          stageTo: draft.stageTo,
          score: draft.score,
          budget: draft.budget,
          staffChanges
        };
      });

      const totalUpkeep = state.ui.departments.reduce((sum, department) => sum + department.kpi.upkeepCostPerDay, 0);
      const staffPayrollDailyCost = state.ui.departments.reduce(
        (sum, department) => sum + department.staff.reduce((staffSum, member) => staffSum + member.dailyCost, 0),
        0
      );
      const managerPayrollDailyCost = state.ui.managers.reduce((sum, manager) => sum + manager.dailyCost, 0);
      const releaseProjects = nextTimeline.filter((project) => project.stage === "release");
      const releaseIncomeByProjectId = new Map<string, number>();
      const releaseRentByProjectId = new Map<string, number>();
      const releaseIncome = releaseProjects.reduce((sum, project) => {
        if (!project.releasePlan) {
          return sum;
        }
        if (
          compareIsoDates(nextCurrentDate, project.releasePlan.startDate) < 0 ||
          compareIsoDates(nextCurrentDate, project.releasePlan.endDate) > 0
        ) {
          return sum;
        }
        const currentWeek = getReleaseWeekIndex(project.releasePlan.startDate, nextCurrentDate);
        const weeklySessions = project.releasePlan.weeklyTheaters[Math.min(currentWeek, project.releasePlan.weeklyTheaters.length - 1)] ?? 0;
        const weekStartDate = addDaysToIsoDate(project.releasePlan.startDate, currentWeek * 7);
        if (weekStartDate === nextCurrentDate) {
          releaseRentByProjectId.set(project.projectId, weeklySessions * releaseSessionCost);
        }
        // Existing bookings still incur rent while the department is stopped.
        if (!isDepartmentOperational(state.ui, "release")) return sum;
        const weeklyProjectCapacity = weeklySessions * viewersPerSession;
        const weeklyMarketCapacity = totalWeeklySessionCapacity * viewersPerSession;
        const qualityNorm = Math.max(0, Math.min(1, (project.boxOfficePotentialLevel + project.artisticValueLevel) / 20));
        const weeklyDemandDecay = weeklyDemandDecayByQuality(qualityNorm);
        const interestFactor = Math.max(0, 1 - currentWeek * weeklyDemandDecay);
        const weeklyInterestedViewers = weeklyMarketCapacity * initialInterestShare * qualityNorm * interestFactor;
        const weeklyActualViewers = Math.min(weeklyProjectCapacity, Math.round(weeklyInterestedViewers));
        const weeklyIncome = weeklyActualViewers * ticketPrice;
        const projectIncome = Math.round(weeklyIncome / 7);
        releaseIncomeByProjectId.set(project.projectId, projectIncome);
        return sum + projectIncome;
      }, 0);
      const releaseRentCost = Array.from(releaseRentByProjectId.values()).reduce((sum, value) => sum + value, 0);
      const nextTimelineWithReleaseRevenue = nextTimeline.map((project) => {
        const weeklyRent = releaseRentByProjectId.get(project.projectId) ?? 0;
        return {
          ...project,
          totalSpent: project.totalSpent + weeklyRent,
          releaseRevenueTotal: project.releaseRevenueTotal + (releaseIncomeByProjectId.get(project.projectId) ?? 0)
        };
      });
      const operatingCost = totalUpkeep + staffPayrollDailyCost + managerPayrollDailyCost;
      const balanceDelta = releaseIncome - operatingCost - releaseRentCost;
      const averageArtisticLevel =
        releaseProjects.length === 0
          ? 5
          : releaseProjects.reduce((sum, project) => sum + project.artisticValueLevel, 0) / releaseProjects.length;
      const criticsDelta = releaseProjects.length === 0 ? 0 : Math.round((averageArtisticLevel - 5) / 3);
      const stageCompletionEvents = [...scriptCompletionEvents, ...projectStageCompletionEvents];
      const shouldPauseByEvents = stageCompletionEvents.length > 0;
      const nextTimeSpeed = shouldPauseByEvents ? 0 : state.ui.topBar.timeSpeed;
      const nextPreviousTimeSpeed =
        shouldPauseByEvents && state.ui.topBar.timeSpeed !== 0
          ? (state.ui.topBar.timeSpeed as Exclude<TimeSpeed, 0>)
          : state.previousTimeSpeed;

      return {
        previousTimeSpeed: nextPreviousTimeSpeed,
        screenplayResumeSpeed: shouldPauseByEvents
          ? (stageCompletionEvents.every(event => event.kind === "script_completed") ? state.ui.topBar.timeSpeed : 0)
          : state.screenplayResumeSpeed,
        ui: advanceBuildingConstruction({
          ...state.ui,
          departments: updatedDepartments,
          managers: updatedManagers,
          managerMarket: updatedManagerMarket,
          timeline: nextTimelineWithReleaseRevenue,
          stageCompletionEvents: [...state.ui.stageCompletionEvents, ...stageCompletionEvents],
          topBar: {
            ...state.ui.topBar,
            currentDate: nextCurrentDate,
            balance: state.ui.topBar.balance + balanceDelta,
            timeSpeed: nextTimeSpeed,
            reputation: Math.max(
              0,
              Math.min(100, state.ui.topBar.reputation + (releaseIncome > operatingCost ? 1 : -1) + criticsDelta)
            )
          }
        })
      };
    });
    get().resumeAutomaticWriting(undefined, true);
  },
  dismissStageCompletionEvent: (eventId) => {
    const before = get().ui;
    const event = before.stageCompletionEvents.find(e => e.eventId === eventId);
    const task = event?.kind === 'script_completed' ? automaticWriters(before).find(assignment => assignment.projectId && (event.projectId === assignment.projectId || before.timeline.some(p => p.projectId === assignment.projectId && p.scriptId === event.scriptId))) : undefined;
    if (!event) return;
    set(state => {
      const ui = {
        ...withAutomaticWriters(state.ui, automaticWriters(state.ui).map(assignment => assignment.writerId === task?.writerId ? { writerId: assignment.writerId } : assignment)),
        stageCompletionEvents: state.ui.stageCompletionEvents.filter(e => e.eventId !== eventId)
      };
      const resumeSpeed = event.kind === 'script_completed' ? state.screenplayResumeSpeed : 0;
      return {
        screenplayResumeSpeed: ui.stageCompletionEvents.length ? resumeSpeed : 0,
        ui: resumeSpeed && !hasBlockingDecision(ui)
          ? { ...ui, topBar: { ...ui.topBar, timeSpeed: resumeSpeed } }
          : ui
      };
    });
    if (task) get().resumeAutomaticWriting(task.writerId, true);
  },
  setModalOpen: (modal, open) => {
    set((state) => ({
      ui: {
        ...state.ui,
        modals: {
          ...state.ui.modals,
          [modal]: open
        }
      }
    }));
  },
  assignAutomaticWriter: (writerId) => {
    const ui = get().ui;
    if (ui.buildingConstruction?.some(order => order.buildingId === 'script')) return 'Writing is available after construction is complete.';
    if (automaticWriters(ui).some(a => a.writerId === writerId)) return 'This writer is already assigned to continuous writing.';
    if (!ui.departments.find(d => d.departmentId === 'script')?.staff.some(p => p.id === writerId)) return 'Choose an employed screenwriter.';
    if (ui.timeline.some(p => p.stage === 'script' && p.scriptStatus === 'in_progress' && p.scriptWriterId === writerId)) return 'This writer is already writing a screenplay.';
    set({ ui: withAutomaticWriters(ui, [...automaticWriters(ui), { writerId }]) });
    get().resumeAutomaticWriting(writerId);
    return null;
  },
  stopAutomaticWriting: (writerId) => set(state => ({ ui: clearAutomaticWriting(state.ui, writerId) })),
  resumeAutomaticWriting: (writerId, background = false) => {
    for (const assigned of automaticWriters(get().ui).filter(a => !writerId || a.writerId === writerId)) {
      // Recheck current assignments and department availability for each writer.
      const ui = get().ui, task = automaticWriters(ui).find(a => a.writerId === assigned.writerId);
      if (!task || task.projectId) continue;
      const writer = ui.departments.find(d => d.departmentId === 'script')?.staff.find(p => p.id === task.writerId);
      if (!writer) { get().stopAutomaticWriting(task.writerId); continue; }
      if (draftJobs.get(writer.id) === task) continue;
      if (background && !task.pendingDraft) {
        draftJobs.set(writer.id, task);
        const isCurrent = () => automaticWriters(get().ui).find(a => a.writerId === writer.id) === task &&
          get().ui.departments.find(d => d.departmentId === 'script')?.staff.some(p => p.id === writer.id && p.level === writer.level) === true;
        void randomWritingDraftCooperatively(() => get().ui, writer.id, isCurrent).then(draft => {
          if (!draft || !isCurrent()) return;
          set(state => ({ ui: withAutomaticWriters(state.ui, automaticWriters(state.ui).map(a => a === task ? { ...task, pendingDraft: draft } : a)) }));
          get().resumeAutomaticWriting(writer.id);
        }).catch(() => {
          if (isCurrent()) set(state => ({ ui: withAutomaticWriters(state.ui, automaticWriters(state.ui).map(a => a === task ? { ...task, issue: 'Could not prepare the next story. Retry writing.' } : a)) }));
        }).finally(() => { if (draftJobs.get(writer.id) === task) draftJobs.delete(writer.id); });
        continue;
      }
      const draft = task.pendingDraft ?? randomWritingDraft(ui, writer.id);
      const issues = writingDeskIssues(draft, withAutomaticWriters(ui, automaticWriters(ui).filter(a => a.writerId !== writer.id)));
      set({ ui: withAutomaticWriters(ui, automaticWriters(ui).map(a => a.writerId === writer.id ? { ...task, pendingDraft: draft, issue: issues[0] } : a)) });
      if (!issues.length) get().createScript({ ...draft, preselectedWriterId: writer.id, automatic: true });
    }
  },
  ensureWritingDesk: () => {
    if (!get().ui.writingDesk) set(state => ({ ui: { ...state.ui, writingDesk: newWritingDesk(state.ui) } }));
  },
  updateWritingDesk: (draft) => set(state => state.ui.writingDesk?.id !== draft.id || state.ui.writingDesk.submittedProjectId ? state : ({ ui: { ...state.ui, writingDesk: structuredClone(draft) } })),
  startNewWritingDesk: () => set(state => ({ ui: { ...state.ui, writingDesk: newWritingDesk(state.ui) } })),
  commissionWritingDesk: () => {
    const state = get(), draft = state.ui.writingDesk;
    if (!draft) throw new Error('Open the writing desk first.');
    if (draft.submittedProjectId) return draft.submittedProjectId;
    const issues = writingDeskIssues(draft, state.ui);
    if (issues.length) throw new Error(issues.join(' '));
    const id = get().createScript({ ...draft, sourceDraftId: draft.id, preselectedWriterId: draft.writerId });
    if (!id) throw new Error('The screenplay could not be started.');
    return id;
  },
  createScript: (payload) => {
    if (!payload.title.trim()) {
      return null;
    }
    if (!normalizeRequired(payload.requiredTags)) {
      return null;
    }
    if (!hasRequiredStoryCore(payload.requiredTags)) {
      return null;
    }

    const existing = payload.sourceDraftId && get().ui.writingDesk?.id === payload.sourceDraftId ? get().ui.writingDesk?.submittedProjectId : undefined;
    if (existing) return existing;
    const nextScriptId = `s_${crypto.randomUUID()}`;
    const nextProjectId = `p_script_${crypto.randomUUID()}`;
    let created: string | null = null;
    const optionalTags = flattenOptionalTagsByAct(payload.optionalTagsByAct);
    const ageRating = estimateScriptAgeRating({
      requiredTags: payload.requiredTags,
      optionalTags
    });
    const mvpNarrative = buildScriptMvpNarrativeProfile({
      requiredTags: payload.requiredTags,
      optionalTags,
      optionalTagsByAct: payload.optionalTagsByAct
    });
    const v2Score = estimateScriptQualityV2({
      genre: payload.genre,
      requiredTags: payload.requiredTags,
      optionalTags,
      optionalTagsByAct: payload.optionalTagsByAct
    });
    const boxOfficePotentialBase = v2Score.boxOfficePotential;
    const artisticValueBase = v2Score.artisticValue;
    const writeCost = 0;

    set((state) => {
      const scriptDepartmentOperational = isDepartmentOperational(state.ui, "script");
      if (!scriptDepartmentOperational) {
        return state;
      }
      const scriptDepartment = state.ui.departments.find((department) => department.departmentId === "script");
      const requestedWriterId = payload.preselectedWriterId ?? null;
      const slot = automaticWriters(state.ui).find(a => a.writerId === requestedWriterId);
      if (payload.automatic ? (!slot || slot.projectId || slot.writerId !== requestedWriterId) : (requestedWriterId && slot?.writerId === requestedWriterId)) return state;
      const requestedWriter =
        requestedWriterId && scriptDepartment
          ? scriptDepartment.staff.find((member) => member.id === requestedWriterId) ?? null
          : null;
      const writerBusy =
        !!requestedWriterId &&
        state.ui.timeline.some(
          (project) =>
            project.stage === "script" &&
            project.scriptStatus === "in_progress" &&
            project.scriptWriterId === requestedWriterId
        );
      if (payload.automatic && (!requestedWriter || writerBusy)) return state;
      const assignedWriter = !writerBusy ? requestedWriter : null;
      const writerLevel = assignedWriter?.level ?? 5;
      const writerTraitLevelBonus = getWriterTraitQualityLevelBonus(assignedWriter?.traits);
      const writeDays = assignedWriter
        ? estimateScriptWriteDaysV2({
            requiredTags: payload.requiredTags,
            optionalTags,
            writerLevel
          })
        : estimateWriteDays(payload);
      const nextScriptProject = {
        projectId: nextProjectId,
        scriptId: nextScriptId,
        title: payload.title.trim(),
        scriptOrigin: payload.automatic ? 'automatic' as const : 'manual' as const,
        scriptStatus: "in_progress" as const,
        scriptWriterId: assignedWriter?.id ?? null,
        genre: payload.genre,
        ageRating,
        requiredTags: payload.requiredTags,
        optionalTags,
        optionalTagsByAct: payload.optionalTagsByAct,
        boxOfficePotentialBase,
        artisticValueBase,
        boxOfficePotentialForecast: assignedWriter
          ? applyWriterLevelToForecast(boxOfficePotentialBase, writerLevel + writerTraitLevelBonus)
          : boxOfficePotentialBase,
        artisticValueForecast: assignedWriter
          ? applyWriterLevelToForecast(artisticValueBase, writerLevel + writerTraitLevelBonus)
          : artisticValueBase,
        writeCost,
        scriptWritingCosts: newScriptWritingCosts(writeCost),
        writeDaysTotal: writeDays,
        writeDaysLeft: writeDays,
        mvpNarrative,
        totalSpent: writeCost,
        stageStartSpent: writeCost,
        stageSpentByCompletedStage: {},
        releaseRevenueTotal: 0,
        boxOfficePotentialLevel: qualityToLevel(boxOfficePotentialBase),
        artisticValueLevel: qualityToLevel(artisticValueBase),
        stage: "script" as const,
        progress: Math.max(0, Math.min(1, writeDays > 0 ? (writeDays - writeDays) / writeDays : 0)),
        blockingReasons: [],
        team: {
          castIds: []
        },
        scenePlan: [] as SceneLocationPlan[]
      };

      created = nextProjectId;
      return {
        ui: {
          ...state.ui,
          ...(payload.sourceDraftId && state.ui.writingDesk?.id === payload.sourceDraftId ? { writingDesk: { ...state.ui.writingDesk, submittedProjectId: nextProjectId } } : {}),
          ...(payload.automatic ? { continuousWriting: automaticWriters(state.ui).map(a => a.writerId === assignedWriter!.id ? { writerId: a.writerId, projectId: nextProjectId } : a) } : {}),
          timeline: [nextScriptProject, ...state.ui.timeline],
          modals: {
            ...state.ui.modals,
            writeScriptOpen: payload.automatic ? state.ui.modals.writeScriptOpen : false
          }
        }
      };
    });
    return created;
  },
  buyScript: (payload) => {
    const nextScriptId = `s_${Date.now()}`;
    set((state) => {
      const scriptDepartmentOperational = isDepartmentOperational(state.ui, "script");
      if (!scriptDepartmentOperational) {
        return state;
      }
      const purchasedOptionalTags = Array.from(new Set(payload.optionalTags));
      const purchasedRequiredTags = {
        protagonist: "market_protagonist",
        antagonist: "market_antagonist",
        coreConflict: "",
        setting: "market_setting",
        finale: "market_finale"
      };
      const purchasedOptionalTagsByAct: Record<ScriptAct, string[]> = {
        act1: ["legacy"],
        act2: payload.optionalTags,
        act3: []
      };
      const purchasedV2Score = estimateScriptQualityV2({
        genre: payload.genre,
        requiredTags: purchasedRequiredTags,
        optionalTags: purchasedOptionalTags,
        optionalTagsByAct: purchasedOptionalTagsByAct
      });
      const purchasedAgeRating = estimateScriptAgeRating({
        requiredTags: purchasedRequiredTags,
        optionalTags: purchasedOptionalTags
      });
      const purchasedNarrative = buildScriptMvpNarrativeProfile({
        requiredTags: purchasedRequiredTags,
        optionalTags: purchasedOptionalTags,
        optionalTagsByAct: purchasedOptionalTagsByAct
      });

      return {
        ui: {
          ...state.ui,
          timeline: [
            {
              projectId: `p_script_${Date.now()}`,
              scriptId: nextScriptId,
              title: payload.title,
              scriptOrigin: "purchased" as const,
        scriptStatus: "purchased" as const,
              scriptWriterId: null,
              genre: payload.genre,
              ageRating: purchasedAgeRating,
              requiredTags: purchasedRequiredTags,
              optionalTags: purchasedOptionalTags,
              optionalTagsByAct: purchasedOptionalTagsByAct,
              boxOfficePotentialBase: purchasedV2Score.boxOfficePotential,
              artisticValueBase: purchasedV2Score.artisticValue,
              boxOfficePotentialForecast: purchasedV2Score.boxOfficePotential,
              artisticValueForecast: purchasedV2Score.artisticValue,
              writeCost: payload.price,
              writeDaysTotal: 0,
              writeDaysLeft: 0,
              mvpNarrative: purchasedNarrative,
              totalSpent: payload.price,
              stageStartSpent: payload.price,
              stageSpentByCompletedStage: {},
              releaseRevenueTotal: 0,
              boxOfficePotentialLevel: qualityToLevel(purchasedV2Score.boxOfficePotential),
              artisticValueLevel: qualityToLevel(purchasedV2Score.artisticValue),
              stage: "script",
              progress: 1,
              blockingReasons: [],
              team: {
                castIds: []
              },
              scenePlan: []
            },
            ...state.ui.timeline
          ],
          topBar: {
            ...state.ui.topBar,
            balance: state.ui.topBar.balance - payload.price
          }
        }
      };
    });
  },
  sellScript: (scriptId) => {
    set((state) => {
      const targetScript = state.ui.timeline.find(
        (project) => project.stage === "script" && project.scriptId === scriptId
      );
      if (!targetScript || (targetScript.scriptStatus !== "ready" && targetScript.scriptStatus !== "purchased")) {
        return state;
      }
      const salePrice = scriptSalePrice(targetScript);
      return {
        ui: {
          ...state.ui,
          timeline: state.ui.timeline.filter((project) => project.projectId !== targetScript.projectId),
          topBar: {
            ...state.ui.topBar,
            balance: state.ui.topBar.balance + salePrice
          }
        }
      };
    });
  },
  openPreparation: (projectId) => set(state => {
    const project = state.ui.timeline.find(p => p.projectId === projectId && p.stage === 'script' && ['ready', 'purchased'].includes(p.scriptStatus ?? ''));
    if (!project) return state;
    return { ui: { ...state.ui, activePreparationProjectId: projectId, timeline: state.ui.timeline.map(p => p.projectId === projectId ? { ...p, preparationDraft: p.preparationDraft ?? newPreparation(p) } : p) } };
  }),
  closePreparation: () => set(state => ({ ui: { ...state.ui, activePreparationProjectId: undefined } })),
  updatePreparation: (projectId, patch) => set(state => ({ ui: { ...state.ui, timeline: state.ui.timeline.map(p => p.projectId === projectId && p.stage === 'script' && p.preparationDraft ? { ...p, preparationDraft: { ...p.preparationDraft, ...structuredClone(patch) } } : p) } })),
  confirmPreparation: (projectId) => {
    const state = get(), project = state.ui.timeline.find(p => p.projectId === projectId);
    if (!project) throw new Error('This film is no longer in the active campaign.');
    const issues = preparationIssues(project, state.ui, state.employeeMarket);
    if (issues.length) throw new Error(issues.join(' '));
    const draft = project.preparationDraft!, story = preparationStory(project)!;
    get().launchProject({scriptId: project.scriptId, producerId: draft.producerId, directorId: draft.directorId, dopId: draft.dopId, castIds: estimateScriptCastSlots(story).map(slot => draft.castAssignmentBySlotId[slot.slotId]), scenePlan: draft.scenePlan});
    if (get().ui.timeline.find(p => p.projectId === projectId)?.stage !== 'preprod') throw new Error('Preparation could not start. Review the current team and department.');
  },
  launchProject: (payload) => {
    if (!payload.producerId || !payload.directorId || !payload.dopId) {
      return;
    }

    if (
      payload.scenePlan.length === 0 ||
      payload.scenePlan.some(
        (scene) =>
          !scene.locationType ||
          scene.allowedLocationTypes.length === 0 ||
          !scene.allowedLocationTypes.includes(scene.locationType)
      )
    ) {
      return;
    }

    set((state) => {
      const preprodDepartmentOperational = isDepartmentOperational(state.ui, "preprod");
      if (!preprodDepartmentOperational) {
        return state;
      }
      const producerBusyInOtherProject = state.ui.timeline.some(
        (project) =>
          (project.stage === "preprod" || project.stage === "prod" || project.stage === "post" || project.stage === "release") &&
          project.team.producerId === payload.producerId
      );
      const directorBusyInOtherProject = state.ui.timeline.some(
        (project) => (project.stage === "preprod" || project.stage === "prod" || project.stage === "post") && project.team.directorId === payload.directorId
      );
      const dopBusyInOtherProject = state.ui.timeline.some(
        (project) => (project.stage === "preprod" || project.stage === "prod" || project.stage === "post") && project.team.dopId === payload.dopId
      );
      if (producerBusyInOtherProject || directorBusyInOtherProject || dopBusyInOtherProject) {
        return state;
      }
      const sourceScriptProject = state.ui.timeline.find(
        (project) => project.stage === "script" && project.scriptId === payload.scriptId
      );
      if (!sourceScriptProject || sourceScriptProject.scriptStatus === "in_progress") {
        return state;
      }

      return {
        ui: {
          ...state.ui,
          activePreparationProjectId: state.ui.activePreparationProjectId === sourceScriptProject.projectId ? undefined : state.ui.activePreparationProjectId,
          timeline: state.ui.timeline.map((project) => {
            if (project.projectId !== sourceScriptProject.projectId) {
              return project;
            }
            return {
              ...project,
              preparationDraft: undefined,
              totalSpent: Math.max(project.totalSpent, project.writeCost ?? 0),
              stageStartSpent: Math.max(project.totalSpent, project.writeCost ?? 0),
              boxOfficePotentialLevel: qualityToLevel(project.boxOfficePotentialForecast ?? levelToQuality(project.boxOfficePotentialLevel)),
              artisticValueLevel: qualityToLevel(project.artisticValueForecast ?? levelToQuality(project.artisticValueLevel)),
              stage: "preprod",
              scriptStatus: "ready",
              progress: 0,
              blockingReasons: [],
              team: {
                producerId: payload.producerId,
                directorId: payload.directorId,
                dopId: payload.dopId,
                castIds: payload.castIds
              },
              scenePlan: payload.scenePlan
            };
          }),
          modals: {
            ...state.ui.modals,
            readyScriptsOpen: false,
            preprodLaunchOpen: false
          }
        }
      };
    });
  },
  assignPostProductionTeam: ({ projectId, editorId, composerId }) => {
    if (!editorId || !composerId) {
      return;
    }
    set((state) => {
      const editorBusyInOtherProject = state.ui.timeline.some(
        (project) => project.projectId !== projectId && project.stage === "post" && project.team.editorId === editorId
      );
      const composerBusyInOtherProject = state.ui.timeline.some(
        (project) => project.projectId !== projectId && project.stage === "post" && project.team.composerId === composerId
      );
      if (editorBusyInOtherProject || composerBusyInOtherProject) {
        return state;
      }
      return {
        ui: {
          ...state.ui,
          timeline: state.ui.timeline.map((project) => {
            if (project.projectId !== projectId) {
              return project;
            }
            return {
              ...project,
              team: {
                ...project.team,
                editorId,
                composerId
              },
              blockingReasons: project.blockingReasons.filter((reason) => reason !== postTeamMissingBlockReason)
            };
          })
        }
      };
    });
  },
  assignPostProductionMember: ({ projectId, role, staffId }) => {
    if (!projectId || !staffId) {
      return;
    }
    set((state) => {
      const isBusyInOtherProject = state.ui.timeline.some((project) =>
        project.projectId !== projectId && project.stage === "post"
          ? role === "editor"
            ? project.team.editorId === staffId
            : project.team.composerId === staffId
          : false
      );
      if (isBusyInOtherProject) {
        return state;
      }
      return {
        ui: {
          ...state.ui,
          timeline: state.ui.timeline.map((project) => {
            if (project.projectId !== projectId) {
              return project;
            }
            return {
              ...project,
              team: {
                ...project.team,
                editorId: role === "editor" ? staffId : project.team.editorId,
                composerId: role === "composer" ? staffId : project.team.composerId
              },
              blockingReasons:
                role === "editor"
                  ? project.team.composerId
                    ? project.blockingReasons.filter((reason) => reason !== postTeamMissingBlockReason)
                    : project.blockingReasons
                  : project.team.editorId
                    ? project.blockingReasons.filter((reason) => reason !== postTeamMissingBlockReason)
                    : project.blockingReasons
            };
          })
        }
      };
    });
  },
  setProjectReleasePlan: ({ projectId, startDate, endDate, weeklyTheaters }) => {
    if (!projectId || !startDate || !endDate || compareIsoDates(startDate, endDate) > 0) {
      return;
    }
    const weekCount = getReleasePlanWeeks(startDate, endDate);
    if (
      weeklyTheaters.length !== weekCount ||
      weeklyTheaters.some((value) => !Number.isFinite(value) || Math.round(value) <= 0)
    ) {
      return;
    }
    const nextPlan = normalizeReleasePlan({
      startDate,
      endDate,
      weeklyTheaters
    });
    set((state) => ({
      ui: {
        ...state.ui,
        timeline: state.ui.timeline.map((project) => {
          if (project.projectId !== projectId || project.stage !== "release") {
            return project;
          }
          return {
            ...project,
            releasePlan: nextPlan,
            progress: compareIsoDates(state.ui.topBar.currentDate, nextPlan.startDate) < 0 ? 0 : project.progress,
            blockingReasons: project.blockingReasons.filter(
              (reason) => reason !== releasePlanMissingBlockReason && reason !== releasePlanFinishedBlockReason
            )
          };
        })
      }
    }));
  },
  extendProjectReleasePlan: ({ projectId, weeklyTheaters }) => {
    if (!projectId || weeklyTheaters.length === 0) {
      return;
    }
    if (weeklyTheaters.some((value) => !Number.isFinite(value) || Math.round(value) <= 0)) {
      return;
    }
    const extensionWeeks = weeklyTheaters.map((value) => Math.max(1, Math.round(value)));
    set((state) => ({
      ui: {
        ...state.ui,
        timeline: state.ui.timeline.map((project) => {
          if (project.projectId !== projectId || project.stage !== "release" || !project.releasePlan) {
            return project;
          }
          const nextPlan = normalizeReleasePlan({
            startDate: project.releasePlan.startDate,
            endDate: addDaysToIsoDate(project.releasePlan.endDate, extensionWeeks.length * 7),
            weeklyTheaters: [...project.releasePlan.weeklyTheaters, ...extensionWeeks]
          });
          return {
            ...project,
            releasePlan: nextPlan,
            blockingReasons: project.blockingReasons.filter((reason) => reason !== releasePlanFinishedBlockReason)
          };
        })
      }
    }));
  },
  archiveProject: (projectId) => {
    if (!projectId) {
      return;
    }
    set((state) => {
      const projectToArchive = state.ui.timeline.find((project) => project.projectId === projectId);
      if (!projectToArchive) {
        return state;
      }
      return {
        ui: {
          ...state.ui,
          timeline: state.ui.timeline.filter((project) => project.projectId !== projectId),
          archivedProjects: [...state.ui.archivedProjects, projectToArchive]
        }
      };
    });
  },
  assignScriptWriter: ({ scriptId, writerId }) => {
    set((state) => {
      const scriptDepartment = state.ui.departments.find((item) => item.departmentId === "script");
      if (!scriptDepartment) {
        return state;
      }

      const targetScript = state.ui.timeline.find(
        (project) => project.stage === "script" && project.scriptId === scriptId
      );
      if (automaticWriters(state.ui).some(a => a.projectId === targetScript?.projectId || a.writerId === writerId)) return state;
      if (!targetScript || targetScript.scriptStatus !== "in_progress") {
        return state;
      }

      if (writerId !== null) {
        const writerExists = scriptDepartment.staff.some((member) => member.id === writerId);
        if (!writerExists) {
          return state;
        }

        const writerBusy = state.ui.timeline.some(
          (project) =>
            project.stage === "script" &&
            project.scriptStatus === "in_progress" &&
            project.scriptId !== scriptId &&
            project.scriptWriterId === writerId
        );
        if (writerBusy) {
          return state;
        }
      }

      const assignedWriter = writerId === null ? null : scriptDepartment.staff.find((member) => member.id === writerId);
      const writerLevel = assignedWriter?.level ?? qualityToLevel(targetScript.artisticValueBase ?? 50);
      const writerTraitLevelBonus = getWriterTraitQualityLevelBonus(assignedWriter?.traits);

      return {
        ui: {
          ...state.ui,
          timeline: state.ui.timeline.map((project) =>
            project.projectId === targetScript.projectId
              ? {
                  ...project,
                  scriptWriterId: writerId,
                  writeDaysTotal:
                    writerId === null || !project.requiredTags || !project.optionalTags
                      ? project.writeDaysTotal
                      : estimateScriptWriteDaysV2({
                          requiredTags: project.requiredTags,
                          optionalTags: project.optionalTags,
                          writerLevel
                        }),
                  writeDaysLeft:
                    writerId === null || !project.requiredTags || !project.optionalTags
                      ? project.writeDaysLeft
                      : (() => {
                          const progress =
                            (project.writeDaysTotal ?? 0) > 0
                              ? ((project.writeDaysTotal ?? 0) - (project.writeDaysLeft ?? 0)) / (project.writeDaysTotal ?? 1)
                              : 0;
                          const nextTotal = estimateScriptWriteDaysV2({
                            requiredTags: project.requiredTags,
                            optionalTags: project.optionalTags,
                            writerLevel
                          });
                          return Math.max(0, Math.round(nextTotal * (1 - progress)));
                        })(),
                  boxOfficePotentialForecast:
                    writerId === null
                      ? project.boxOfficePotentialBase
                      : applyWriterLevelToForecast(
                          project.boxOfficePotentialBase ?? levelToQuality(project.boxOfficePotentialLevel),
                          writerLevel + writerTraitLevelBonus
                        ),
                  artisticValueForecast:
                    writerId === null
                      ? project.artisticValueBase
                      : applyWriterLevelToForecast(
                          project.artisticValueBase ?? levelToQuality(project.artisticValueLevel),
                          writerLevel + writerTraitLevelBonus
                        )
                }
              : project
          )
        }
      };
    });
  },
  hireScriptWriter: ({ writer }) => {
    if (!writer?.id || !writer?.name) {
      return;
    }
    set((state) => {
      const scriptDepartment = state.ui.departments.find((department) => department.departmentId === "script");
      if (!scriptDepartment) {
        return state;
      }

      const alreadyHired = scriptDepartment.staff.some((member) => member.id === writer.id);
      if (alreadyHired) {
        return state;
      }

      const issue = writerHireIssue(state.ui);
      if (issue) throw new Error(issue);
      return {
        ui: {
          ...normalizeBuildingLevels(state.ui),
          departments: state.ui.departments.map((department) =>
            department.departmentId === "script"
              ? {
                  ...department,
                  staff: [
                    ...department.staff,
                    {
                      ...writer,
                      ...employmentContract(writer.level, state.ui.topBar.currentDate, writer.contractYears ?? 1),
                      age: calculateAgeAtDate(state.ui.topBar.currentDate, writer.birthDate)
                    }
                  ]
                }
              : department
          )
        }
      };
    });
  },
  fireScriptWriter: ({ writerId }) => {
    if (!writerId) {
      return;
    }
    set((state) => {
      const scriptDepartment = state.ui.departments.find((department) => department.departmentId === "script");
      if (!scriptDepartment) {
        return state;
      }
      const exists = scriptDepartment.staff.some((member) => member.id === writerId);
      if (!exists) {
        return state;
      }

      return {
        ui: {
          ...state.ui,
          departments: state.ui.departments.map((department) =>
            department.departmentId === "script"
              ? {
                  ...department,
                  staff: department.staff.filter((member) => member.id !== writerId)
                }
              : department
          ),
          timeline: state.ui.timeline.map((project) =>
            project.stage === "script" && project.scriptStatus === "in_progress" && project.scriptWriterId === writerId
              ? {
                  ...project,
                  scriptWriterId: null,
                  boxOfficePotentialForecast: project.boxOfficePotentialBase,
                  artisticValueForecast: project.artisticValueBase
                }
              : project
          )
        }
      };
    });
  },
  hirePostSpecialist: ({ specialist }) => {
    if (!specialist?.id || !specialist?.name) {
      return;
    }
    set((state) => {
      const postDepartment = state.ui.departments.find((department) => department.departmentId === "post");
      if (!postDepartment) {
        return state;
      }
      const alreadyHired = postDepartment.staff.some((member) => member.id === specialist.id);
      if (alreadyHired) {
        return state;
      }
      return {
        ui: {
          ...state.ui,
          departments: state.ui.departments.map((department) =>
            department.departmentId === "post"
              ? {
                  ...department,
                  staff: [
                    ...department.staff,
                    {
                      ...specialist,
                      ...employmentContract(specialist.level, state.ui.topBar.currentDate, specialist.contractYears ?? 1),
                      age: calculateAgeAtDate(state.ui.topBar.currentDate, specialist.birthDate)
                    }
                  ]
                }
              : department
          )
        }
      };
    });
  },
  firePostSpecialist: ({ staffId }) => {
    if (!staffId) {
      return;
    }
    set((state) => {
      const postDepartment = state.ui.departments.find((department) => department.departmentId === "post");
      if (!postDepartment) {
        return state;
      }
      const removed = postDepartment.staff.find((member) => member.id === staffId);
      if (!removed) {
        return state;
      }
      const isEditor = removed.role.toLowerCase().includes("монтаж");
      const isComposer = removed.role.toLowerCase().includes("композ");
      if (!isEditor && !isComposer) {
        return state;
      }
      return {
        ui: {
          ...state.ui,
          departments: state.ui.departments.map((department) =>
            department.departmentId === "post"
              ? {
                  ...department,
                  staff: department.staff.filter((member) => member.id !== staffId)
                }
              : department
          ),
          timeline: state.ui.timeline.map((project) => {
            const nextEditorId = isEditor && project.team.editorId === staffId ? undefined : project.team.editorId;
            const nextComposerId = isComposer && project.team.composerId === staffId ? undefined : project.team.composerId;
            const missingPostTeam = project.stage === "post" && (!nextEditorId || !nextComposerId);
            const hasPostBlock = project.blockingReasons.includes(postTeamMissingBlockReason);
            return {
              ...project,
              team: {
                ...project.team,
                editorId: nextEditorId,
                composerId: nextComposerId
              },
              blockingReasons: missingPostTeam
                ? hasPostBlock
                  ? project.blockingReasons
                  : [...project.blockingReasons, postTeamMissingBlockReason]
                : hasPostBlock
                  ? project.blockingReasons.filter((reason) => reason !== postTeamMissingBlockReason)
                  : project.blockingReasons
            };
          })
        }
      };
    });
  },
  hireFilmCrew: (id, role, years = 1) => {
    const state = get();
    const person = state.employeeMarket.find(p => p.id === id && p.studioId === null && p.roleKind === (role === 'dop' ? 'operator' : role));
    if (!person) return false;
    const employeeMarket = state.employeeMarket.map(p => p.id === id ? {...p, ...employmentContract(p.level,state.ui.topBar.currentDate,years), studioId:'player', departmentId:role === 'actor' ? 'prod' as const : 'preprod' as const} : p);
    set({employeeMarket,ui:applyEmployeeEdits(state.ui,employeeMarket)});
    return true;
  },
  renewEmploymentContract: (id, years) => set(state => {
    const person = state.employeeMarket.find(record => record.id === id && record.studioId === 'player');
    if (!person) throw new Error('This employee is no longer in your studio.');
    if (!contractRenewalDue(person, state.ui.topBar.currentDate)) throw new Error('This contract is still active.');
    const employeeMarket = state.employeeMarket.map(record => record.id === id ? {...record, ...employmentContract(record.level, state.ui.topBar.currentDate, years)} : record);
    return {employeeMarket, ui: applyEmployeeEdits(state.ui, employeeMarket)};
  }),
  hireProducer: (id, years = 1) => {
    set(state => {
      const employeeMarket = hireStudioProducer(state.ui, state.employeeMarket, id, years);
      const producer = employeeMarket.find(person => person.id === id)!;
      return {employeeMarket, ui: {...state.ui, departments: state.ui.departments.map(department => department.departmentId === 'preprod'
        ? {...department, staff: [...department.staff.filter(person => person.id !== id), {...producer, age: calculateAgeAtDate(state.ui.topBar.currentDate, producer.birthDate)}]}
        : department)}};
    });
    return true;
  },
  hireManager: (managerId, years = 1) => {
    const state = get();
    const candidate = state.employeeMarket.find(person => person.id === managerId && person.roleKind === 'manager' && person.studioId === null);
    if (!candidate) return false;
    const ui = hireStudioManager(state.ui, managerId, availableManagerCandidates(state.ui.topBar.currentDate, state.employeeMarket), years);
    if (ui === state.ui) return false;
    set({ui});
    return true;
  },
  assignManager: (departmentId, managerId) => {
    const state = get();
    const ui = assignStudioManager(state.ui, departmentId, managerId);
    if (ui === state.ui) return false;
    set({ui});
    return true;
  },
  dismissManager: (managerId) => set(state => ({ui: dismissStudioManager(state.ui, managerId)})),
  fireDepartmentManager: (departmentId) => {
    const managerId = get().ui.departments.find(department => department.departmentId === departmentId)?.managerId;
    if (managerId) get().dismissManager(managerId);
  },
  hireDepartmentManager: ({ departmentId, managerId, years = 1 }) => {
    set(state => {
      const target = state.ui.departments.find(department => department.departmentId === departmentId);
      if (!target || !canStaffDepartment(state.ui, departmentId)) return state;
      const owned = state.ui.managers.some(manager => manager.id === managerId);
      if (!owned && !state.employeeMarket.some(person => person.id === managerId && person.roleKind === 'manager' && person.studioId === null)) return state;
      const hired = owned ? state.ui : hireStudioManager(state.ui, managerId, availableManagerCandidates(state.ui.topBar.currentDate, state.employeeMarket), years);
      const ui = assignStudioManager(hired, departmentId, managerId);
      if (ui === state.ui) return state;
      return {ui: {...ui, modals: {...ui.modals, hireManagerOpen: false}}};
    });
  },
  reset: () => {
    set({
      previousTimeSpeed: 1,
      screenplayResumeSpeed: 0,
      dayProgress: 0,
      employeeMarket: cloneEmployeeMarketResource(),
      ui: cloneUiModel()
    });
  }
});
});
