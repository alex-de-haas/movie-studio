import { DepartmentOpening } from './runtime/DepartmentOpening';
import { departmentOpeningPlan, type StudioArea } from './runtime/studioAreas';
import { StudioSupportDesk } from './runtime/StudioBuildings';
import type { ContractYears } from '@/domain/employmentContracts';
import { experienceThreshold } from '@/domain/personnelExperience';
import { PersonnelPickerDialog } from '@/components/employee/PersonnelPickerDialog';
import { writerHireIssue, writerCapacity } from '@/domain/buildings';
import { baselineDailySalary, SALARY_SCALE_VERSION } from '@/domain/personnelSalary';
import { CollectionPage } from './runtime/CollectionPage';
import { Layers, Plus } from 'lucide-react';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { recordedWritingCost } from '@/domain/scriptWritingCosts';
import { automaticWriters } from '@/domain/automaticWriting';
import { scriptTitleParts } from '../domain/scriptTitles';
import { StageCompletionDialog } from './runtime/StageCompletionDialog';
import { ScriptCompletionDialog } from './runtime/ScriptCompletionDialog';
import { SavedGamesMenu } from './runtime/PersistenceShell';
import { ManagerAssignmentDialog } from './runtime/ManagerAssignmentDialog';
import { isDepartmentOperational } from '@/domain/departmentOperations';
import { Encyclopedia } from './runtime/Encyclopedia';
import { TagCardGallery } from './runtime/TagCardGallery';
import { cardRarities, cardRarityPresentation, type CardRarity } from '@/domain/cardRarity';
import { getWriterTraitQualityLevelBonus } from '@/domain/employeeTraits';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { StudioHud } from './runtime/StudioHud';
import { StudioRoster } from './runtime/StudioRoster';
import { EmployeeGallery } from '@/app/runtime/EmployeeGallery';
import { preparationIssues, preparationScenes, type PreparationDraft } from '../domain/preparation';
import { usePersistence } from '../persistence/runtime';
import { FilmRoute } from './runtime/FilmRoute';
import { navigateConnected } from './runtime/navigation';
import { StudioDesk } from "./runtime/StudioDesk";
import { resetCampaign } from "../persistence/runtime";
import { TagJsonEditor } from "./runtime/TagJsonEditor";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { money } from "@/lib/format";
import { applyWriterLevelToForecast, useStudioStore } from "@/store/useStudioStore";
import {
  buildScriptMvpNarrativeProfile,
  estimateScriptAgeRating,
  estimateScriptQualityV2,
  estimateScriptWriteDaysV2,
  estimateScriptCastRequirements,
  estimateScriptCastSlots,
  getScriptTagCatalog,
  getScriptTagCatalogResource,
  getScriptTagSceneLocationRequirement,
  getScriptTagSceneTemplateCatalogResource,
  generateScriptScenePlan,
  generateScriptTagsByGenreAndWriterLevel,
  saveScriptTagCatalogResourceToStorage,
  saveScriptTagSceneTemplateCatalogResourceToStorage,
  setScriptTagCatalogResource,
  setScriptTagSceneTemplateCatalogResource,
  hasRequiredStoryCore,
  getScriptTagMvpInfluenceAreas,
  type ScriptTagType,
  validateScriptMvpNarrativeProfile
} from "@/domain/scriptTags";
import type {
  DepartmentAction,
  PersonGender,
  SceneLocationPlan,
  ScriptAgeRating,
  ScriptDraft,
  StaffRef,
  TimelineProject
} from "@/domain/uiTypes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import {
  ArrowDown,
  ArrowUp,
  BadgeAlert,
  Building2,
  BookOpen,
  CircleDollarSign,
  Clapperboard,
  Film,
  FilePenLine,
  Mars,
  Megaphone,
  Tags,
  User,
  Users,
  Venus,
  Wrench
} from "lucide-react";
import type { DepartmentId } from "@/domain/uiTypes";
import { ScriptDepartmentPage } from "@/app/department-pages/ScriptDepartmentPage";
import { PreprodDepartmentPage } from "@/app/department-pages/PreprodDepartmentPage";
import { ProdDepartmentPage } from "@/app/department-pages/ProdDepartmentPage";
import { PostDepartmentPage } from "@/app/department-pages/PostDepartmentPage";
import { ReleaseDepartmentPage } from "@/app/department-pages/ReleaseDepartmentPage";
import { PavilionDepartmentPage } from "@/app/department-pages/PavilionDepartmentPage";
import { ProjectSummaryCard } from "@/components/project/ProjectSummaryCard";
import {
  buildCrewPoolsFromMarket,
  calculateAgeAtDate,
  type EmployeeMarketRecord,
  type EmployeeRoleKind
} from "@/domain/employeeMarket";

const stageDepartmentMap: Record<string, DepartmentId> = {
  script: "script",
  preprod: "preprod",
  prod: "prod",
  post: "post",
  release: "release"
};

type EditorCategory = "tag_catalog" | "employee_bank" | "tag_json";
type PreprodHireRoleTab = "producer" | "director" | "dop" | "actor";
type ReleasePlanDistributionMode = "manual" | "linear";

const editorSidebarItems: Array<{ id: EditorCategory; label: string }> = [
  { id: "tag_catalog", label: "Каталог тегов" },
  { id: "employee_bank", label: "Банк сотрудников" },
  { id: "tag_json", label: "Tag JSON" }
];
const editorSidebarIcons: Record<EditorCategory, ComponentType<{ className?: string }>> = {
  tag_catalog: Tags,
  employee_bank: User,
  tag_json: FilePenLine
};
const scriptAgeRatingOptions: ScriptAgeRating[] = ["G", "PG", "PG-13", "R", "NC-17"];
const employeeRoleOptions = [
  "Сценарист",
  "Продюсер",
  "Режиссёр",
  "Актёр",
  "Композитор",
  "Оператор",
  "Монтажёр",
  "Менеджер",
  "Звуковик"
] as const;
const employeeRoleKindByLabel: Record<(typeof employeeRoleOptions)[number], EmployeeRoleKind> = {
  Сценарист: "screenwriter",
  Продюсер: "producer",
  Режиссёр: "director",
  Актёр: "actor",
  Композитор: "composer",
  Оператор: "operator",
  Монтажёр: "editor",
  Менеджер: "manager",
  Звуковик: "sound"
};
const studioNameById: Record<string, string> = {
  player: "Player Movie Studio"
};
const impactVectorMetricRows = [
  { key: "drama", label: "Drama" },
  { key: "suspense", label: "Suspense" },
  { key: "humor", label: "Humor" },
  { key: "pace", label: "Pace" },
  { key: "emotion", label: "Emotion" },
  { key: "surprise", label: "Surprise" }
] as const;

const scriptMarket = [
  {
    id: "market_001",
    title: "Paper Crown",
    genre: "Drama",
    tags: ["mentor", "legacy", "small_town"],
    price: 20_000
  },
  {
    id: "market_002",
    title: "Sunset Syndicate",
    genre: "Noir",
    tags: ["heist", "double_cross", "rainy_city"],
    price: 26_000
  },
  {
    id: "market_003",
    title: "Tin Sheriff",
    genre: "Western",
    tags: ["frontier", "duel", "redemption"],
    price: 22_000
  }
];


const createEmptyOptionalTagsByAct = () => ({
  act1: [] as string[],
  act2: [] as string[],
  act3: [] as string[]
});
const appendOptionalTagUnique = (tags: string[], tagId: string) =>
  tagId.trim().length === 0 || tags.includes(tagId) ? tags : [...tags, tagId];

const formatWeekShortLabel = (isoDate: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00.000Z`)
  );

const projectToScriptDraft = (project: TimelineProject): ScriptDraft | null => {
  if (!project.requiredTags || !project.optionalTags || !project.optionalTagsByAct || !project.genre || !project.ageRating || !project.mvpNarrative) {
    return null;
  }
  return {
    scriptId: project.scriptId,
    scriptOrigin: project.scriptOrigin,
    scriptWritingCosts: project.scriptWritingCosts,
    title: project.title,
    status: project.scriptStatus ?? "ready",
    scriptWriterId: project.scriptWriterId ?? null,
    ...(typeof project.scriptAuthorId === "undefined" ? {} : { scriptAuthorId: project.scriptAuthorId }),
    genre: project.genre,
    ageRating: project.ageRating,
    requiredTags: project.requiredTags,
    optionalTags: project.optionalTags,
    optionalTagsByAct: project.optionalTagsByAct,
    boxOfficePotentialBase: project.boxOfficePotentialBase ?? 0,
    artisticValueBase: project.artisticValueBase ?? 0,
    boxOfficePotentialForecast: project.boxOfficePotentialForecast ?? 0,
    artisticValueForecast: project.artisticValueForecast ?? 0,
    writeCost: project.writeCost ?? 0,
    writeDaysTotal: project.writeDaysTotal ?? 0,
    writeDaysLeft: project.writeDaysLeft ?? 0,
    mvpNarrative: project.mvpNarrative
  };
};


const clampLevel = (value: number) => Math.max(0, Math.min(10, value));
const clampImpactVectorValue = (value: number) => Math.max(0, Math.min(1, Number(value.toFixed(2))));
const qualityToLevel = (quality: number) => clampLevel(quality / 10);
const addDaysToIsoDate = (isoDate: string, daysToAdd: number) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day));
  nextDate.setUTCDate(nextDate.getUTCDate() + daysToAdd);
  return nextDate.toISOString().slice(0, 10);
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
const diffDays = (startDateIso: string, endDateIso: string) => {
  const [startYear, startMonth, startDay] = startDateIso.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDateIso.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const end = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.floor((end - start) / 86_400_000);
};

const getReleaseWeekCount = (startDateIso: string, endDateIso: string) =>
  Math.max(1, Math.ceil(diffDaysInclusive(startDateIso, endDateIso) / 7));
const getCalendarWeekIndexFromDate = (calendarStartIso: string, dateIso: string, maxIndex: number) =>
  Math.max(0, Math.min(maxIndex, Math.floor(diffDays(calendarStartIso, dateIso) / 7)));
const releaseCalendarWeekCount = 16;
const fixedReleaseExtendWeeks = 4;
const totalWeeklySessionCapacity = 7_000;
const sessionCostPerWeek = 50;
const viewersPerSession = 100;
const ticketPricePerViewer = 5;
const initialInterestShare = 0.5;
const minWeeklyDemandDecay = 0.05;
const maxWeeklyDemandDecay = 0.3;
const weeklyDemandDecayByQuality = (qualityNorm: number) =>
  Math.max(minWeeklyDemandDecay, Math.min(maxWeeklyDemandDecay, 0.3 - qualityNorm * 0.2));
const defaultWeeklySessions = 1_000;
const clampSessions = (value: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(value)));
const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
const buildLinearWeeklySessions = (params: {
  firstWeekSessions: number;
  lastWeekSessions: number;
  availableByWeek: number[];
}) => {
  const { firstWeekSessions, lastWeekSessions, availableByWeek } = params;
  if (availableByWeek.length === 0) {
    return [];
  }
  const firstWeekAvailable = Math.max(1, availableByWeek[0] ?? 1);
  const firstWeek = clampSessions(firstWeekSessions, 1, firstWeekAvailable);
  if (availableByWeek.length === 1) {
    return [firstWeek];
  }
  const lastIndex = availableByWeek.length - 1;
  const lastWeekAvailable = Math.max(1, availableByWeek[lastIndex] ?? 1);
  const lastWeek = clampSessions(lastWeekSessions, 1, lastWeekAvailable);
  return availableByWeek.map((available, index) => {
    const weekAvailable = Math.max(1, available);
    if (index === 0) {
      return firstWeek;
    }
    if (index === lastIndex) {
      return lastWeek;
    }
    const ratio = index / lastIndex;
    const interpolated = firstWeek + (lastWeek - firstWeek) * ratio;
    return clampSessions(interpolated, 1, weekAvailable);
  });
};
const normalizeWeeklySessionsForPlan = (params: {
  distributionMode: ReleasePlanDistributionMode;
  requestedWeeklySessions: number[];
  availableByWeek: number[];
}) => {
  const { distributionMode, requestedWeeklySessions, availableByWeek } = params;
  if (availableByWeek.length === 0) {
    return [];
  }
  const clampedWeeks = availableByWeek.map((available, index) =>
    clampSessions(requestedWeeklySessions[index] ?? defaultWeeklySessions, 1, Math.max(1, available))
  );
  if (distributionMode !== "linear" || clampedWeeks.length <= 1) {
    return clampedWeeks;
  }
  return buildLinearWeeklySessions({
    firstWeekSessions: clampedWeeks[0] ?? defaultWeeklySessions,
    lastWeekSessions: clampedWeeks[clampedWeeks.length - 1] ?? defaultWeeklySessions,
    availableByWeek
  });
};
const getReleaseWeekStartDate = (startDateIso: string, weekIndex: number) => addDaysToIsoDate(startDateIso, weekIndex * 7);
const getCompetitorReservedSessions = (_weekStartIso?: string) => Math.round(totalWeeklySessionCapacity * 0.5);

const departmentIcons: Record<DepartmentId, ComponentType<{ className?: string }>> = {
  script: FilePenLine,
  preprod: Wrench,
  prod: Clapperboard,
  post: Film,
  release: Megaphone,
  pavilion: Building2
};
const genreIcons: Record<string, ComponentType<{ className?: string }>> = {
  Noir: Film,
  Drama: FilePenLine,
  Western: Clapperboard
};

const GenreLabel = ({ genre }: { genre: string }) => {
  const Icon = genreIcons[genre] ?? FilePenLine;
  return (
    <div className="inline-flex items-center gap-1">
      <Icon className="size-3.5" />
      <span>{genre}</span>
    </div>
  );
};



const resolveGenderFromChecks = (maleChecked: boolean, femaleChecked: boolean): "" | PersonGender => {
  if (maleChecked && femaleChecked) return "";
  if (maleChecked) return "male";
  if (femaleChecked) return "female";
  return "";
};

export function App() {
  const inspectPersonnel = usePersonnelInspector();
  type MainContentView = "support" | "collection" | "encyclopedia" | "team" | "film" | "desk" | "department" | "employees" | "editor";
  const {
    ui,
    employeeMarket: employeeMarketCatalog,
    updateEmployeeMarket: setEmployeeMarketCatalog,
    selectDepartment,
    setTimeSpeed,
    togglePause,
    increaseTimeSpeed,
    decreaseTimeSpeed,
    dismissStageCompletionEvent,
    setModalOpen,
    createScript,
    buyScript,
    sellScript,
    assignPostProductionMember,
    setProjectReleasePlan,
    extendProjectReleasePlan,
    archiveProject,
    assignScriptWriter,
    hireScriptWriter,
    fireScriptWriter,
    hirePostSpecialist,
    firePostSpecialist,
    assignManager,
    reset: _reset
  } = useStudioStore();

  const selectedDepartment = useMemo(
    () => ui.departments.find((department) => department.departmentId === ui.selectedDepartmentId) ?? ui.departments[0],
    [ui.departments, ui.selectedDepartmentId]
  );

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("Noir");
  const [protagonist, setProtagonist] = useState("");
  const [antagonist, setAntagonist] = useState("");
  const [coreConflict, setCoreConflict] = useState("");
  const [protagonistModifier, setProtagonistModifier] = useState("");
  const [antagonistModifier, setAntagonistModifier] = useState("");
  const [setting, setSetting] = useState("");
  const [finale, setFinale] = useState("");
  const [optionalTagsByAct, setOptionalTagsByAct] = useState(createEmptyOptionalTagsByAct);
  const [autoGenerateWriterId, setAutoGenerateWriterId] = useState("");
  const [writeError, setWriteError] = useState("");
  const [buyGenreFilter, setBuyGenreFilter] = useState<string>("all");
  const [buyRatingFilter, setBuyRatingFilter] = useState<string>("all");
  const [buyMaxPrice, setBuyMaxPrice] = useState(50_000);
  const [buyTagFilter, setBuyTagFilter] = useState("");
  const preparationProject = ui.timeline.find(p => p.projectId === ui.activePreparationProjectId && p.stage === 'script');
  const preparationDraft = preparationProject?.preparationDraft;
  const launchScriptId = preparationProject?.scriptId ?? '';
  const producerId = preparationDraft?.producerId ?? '';
  const directorId = preparationDraft?.directorId ?? '';
  const dopId = preparationDraft?.dopId ?? '';
  const castAssignmentBySlotId = preparationDraft?.castAssignmentBySlotId ?? {};
  const scenePlan = preparationDraft?.scenePlan ?? [];
  const preprodLaunchPageOpen = Boolean(preparationDraft);
  const preparationSaveStatus = usePersistence(state => state.status);
  const [preparationError, setPreparationError] = useState('');
  const updatePreparation = (patch: Partial<PreparationDraft>) => {
    if (preparationProject) useStudioStore.getState().updatePreparation(preparationProject.projectId, patch);
    setPreparationError('');
  };
  const setProducerId = (value: string) => updatePreparation({producerId:value});
  const setDirectorId = (value: string) => updatePreparation({directorId:value});
  const setDopId = (value: string) => updatePreparation({dopId:value});
  const setScenePlan = (value: SceneLocationPlan[]) => updatePreparation({scenePlan:value});
  const setCastAssignmentBySlotId = (value: Record<string,string> | ((current: Record<string,string>) => Record<string,string>)) => updatePreparation({castAssignmentBySlotId: typeof value === 'function' ? value(castAssignmentBySlotId) : value});
  const [scriptWriterDialogScriptId, setScriptWriterDialogScriptId] = useState<string | null>(null);
  const [hireWriterDialogOpen, setHireWriterDialogOpen] = useState(false);
  const [hirePostSpecialistDialogOpen, setHirePostSpecialistDialogOpen] = useState(false);
  const [postTeamDialogProjectId, setPostTeamDialogProjectId] = useState<string | null>(null);
  const [postTeamDialogRole, setPostTeamDialogRole] = useState<"editor" | "composer" | null>(null);
  const [releasePlanDialogProjectId, setReleasePlanDialogProjectId] = useState<string | null>(null);
  const [releasePlanDialogMode, setReleasePlanDialogMode] = useState<"configure" | "extend">("configure");
  const [releasePlanDialogStep, setReleasePlanDialogStep] = useState<"period" | "theaters">("period");
  const [releasePlanStartDate, setReleasePlanStartDate] = useState("");
  const [releasePlanEndDate, setReleasePlanEndDate] = useState("");
  const [releasePlanWeeklyTheaters, setReleasePlanWeeklyTheaters] = useState<number[]>([]);
  const [releasePlanDistributionMode, setReleasePlanDistributionMode] = useState<ReleasePlanDistributionMode>("manual");
  const [releaseDecisionProjectId, setReleaseDecisionProjectId] = useState<string | null>(null);
  const [releaseResultsDialogProjectId, setReleaseResultsDialogProjectId] = useState<string | null>(null);
  const [releaseStartPromptProjectId, setReleaseStartPromptProjectId] = useState<string | null>(null);
  const releaseStartPromptedProjectIds = useRef<Set<string>>(new Set());
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [expensesDialogOpen, setExpensesDialogOpen] = useState(false);
  const [resumedWritingDraftId, setResumedWritingDraftId] = useState<string | undefined>();
  const [scriptCreatePageOpen, setScriptCreatePageOpen] = useState(false);
  const [mainContentView, setMainContentView] = useState<MainContentView>(() => ["/game/administration", "/game/research"].includes(location.pathname) ? "support" : location.pathname === "/collection" ? "collection" : location.pathname === "/encyclopedia" ? "encyclopedia" : location.pathname === "/" || location.pathname === "/desk" ? "desk" : location.pathname === "/studio" ? "desk" : location.pathname.startsWith("/film/") ? "film" : location.pathname.startsWith("/editor") ? "editor" : location.pathname === "/team" ? "team" : location.pathname === "/employees" ? "employees" : location.pathname === "/projects" ? "desk" : "department");
  const [supportArea, setSupportArea] = useState<"administration" | "research">(() => location.pathname === "/game/research" ? "research" : "administration");
  const [selectedEditorCategory, setSelectedEditorCategory] = useState<EditorCategory>(() => location.pathname.endsWith("employees") ? "employee_bank" : location.pathname.endsWith("json") ? "tag_json" : "tag_catalog");
  const [scriptTagCatalogVersion, setScriptTagCatalogVersion] = useState(0);
  const [tagEditorOpen, setTagEditorOpen] = useState(false);
  const [tagEditorRarity, setTagEditorRarity] = useState<CardRarity>('common');
  const [tagEditorTargetId, setTagEditorTargetId] = useState<string | null>(null);
  const [tagEditorCode, setTagEditorCode] = useState("");
  const [tagEditorLabel, setTagEditorLabel] = useState("");
  const [tagEditorPart, setTagEditorPart] = useState<ScriptTagType>("THEME");
  const [tagEditorWriteComplexity, setTagEditorWriteComplexity] = useState<1 | 2 | 3>(2);
  const [tagEditorMinAgeRating, setTagEditorMinAgeRating] = useState<"" | ScriptAgeRating>("");
  const [tagEditorDescription, setTagEditorDescription] = useState("");
  const [tagEditorCastProtagonist, setTagEditorCastProtagonist] = useState(0);
  const [tagEditorCastProtagonistUseRange, setTagEditorCastProtagonistUseRange] = useState(false);
  const [tagEditorCastProtagonistMin, setTagEditorCastProtagonistMin] = useState(1);
  const [tagEditorCastProtagonistMax, setTagEditorCastProtagonistMax] = useState(1);
  const [tagEditorCastAntagonist, setTagEditorCastAntagonist] = useState(0);
  const [tagEditorCastAntagonistUseRange, setTagEditorCastAntagonistUseRange] = useState(false);
  const [tagEditorCastAntagonistMin, setTagEditorCastAntagonistMin] = useState(1);
  const [tagEditorCastAntagonistMax, setTagEditorCastAntagonistMax] = useState(1);
  const [tagEditorCastSupporting, setTagEditorCastSupporting] = useState(0);
  const [tagEditorCastSupportingUseRange, setTagEditorCastSupportingUseRange] = useState(false);
  const [tagEditorCastSupportingMin, setTagEditorCastSupportingMin] = useState(1);
  const [tagEditorCastSupportingMax, setTagEditorCastSupportingMax] = useState(1);
  const [tagEditorGenderProtagonist, setTagEditorGenderProtagonist] = useState<"" | PersonGender>("");
  const [tagEditorGenderAntagonist, setTagEditorGenderAntagonist] = useState<"" | PersonGender>("");
  const [tagEditorGenderSupporting, setTagEditorGenderSupporting] = useState<"" | PersonGender>("");
  const [tagEditorInfluenceConflict, setTagEditorInfluenceConflict] = useState(false);
  const [tagEditorInfluenceScenes, setTagEditorInfluenceScenes] = useState(false);
  const [tagEditorInfluenceDialogue, setTagEditorInfluenceDialogue] = useState(false);
  const [tagEditorInfluenceVisual, setTagEditorInfluenceVisual] = useState(false);
  const [tagEditorInfluenceStructure, setTagEditorInfluenceStructure] = useState(false);
  const [tagEditorImpactDrama, setTagEditorImpactDrama] = useState(0);
  const [tagEditorImpactSuspense, setTagEditorImpactSuspense] = useState(0);
  const [tagEditorImpactHumor, setTagEditorImpactHumor] = useState(0);
  const [tagEditorImpactPace, setTagEditorImpactPace] = useState(0);
  const [tagEditorImpactEmotion, setTagEditorImpactEmotion] = useState(0);
  const [tagEditorImpactSurprise, setTagEditorImpactSurprise] = useState(0);
  const [tagEditorSceneMode, setTagEditorSceneMode] = useState<"none" | "outdoor" | "pavilion" | "both">("none");
  const [tagEditorError, setTagEditorError] = useState("");
  // Metadata-only edits must not normalize unrelated legacy mechanics or scene templates.
  const tagEditorInitialForm = useRef<string | null>(null);
  const tagEditorFormState = JSON.stringify([
    tagEditorCode, tagEditorLabel, tagEditorPart, tagEditorWriteComplexity,
    tagEditorMinAgeRating, tagEditorDescription, tagEditorCastProtagonist, tagEditorCastProtagonistUseRange,
    tagEditorCastProtagonistMin, tagEditorCastProtagonistMax, tagEditorCastAntagonist, tagEditorCastAntagonistUseRange,
    tagEditorCastAntagonistMin, tagEditorCastAntagonistMax, tagEditorCastSupporting, tagEditorCastSupportingUseRange,
    tagEditorCastSupportingMin, tagEditorCastSupportingMax, tagEditorGenderProtagonist, tagEditorGenderAntagonist,
    tagEditorGenderSupporting, tagEditorInfluenceConflict, tagEditorInfluenceScenes, tagEditorInfluenceDialogue,
    tagEditorInfluenceVisual, tagEditorInfluenceStructure, tagEditorImpactDrama, tagEditorImpactSuspense,
    tagEditorImpactHumor, tagEditorImpactPace, tagEditorImpactEmotion, tagEditorImpactSurprise,
    tagEditorSceneMode,
  ]);
  useEffect(() => {
    if (!tagEditorOpen) tagEditorInitialForm.current = null;
    else if (tagEditorInitialForm.current === null) tagEditorInitialForm.current = tagEditorFormState;
  }, [tagEditorOpen, tagEditorFormState]);
  const [employeeEditorOpen, setEmployeeEditorOpen] = useState(false);
  const [employeeEditorTarget, setEmployeeEditorTarget] = useState<{ id: string } | null>(null);
  const [employeeEditorCode, setEmployeeEditorCode] = useState("");
  const [employeeEditorName, setEmployeeEditorName] = useState("");
  const [employeeEditorRole, setEmployeeEditorRole] = useState("Сценарист");
  const [employeeEditorGender, setEmployeeEditorGender] = useState<PersonGender>("female");
  const [employeeEditorBirthDate, setEmployeeEditorBirthDate] = useState("1890-01-01");
  const [employeeEditorRarity, setEmployeeEditorRarity] = useState<CardRarity>('common');
  const [employeeEditorLevel, setEmployeeEditorLevel] = useState(0);
  const [employeeEditorDailyCost, setEmployeeEditorDailyCost] = useState(baselineDailySalary(0));
  const [employeeEditorError, setEmployeeEditorError] = useState("");

  const optionalTagsByActWithRoleModifiers = useMemo(
    () => ({
      act1: appendOptionalTagUnique([...optionalTagsByAct.act1], protagonistModifier),
      act2: appendOptionalTagUnique([...optionalTagsByAct.act2], antagonistModifier),
      act3: [...optionalTagsByAct.act3]
    }),
    [optionalTagsByAct, protagonistModifier, antagonistModifier]
  );
  const optionalTags = useMemo(
    () => [
      ...optionalTagsByActWithRoleModifiers.act1,
      ...optionalTagsByActWithRoleModifiers.act2,
      ...optionalTagsByActWithRoleModifiers.act3
    ],
    [optionalTagsByActWithRoleModifiers]
  );
  const writeForecastV2 = useMemo(
    () =>
      estimateScriptQualityV2({
        genre,
        requiredTags: {
          protagonist,
          antagonist,
          coreConflict,
          setting,
          finale
        },
        optionalTags,
        optionalTagsByAct: optionalTagsByActWithRoleModifiers
      }),
    [genre, protagonist, antagonist, coreConflict, setting, finale, optionalTags, optionalTagsByActWithRoleModifiers]
  );
  const draftWriter = ui.departments.find(department => department.departmentId === 'script')?.staff.find(writer => writer.id === autoGenerateWriterId);
  const draftWriterLevel = draftWriter?.level ?? 5;
  const draftWriterQualityLevel = draftWriterLevel + getWriterTraitQualityLevelBonus(draftWriter?.traits);
  const writeForecast = useMemo(
    () => ({
      boxOfficePotential: applyWriterLevelToForecast(writeForecastV2.boxOfficePotential, draftWriterQualityLevel),
      artisticValue: applyWriterLevelToForecast(writeForecastV2.artisticValue, draftWriterQualityLevel),
      days: estimateScriptWriteDaysV2({
        requiredTags: {
          protagonist,
          antagonist,
          coreConflict,
          setting,
          finale
        },
        optionalTags,
        writerLevel: draftWriterLevel
      })
    }),
    [draftWriterLevel, draftWriterQualityLevel, writeForecastV2.boxOfficePotential, writeForecastV2.artisticValue, protagonist, antagonist, coreConflict, setting, finale, optionalTags]
  );
  const mvpNarrativePreview = useMemo(
    () =>
      buildScriptMvpNarrativeProfile({
        requiredTags: {
          protagonist,
          antagonist,
          coreConflict,
          setting,
          finale
        },
        optionalTags,
        optionalTagsByAct: optionalTagsByActWithRoleModifiers
      }),
    [protagonist, antagonist, coreConflict, setting, finale, optionalTags, optionalTagsByActWithRoleModifiers, scriptTagCatalogVersion]
  );
  const mvpNarrativePreviewValidation = useMemo(
    () => validateScriptMvpNarrativeProfile(mvpNarrativePreview),
    [mvpNarrativePreview]
  );
  const draftPlanningScript = useMemo<ScriptDraft | null>(() => {
    if (!hasRequiredStoryCore({ protagonist, antagonist, coreConflict, setting, finale })) {
      return null;
    }
    return {
      scriptId: "draft_planning",
      title: title.trim() || "Черновик",
      status: "in_progress",
      scriptWriterId: null,
      genre,
      ageRating: estimateScriptAgeRating({
        requiredTags: {
          protagonist,
          antagonist,
          coreConflict,
          setting,
          finale
        },
        optionalTags
      }),
      requiredTags: {
        protagonist,
        antagonist,
        coreConflict,
        setting,
        finale
      },
      optionalTags,
      optionalTagsByAct: optionalTagsByActWithRoleModifiers,
      boxOfficePotentialBase: writeForecast.boxOfficePotential,
      artisticValueBase: writeForecast.artisticValue,
      boxOfficePotentialForecast: writeForecast.boxOfficePotential,
      artisticValueForecast: writeForecast.artisticValue,
      writeCost: 0,
      writeDaysTotal: writeForecast.days,
      writeDaysLeft: writeForecast.days,
      mvpNarrative: mvpNarrativePreview
    };
  }, [
    antagonist,
    coreConflict,
    finale,
    genre,
    mvpNarrativePreview,
    optionalTags,
    optionalTagsByActWithRoleModifiers,
    protagonist,
    setting,
    title,
    writeForecast.artisticValue,
    writeForecast.boxOfficePotential,
    writeForecast.days
  ]);
  const writeProductionRequirements = useMemo(
    () =>
      draftPlanningScript
        ? {
            castTotal: estimateScriptCastRequirements(draftPlanningScript).total,
            scenesTotal: generateScriptScenePlan(draftPlanningScript).length
          }
        : { castTotal: 0, scenesTotal: 0 },
    [draftPlanningScript]
  );

  const scriptProjects = useMemo(
    () =>
      ui.timeline
        .filter((project) => project.stage === "script")
        .map(projectToScriptDraft)
        .filter((project): project is ScriptDraft => project !== null),
    [ui.timeline]
  );
  const readyScripts = scriptProjects.filter((script) => script.status === "ready" || script.status === "purchased");
  const launchScript = launchScriptId ? scriptProjects.find((script) => script.scriptId === launchScriptId) ?? null : null;
  const launchCastRequirements = useMemo(
    () =>
      launchScript
        ? estimateScriptCastRequirements(launchScript)
        : { protagonist: 0, antagonist: 0, supporting: 0, total: 0 },
    [launchScript, scriptTagCatalogVersion]
  );
  const launchCastSlots = useMemo(
    () => (launchScript ? estimateScriptCastSlots(launchScript) : []),
    [launchScript, scriptTagCatalogVersion]
  );
  const availableCrew = useMemo(
    () => buildCrewPoolsFromMarket(ui.topBar.currentDate, "player", employeeMarketCatalog),
    [employeeMarketCatalog, ui.topBar.currentDate]
  );
  const busyProducerIds = useMemo(
    () =>
      new Set(
        ui.timeline
          .filter((project) => project.stage === "preprod" || project.stage === "prod" || project.stage === "post" || project.stage === "release")
          .map((project) => project.team.producerId)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      ),
    [ui.timeline]
  );
  const busyDirectorIds = useMemo(
    () =>
      new Set(
        ui.timeline
          .filter((project) => project.stage === "preprod" || project.stage === "prod" || project.stage === "post")
          .map((project) => project.team.directorId)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      ),
    [ui.timeline]
  );
  const busyDopIds = useMemo(
    () =>
      new Set(
        ui.timeline
          .filter((project) => project.stage === "preprod" || project.stage === "prod" || project.stage === "post")
          .map((project) => project.team.dopId)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      ),
    [ui.timeline]
  );
  const preprodCrewOptions = useMemo(
    () => ({
      producers: availableCrew.producers.filter((person) => !busyProducerIds.has(person.id)),
      directors: availableCrew.directors.filter((person) => !busyDirectorIds.has(person.id)),
      dops: availableCrew.dops.filter((person) => !busyDopIds.has(person.id)),
      cast: availableCrew.cast
    }),
    [availableCrew, busyDirectorIds, busyDopIds, busyProducerIds]
  );
  const selectedCastIds = launchCastSlots
    .map((slot) => castAssignmentBySlotId[slot.slotId] ?? "")
    .filter((id): id is string => id.length > 0);
  const selectedEditorSidebarItem =
    editorSidebarItems.find((item) => item.id === selectedEditorCategory) ?? editorSidebarItems[0];
  const editorTagCatalog = useMemo(() => getScriptTagCatalog(), [scriptTagCatalogVersion]);
  const editorEmployeeMarketCatalog = useMemo(
    () => employeeMarketCatalog.map((candidate) => ({ ...candidate, age: calculateAgeAtDate(ui.topBar.currentDate, candidate.birthDate) })),
    [employeeMarketCatalog, ui.topBar.currentDate]
  );
  const postTeamProject = useMemo(
    () => (postTeamDialogProjectId ? ui.timeline.find((project) => project.projectId === postTeamDialogProjectId) ?? null : null),
    [ui.timeline, postTeamDialogProjectId]
  );
  const releasePlanProject = useMemo(
    () => (releasePlanDialogProjectId ? ui.timeline.find((project) => project.projectId === releasePlanDialogProjectId) ?? null : null),
    [ui.timeline, releasePlanDialogProjectId]
  );
  const releaseCalendarStartDate = useMemo(() => ui.topBar.currentDate, [ui.topBar.currentDate]);
  const releaseCalendarWeeks = useMemo(
    () =>
      Array.from({ length: releaseCalendarWeekCount }, (_, index) => ({
        index,
        startDate: addDaysToIsoDate(releaseCalendarStartDate, index * 7)
      })),
    [releaseCalendarStartDate]
  );
  const plannedReleaseRows = useMemo(
    () =>
      ui.timeline
        .filter((project) => project.releasePlan)
        .map((project) => ({
          projectId: project.projectId,
          title: project.title,
          startDate: project.releasePlan?.startDate ?? "",
          endDate: project.releasePlan?.endDate ?? ""
        })),
    [ui.timeline]
  );
  const releaseWeeksStats = useMemo(() => {
    if (releasePlanDialogMode !== "extend" || !releasePlanProject?.releasePlan) {
      return [];
    }
    return buildReleaseWeeksStats(releasePlanProject);
  }, [releasePlanDialogMode, releasePlanProject, ui.topBar.currentDate]);
  const releaseWeeksTotals = useMemo(() => {
    const realizedWeeks = releaseWeeksStats.filter((row) => row.weeklyIncome !== null);
    const totalCost = realizedWeeks.reduce((sum, row) => sum + row.sessionCost, 0);
    const totalIncome = realizedWeeks.reduce((sum, row) => sum + (row.weeklyIncome ?? 0), 0);
    const totalProfit = totalIncome - totalCost;
    return { totalCost, totalIncome, totalProfit };
  }, [releaseWeeksStats]);
  const releasePlanEditableWeekAvailability = useMemo(
    () =>
      Array.from({ length: releasePlanWeeklyTheaters.length }, (_, index) => {
        const weekStart =
          releasePlanDialogMode === "configure"
            ? getReleaseWeekStartDate(releasePlanStartDate || ui.topBar.currentDate, index)
            : addDaysToIsoDate((releasePlanProject?.releasePlan?.endDate ?? ui.topBar.currentDate), 1 + index * 7);
        const reservedByOthers = getCompetitorReservedSessions(weekStart);
        return Math.max(1, totalWeeklySessionCapacity - reservedByOthers);
      }),
    [
      releasePlanDialogMode,
      releasePlanProject?.releasePlan?.endDate,
      releasePlanStartDate,
      releasePlanWeeklyTheaters.length,
      ui.topBar.currentDate
    ]
  );
  const formatLevel = (level: number) => clampLevel(level).toFixed(1);
  const openDepartmentView = (departmentId: DepartmentId) => {
    setNavigationOpen(false);
    history.pushState(null, "", `/game/${departmentId}`);
    setMainContentView("department");
    selectDepartment(departmentId);
  };
  const openEmployeesView = () => {
    setNavigationOpen(false);
    history.pushState(null, "", "/employees");
    setMainContentView("employees");
  };
  const openProjectsView = () => {
    setNavigationOpen(false);
    navigateConnected("/desk");
  };
  const openEditorView = (category: EditorCategory) => {
    setNavigationOpen(false);
    history.pushState(null, "", `/editor/${category === "employee_bank" ? "employees" : category === "tag_json" ? "json" : "tags"}`);
    setMainContentView("editor");
    setSelectedEditorCategory(category);
  };
  const tagEditorActorFieldMode: "protagonist" | "antagonist" | "supporting" =
    tagEditorPart === "PROTAGONIST"
      ? "protagonist"
      : tagEditorPart === "ANTAGONIST"
        ? "antagonist"
        : "supporting";
  const tagEditorImpactByMetric = {
    drama: { value: tagEditorImpactDrama, set: setTagEditorImpactDrama },
    suspense: { value: tagEditorImpactSuspense, set: setTagEditorImpactSuspense },
    humor: { value: tagEditorImpactHumor, set: setTagEditorImpactHumor },
    pace: { value: tagEditorImpactPace, set: setTagEditorImpactPace },
    emotion: { value: tagEditorImpactEmotion, set: setTagEditorImpactEmotion },
    surprise: { value: tagEditorImpactSurprise, set: setTagEditorImpactSurprise }
  } as const;

  const resetTagEditorForm = () => {
    setTagEditorRarity("common");
    setTagEditorTargetId(null);
    setTagEditorCode("");
    setTagEditorLabel("");
    setTagEditorPart("THEME");
    setTagEditorWriteComplexity(2);
    setTagEditorMinAgeRating("");
    setTagEditorDescription("");
    setTagEditorCastProtagonist(0);
    setTagEditorCastProtagonistUseRange(false);
    setTagEditorCastProtagonistMin(1);
    setTagEditorCastProtagonistMax(1);
    setTagEditorCastAntagonist(0);
    setTagEditorCastAntagonistUseRange(false);
    setTagEditorCastAntagonistMin(1);
    setTagEditorCastAntagonistMax(1);
    setTagEditorCastSupporting(0);
    setTagEditorCastSupportingUseRange(false);
    setTagEditorCastSupportingMin(1);
    setTagEditorCastSupportingMax(1);
    setTagEditorGenderProtagonist("");
    setTagEditorGenderAntagonist("");
    setTagEditorGenderSupporting("");
    setTagEditorInfluenceConflict(false);
    setTagEditorInfluenceScenes(false);
    setTagEditorInfluenceDialogue(false);
    setTagEditorInfluenceVisual(false);
    setTagEditorInfluenceStructure(false);
    setTagEditorImpactDrama(0);
    setTagEditorImpactSuspense(0);
    setTagEditorImpactHumor(0);
    setTagEditorImpactPace(0);
    setTagEditorImpactEmotion(0);
    setTagEditorImpactSurprise(0);
    setTagEditorSceneMode("none");
    setTagEditorError("");
  };

  const openCreateTagDialog = () => {
    resetTagEditorForm();
    setTagEditorOpen(true);
  };

  const openEditTagDialog = (tagId: string) => {
    const tag = getScriptTagCatalogResource()[tagId];
    if (!tag) {
      return;
    }
    const influence = new Set(getScriptTagMvpInfluenceAreas(tagId, tag.tagType));
    const sceneMode = getScriptTagSceneLocationRequirement(tagId);
    setTagEditorRarity(tag.rarity ?? "common");
    setTagEditorTargetId(tagId);
    setTagEditorCode(tagId);
    setTagEditorLabel(tag.label);
    setTagEditorPart(tag.tagType);
    setTagEditorWriteComplexity(tag.writeComplexity ?? 2);
    setTagEditorMinAgeRating(tag.minAgeRating ?? "");
    setTagEditorDescription(tag.description);
    setTagEditorCastProtagonist(tag.castRoles?.protagonist ?? 0);
    setTagEditorCastProtagonistUseRange(Boolean(tag.castRoleRange?.protagonist));
    setTagEditorCastProtagonistMin(tag.castRoleRange?.protagonist?.min ?? 1);
    setTagEditorCastProtagonistMax(tag.castRoleRange?.protagonist?.max ?? Math.max(1, tag.castRoles?.protagonist ?? 1));
    setTagEditorCastAntagonist(tag.castRoles?.antagonist ?? 0);
    setTagEditorCastAntagonistUseRange(Boolean(tag.castRoleRange?.antagonist));
    setTagEditorCastAntagonistMin(tag.castRoleRange?.antagonist?.min ?? 1);
    setTagEditorCastAntagonistMax(tag.castRoleRange?.antagonist?.max ?? Math.max(1, tag.castRoles?.antagonist ?? 1));
    setTagEditorCastSupporting(tag.castRoles?.supporting ?? 0);
    setTagEditorCastSupportingUseRange(Boolean(tag.castRoleRange?.supporting));
    setTagEditorCastSupportingMin(tag.castRoleRange?.supporting?.min ?? 1);
    setTagEditorCastSupportingMax(tag.castRoleRange?.supporting?.max ?? Math.max(1, tag.castRoles?.supporting ?? 1));
    setTagEditorGenderProtagonist(tag.castGender?.protagonist ?? "");
    setTagEditorGenderAntagonist(tag.castGender?.antagonist ?? "");
    setTagEditorGenderSupporting(tag.castGender?.supporting ?? "");
    setTagEditorInfluenceConflict(influence.has("Конфликт"));
    setTagEditorInfluenceScenes(influence.has("Сцены"));
    setTagEditorInfluenceDialogue(influence.has("Диалоги"));
    setTagEditorInfluenceVisual(influence.has("Визуал"));
    setTagEditorInfluenceStructure(influence.has("Сюжет/структура"));
    setTagEditorImpactDrama(clampImpactVectorValue(tag.impactVector?.drama ?? 0));
    setTagEditorImpactSuspense(clampImpactVectorValue(tag.impactVector?.suspense ?? 0));
    setTagEditorImpactHumor(clampImpactVectorValue(tag.impactVector?.humor ?? 0));
    setTagEditorImpactPace(clampImpactVectorValue(tag.impactVector?.pace ?? 0));
    setTagEditorImpactEmotion(clampImpactVectorValue(tag.impactVector?.emotion ?? 0));
    setTagEditorImpactSurprise(clampImpactVectorValue(tag.impactVector?.surprise ?? 0));
    setTagEditorSceneMode(sceneMode);
    setTagEditorError("");
    setTagEditorOpen(true);
  };

  const saveTagEditor = () => {
    if (!tagEditorLabel.trim()) {
      setTagEditorError("Укажите название тега.");
      return;
    }
    const currentCatalog = getScriptTagCatalogResource();
    if (tagEditorTargetId && currentCatalog[tagEditorTargetId] && tagEditorInitialForm.current === tagEditorFormState) {
      currentCatalog[tagEditorTargetId] = { ...currentCatalog[tagEditorTargetId], rarity: tagEditorRarity };
      setScriptTagCatalogResource(currentCatalog);
      saveScriptTagCatalogResourceToStorage();
      setScriptTagCatalogVersion(current => current + 1);
      setTagEditorOpen(false);
      setTagEditorError("");
      return;
    }
    const currentSceneTemplateCatalog = getScriptTagSceneTemplateCatalogResource();

    const normalizedCode = tagEditorCode
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");
    const baseCode = normalizedCode || `tag_${Date.now()}`;
    const targetId =
      tagEditorTargetId ??
      (() => {
        if (!currentCatalog[baseCode]) return baseCode;
        let counter = 2;
        while (currentCatalog[`${baseCode}_${counter}`]) counter += 1;
        return `${baseCode}_${counter}`;
      })();

    const castRolesPayload =
      tagEditorActorFieldMode === "protagonist"
        ? tagEditorCastProtagonistUseRange
          ? undefined
          : { protagonist: Math.max(1, tagEditorCastProtagonist || 1) }
        : tagEditorActorFieldMode === "antagonist"
          ? tagEditorCastAntagonistUseRange
            ? undefined
            : { antagonist: Math.max(1, tagEditorCastAntagonist || 1) }
          : tagEditorCastSupporting > 0
            ? { supporting: tagEditorCastSupporting }
            : undefined;
    const castRoleRangePayload =
      tagEditorActorFieldMode === "protagonist" && tagEditorCastProtagonistUseRange
        ? {
            protagonist: {
              min: Math.max(1, Math.min(tagEditorCastProtagonistMin, tagEditorCastProtagonistMax)),
              max: Math.max(1, Math.max(tagEditorCastProtagonistMin, tagEditorCastProtagonistMax))
            }
          }
        : tagEditorActorFieldMode === "antagonist" && tagEditorCastAntagonistUseRange
          ? {
              antagonist: {
                min: Math.max(1, Math.min(tagEditorCastAntagonistMin, tagEditorCastAntagonistMax)),
                max: Math.max(1, Math.max(tagEditorCastAntagonistMin, tagEditorCastAntagonistMax))
              }
            }
          : tagEditorActorFieldMode === "supporting" && tagEditorCastSupportingUseRange
            ? {
                supporting: {
                  min: Math.max(0, Math.min(tagEditorCastSupportingMin, tagEditorCastSupportingMax)),
                  max: Math.max(0, Math.max(tagEditorCastSupportingMin, tagEditorCastSupportingMax))
                }
              }
            : undefined;
    const castGenderPayload =
      tagEditorActorFieldMode === "protagonist"
        ? tagEditorGenderProtagonist
          ? { protagonist: tagEditorGenderProtagonist }
          : undefined
        : tagEditorActorFieldMode === "antagonist"
          ? tagEditorGenderAntagonist
            ? { antagonist: tagEditorGenderAntagonist }
            : undefined
          : tagEditorGenderSupporting
            ? { supporting: tagEditorGenderSupporting }
            : undefined;
    const impactVectorPayload = {
      drama: clampImpactVectorValue(tagEditorImpactDrama),
      suspense: clampImpactVectorValue(tagEditorImpactSuspense),
      humor: clampImpactVectorValue(tagEditorImpactHumor),
      pace: clampImpactVectorValue(tagEditorImpactPace),
      emotion: clampImpactVectorValue(tagEditorImpactEmotion),
      surprise: clampImpactVectorValue(tagEditorImpactSurprise)
    };
    const hasImpactVectorPayload = Object.values(impactVectorPayload).some((value) => value > 0);

    const previousSignal = currentCatalog[targetId]?.narrativeSignal;
    const existingAdvancedFields = currentCatalog[targetId]
      ? {
          ...(typeof currentCatalog[targetId].power === "number" ? { power: currentCatalog[targetId].power } : {}),
          ...(currentCatalog[targetId].modifierOps ? { modifierOps: currentCatalog[targetId].modifierOps } : {})
        }
      : {};

    currentCatalog[targetId] = {
      ...currentCatalog[targetId],
      minAgeRating: undefined, castRoles: undefined, castRoleRange: undefined, castGender: undefined, narrativeSignal: undefined, impactVector: undefined,
      label: tagEditorLabel.trim(),
      tagType: tagEditorPart,
      rarity: tagEditorRarity,
      writeComplexity: tagEditorWriteComplexity,
      ...(tagEditorMinAgeRating ? { minAgeRating: tagEditorMinAgeRating } : {}),
      description: tagEditorDescription.trim(),
      ...(castRolesPayload ? { castRoles: castRolesPayload } : {}),
      ...(castRoleRangePayload ? { castRoleRange: castRoleRangePayload } : {}),
      ...(castGenderPayload ? { castGender: castGenderPayload } : {}),
      ...((tagEditorInfluenceConflict ||
        tagEditorInfluenceScenes ||
        tagEditorInfluenceDialogue ||
        tagEditorInfluenceVisual ||
        tagEditorInfluenceStructure) && {
        narrativeSignal: {
          ...(tagEditorInfluenceConflict ? { conflictExternal: previousSignal?.conflictExternal ?? 16, conflictInternal: previousSignal?.conflictInternal ?? 8 } : {}),
          ...(tagEditorInfluenceScenes ? { sceneGoal: previousSignal?.sceneGoal ?? 10, sceneTension: previousSignal?.sceneTension ?? 10, sceneChange: previousSignal?.sceneChange ?? 8 } : {}),
          ...(tagEditorInfluenceDialogue ? { dialogueCharacterReveal: previousSignal?.dialogueCharacterReveal ?? 10, dialoguePlotDrive: previousSignal?.dialoguePlotDrive ?? 10, dialogueSubtext: previousSignal?.dialogueSubtext ?? 8 } : {}),
          ...(tagEditorInfluenceVisual ? { visualAction: previousSignal?.visualAction ?? 10, visualCinematic: previousSignal?.visualCinematic ?? 10 } : {}),
          ...(tagEditorInfluenceStructure ? { ideas: previousSignal?.ideas ?? [tagEditorLabel.trim()], ...(previousSignal?.themes ? { themes: previousSignal.themes } : {}), ...(previousSignal?.plotBeats ? { plotBeats: previousSignal.plotBeats } : {}), ...(previousSignal?.acts ? { acts: previousSignal.acts } : {}) } : {})
        }
      }),
      ...(hasImpactVectorPayload ? { impactVector: impactVectorPayload } : {}),
      ...existingAdvancedFields
    };

    if (tagEditorSceneMode === "none") {
      delete currentSceneTemplateCatalog[targetId];
    } else {
      currentSceneTemplateCatalog[targetId] = {
        title: currentCatalog[targetId].label,
        ...(currentSceneTemplateCatalog[targetId]?.act ? { act: currentSceneTemplateCatalog[targetId]?.act } : {}),
        ...(tagEditorSceneMode === "outdoor" ? { locationType: "outdoor" as const } : {}),
        ...(tagEditorSceneMode === "pavilion" ? { locationType: "pavilion" as const } : {}),
        ...(tagEditorSceneMode === "both"
          ? { allowedLocationTypes: ["outdoor", "pavilion"] as const, locationType: "outdoor" as const }
          : {})
      };
    }

    setScriptTagCatalogResource(currentCatalog);
    setScriptTagSceneTemplateCatalogResource(currentSceneTemplateCatalog);
    saveScriptTagCatalogResourceToStorage();
    saveScriptTagSceneTemplateCatalogResourceToStorage();
    setScriptTagCatalogVersion((current) => current + 1);
    setTagEditorOpen(false);
    setTagEditorError("");
  };

  const resetEmployeeEditorForm = () => {
    setEmployeeEditorTarget(null);
    setEmployeeEditorCode("");
    setEmployeeEditorName("");
    setEmployeeEditorRole("Сценарист");
    setEmployeeEditorGender("female");
    setEmployeeEditorBirthDate("1890-01-01");
    setEmployeeEditorRarity('common');
    setEmployeeEditorLevel(0);
    setEmployeeEditorDailyCost(baselineDailySalary(0));
    setEmployeeEditorError("");
  };

  const openCreateEmployeeDialog = () => {
    resetEmployeeEditorForm();
    setEmployeeEditorOpen(true);
  };

  const openEditEmployeeDialog = (staffId: string) => {
    const staff = employeeMarketCatalog.find((person) => person.id === staffId);
    if (!staff) {
      return;
    }

    setEmployeeEditorTarget({ id: staff.id });
    setEmployeeEditorCode(staff.id);
    setEmployeeEditorName(staff.name);
    setEmployeeEditorRole(staff.role);
    setEmployeeEditorGender(staff.gender);
    setEmployeeEditorBirthDate(staff.birthDate);
    setEmployeeEditorRarity(staff.rarity ?? 'common');
    setEmployeeEditorLevel(clampLevel(staff.level));
    setEmployeeEditorDailyCost(staff.dailyCost);
    setEmployeeEditorError("");
    setEmployeeEditorOpen(true);
  };

  const saveEmployeeEditor = () => {
    if (!employeeEditorName.trim()) {
      setEmployeeEditorError("Укажите имя сотрудника.");
      return;
    }
    if (!employeeEditorRole.trim()) {
      setEmployeeEditorError("Укажите роль сотрудника.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(employeeEditorBirthDate)) {
      setEmployeeEditorError("Дата рождения должна быть в формате YYYY-MM-DD.");
      return;
    }

    const normalizedCode = employeeEditorCode
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");
    const baseCode = normalizedCode || `staff_${Date.now()}`;
    const targetId = employeeEditorTarget?.id ?? baseCode;
    const activeIds = new Set(editorEmployeeMarketCatalog.map((item) => item.id));
    if (employeeEditorTarget?.id) {
      activeIds.delete(employeeEditorTarget.id);
    }
    if (activeIds.has(targetId)) {
      setEmployeeEditorError("Сотрудник с таким кодом уже существует на рынке.");
      return;
    }

    const parsedDailyCost = Math.max(0, Math.round(Number(employeeEditorDailyCost) || 0));
    const parsedLevel = clampLevel(Number(employeeEditorLevel) || 0);
    const selectedRole = employeeRoleOptions.find((role) => role === employeeEditorRole) ?? "Сценарист";
    const roleKind = employeeRoleKindByLabel[selectedRole];
    const previousRecord = employeeEditorTarget ? employeeMarketCatalog.find((person) => person.id === employeeEditorTarget.id) : null;

    const nextEmployee: EmployeeMarketRecord = {
      ...previousRecord,
      id: targetId,
      name: employeeEditorName.trim(),
      role: selectedRole,
      roleKind,
      gender: employeeEditorGender,
      birthDate: employeeEditorBirthDate,
      rarity: employeeEditorRarity,
      level: Number(parsedLevel.toFixed(1)),
      dailyCost: parsedDailyCost,
      salaryScaleVersion: SALARY_SCALE_VERSION,
      studioId: previousRecord?.studioId ?? null,
      departmentId: previousRecord?.departmentId ?? null,
      ...(previousRecord?.traits ? { traits: [...previousRecord.traits] } : {}),
      ...((roleKind === "screenwriter" || previousRecord?.roleKind === "screenwriter") && {
        experience: previousRecord?.experience ?? 0,
        experienceToNextLevel: previousRecord?.experienceToNextLevel ?? experienceThreshold(parsedLevel)
      }),
      ...((roleKind === "manager" || previousRecord?.roleKind === "manager") && {
        contractYears: previousRecord?.contractYears ?? 3
      })
    };
    setEmployeeMarketCatalog((current) => {
      const withoutPrevious = employeeEditorTarget ? current.filter((candidate) => candidate.id !== employeeEditorTarget.id) : [...current];
      return [...withoutPrevious, nextEmployee].sort((left, right) => left.name.localeCompare(right.name));
    });

    setEmployeeEditorOpen(false);
    setEmployeeEditorError("");
  };

  const openFilmProject = (projectId: string) => {
    if (ui.modals.readyScriptsOpen) setModalOpen("readyScriptsOpen", false);
    navigateConnected(`/film/${encodeURIComponent(projectId)}`);
  };
  const openProjectDetailsByScriptId = (scriptId: string) => {
    const scriptProject = ui.timeline.find((project) => project.stage === "script" && project.scriptId === scriptId) ?? null;
    if (!scriptProject) {
      return;
    }
    openFilmProject(scriptProject.projectId);
  };

  const marketItems = scriptMarket.filter((item) => {
    if (buyGenreFilter !== "all" && item.genre !== buyGenreFilter) return false;
    const itemAgeRating = estimateScriptAgeRating({
      requiredTags: {
        protagonist: "market_protagonist",
        antagonist: "market_antagonist",
        coreConflict: "",
        setting: "market_setting",
        finale: "market_finale"
      },
      optionalTags: item.tags
    });
    if (buyRatingFilter !== "all" && itemAgeRating !== buyRatingFilter) return false;
    if (item.price > buyMaxPrice) return false;
    if (buyTagFilter && !item.tags.some((tag) => tag.includes(buyTagFilter.toLowerCase()))) return false;
    return true;
  });

  const departmentProjects = useMemo(() => {
    if (selectedDepartment.departmentId === "pavilion") {
      return ui.timeline.filter(
        (project) => project.stage === "prod" && project.scenePlan.some((scene) => scene.locationType === "pavilion")
      );
    }

    return ui.timeline.filter((project) => stageDepartmentMap[project.stage] === selectedDepartment.departmentId);
  }, [ui.timeline, selectedDepartment.departmentId]);

  const managerProfile = selectedDepartment.managerId
    ? ui.managers.find((manager) => manager.id === selectedDepartment.managerId) ?? null
    : null;
  const departmentOperational = isDepartmentOperational(ui, selectedDepartment.departmentId);
  const scriptDepartment = ui.departments.find((department) => department.departmentId === "script") ?? null;
  const scriptWriters = scriptDepartment?.staff.filter((member) => member.role.toLowerCase().includes("сценар")) ?? [];
  const inProgressScripts = scriptProjects.filter((script) => script.status === "in_progress");
  const scriptDepartmentNeedsAttention =
    inProgressScripts.some((script) => script.scriptWriterId === null);
  const postDepartmentNeedsAttention = ui.timeline.some(
    (project) =>
      project.stage === "post" &&
      ((!project.team.editorId || !project.team.composerId) || project.blockingReasons.length > 0)
  );
  const releaseDepartmentNeedsAttention = ui.timeline.some(
    (project) => project.stage === "release" && (!project.releasePlan || project.blockingReasons.length > 0)
  );
  const releaseFinishedProjectNeedingDecision = useMemo(
    () =>
      ui.timeline.find(
        (project) =>
          project.stage === "release" &&
          project.releasePlan &&
          compareIsoDates(ui.topBar.currentDate, project.releasePlan.endDate) > 0
      ) ?? null,
    [ui.timeline, ui.topBar.currentDate]
  );
  const releaseDecisionProject = useMemo(
    () => (releaseDecisionProjectId ? ui.timeline.find((project) => project.projectId === releaseDecisionProjectId) ?? null : null),
    [ui.timeline, releaseDecisionProjectId]
  );
  const releaseResultsDialogProject = useMemo(
    () => (releaseResultsDialogProjectId ? ui.timeline.find((project) => project.projectId === releaseResultsDialogProjectId) ?? null : null),
    [ui.timeline, releaseResultsDialogProjectId]
  );
  const releaseResultsWeeksStats = useMemo(
    () => (releaseResultsDialogProject ? buildReleaseWeeksStats(releaseResultsDialogProject) : []),
    [releaseResultsDialogProject, ui.topBar.currentDate]
  );
  const releaseDecisionWeeksStats = useMemo(
    () => (releaseDecisionProject ? buildReleaseWeeksStats(releaseDecisionProject) : []),
    [releaseDecisionProject, ui.topBar.currentDate]
  );
  const releaseProjectNeedingStartPrompt = useMemo(
    () => ui.timeline.find((project) => project.stage === "release" && !project.releasePlan) ?? null,
    [ui.timeline]
  );
  const timelineItems = useMemo(
    () =>
      ui.timeline
        .filter((project) => !(project.stage === "script" && (project.scriptStatus === "ready" || project.scriptStatus === "purchased")))
        .map((project) => {
        const releaseProfit = project.releaseRevenueTotal - project.totalSpent;
        const isReleaseStage = project.stage === "release";
        const scriptNeedsWriter = project.stage === "script" && project.scriptStatus === "in_progress" && !project.scriptWriterId;
        return {
          key: project.projectId,
          departmentId: stageDepartmentMap[project.stage],
          label: project.title,
          stage: project.stage,
          needsAttention:
            scriptNeedsWriter ||
            (project.stage === "post" && (!project.team.editorId || !project.team.composerId)) ||
            (project.stage === "release" && (!project.releasePlan || project.blockingReasons.length > 0)),
          boxOfficePotentialLevel: project.boxOfficePotentialLevel,
          artisticValueLevel: project.artisticValueLevel,
          progress: Math.round(project.progress * 100),
          showFinance: true,
          totalSpentLabel: money(project.totalSpent),
          showReleaseFinance: isReleaseStage,
          releaseRevenueLabel: money(project.releaseRevenueTotal),
          releaseProfitLabel: money(releaseProfit),
          releaseProfitPositive: releaseProfit >= 0
        };
      }),
    [ui.timeline]
  );
  const selectedScriptForWriter = scriptWriterDialogScriptId
    ? inProgressScripts.find((script) => script.scriptId === scriptWriterDialogScriptId) ?? null
    : null;
  const busyWriterIds = new Set(
    inProgressScripts
      .filter((script) => script.scriptWriterId !== null)
      .map((script) => script.scriptWriterId)
      .filter((id): id is string => id !== null)
  );
  automaticWriters(ui).forEach(a => busyWriterIds.add(a.writerId));
  const availableWritersForScript = selectedScriptForWriter
    ? scriptWriters.filter(
        (writer) => !busyWriterIds.has(writer.id) || writer.id === selectedScriptForWriter.scriptWriterId
      )
    : scriptWriters;
  const availableWritersForHire = useMemo(() => {
    const hiredIds = new Set(scriptWriters.map((writer) => writer.id));
    return employeeMarketCatalog
      .filter((candidate) => candidate.roleKind === "screenwriter" && candidate.studioId === null)
      .map((candidate) => ({
        id: candidate.id,
        name: candidate.name,
        role: candidate.role,
        gender: candidate.gender,
        birthDate: candidate.birthDate,
        age: calculateAgeAtDate(ui.topBar.currentDate, candidate.birthDate),
        level: candidate.level,
        dailyCost: candidate.dailyCost,
        ...(typeof candidate.experience === "number" ? { experience: candidate.experience } : {}),
        ...(typeof candidate.experienceToNextLevel === "number" ? { experienceToNextLevel: candidate.experienceToNextLevel } : {}),
        ...(candidate.traits ? { traits: [...candidate.traits] } : {})
      }))
      .filter((candidate) => !hiredIds.has(candidate.id));
  }, [employeeMarketCatalog, scriptWriters, ui.topBar.currentDate]);
  const postDepartment = useMemo(
    () => ui.departments.find((department) => department.departmentId === "post") ?? null,
    [ui.departments]
  );
  const postDepartmentStudioSpecialists = useMemo<StaffRef[]>(
    () =>
      (postDepartment?.staff ?? []).map((person) => ({
        ...person,
        age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate)
      })),
    [postDepartment, ui.topBar.currentDate]
  );
  const postEditors = useMemo(
    () => postDepartmentStudioSpecialists.filter((person) => person.role.toLowerCase().includes("монтаж")),
    [postDepartmentStudioSpecialists]
  );
  const postComposers = useMemo(
    () => postDepartmentStudioSpecialists.filter((person) => person.role.toLowerCase().includes("композ")),
    [postDepartmentStudioSpecialists]
  );
  const availablePostSpecialistsForHire = useMemo(() => {
    const hiredIds = new Set(postDepartmentStudioSpecialists.map((person) => person.id));
    return employeeMarketCatalog
      .filter((candidate) => (candidate.roleKind === "composer" || candidate.roleKind === "editor") && candidate.studioId === null)
      .filter((candidate) => !hiredIds.has(candidate.id))
      .map((candidate) => ({
        id: candidate.id,
        name: candidate.name,
        role: candidate.role,
        gender: candidate.gender,
        birthDate: candidate.birthDate,
        level: candidate.level,
        dailyCost: candidate.dailyCost,
        age: calculateAgeAtDate(ui.topBar.currentDate, candidate.birthDate),
        ...(typeof candidate.experience === "number" ? { experience: candidate.experience } : {}),
        ...(typeof candidate.experienceToNextLevel === "number" ? { experienceToNextLevel: candidate.experienceToNextLevel } : {}),
        ...(candidate.traits ? { traits: [...candidate.traits] } : {})
      }));
  }, [employeeMarketCatalog, postDepartmentStudioSpecialists, ui.topBar.currentDate]);
  const postTeamCandidates = useMemo(() => {
    if (!postTeamDialogRole || !postTeamProject) {
      return [];
    }
    if (postTeamDialogRole === "editor") {
      return postEditors.filter((candidate) => {
        const busyInOtherProject = ui.timeline.some(
          (project) =>
            project.projectId !== postTeamProject.projectId && project.stage === "post" && project.team.editorId === candidate.id
        );
        return !busyInOtherProject || postTeamProject.team.editorId === candidate.id;
      });
    }
    return postComposers.filter((candidate) => {
      const busyInOtherProject = ui.timeline.some(
        (project) =>
          project.projectId !== postTeamProject.projectId && project.stage === "post" && project.team.composerId === candidate.id
      );
      return !busyInOtherProject || postTeamProject.team.composerId === candidate.id;
    });
  }, [postComposers, postEditors, postTeamDialogRole, postTeamProject, ui.timeline]);
  const employeesTotalCount = employeeMarketCatalog.filter(person => person.studioId === 'player').length;
  const projectsTotalCount = ui.timeline.length + ui.archivedProjects.length;
  const currentStageCompletionEvent = ui.stageCompletionEvents[0] ?? null;
  const stageCompletionScript =
    currentStageCompletionEvent?.kind === "script_completed" && currentStageCompletionEvent.scriptId
      ? scriptProjects.find((script) => script.scriptId === currentStageCompletionEvent.scriptId) ?? null
      : null;
  const stageCompletionProject =
    currentStageCompletionEvent?.kind === "project_stage_completed" && currentStageCompletionEvent.projectId
      ? ui.timeline.find((project) => project.projectId === currentStageCompletionEvent.projectId) ?? null
      : null;
  const canQuickAssignPostTeamInStageCompletion =
    currentStageCompletionEvent?.kind === "project_stage_completed" &&
    currentStageCompletionEvent.stageFrom === "prod" &&
    currentStageCompletionEvent.stageTo === "post" &&
    stageCompletionProject?.stage === "post";
  const departmentStageCounts = useMemo(() => {
    const counts: Record<DepartmentId, number> = {
      script: inProgressScripts.length,
      preprod: 0,
      prod: 0,
      post: 0,
      release: 0,
      pavilion: 0
    };

    ui.timeline.forEach((project) => {
      if (project.stage === "preprod") counts.preprod += 1;
      if (project.stage === "prod") counts.prod += 1;
      if (project.stage === "post") counts.post += 1;
      if (project.stage === "release") counts.release += 1;
      if (project.stage === "prod" && project.scenePlan.some((scene) => scene.locationType === "pavilion")) {
        counts.pavilion += 1;
      }
    });

    return counts;
  }, [inProgressScripts.length, ui.timeline]);
  const managerById = useMemo(() => new Map(ui.managers.map((manager) => [manager.id, manager])), [ui.managers]);
  const departmentUpkeepDailyCost = useMemo(
    () => ui.departments.reduce((sum, department) => sum + department.kpi.upkeepCostPerDay, 0),
    [ui.departments]
  );
  const departmentPersonnelDailyCost = useMemo(
    () =>
      ui.departments.reduce(
        (sum, department) => {
          const staffCost = department.staff.reduce((staffSum, member) => staffSum + member.dailyCost, 0);
          const managerCost = department.managerId ? (managerById.get(department.managerId)?.dailyCost ?? 0) : 0;
          return sum + staffCost + managerCost;
        },
        0
      ),
    [ui.departments, managerById]
  );
  const departmentExpenseRows = useMemo(
    () =>
      ui.departments.map((department) => ({
        departmentId: department.departmentId,
        name: department.name,
        upkeepCost: department.kpi.upkeepCostPerDay,
        personnelCost:
          department.staff.reduce((sum, member) => sum + member.dailyCost, 0) +
          (department.managerId ? (managerById.get(department.managerId)?.dailyCost ?? 0) : 0)
      })),
    [ui.departments, managerById]
  );
  const totalDailyExpenses = departmentUpkeepDailyCost + departmentPersonnelDailyCost;

  const sortedStaff = [...selectedDepartment.staff]
    .filter((member) => member.id !== selectedDepartment.managerId)
    .sort((a, b) => a.dailyCost - b.dailyCost);
  const handleDepartmentAction = (action: DepartmentAction) => {
    if (!departmentOperational) {
      return;
    }
    if (action.id === 'resume-writing-draft') {
      const draft = useStudioStore.getState().ui.writingDesk;
      if (!draft || draft.submittedProjectId) return;
      setTitle(draft.title); setGenre(draft.genre);
      setProtagonist(draft.requiredTags.protagonist); setAntagonist(draft.requiredTags.antagonist);
      setCoreConflict(draft.requiredTags.coreConflict); setSetting(draft.requiredTags.setting); setFinale(draft.requiredTags.finale);
      setProtagonistModifier(''); setAntagonistModifier('');
      setOptionalTagsByAct(structuredClone(draft.optionalTagsByAct));
      setAutoGenerateWriterId(draft.writerId ?? ''); setResumedWritingDraftId(draft.id);
      setWriteError(''); setScriptCreatePageOpen(true);
    }
    if (action.id === "write-script") {
      setResumedWritingDraftId(undefined);
      openDepartmentView("script");
      setScriptCreatePageOpen(true);
    }
    if (action.id === "buy-script") setModalOpen("buyScriptOpen", true);
    if (action.id === "open-ready-scripts") setModalOpen("readyScriptsOpen", true);
    if (action.id === "plan-preprod") {
      openDepartmentView("preprod");
      setModalOpen("preprodLaunchOpen", true);
    }
  };

  useEffect(() => {
    const navigate = () => {
      const route = ["/projects", "/studio"].includes(location.pathname) ? "/desk" : location.pathname === "/workshop" ? "/game/script" : location.pathname;
      if (route !== location.pathname) history.replaceState(null, "", `${route}${location.search}`);
      if (["/game/administration", "/game/research"].includes(route)) {
        setSupportArea(route === "/game/research" ? "research" : "administration");
        setMainContentView("support");
      }
      else if (route === "/collection") setMainContentView("collection");
      else if (route === "/encyclopedia") setMainContentView("encyclopedia");
      else if (route.startsWith("/film/")) setMainContentView("film");
      else if (route === "/" || route === "/desk") setMainContentView("desk");
      else if (route.startsWith("/editor")) {
        setMainContentView("editor");
        setSelectedEditorCategory(route.endsWith("employees") ? "employee_bank" : route.endsWith("json") ? "tag_json" : "tag_catalog");
      } else if (route === "/team" || route === "/employees") {
        setMainContentView(route.slice(1) as MainContentView);
        {
          setPostTeamDialogProjectId(null);
          setPostTeamDialogRole(null);
          setHireWriterDialogOpen(false);
          setHirePostSpecialistDialogOpen(false);
        }
      }
      else {
        setMainContentView("department");
        const department = route.split("/")[2];
        if (ui.departments.some(item => item.departmentId === department)) selectDepartment(department as DepartmentId);
      }
    };
    navigate();
    window.addEventListener("popstate", navigate);
    return () => window.removeEventListener("popstate", navigate);
  }, [selectDepartment]);

  useEffect(() => {
    if (!tagEditorOpen) {
      return;
    }
    if (tagEditorActorFieldMode === "protagonist") {
      setTagEditorCastProtagonist((current) => Math.max(1, current || 1));
      setTagEditorCastAntagonist(0);
      setTagEditorCastSupporting(0);
      setTagEditorGenderAntagonist("");
      setTagEditorGenderSupporting("");
      return;
    }
    if (tagEditorActorFieldMode === "antagonist") {
      setTagEditorCastAntagonist((current) => Math.max(1, current || 1));
      setTagEditorCastProtagonist(0);
      setTagEditorCastSupporting(0);
      setTagEditorGenderProtagonist("");
      setTagEditorGenderSupporting("");
      return;
    }
    setTagEditorCastProtagonist(0);
    setTagEditorCastAntagonist(0);
    setTagEditorGenderProtagonist("");
    setTagEditorGenderAntagonist("");
  }, [tagEditorActorFieldMode, tagEditorOpen]);

  useEffect(() => {
    if (!protagonist.trim() && protagonistModifier) {
      setProtagonistModifier("");
    }
    if (!antagonist.trim() && antagonistModifier) {
      setAntagonistModifier("");
    }
  }, [protagonist, antagonist, protagonistModifier, antagonistModifier]);

  useEffect(() => {
    if (selectedDepartment.departmentId !== "script" && scriptCreatePageOpen) {
      setScriptCreatePageOpen(false);
      setWriteError("");
    }
  }, [selectedDepartment.departmentId, scriptCreatePageOpen]);
  useEffect(() => {
    if (selectedDepartment.departmentId !== "script" && hireWriterDialogOpen) {
      setHireWriterDialogOpen(false);
    }
  }, [selectedDepartment.departmentId, hireWriterDialogOpen]);
  useEffect(() => {
    if (selectedDepartment.departmentId !== "post" && hirePostSpecialistDialogOpen) {
      setHirePostSpecialistDialogOpen(false);
    }
  }, [hirePostSpecialistDialogOpen, selectedDepartment.departmentId]);
  useEffect(() => {
    if (releasePlanDialogProjectId !== null || currentStageCompletionEvent) {
      return;
    }

    if (releaseDecisionProjectId) {
      if (
        !releaseDecisionProject ||
        !releaseDecisionProject.releasePlan ||
        compareIsoDates(ui.topBar.currentDate, releaseDecisionProject.releasePlan.endDate) <= 0
      ) {
        setReleaseDecisionProjectId(null);
      }
      return;
    }

    if (releaseFinishedProjectNeedingDecision) {
      setReleaseDecisionProjectId(releaseFinishedProjectNeedingDecision.projectId);
      if (ui.topBar.timeSpeed !== 0) {
        setTimeSpeed(0);
      }
    }
  }, [
    ui.topBar.currentDate,
    ui.topBar.timeSpeed,
    releasePlanDialogProjectId,
    currentStageCompletionEvent,
    releaseFinishedProjectNeedingDecision,
    releaseDecisionProjectId,
    releaseDecisionProject,
    setTimeSpeed
  ]);

  useEffect(() => {
    if (releasePlanDialogProjectId !== null || releaseDecisionProjectId !== null || releaseResultsDialogProjectId !== null || currentStageCompletionEvent) {
      return;
    }
    if (releaseStartPromptProjectId) {
      const project = ui.timeline.find((item) => item.projectId === releaseStartPromptProjectId);
      if (!project || project.stage !== "release" || project.releasePlan) {
        setReleaseStartPromptProjectId(null);
      }
      return;
    }
    if (!releaseProjectNeedingStartPrompt) {
      return;
    }
    if (releaseStartPromptedProjectIds.current.has(releaseProjectNeedingStartPrompt.projectId)) {
      return;
    }
    releaseStartPromptedProjectIds.current.add(releaseProjectNeedingStartPrompt.projectId);
    setReleaseStartPromptProjectId(releaseProjectNeedingStartPrompt.projectId);
  }, [
    ui.timeline,
    releasePlanDialogProjectId,
    releaseDecisionProjectId,
    releaseResultsDialogProjectId,
    releaseStartPromptProjectId,
    currentStageCompletionEvent,
    releaseProjectNeedingStartPrompt
  ]);

  useEffect(() => {
    if (!resumedWritingDraftId || !scriptCreatePageOpen) return;
    const draft = useStudioStore.getState().ui.writingDesk;
    if (!draft || draft.id !== resumedWritingDraftId || draft.submittedProjectId) return;
    const next = { ...draft, title, genre, requiredTags: { protagonist, antagonist, coreConflict, setting, finale }, optionalTagsByAct: optionalTagsByActWithRoleModifiers, writerId: autoGenerateWriterId || null };
    if (JSON.stringify(draft) !== JSON.stringify(next)) useStudioStore.getState().updateWritingDesk(next);
  }, [resumedWritingDraftId, scriptCreatePageOpen, title, genre, protagonist, antagonist, coreConflict, setting, finale, optionalTagsByActWithRoleModifiers, autoGenerateWriterId]);

  const closeScriptCreatePage = () => {
    setWriteError("");
    setScriptCreatePageOpen(false);
    openDepartmentView("script");
  };

  const submitWriteScript = () => {
    const current = useStudioStore.getState().ui;
    const chosenWriter = current.departments.find(department => department.departmentId === 'script')?.staff.find(writer => writer.id === autoGenerateWriterId);
    if (!chosenWriter || current.timeline.some(project => project.stage === 'script' && project.scriptStatus === 'in_progress' && project.scriptWriterId === autoGenerateWriterId)) {
      setWriteError('Choose a free screenwriter before starting this screenplay.');
      return;
    }
    if (!title.trim()) {
      setWriteError("Укажите название сценария.");
      return;
    }

    if (!hasRequiredStoryCore({ protagonist, antagonist, coreConflict, setting, finale })) {
      setWriteError("Заполните каркас: Протагонист, Сеттинг, Финал и Оппозиция (Антагонист или Ключевой конфликт).");
      return;
    }
    if (mvpNarrativePreviewValidation.blockingIssues.length > 0) {
      setWriteError(mvpNarrativePreviewValidation.blockingIssues.join(" "));
      return;
    }

    const createdProjectId = createScript({
      title,
      genre,
      requiredTags: {
        protagonist,
        antagonist,
        coreConflict,
        setting,
        finale
      },
      sourceDraftId: resumedWritingDraftId,
      optionalTagsByAct: optionalTagsByActWithRoleModifiers,
      preselectedWriterId: autoGenerateWriterId.trim() ? autoGenerateWriterId : null
    });

    if (!createdProjectId) { setWriteError("The writing department or selected writer is unavailable."); return; }
    setWriteError("");
    setResumedWritingDraftId(undefined);
    setTitle("");
    setAutoGenerateWriterId("");
    setOptionalTagsByAct(createEmptyOptionalTagsByAct());
    setProtagonist("");
    setAntagonist("");
    setCoreConflict("");
    setProtagonistModifier("");
    setAntagonistModifier("");
    setSetting("");
    setFinale("");
    closeScriptCreatePage();
  };

  const generateScriptTitle = () => {
    const pool = scriptTitleParts[genre] ?? scriptTitleParts.Noir;
    const existingTitles = new Set(scriptProjects.map((script) => script.title.toLowerCase()));
    let candidate = "";

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const prefix = pool.prefixes[Math.floor(Math.random() * pool.prefixes.length)];
      const noun = pool.nouns[Math.floor(Math.random() * pool.nouns.length)];
      candidate = `${prefix} ${noun}`;
      if (!existingTitles.has(candidate.toLowerCase())) {
        break;
      }
    }

    setTitle(candidate);
    setWriteError("");
  };

  const generateScriptByWriter = () => {
    const current = useStudioStore.getState().ui;
    const selectedWriter = current.departments.find(department => department.departmentId === 'script')?.staff.find(writer => writer.id === autoGenerateWriterId);
    if (!selectedWriter || automaticWriters(current).some(a => a.writerId === selectedWriter.id) || current.timeline.some(project => project.stage === 'script' && project.scriptStatus === 'in_progress' && project.scriptWriterId === selectedWriter.id)) {
      setWriteError('Choose a free screenwriter before generating tags.');
      return;
    }
    const writerLevel = selectedWriter.level;
    const generated = generateScriptTagsByGenreAndWriterLevel({
      genre,
      writerLevel
    });

    setProtagonist(generated.requiredTags.protagonist);
    setAntagonist(generated.requiredTags.antagonist);
    setCoreConflict(generated.requiredTags.coreConflict);
    setSetting(generated.requiredTags.setting);
    setFinale(generated.requiredTags.finale);
    setOptionalTagsByAct(generated.optionalTagsByAct);
    setProtagonistModifier("");
    setAntagonistModifier("");
    setWriteError("");
    if (!title.trim()) {
      const pool = scriptTitleParts[genre] ?? scriptTitleParts.Noir;
      const existingTitles = new Set(scriptProjects.map((script) => script.title.toLowerCase()));
      let candidate = "";
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const prefix = pool.prefixes[Math.floor(Math.random() * pool.prefixes.length)];
        const noun = pool.nouns[Math.floor(Math.random() * pool.nouns.length)];
        candidate = `${prefix} ${noun}`;
        if (!existingTitles.has(candidate.toLowerCase())) {
          break;
        }
      }
      setTitle(candidate);
    }
  };

  const openLaunch = (scriptId: string) => {
    const project = ui.timeline.find(p => p.scriptId === scriptId && p.stage === 'script');
    if (!project) return;
    useStudioStore.getState().openPreparation(project.projectId);
    setPreparationError('');
    setModalOpen('readyScriptsOpen', false);
    setModalOpen('preprodLaunchOpen', false);
    openDepartmentView('preprod');
  };
  const closePreprodLaunchPage = () => {
    useStudioStore.getState().closePreparation();
    setPreparationError('');
  };
  const openPostTeamDialog = (projectId: string, role: "editor" | "composer") => {
    const project = ui.timeline.find((item) => item.projectId === projectId);
    if (!project) {
      return;
    }
    setPostTeamDialogProjectId(projectId);
    setPostTeamDialogRole(role);
  };
  const closePostTeamDialog = () => {
    setPostTeamDialogProjectId(null);
    setPostTeamDialogRole(null);
  };
  const syncReleasePlanWeeks = (
    nextStartDate: string,
    nextEndDate: string,
    prevValues: number[],
    distributionMode: ReleasePlanDistributionMode = releasePlanDistributionMode
  ) => {
    if (!nextStartDate || !nextEndDate || compareIsoDates(nextStartDate, nextEndDate) > 0) {
      return prevValues;
    }
    const weeks = getReleaseWeekCount(nextStartDate, nextEndDate);
    const availableByWeek = Array.from({ length: weeks }, (_, index) => {
      const weekStart = getReleaseWeekStartDate(nextStartDate, index);
      return Math.max(1, totalWeeklySessionCapacity - getCompetitorReservedSessions(weekStart));
    });
    return normalizeWeeklySessionsForPlan({
      distributionMode,
      requestedWeeklySessions: prevValues,
      availableByWeek
    });
  };
  function buildReleaseWeeksStats(project: TimelineProject) {
    if (!project.releasePlan) {
      return [];
    }
    const plan = project.releasePlan;
    return Array.from({ length: plan.weeklyTheaters.length }, (_, index) => {
      const weekStart = getReleaseWeekStartDate(plan.startDate, index);
      const weekEnd = addDaysToIsoDate(weekStart, 6);
      const sessions = plan.weeklyTheaters[index] ?? 0;
      const weeklyProjectCapacity = sessions * viewersPerSession;
      const weeklyMarketCapacity = totalWeeklySessionCapacity * viewersPerSession;
      const qualityNorm = Math.max(0, Math.min(1, (project.boxOfficePotentialLevel + project.artisticValueLevel) / 20));
      const weeklyDemandDecay = weeklyDemandDecayByQuality(qualityNorm);
      const interestFactor = Math.max(0, 1 - index * weeklyDemandDecay);
      const weeklyInterestedViewers = weeklyMarketCapacity * initialInterestShare * qualityNorm * interestFactor;
      const weeklyActualViewers = Math.min(weeklyProjectCapacity, Math.round(weeklyInterestedViewers));
      const occupancy = weeklyProjectCapacity <= 0 ? 0 : clampPercent((weeklyActualViewers / weeklyProjectCapacity) * 100);
      const status =
        compareIsoDates(ui.topBar.currentDate, weekStart) < 0
          ? "future"
          : compareIsoDates(ui.topBar.currentDate, weekEnd) > 0
            ? "past"
            : "current";
      const occupancyValue = status === "future" ? null : occupancy;
      const sessionCost = sessions * sessionCostPerWeek;
      const weeklyIncome = occupancyValue === null ? null : weeklyActualViewers * ticketPricePerViewer;
      const weeklyProfit = weeklyIncome === null ? null : weeklyIncome - sessionCost;
      return {
        week: index + 1,
        startDate: weekStart,
        endDate: weekEnd,
        sessions,
        sessionCost,
        weeklyIncome,
        weeklyProfit,
        occupancy: occupancyValue,
        status
      };
    });
  }
  const openConfigureReleaseDialog = (projectId: string) => {
    const project = ui.timeline.find((item) => item.projectId === projectId);
    if (!project || project.stage !== "release") {
      return;
    }
    const defaultStart = project.releasePlan?.startDate ?? ui.topBar.currentDate;
    const defaultEnd = project.releasePlan?.endDate ?? addDaysToIsoDate(defaultStart, 27);
    const defaultWeeks = project.releasePlan?.weeklyTheaters ?? [];
    setReleasePlanDialogProjectId(projectId);
    setReleasePlanDialogMode("configure");
    setReleasePlanDialogStep("period");
    setReleasePlanDistributionMode("manual");
    setReleasePlanStartDate(defaultStart);
    setReleasePlanEndDate(defaultEnd);
    setReleasePlanWeeklyTheaters(syncReleasePlanWeeks(defaultStart, defaultEnd, defaultWeeks, "manual"));
  };
  const openExtendReleaseDialog = (projectId: string) => {
    const project = ui.timeline.find((item) => item.projectId === projectId);
    if (!project || project.stage !== "release" || !project.releasePlan) {
      return;
    }
    const existingPlan = project.releasePlan;
    const defaultWeekly = Array.from({ length: fixedReleaseExtendWeeks }, (_, index) => {
      const extensionWeekStart = addDaysToIsoDate(existingPlan.endDate, 1 + index * 7);
      const available = Math.max(1, totalWeeklySessionCapacity - getCompetitorReservedSessions(extensionWeekStart));
      return clampSessions(existingPlan.weeklyTheaters[existingPlan.weeklyTheaters.length - 1] ?? defaultWeeklySessions, 1, available);
    });
    setReleasePlanDialogProjectId(projectId);
    setReleasePlanDialogMode("extend");
    setReleasePlanDialogStep("theaters");
    setReleasePlanDistributionMode("manual");
    setReleasePlanStartDate(existingPlan.startDate);
    setReleasePlanEndDate(existingPlan.endDate);
    setReleasePlanWeeklyTheaters(defaultWeekly.map((value) => Math.max(1, Math.round(value))));
  };
  const closeReleasePlanDialog = () => {
    setReleasePlanDialogProjectId(null);
    setReleasePlanDialogStep("period");
    setReleasePlanStartDate("");
    setReleasePlanEndDate("");
    setReleasePlanWeeklyTheaters([]);
    setReleasePlanDistributionMode("manual");
  };
  const openReleaseResultsDialog = (projectId: string) => {
    const project = ui.timeline.find((item) => item.projectId === projectId);
    if (!project || project.stage !== "release" || !project.releasePlan) {
      return;
    }
    setReleaseResultsDialogProjectId(projectId);
  };
  const saveReleasePlan = () => {
    if (!releasePlanDialogProjectId) {
      return;
    }
    if (releasePlanDialogMode === "configure") {
      if (!releasePlanStartDate || !releasePlanEndDate || compareIsoDates(releasePlanStartDate, releasePlanEndDate) > 0) {
        return;
      }
      const weekCount = getReleaseWeekCount(releasePlanStartDate, releasePlanEndDate);
      const availableByWeek = Array.from({ length: weekCount }, (_, index) => {
        const weekStart = getReleaseWeekStartDate(releasePlanStartDate, index);
        return Math.max(1, totalWeeklySessionCapacity - getCompetitorReservedSessions(weekStart));
      });
      const weeklyTheaters = normalizeWeeklySessionsForPlan({
        distributionMode: releasePlanDistributionMode,
        requestedWeeklySessions: releasePlanWeeklyTheaters,
        availableByWeek
      });
      setProjectReleasePlan({
        projectId: releasePlanDialogProjectId,
        startDate: releasePlanStartDate,
        endDate: releasePlanEndDate,
        weeklyTheaters
      });
      closeReleasePlanDialog();
      return;
    }

    const availableByWeek = Array.from({ length: fixedReleaseExtendWeeks }, (_, index) => {
      const extensionWeekStart = releasePlanProject?.releasePlan
        ? addDaysToIsoDate(releasePlanProject.releasePlan.endDate, 1 + index * 7)
        : ui.topBar.currentDate;
      return Math.max(1, totalWeeklySessionCapacity - getCompetitorReservedSessions(extensionWeekStart));
    });
    const weeklyTheaters = normalizeWeeklySessionsForPlan({
      distributionMode: releasePlanDistributionMode,
      requestedWeeklySessions: releasePlanWeeklyTheaters,
      availableByWeek
    });
    extendProjectReleasePlan({
      projectId: releasePlanDialogProjectId,
      weeklyTheaters
    });
    closeReleasePlanDialog();
  };
  const assignPostTeamMember = (staffId: string) => {
    if (!postTeamDialogProjectId || !postTeamDialogRole) {
      return;
    }
    assignPostProductionMember({
      projectId: postTeamDialogProjectId,
      role: postTeamDialogRole,
      staffId
    });
    closePostTeamDialog();
  };
  const submitPreprodLaunch = () => {
    if (!preparationProject || ['error', 'conflict', 'loading'].includes(preparationSaveStatus)) return;
    try {
      const id = preparationProject.projectId;
      useStudioStore.getState().confirmPreparation(id);
      setPreparationError('');
      navigateConnected(`/film/${encodeURIComponent(id)}`);
    } catch (error) { setPreparationError((error as Error).message); }
  };
  const hirePreprodCandidate = ({ role, staffId, years = 1 }: { role: PreprodHireRoleTab; staffId: string; years?: ContractYears }) => {
    if (role === 'producer') return useStudioStore.getState().hireProducer(staffId, years);
    return useStudioStore.getState().hireFilmCrew(staffId, role, years);
  };

  const preparationVisible = mainContentView === "department" && selectedDepartment.departmentId === "preprod" && preprodLaunchPageOpen;

  const launchValidationError = ['error', 'conflict', 'loading'].includes(preparationSaveStatus)
    ? 'Resolve the save problem before starting preparation.'
    : preparationError || (preparationProject ? preparationIssues(preparationProject, ui, employeeMarketCatalog).join(' ') : 'Choose a ready screenplay.');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if (isTypingTarget) {
        return;
      }

      if (event.code === "Space" && target?.closest('button, [role="button"], [role="dialog"], summary')) return;
      if (event.code === "Space") {
        event.preventDefault();
        togglePause();
        return;
      }

      if (event.key === "+" || event.key === "=" || event.code === "NumpadAdd") {
        event.preventDefault();
        increaseTimeSpeed();
        return;
      }

      if (event.key === "-" || event.code === "NumpadSubtract") {
        event.preventDefault();
        decreaseTimeSpeed();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [togglePause, increaseTimeSpeed, decreaseTimeSpeed]);



  const renderReleaseTotals = (totalCost: number, totalIncome: number, totalProfit: number, compact = false) => (
    <div className={`grid grid-cols-3 gap-2 rounded-md border border-border/60 bg-background/45 px-3 py-2 ${compact ? "text-sm" : ""}`}>
      <div className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${compact ? "text-base" : "text-lg"}`}>
        <Building2 className="size-4 text-muted-foreground" aria-label="Итоговые затраты" />
        <span>{money(totalCost)}</span>
      </div>
      <div className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${compact ? "text-base" : "text-lg"}`}>
        <CircleDollarSign className="size-4 text-muted-foreground" aria-label="Итоговый доход" />
        <span>{money(totalIncome)}</span>
      </div>
      <div className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${compact ? "text-base" : "text-lg"}`}>
        {totalProfit < 0 ? (
          <ArrowDown className="size-4 text-destructive" aria-label="Итоговая прибыль" />
        ) : (
          <ArrowUp className="size-4 text-emerald-400" aria-label="Итоговая прибыль" />
        )}
        <span>{money(totalProfit)}</span>
      </div>
    </div>
  );
  const renderReleaseResultsReadOnly = (stats: typeof releaseWeeksStats, period?: { startDate: string; endDate: string }) => {
    if (!period || stats.length === 0) {
      return (
        <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
          Нет данных проката.
        </div>
      );
    }
    const totals = {
      totalCost: stats.reduce((sum, row) => sum + row.sessionCost, 0),
      totalIncome: stats.reduce((sum, row) => sum + (row.weeklyIncome ?? 0), 0)
    };
    const totalProfit = totals.totalIncome - totals.totalCost;
    const chartWidth = 720;
    const chartHeight = 240;
    const paddingTop = 12;
    const paddingRight = 0;
    const paddingBottom = 28;
    const paddingLeft = 0;
    const plotWidth = chartWidth - paddingLeft - paddingRight;
    const plotHeight = chartHeight - paddingTop - paddingBottom;
    const baseLineY = paddingTop + plotHeight;
    const chartPoints = stats.map((row, index) => {
      const x = stats.length === 1 ? paddingLeft + plotWidth / 2 : paddingLeft + (index / (stats.length - 1)) * plotWidth;
      return {
        ...row,
        index,
        x
      };
    });
    const maxSelectedValue = chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => point.sessions)) : 0;
    const maxOccupancyValue = chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => Math.round((point.sessions * (point.occupancy ?? 0)) / 100))) : 0;
    const chartMaxValue = Math.max(10, Math.ceil((Math.max(maxSelectedValue, maxOccupancyValue) * 1.15) / 10) * 10);
    const yScaleValues = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(chartMaxValue * ratio));
    const buildAreaPath = (points: Array<{ x: number; y: number }>) =>
      points.length === 0
        ? ""
        : [`M ${points[0].x} ${baseLineY}`, ...points.map((point) => `L ${point.x} ${point.y}`), `L ${points[points.length - 1].x} ${baseLineY}`, "Z"].join(" ");
    const buildLinePath = (points: Array<{ x: number; y: number }>) =>
      points.length === 0 ? "" : points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
    const selectedPoints = chartPoints.map((point) => ({
      x: point.x,
      y: paddingTop + (1 - Math.min(point.sessions, chartMaxValue) / chartMaxValue) * plotHeight
    }));
    const occupancyPoints = chartPoints
      .filter((point): point is typeof point & { occupancy: number } => point.occupancy !== null)
      .map((point) => ({
        x: point.x,
        y: paddingTop + (1 - Math.min(Math.round((point.sessions * point.occupancy) / 100), chartMaxValue) / chartMaxValue) * plotHeight
      }));
    const selectedAreaPath = buildAreaPath(selectedPoints);
    const selectedLinePath = buildLinePath(selectedPoints);
    const occupancyAreaPath = buildAreaPath(occupancyPoints);
    const occupancyLinePath = buildLinePath(occupancyPoints);

    const maxFinanceIncome = chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => point.weeklyIncome ?? 0)) : 0;
    const maxFinanceCost = chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => point.sessionCost)) : 0;
    const financeMaxValue = Math.max(100, Math.ceil((Math.max(maxFinanceIncome, maxFinanceCost) * 1.12) / 100) * 100);
    const financeScaleValues = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(financeMaxValue * ratio));
    const financeIncomePoints = chartPoints
      .filter((point): point is typeof point & { weeklyIncome: number } => point.weeklyIncome !== null)
      .map((point) => ({
        x: point.x,
        y: paddingTop + (1 - Math.min(point.weeklyIncome, financeMaxValue) / financeMaxValue) * plotHeight
      }));
    const financeCostPoints = chartPoints.map((point) => ({
      x: point.x,
      y: paddingTop + (1 - Math.min(point.sessionCost, financeMaxValue) / financeMaxValue) * plotHeight
    }));
    const financeIncomePath = buildLinePath(financeIncomePoints);
    const financeCostPath = buildLinePath(financeCostPoints);

    return (
      <div className="space-y-4">
        <div className="text-sm">
          <span className="text-muted-foreground">Период:</span> {period.startDate} - {period.endDate}
        </div>
        <details className="rounded-md border border-border/60 bg-background/35 p-2" open>
          <summary className="cursor-pointer list-none space-y-2">
            <div className="text-sm font-medium">Статистика релиза по неделям</div>
            {renderReleaseTotals(totals.totalCost, totals.totalIncome, totalProfit)}
          </summary>
          <div className="mt-2 space-y-1">
            {stats.map((row) => (
              <div
                key={`release-results-history-week-${row.week}`}
                className="grid grid-cols-[minmax(150px,1.2fr)_minmax(52px,0.5fr)_minmax(110px,0.8fr)_minmax(110px,0.8fr)_minmax(64px,0.5fr)] items-center gap-2 rounded border border-border/50 px-2 py-1 text-xs"
              >
                <span
                  className={`inline-flex flex-col leading-tight ${
                    row.status === "past" ? "text-emerald-300" : row.status === "current" ? "text-amber-300" : "text-muted-foreground"
                  }`}
                >
                  <span>Неделя {row.week}</span>
                  <span>{row.startDate} - {row.endDate}</span>
                </span>
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  <Film className="size-3.5" aria-label="Сеансы за неделю" />
                  <span>{row.sessions}</span>
                </span>
                <span className="inline-flex items-center justify-end gap-1 text-right font-medium tabular-nums">
                  <Building2 className="size-3.5 text-muted-foreground" aria-label="Затраты на сеансы за неделю" />
                  <span>{money(row.sessionCost)}</span>
                </span>
                <span className="inline-flex items-center justify-end gap-1 text-right font-medium tabular-nums">
                  <CircleDollarSign className="size-3.5 text-muted-foreground" aria-label="Доход за неделю" />
                  <span>{row.weeklyIncome === null ? "—" : money(row.weeklyIncome)}</span>
                </span>
                <span className="inline-flex items-center justify-end gap-1 text-right font-medium">
                  <Users className="size-3.5 text-muted-foreground" aria-label="Заполняемость за неделю" />
                  <span>{row.occupancy === null ? "—" : `${row.occupancy}%`}</span>
                </span>
              </div>
            ))}
          </div>
        </details>
        <details className="rounded-md border border-border/60 bg-background/35 p-3" open>
          <summary className="mb-2 cursor-pointer list-none text-sm font-medium">Графики</summary>
          <div className="grid gap-2 xl:grid-cols-2">
          <div className="rounded-md border border-border/60 bg-background/35 p-3">
            <div className="text-xs text-muted-foreground mb-2">Наложение: выбранные сеансы и фактическая посещаемость</div>
            <div className="mb-2 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block size-2 rounded-full bg-primary" />
                Сеансы (шт.)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block size-2 rounded-full bg-emerald-400" />
                Посещаемость (шт.)
              </span>
            </div>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-44 w-full" preserveAspectRatio="none" role="img" aria-label="График выбранных сеансов по неделям">
              {yScaleValues.map((value) => {
                const y = paddingTop + (1 - value / chartMaxValue) * plotHeight;
                return (
                  <g key={`release-results-area-y-grid-${value}`}>
                    <line x1={paddingLeft} y1={y} x2={chartWidth - paddingRight} y2={y} stroke="currentColor" opacity="0.18" />
                    <text x={4} y={y + 3} textAnchor="start" className="fill-muted-foreground text-[9px]">
                      {value}
                    </text>
                  </g>
                );
              })}
              <path d={selectedAreaPath} className="fill-primary/25" />
              <path d={selectedLinePath} className="stroke-primary fill-none" strokeWidth="1.8" />
              {selectedPoints.map((point, index) => (
                <circle key={`release-results-area-point-${index}`} cx={point.x} cy={point.y} r="2.6" className="fill-primary" />
              ))}
              <path d={occupancyAreaPath} className="fill-emerald-500/20" />
              <path d={occupancyLinePath} className="stroke-emerald-400 fill-none" strokeWidth="1.8" />
              {occupancyPoints.map((point, index) => (
                <circle key={`release-results-occupancy-point-${index}`} cx={point.x} cy={point.y} r="2.2" className="fill-emerald-400" />
              ))}
              {chartPoints.map((point) => (
                <text key={`release-results-week-label-${point.index}`} x={point.x} y={chartHeight - 6} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                  {point.week}
                </text>
              ))}
            </svg>
          </div>
          <div className="rounded-md border border-border/60 bg-background/35 p-3">
            <div className="text-xs text-muted-foreground mb-2">Доход и затраты по неделям (сеансы + маркетинг)</div>
            <div className="mb-2 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block size-2 rounded-full bg-amber-300" />
                Доход за неделю
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block size-2 rounded-full bg-rose-400" />
                Затраты за неделю
              </span>
            </div>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-44 w-full" preserveAspectRatio="none" role="img" aria-label="График дохода по неделям и затрат">
              {financeScaleValues.map((value) => {
                const y = paddingTop + (1 - value / financeMaxValue) * plotHeight;
                return (
                  <g key={`release-results-finance-y-grid-${value}`}>
                    <line x1={paddingLeft} y1={y} x2={chartWidth - paddingRight} y2={y} stroke="currentColor" opacity="0.18" />
                    <text x={4} y={y + 3} textAnchor="start" className="fill-muted-foreground text-[9px]">
                      {value}
                    </text>
                  </g>
                );
              })}
              <path d={financeCostPath} className="stroke-rose-400 fill-none" strokeWidth="1.8" />
              {financeCostPoints.map((point, index) => (
                <circle key={`release-results-finance-cost-point-${index}`} cx={point.x} cy={point.y} r="2.2" className="fill-rose-400" />
              ))}
              <path d={financeIncomePath} className="stroke-amber-300 fill-none" strokeWidth="1.8" />
              {financeIncomePoints.map((point, index) => (
                <circle key={`release-results-finance-income-point-${index}`} cx={point.x} cy={point.y} r="2.2" className="fill-amber-300" />
              ))}
              {chartPoints.map((point) => (
                <text key={`release-results-finance-week-label-${point.index}`} x={point.x} y={chartHeight - 6} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                  {point.week}
                </text>
              ))}
            </svg>
          </div>
          </div>
        </details>
      </div>
    );
  };

  const workspaceArea: StudioArea | undefined = mainContentView === "department" ? selectedDepartment.departmentId
    : mainContentView === "support" ? supportArea : undefined;
  const openingPlan = departmentOpeningPlan(ui, workspaceArea);

  return (
    <div className={`theme-${ui.theme} bureau-app studio-design text-foreground ${workspaceArea && !openingPlan ? "has-building-rail" : ""}`}>
      <StudioHud activeArea={workspaceArea} activeDepartmentId={mainContentView === "department" ? selectedDepartment.departmentId : undefined} onHireManager={() => setModalOpen("hireManagerOpen", true)} ui={ui} staffCount={employeeMarketCatalog.filter(person=>person.studioId==="player").length} onBudget={()=>setExpensesDialogOpen(true)} onNavigation={()=>setNavigationOpen(true)} onDepartment={openDepartmentView} attention={{script:scriptDepartmentNeedsAttention,post:postDepartmentNeedsAttention,release:releaseDepartmentNeedsAttention}}/>
      <SidebarProvider defaultOpen className={mainContentView === "collection" ? "collection-shell" : undefined} style={{ "--sidebar-width": "210px" } as React.CSSProperties}>
        <Dialog open={navigationOpen} onOpenChange={setNavigationOpen}><DialogContent className="studio-navigation-dialog"><DialogHeader><DialogTitle>Studio navigation</DialogTitle><DialogDescription>Management, films and card editors.</DialogDescription></DialogHeader>
          <SavedGamesMenu/>
          <SidebarGroup className="pt-3">

            <SidebarGroupContent>
              <ScrollArea className="max-h-[60vh]">
                <SidebarMenu>
                  <SidebarMenuItem className="hosty-shell-chrome"><SidebarMenuButton isActive={mainContentView === "desk"} onClick={() => { setNavigationOpen(false); history.pushState(null, "", "/desk"); setMainContentView("desk"); }} tooltip="Studio"><Clapperboard /><span>Studio</span></SidebarMenuButton></SidebarMenuItem>
                  {ui.departments.map((department) => {
                    const Icon = departmentIcons[department.departmentId];
                    const showAttentionBadge =
                      (department.departmentId === "script" && scriptDepartmentNeedsAttention) ||
                      (department.departmentId === "post" && postDepartmentNeedsAttention) ||
                      (department.departmentId === "release" && releaseDepartmentNeedsAttention);
                    const departmentCount = departmentStageCounts[department.departmentId];
                    return (
                      <SidebarMenuItem key={department.departmentId}>
                        <SidebarMenuButton
                          className="focus-visible:ring-0 focus-visible:outline-none"
                          isActive={mainContentView === "department" && ui.selectedDepartmentId === department.departmentId}
                          tooltip={department.name}
                          onClick={() => openDepartmentView(department.departmentId)}
                        >
                          <Icon />
                          <span className="truncate">{department.name}</span>
                          <span className="ml-auto inline-flex shrink-0 items-center gap-1">
                            {showAttentionBadge && <BadgeAlert className="size-4 text-destructive" />}
                            <Badge variant="secondary" className="h-5 min-w-5 whitespace-nowrap bg-muted/80 px-1.5 leading-none text-foreground">
                              {departmentCount}
                            </Badge>
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      className="focus-visible:ring-0 focus-visible:outline-none"
                      isActive={["team", "employees"].includes(mainContentView)}
                      tooltip="Сотрудники"
                      onClick={() => openEmployeesView()}
                    >
                      <Users />
                      <span className="truncate">Сотрудники</span>
                      <span className="ml-auto inline-flex shrink-0 items-center gap-1">
                        <Badge variant="secondary" className="h-5 min-w-5 whitespace-nowrap bg-muted/80 px-1.5 leading-none text-foreground">
                          {employeesTotalCount}
                        </Badge>
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      className="focus-visible:ring-0 focus-visible:outline-none"
                      isActive={mainContentView === "desk"}
                      tooltip="Проекты"
                      onClick={openProjectsView}
                    >
                      <Clapperboard />
                      <span className="truncate">Проекты</span>
                      <span className="ml-auto inline-flex shrink-0 items-center gap-1">
                        <Badge variant="secondary" className="h-5 min-w-5 whitespace-nowrap bg-muted/80 px-1.5 leading-none text-foreground">
                          {projectsTotalCount}
                        </Badge>
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton isActive={mainContentView === "collection"} onClick={() => { setNavigationOpen(false); navigateConnected("/collection"); }} tooltip="Collection"><Layers/><span>Collection</span></SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton isActive={mainContentView === "encyclopedia"} onClick={() => { setNavigationOpen(false); navigateConnected("/encyclopedia"); }} tooltip="Encyclopedia"><BookOpen/><span>Encyclopedia</span></SidebarMenuButton></SidebarMenuItem>
                  {editorSidebarItems.map((item) => {
                    const Icon = editorSidebarIcons[item.id];
                    return (
                      <SidebarMenuItem key={item.id} className="hosty-shell-chrome">
                        <SidebarMenuButton
                          className="focus-visible:ring-0 focus-visible:outline-none"
                          isActive={mainContentView === "editor" && selectedEditorCategory === item.id}
                          tooltip={item.label}
                          onClick={() => openEditorView(item.id)}
                        >
                          <Icon />
                          <span className="truncate">{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </ScrollArea>
            </SidebarGroupContent>
          </SidebarGroup>
          <Button variant="outline" onClick={() => { setNavigationOpen(false); void resetCampaign().catch(() => {}); }}>Сброс</Button>
        </DialogContent></Dialog>

        <SidebarInset className="bureau-main bg-transparent">
          <div className="space-y-3 min-w-0">
          <Card className={`bureau-content bg-card border-border ${openingPlan || (mainContentView === "department" && ["script", "preprod", "prod", "post", "release", "pavilion"].includes(selectedDepartment.departmentId)) ? "department-table-shell" : ""} ${mainContentView === "department" && ((selectedDepartment.departmentId === "script" && scriptCreatePageOpen) || (selectedDepartment.departmentId === "preprod" && preprodLaunchPageOpen)) ? "scw-shell" : ""} ${["desk", "film", "encyclopedia", "collection"].includes(mainContentView) ? "bureau-overview" : ""}`}>
              <CardHeader className={["desk", "film", "team", "employees", "encyclopedia", "collection", "support"].includes(mainContentView) || preparationVisible || (mainContentView === "department" && ["script", "preprod", "prod", "post", "release", "pavilion"].includes(selectedDepartment.departmentId)) ? "hidden" : undefined}>
                <CardTitle>
                  {mainContentView === "desk" ? "Production plan" : mainContentView === "department"
                    ? selectedDepartment.name
                    : mainContentView === "team" ? "Studio employees" : mainContentView === "employees"
                      ? "Сотрудники"
                      : selectedEditorSidebarItem.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
              {mainContentView === "department" && selectedDepartment.built !== false && !["script", "preprod", "prod", "post", "release", "pavilion"].includes(selectedDepartment.departmentId) && !preparationVisible && <div className="grid gap-2 md:grid-cols-3">{timelineItems.map(item=><ProjectSummaryCard key={item.key} title={item.label} stageIcon={departmentIcons[item.departmentId]} boxOfficeLabel={formatLevel(item.boxOfficePotentialLevel)} artisticLabel={formatLevel(item.artisticValueLevel)} needsAttention={item.needsAttention} progressPercent={item.progress} showQuality={item.stage!=="script"} showFinance={item.showFinance} totalSpentLabel={item.totalSpentLabel} showReleaseFinance={item.showReleaseFinance} releaseRevenueLabel={item.releaseRevenueLabel} releaseProfitLabel={item.releaseProfitLabel} releaseProfitPositive={item.releaseProfitPositive} onClick={()=>openDepartmentView(item.departmentId)}/>)}</div>}
              {mainContentView === "editor" && <div className="editor-navigation"><p>Editing cards for the current campaign. Changes are saved automatically.</p><nav aria-label="Editor sections" className="hosty-shell-chrome">{editorSidebarItems.map(item => <Button key={item.id} variant={selectedEditorCategory === item.id ? "secondary" : "ghost"} onClick={() => openEditorView(item.id)}>{item.label}</Button>)}</nav></div>}
              {openingPlan && workspaceArea ? <DepartmentOpening key={workspaceArea} area={workspaceArea} plan={openingPlan} balance={ui.topBar.balance}/> : mainContentView === "support" ? <StudioSupportDesk ui={ui} research={supportArea === "research"}/> : ["team", "employees"].includes(mainContentView) ? <StudioRoster people={editorEmployeeMarketCatalog} ui={ui} onHireCrew={hirePreprodCandidate} onProject={openFilmProject}/> : mainContentView === "collection" ? <CollectionPage people={editorEmployeeMarketCatalog} storyCards={editorTagCatalog}/> : mainContentView === "encyclopedia" ? <Encyclopedia ui={ui}/> : mainContentView === "film" ? <FilmRoute onDepartment={openDepartmentView} onLaunch={openLaunch} /> : mainContentView === "desk" ? <StudioDesk ui={ui} employees={employeeMarketCatalog} onDepartment={openDepartmentView} onProject={openFilmProject} /> : mainContentView === "editor" ? (
                selectedEditorCategory === "tag_catalog" ? (
                  <TagCardGallery catalog={editorTagCatalog} onCreate={openCreateTagDialog} onEdit={openEditTagDialog} />
                ) : selectedEditorCategory === "employee_bank" ? (
                  <EmployeeGallery people={editorEmployeeMarketCatalog} studioNames={studioNameById} onCreate={openCreateEmployeeDialog} onEdit={openEditEmployeeDialog} />
                ) : selectedEditorCategory === "tag_json" ? <TagJsonEditor onChange={() => setScriptTagCatalogVersion(current => current + 1)} /> : null
              ) : (
                (() => {
                  if (selectedDepartment.departmentId === "script") {
                    return (
                      <ScriptDepartmentPage
                        selectedDepartment={{ ...selectedDepartment, actions: ui.writingDesk && !ui.writingDesk.submittedProjectId ? [...selectedDepartment.actions, { id: 'resume-writing-draft', label: 'Resume saved screenplay', enabled: true }] : selectedDepartment.actions }}
                        managerProfile={managerProfile}
                        departmentOperational={departmentOperational}
                        readyScripts={readyScripts}
                        inProgressScripts={inProgressScripts}
                        scriptWriters={scriptWriters}
                        sortedStaff={sortedStaff}
                        scriptCreatePageOpen={scriptCreatePageOpen}
                        formatLevel={formatLevel}
                        qualityToLevel={qualityToLevel}
                        title={title}
                        genre={genre}
                        scriptAgeRating={
                          draftPlanningScript?.ageRating ??
                          estimateScriptAgeRating({
                            requiredTags: {
                              protagonist,
                              antagonist,
                              coreConflict,
                              setting,
                              finale
                            },
                            optionalTags
                          })
                        }
                        protagonist={protagonist}
                        antagonist={antagonist}
                        coreConflict={coreConflict}
                        protagonistModifier={protagonistModifier}
                        antagonistModifier={antagonistModifier}
                        setting={setting}
                        finale={finale}
                        optionalTagsByAct={optionalTagsByAct}
                        autoGenerateWriterId={autoGenerateWriterId}
                        writeForecast={writeForecast}
                        writeForecastV2={writeForecastV2}
                        writeProductionRequirements={writeProductionRequirements}
                        writeError={writeError}
                        narrativePreview={mvpNarrativePreview}
                        narrativeWarnings={mvpNarrativePreviewValidation.warnings}
                        setScriptDetailsScriptId={(scriptId) => {
                          if (scriptId) openProjectDetailsByScriptId(scriptId);
                        }}
                        setScriptWriterDialogScriptId={setScriptWriterDialogScriptId}
                        setTitle={setTitle}
                        setGenre={setGenre}
                        setProtagonist={setProtagonist}
                        setAntagonist={setAntagonist}
                        setCoreConflict={setCoreConflict}
                        setProtagonistModifier={setProtagonistModifier}
                        setAntagonistModifier={setAntagonistModifier}
                        setSetting={setSetting}
                        setFinale={setFinale}
                        setOptionalTagsByAct={setOptionalTagsByAct}
                        setAutoGenerateWriterId={setAutoGenerateWriterId}
                        onCreateScript={submitWriteScript}
                        onCancelCreateScript={closeScriptCreatePage}
                        onGenerateScriptTitle={generateScriptTitle}
                        onGenerateScriptDraft={generateScriptByWriter}
                        openLaunch={openLaunch}
                        sellScript={sellScript}
                        onFireManager={(id) => assignManager(id, null)}
                        onOpenHireManager={() => setModalOpen("hireManagerOpen", true)}
                        onOpenHireWriter={() => setHireWriterDialogOpen(true)}
                        onFireWriter={(writerId) => fireScriptWriter({ writerId })}
                        onDepartmentAction={handleDepartmentAction}
                        scriptTagCatalogVersion={scriptTagCatalogVersion}
                      />
                    );
                  }

                  const sharedProps = {
                    selectedDepartment,
                    managerProfile,
                    departmentOperational,
                    readyScriptsCount: readyScripts.length,
                    departmentProjects,
                    sortedStaff,
                    formatLevel,
                    onFireManager: (id: DepartmentId) => { assignManager(id, null); },
                    onOpenHireManager: () => setModalOpen("hireManagerOpen", true),
                    onDepartmentAction: handleDepartmentAction,
                    onAssignPostTeam: openPostTeamDialog,
                    onOpenProjectDetails: openFilmProject
                  };

                  if (selectedDepartment.departmentId === "preprod") {
                    return (
                      <PreprodDepartmentPage
                        studio={ui}
                        onOpenPreparation={openLaunch}
                        preparationProject={preparationProject ?? null}
                        {...sharedProps}
                        launchPageOpen={preprodLaunchPageOpen}
                        launchScriptTitle={launchScript?.title ?? "Сценарий не выбран"}
                        preparationSummary={{balance:ui.topBar.balance, spent:preparationProject?.totalSpent ?? 0, freeStages:ui.pavilion.stagesTotal-ui.pavilion.stagesBusy, totalStages:ui.pavilion.stagesTotal}}
                        onRefreshScenes={() => { if (preparationProject) setScenePlan(preparationScenes(preparationProject).map(scene => ({ ...scene, locationCardId: null }))); }}
                        launchCastRequirements={launchCastRequirements}
                        launchCastSlots={launchCastSlots}
                        selectedCastIds={selectedCastIds}
                        castAssignmentBySlotId={castAssignmentBySlotId}
                        scenePlan={scenePlan}
                        producerId={producerId}
                        directorId={directorId}
                        dopId={dopId}
                        launchValidationError={launchValidationError}
                        crewOptions={preprodCrewOptions}
                        ownedPeople={employeeMarketCatalog.filter(person => person.studioId === "player").map(person => ({...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate)}))}
                        marketPeople={employeeMarketCatalog.filter(person => person.studioId === null).map(person => ({...person, age: calculateAgeAtDate(ui.topBar.currentDate, person.birthDate)}))}
                        onHireCrew={hirePreprodCandidate}
                        setProducerId={setProducerId}
                        setDirectorId={setDirectorId}
                        setDopId={setDopId}
                        setCastAssignmentBySlotId={setCastAssignmentBySlotId}
                        setScenePlan={setScenePlan}
                        onCancelLaunchPage={closePreprodLaunchPage}
                        onStartLaunch={submitPreprodLaunch}
                      />
                    );
                  }
                  if (selectedDepartment.departmentId === "prod") {
                    return <ProdDepartmentPage {...sharedProps} studio={ui} onOpenPreproduction={() => openDepartmentView("preprod")} />;
                  }
                  if (selectedDepartment.departmentId === "post") {
                    return (
                      <PostDepartmentPage
                        {...sharedProps}
                        postSpecialists={postDepartmentStudioSpecialists}
                        studio={ui}
                        onOpenProduction={() => openDepartmentView("prod")}
                        onOpenHirePostSpecialist={() => setHirePostSpecialistDialogOpen(true)}
                        onFirePostSpecialist={(staffId) => firePostSpecialist({ staffId })}
                      />
                    );
                  }
                  if (selectedDepartment.departmentId === "release") {
                    return (
                      <ReleaseDepartmentPage
                        {...sharedProps}
                        studio={ui}
                        onOpenPostproduction={() => openDepartmentView("post")}
                        onConfigureRelease={openConfigureReleaseDialog}
                        onOpenReleaseResults={openReleaseResultsDialog}
                      />
                    );
                  }

                  return (
                    <PavilionDepartmentPage
                      {...sharedProps}
                      studio={ui}
                    />
                  );
                })()
              )}
            </CardContent>
          </Card>
          </div>
        </SidebarInset>
      </SidebarProvider>

      <Dialog open={tagEditorOpen} onOpenChange={setTagEditorOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tagEditorTargetId ? "Редактирование тега" : "Добавление тега"}</DialogTitle>
            <DialogDescription>Заполните параметры тега. Кнопка `Сохранить` применяется и для создания, и для обновления.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Название тега</Label>
              <Input value={tagEditorLabel} onChange={(event) => setTagEditorLabel(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Код тега</Label>
              <Input
                value={tagEditorCode}
                onChange={(event) => setTagEditorCode(event.target.value)}
                placeholder="autogen_if_empty"
                disabled={tagEditorTargetId !== null}
              />
            </div>
            <div className="space-y-2">
              <Label>Тип тега</Label>
              <Select value={tagEditorPart} onValueChange={(value) => setTagEditorPart(value as ScriptTagType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PROTAGONIST">Протагонист</SelectItem>
                  <SelectItem value="ANTAGONIST">Антагонист</SelectItem>
                  <SelectItem value="SETTING">Сеттинг</SelectItem>
                  <SelectItem value="CONFLICT">Конфликт</SelectItem>
                  <SelectItem value="THEME">Тема</SelectItem>
                  <SelectItem value="FINALE">Финал</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <fieldset className="employee-rarity-picker sm:col-span-2">
              <legend>Card rarity</legend>
              <div>{cardRarities.map(rarity => <button key={rarity} type="button" aria-pressed={tagEditorRarity === rarity} style={{ borderColor: cardRarityPresentation[rarity].color }} onClick={() => setTagEditorRarity(rarity)}>{cardRarityPresentation[rarity].label}</button>)}</div>
              <p className="text-xs text-muted-foreground">Independent of card type, writing complexity and screenplay quality.</p>
            </fieldset>
            <div className="space-y-2">
              <Label>Сложность</Label>
              <Select value={String(tagEditorWriteComplexity)} onValueChange={(value) => setTagEditorWriteComplexity(Number(value) as 1 | 2 | 3)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Малая (+1 день)</SelectItem>
                  <SelectItem value="2">Стандарт (+2 дня)</SelectItem>
                  <SelectItem value="3">Сильная (+3 дня)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Возрастной рейтинг</Label>
              <Select
                value={tagEditorMinAgeRating || "none"}
                onValueChange={(value) => setTagEditorMinAgeRating(value === "none" ? "" : (value as ScriptAgeRating))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Не задан (PG)</SelectItem>
                  {scriptAgeRatingOptions.map((rating) => (
                    <SelectItem key={`tag-age-rating-${rating}`} value={rating}>
                      {rating}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Описание</Label>
              <textarea
                className="min-h-[88px] w-full rounded-md border border-border/70 bg-background/60 p-2 text-sm"
                value={tagEditorDescription}
                onChange={(event) => setTagEditorDescription(event.target.value)}
              />
            </div>
            {tagEditorActorFieldMode === "protagonist" ? (
              <div className="space-y-2">
                <Label>Актеры: протагонисты</Label>
                <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                  <Checkbox checked={tagEditorCastProtagonistUseRange} onCheckedChange={(checked) => setTagEditorCastProtagonistUseRange(Boolean(checked))} />
                  <span>Диапазон</span>
                </label>
                {tagEditorCastProtagonistUseRange ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={tagEditorCastProtagonistMin}
                      onChange={(event) => setTagEditorCastProtagonistMin(Math.max(1, Number(event.target.value) || 1))}
                    />
                    <Input
                      type="number"
                      min={1}
                      value={tagEditorCastProtagonistMax}
                      onChange={(event) => setTagEditorCastProtagonistMax(Math.max(1, Number(event.target.value) || 1))}
                    />
                  </div>
                ) : (
                  <Input
                    type="number"
                    min={1}
                    value={tagEditorCastProtagonist}
                    onChange={(event) => setTagEditorCastProtagonist(Math.max(1, Number(event.target.value) || 1))}
                  />
                )}
                <div className="inline-flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderProtagonist !== "female"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderProtagonist(
                          resolveGenderFromChecks(Boolean(checked), tagEditorGenderProtagonist !== "male")
                        )
                      }
                    />
                    <Mars className="size-4 text-sky-400" />
                  </label>
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderProtagonist !== "male"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderProtagonist(
                          resolveGenderFromChecks(tagEditorGenderProtagonist !== "female", Boolean(checked))
                        )
                      }
                    />
                    <Venus className="size-4 text-pink-400" />
                  </label>
                </div>
              </div>
            ) : tagEditorActorFieldMode === "antagonist" ? (
              <div className="space-y-2">
                <Label>Актеры: антагонисты</Label>
                <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                  <Checkbox checked={tagEditorCastAntagonistUseRange} onCheckedChange={(checked) => setTagEditorCastAntagonistUseRange(Boolean(checked))} />
                  <span>Диапазон</span>
                </label>
                {tagEditorCastAntagonistUseRange ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={tagEditorCastAntagonistMin}
                      onChange={(event) => setTagEditorCastAntagonistMin(Math.max(1, Number(event.target.value) || 1))}
                    />
                    <Input
                      type="number"
                      min={1}
                      value={tagEditorCastAntagonistMax}
                      onChange={(event) => setTagEditorCastAntagonistMax(Math.max(1, Number(event.target.value) || 1))}
                    />
                  </div>
                ) : (
                  <Input
                    type="number"
                    min={1}
                    value={tagEditorCastAntagonist}
                    onChange={(event) => setTagEditorCastAntagonist(Math.max(1, Number(event.target.value) || 1))}
                  />
                )}
                <div className="inline-flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderAntagonist !== "female"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderAntagonist(
                          resolveGenderFromChecks(Boolean(checked), tagEditorGenderAntagonist !== "male")
                        )
                      }
                    />
                    <Mars className="size-4 text-sky-400" />
                  </label>
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderAntagonist !== "male"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderAntagonist(
                          resolveGenderFromChecks(tagEditorGenderAntagonist !== "female", Boolean(checked))
                        )
                      }
                    />
                    <Venus className="size-4 text-pink-400" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Актеры: второй план</Label>
                <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                  <Checkbox checked={tagEditorCastSupportingUseRange} onCheckedChange={(checked) => setTagEditorCastSupportingUseRange(Boolean(checked))} />
                  <span>Диапазон</span>
                </label>
                {tagEditorCastSupportingUseRange ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={0}
                      value={tagEditorCastSupportingMin}
                      onChange={(event) => setTagEditorCastSupportingMin(Math.max(0, Number(event.target.value) || 0))}
                    />
                    <Input
                      type="number"
                      min={0}
                      value={tagEditorCastSupportingMax}
                      onChange={(event) => setTagEditorCastSupportingMax(Math.max(0, Number(event.target.value) || 0))}
                    />
                  </div>
                ) : (
                  <Input
                    type="number"
                    min={0}
                    value={tagEditorCastSupporting}
                    onChange={(event) => setTagEditorCastSupporting(Math.max(0, Number(event.target.value) || 0))}
                  />
                )}
                <div className="inline-flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderSupporting !== "female"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderSupporting(
                          resolveGenderFromChecks(Boolean(checked), tagEditorGenderSupporting !== "male")
                        )
                      }
                    />
                    <Mars className="size-4 text-sky-400" />
                  </label>
                  <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-sm">
                    <Checkbox
                      checked={tagEditorGenderSupporting !== "male"}
                      onCheckedChange={(checked) =>
                        setTagEditorGenderSupporting(
                          resolveGenderFromChecks(tagEditorGenderSupporting !== "female", Boolean(checked))
                        )
                      }
                    />
                    <Venus className="size-4 text-pink-400" />
                  </label>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Сцена</Label>
              <Select value={tagEditorSceneMode} onValueChange={(value) => setTagEditorSceneMode(value as "none" | "outdoor" | "pavilion" | "both")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Не добавляет сцену</SelectItem>
                  <SelectItem value="outdoor">Только натура</SelectItem>
                  <SelectItem value="pavilion">Только павильон</SelectItem>
                  <SelectItem value="both">Натура / павильон</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Влияние</Label>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { key: "conflict", label: "Конфликт", checked: tagEditorInfluenceConflict, set: setTagEditorInfluenceConflict },
                  { key: "scenes", label: "Сцены", checked: tagEditorInfluenceScenes, set: setTagEditorInfluenceScenes },
                  { key: "dialogue", label: "Диалоги", checked: tagEditorInfluenceDialogue, set: setTagEditorInfluenceDialogue },
                  { key: "visual", label: "Визуал", checked: tagEditorInfluenceVisual, set: setTagEditorInfluenceVisual },
                  { key: "structure", label: "Сюжет/структура", checked: tagEditorInfluenceStructure, set: setTagEditorInfluenceStructure }
                ].map((item) => (
                  <label key={item.key} className="inline-flex items-center gap-2 rounded-md border border-border/60 p-2 text-sm">
                    <Checkbox checked={item.checked} onCheckedChange={(checked) => item.set(Boolean(checked))} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Impact-вектор (0..1)</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {impactVectorMetricRows.map((metric) => {
                  const control = tagEditorImpactByMetric[metric.key];
                  return (
                    <div key={`impact-${metric.key}`} className="rounded-md border border-border/60 p-2">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span>{metric.label}</span>
                        <span className="font-medium tabular-nums">{control.value.toFixed(2)}</span>
                      </div>
                      <Input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={control.value}
                        onChange={(event) => control.set(clampImpactVectorValue(Number(event.target.value) || 0))}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {tagEditorError && <div className="text-sm text-destructive">{tagEditorError}</div>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setTagEditorOpen(false)}>Отмена</Button>
            <Button type="button" onClick={saveTagEditor}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={employeeEditorOpen} onOpenChange={setEmployeeEditorOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{employeeEditorTarget ? "Редактирование сотрудника" : "Добавление сотрудника"}</DialogTitle>
            <DialogDescription>Форма используется для записи сотрудников в единый банк рынка труда.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Код сотрудника</Label>
              <Input aria-label="Employee code" disabled={employeeEditorTarget !== null} value={employeeEditorCode} onChange={(event) => setEmployeeEditorCode(event.target.value)} placeholder="staff_market_01" />
            </div>
            <div className="space-y-2">
              <Label>Имя</Label>
              <Input aria-label="Employee name" value={employeeEditorName} onChange={(event) => setEmployeeEditorName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Роль</Label>
              <Select value={employeeEditorRole} onValueChange={setEmployeeEditorRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {employeeRoleOptions.map((role) => (
                    <SelectItem key={`employee-role-${role}`} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Пол</Label>
              <Select value={employeeEditorGender} onValueChange={(value) => setEmployeeEditorGender(value as PersonGender)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Женский</SelectItem>
                  <SelectItem value="male">Мужской</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Дата рождения</Label>
              <Input type="date" value={employeeEditorBirthDate} onChange={(event) => setEmployeeEditorBirthDate(event.target.value)} />
            </div>
            <fieldset className="employee-rarity-picker sm:col-span-2">
              <legend>Card rarity</legend>
              <div>{cardRarities.map(rarity => <button type="button" key={rarity} aria-pressed={employeeEditorRarity === rarity} onClick={() => setEmployeeEditorRarity(rarity)} style={{ borderColor: cardRarityPresentation[rarity].color }}><span aria-hidden style={{ background: cardRarityPresentation[rarity].color }}/>{cardRarityPresentation[rarity].label}</button>)}</div>
              <p>Collectible grade stays the same as this person gains experience.</p>
            </fieldset>
            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <Label>Уровень</Label>
                <span className="text-sm font-medium tabular-nums">{employeeEditorLevel.toFixed(1)}</span>
              </div>
              <Input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={employeeEditorLevel}
                onChange={(event) => setEmployeeEditorLevel(clampLevel(Number(event.target.value) || 0))}
              />
            </div>
            <div className="space-y-2">
              <Label>Ставка в день</Label>
              <Input
                type="number"
                min={0}
                value={employeeEditorDailyCost}
                onChange={(event) => setEmployeeEditorDailyCost(Math.max(0, Math.round(Number(event.target.value) || 0)))}
              />
            </div>
          </div>
          {employeeEditorError && <div className="text-sm text-destructive">{employeeEditorError}</div>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEmployeeEditorOpen(false)}>Отмена</Button>
            <Button type="button" onClick={saveEmployeeEditor}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {currentStageCompletionEvent?.kind === "script_completed" && <ScriptCompletionDialog
        key={currentStageCompletionEvent.eventId} event={currentStageCompletionEvent} script={stageCompletionScript}
        onDismiss={() => dismissStageCompletionEvent(currentStageCompletionEvent.eventId)}
        onSell={() => { if (currentStageCompletionEvent.scriptId) { sellScript(currentStageCompletionEvent.scriptId); dismissStageCompletionEvent(currentStageCompletionEvent.eventId); } }}
        onStart={() => { if (currentStageCompletionEvent.scriptId) { dismissStageCompletionEvent(currentStageCompletionEvent.eventId); openLaunch(currentStageCompletionEvent.scriptId); } }}/>}
      {currentStageCompletionEvent?.kind === 'project_stage_completed' && <StageCompletionDialog
        key={currentStageCompletionEvent.eventId} event={currentStageCompletionEvent}
        title={stageCompletionProject?.title} genre={stageCompletionProject?.genre} ageRating={stageCompletionProject?.ageRating}
        onDismiss={() => dismissStageCompletionEvent(currentStageCompletionEvent.eventId)}
        nextTeam={canQuickAssignPostTeamInStageCompletion && stageCompletionProject ? <div className="stage-team-slots">
          {(['editor', 'composer'] as const).map(role => {
            const label = role === 'editor' ? 'Editor' : 'Composer';
            const assignedId = role === 'editor' ? stageCompletionProject.team.editorId : stageCompletionProject.team.composerId;
            const assigned = (role === 'editor' ? postEditors : postComposers).find(person => person.id === assignedId);
            return <div className="stage-team-slot" key={role}><span>{label}</span>{assigned
              ? <PersonnelActionCard key={assigned.id} person={assigned} role={label} compact actions={[
                {id: 'change', label: `Change ${label.toLowerCase()}`, onSelect: () => openPostTeamDialog(stageCompletionProject.projectId, role)},
                {id: 'details', label: 'View details', onSelect: () => inspectPersonnel(assigned.id)},
              ]}/>
              : <button type="button" onClick={() => openPostTeamDialog(stageCompletionProject.projectId, role)}><Plus size={18} aria-hidden="true"/>Choose or hire {role === 'editor' ? 'an editor' : 'a composer'}</button>}
            </div>;
          })}
        </div> : undefined}/>}

      <Dialog open={expensesDialogOpen} onOpenChange={setExpensesDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Расходы студии</DialogTitle>
            <DialogDescription>Текущая детализация ежедневных расходов по студии.</DialogDescription>
          </DialogHeader>
          <div className="rounded-md border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Статья</TableHead>
                  <TableHead className="w-[88px] text-right">
                    <span className="inline-flex items-center justify-end w-full" title="Обслуживание">
                      <Wrench className="size-3.5 text-muted-foreground" />
                    </span>
                  </TableHead>
                  <TableHead className="w-[88px] text-right">
                    <span className="inline-flex items-center justify-end w-full" title="Содержание персонала">
                      <Users className="size-3.5 text-muted-foreground" />
                    </span>
                  </TableHead>
                  <TableHead className="w-[170px] text-right">Сумма / день</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departmentExpenseRows.map((row) => (
                  <TableRow key={row.departmentId}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(row.upkeepCost)}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(row.personnelCost)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(row.upkeepCost + row.personnelCost)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/30">
                  <TableCell className="font-semibold">Итого расходы</TableCell>
                  <TableCell className="text-right text-muted-foreground">-</TableCell>
                  <TableCell className="text-right text-muted-foreground">-</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{money(totalDailyExpenses)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setExpensesDialogOpen(false)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ui.modals.buyScriptOpen} onOpenChange={(open) => setModalOpen("buyScriptOpen", open)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Купить сценарий</DialogTitle>
            <DialogDescription>Фильтруйте рынок и добавляйте готовые сценарии.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-2">
              <Label>Жанр</Label>
              <Select value={buyGenreFilter} onValueChange={setBuyGenreFilter}>
                <SelectTrigger>
                  {buyGenreFilter === "all" ? <span>Все</span> : <GenreLabel genre={buyGenreFilter} />}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все</SelectItem>
                  <SelectItem value="Drama">
                    <GenreLabel genre="Drama" />
                  </SelectItem>
                  <SelectItem value="Noir">
                    <GenreLabel genre="Noir" />
                  </SelectItem>
                  <SelectItem value="Western">
                    <GenreLabel genre="Western" />
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Рейтинг</Label>
              <Select value={buyRatingFilter} onValueChange={setBuyRatingFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все</SelectItem>
                  <SelectItem value="G">G</SelectItem>
                  <SelectItem value="PG">PG</SelectItem>
                  <SelectItem value="PG-13">PG-13</SelectItem>
                  <SelectItem value="R">R</SelectItem>
                  <SelectItem value="NC-17">NC-17</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Макс. цена</Label>
              <Input type="number" min={10_000} step={1_000} value={buyMaxPrice} onChange={(event) => setBuyMaxPrice(Number(event.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Тег</Label>
              <Input value={buyTagFilter} onChange={(event) => setBuyTagFilter(event.target.value.toLowerCase())} />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Жанр</TableHead>
                <TableHead>Рейтинг</TableHead>
                <TableHead>Теги</TableHead>
                <TableHead>Цена</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {marketItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.title}</TableCell>
                  <TableCell>
                    <GenreLabel genre={item.genre} />
                  </TableCell>
                  <TableCell>
                    {estimateScriptAgeRating({
                      requiredTags: {
                        protagonist: "market_protagonist",
                        antagonist: "market_antagonist",
                        coreConflict: "",
                        setting: "market_setting",
                        finale: "market_finale"
                      },
                      optionalTags: item.tags
                    })}
                  </TableCell>
                  <TableCell>{item.tags.join(", ")}</TableCell>
                  <TableCell>{money(item.price)}</TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        buyScript({
                          title: item.title,
                          genre: item.genre,
                          optionalTags: item.tags,
                          price: item.price
                        })
                      }
                    >
                      Купить
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setModalOpen("buyScriptOpen", false)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ui.modals.readyScriptsOpen} onOpenChange={(open) => setModalOpen("readyScriptsOpen", open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Архив сценариев</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {readyScripts.map((script) => (
              <ProjectSummaryCard
                key={script.scriptId}
                title={script.title}
                stageIcon={FilePenLine}
                boxOfficeLabel={formatLevel(qualityToLevel(script.boxOfficePotentialForecast))}
                artisticLabel={formatLevel(qualityToLevel(script.artisticValueForecast))}
                needsAttention={false}
                progressPercent={100}
                showFinance
                totalSpentLabel={money(recordedWritingCost(script))}
                footerContent={
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="secondary">
                        <GenreLabel genre={script.genre} />
                      </Badge>
                      <Badge variant="outline">{script.ageRating}</Badge>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        openLaunch(script.scriptId);
                      }}
                    >
                      Запустить проект
                    </Button>
                  </div>
                }
                className="bg-background/55 border-border/70"
                onClick={() => openProjectDetailsByScriptId(script.scriptId)}
              />
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setModalOpen("readyScriptsOpen", false)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ui.modals.preprodLaunchOpen} onOpenChange={(open) => setModalOpen("preprodLaunchOpen", open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Выбор сценария для запуска проекта</DialogTitle>
            <DialogDescription>Выберите сценарий: далее откроется страница запуска проекта в препродакшне.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {readyScripts.length === 0 ? (
              <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
                Нет готовых сценариев для запуска.
              </div>
            ) : (
              readyScripts.map((script) => (
                <ProjectSummaryCard
                  key={script.scriptId}
                  title={script.title}
                  stageIcon={FilePenLine}
                  boxOfficeLabel={formatLevel(qualityToLevel(script.boxOfficePotentialForecast))}
                  artisticLabel={formatLevel(qualityToLevel(script.artisticValueForecast))}
                  needsAttention={false}
                  progressPercent={100}
                  showFinance
                  totalSpentLabel={money(recordedWritingCost(script))}
                  footerContent={
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary">
                          <GenreLabel genre={script.genre} />
                        </Badge>
                        <Badge variant="outline">{script.ageRating}</Badge>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={(event) => {
                          event.stopPropagation();
                          openLaunch(script.scriptId);
                        }}
                      >
                        Выбрать
                      </Button>
                    </div>
                  }
                  className="bg-background/55 border-border/70"
                  onClick={() => openProjectDetailsByScriptId(script.scriptId)}
                />
              ))
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setModalOpen("preprodLaunchOpen", false)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PersonnelPickerDialog key={scriptWriterDialogScriptId ?? 'writer-assignment'}
        open={scriptWriterDialogScriptId !== null} onOpenChange={open => !open && setScriptWriterDialogScriptId(null)}
        profession="a screenwriter" description={selectedScriptForWriter ? `Screenplay: ${selectedScriptForWriter.title}` : 'Choose an author for this screenplay.'}
        owned={scriptWriters} market={availableWritersForHire}
        status={`${scriptWriters.length}/${writerCapacity(ui)} writers · ${writerHireIssue(ui) ?? 'Space available'}`}
        footer={selectedScriptForWriter && <button onClick={() => {assignScriptWriter({scriptId: selectedScriptForWriter.scriptId, writerId: null});setScriptWriterDialogScriptId(null);}}>Clear assignment</button>}
        action={(person, mode) => ({
          label: mode === 'market' ? `Hire and assign ${person.name}` : `Assign ${person.name}`,
          disabled: !selectedScriptForWriter || (mode === 'market' ? Boolean(writerHireIssue(ui)) : !availableWritersForScript.some(writer => writer.id === person.id)),
          note: mode === 'market' ? 'Daily salary starts immediately.' : availableWritersForScript.some(writer => writer.id === person.id) ? 'Available for this screenplay.' : 'Busy writing another screenplay.',
          onClick: () => {
            if (!selectedScriptForWriter) return;
            if (mode === 'market') hireScriptWriter({writer: person});
            assignScriptWriter({scriptId: selectedScriptForWriter.scriptId, writerId: person.id});
            setScriptWriterDialogScriptId(null);
          }
        })}/>

      <PersonnelPickerDialog open={hireWriterDialogOpen} onOpenChange={setHireWriterDialogOpen}
        profession="a screenwriter" hireOnly market={availableWritersForHire}
        status={`${scriptWriters.length}/${writerCapacity(ui)} writers · ${writerHireIssue(ui) ?? 'Space available'}`}
        action={person => ({label: `Hire ${person.name}`, disabled: Boolean(writerHireIssue(ui)), note: 'Joins the writing department. Daily salary starts immediately.',
          onClick: () => {hireScriptWriter({writer: person});setHireWriterDialogOpen(false);}
        })}/>

      <PersonnelPickerDialog open={hirePostSpecialistDialogOpen} onOpenChange={setHirePostSpecialistDialogOpen}
        profession="a post-production specialist" hireOnly market={availablePostSpecialistsForHire}
        description="Recruit an editor or composer for your post-production department."
        action={person => ({label: `Hire ${person.name}`, note: 'Daily salary starts immediately.',
          onClick: () => {hirePostSpecialist({specialist: person});setHirePostSpecialistDialogOpen(false);}
        })}/>

      <PersonnelPickerDialog key={`${postTeamDialogProjectId}-${postTeamDialogRole}`}
        open={postTeamDialogProjectId !== null} onOpenChange={open => !open && closePostTeamDialog()}
        profession={postTeamDialogRole === 'editor' ? 'an editor' : 'a composer'}
        description={postTeamProject ? `Film: ${postTeamProject.title}` : 'Choose a post-production specialist.'}
        owned={postTeamDialogRole === 'editor' ? postEditors : postComposers}
        market={availablePostSpecialistsForHire.filter(person => employeeMarketCatalog.some(record => record.id === person.id && record.roleKind === postTeamDialogRole))}
        action={(person, mode) => ({label: mode === 'market' ? `Hire and assign ${person.name}` : `Assign ${person.name}`,
          disabled: !postTeamProject || (mode === 'owned' && !postTeamCandidates.some(candidate => candidate.id === person.id)),
          note: mode === 'market' ? 'Daily salary starts immediately.' : postTeamCandidates.some(candidate => candidate.id === person.id) ? 'Available for this film.' : 'Busy on another film.',
          onClick: () => {if(mode === 'market') hirePostSpecialist({specialist: person});assignPostTeamMember(person.id);}
        })}/>

      <Dialog open={releasePlanDialogProjectId !== null} onOpenChange={(open) => !open && closeReleasePlanDialog()}>
        <DialogContent className="max-w-[min(1120px,96vw)] overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>
              {releasePlanDialogMode === "configure"
                ? releasePlanDialogStep === "period"
                  ? "Настроить прокат: период"
                  : "Настроить прокат: сеансы"
                : "Продлить прокат"}
            </DialogTitle>
            <DialogDescription>
              {releasePlanProject
                ? `Проект: ${releasePlanProject.title}`
                : "Выберите параметры проката: период и количество сеансов по неделям."}
            </DialogDescription>
          </DialogHeader>
          {!releasePlanProject || releasePlanProject.stage !== "release" ? (
            <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
              Проект не найден.
            </div>
          ) : (
            <div className="space-y-4">
              {releasePlanDialogMode === "configure" && releasePlanDialogStep === "period" ? (
                <div className="space-y-3">
                  <div className="rounded-md border border-border/60 bg-background/35 p-3 space-y-3">
                    {(() => {
                      const maxIndex = releaseCalendarWeekCount - 1;
                      const startIndex = getCalendarWeekIndexFromDate(releaseCalendarStartDate, releasePlanStartDate, maxIndex);
                      const endIndex = getCalendarWeekIndexFromDate(releaseCalendarStartDate, releasePlanEndDate, maxIndex);
                      const rangeWidthPercent = ((Math.max(startIndex, endIndex) - Math.min(startIndex, endIndex) + 1) / releaseCalendarWeekCount) * 100;
                      const rangeLeftPercent = (Math.min(startIndex, endIndex) / releaseCalendarWeekCount) * 100;
                      return (
                        <>
                          <div className="space-y-2">
                            <Label>
                              Период проката: {releaseCalendarWeeks[startIndex]?.startDate ?? releasePlanStartDate} -{" "}
                              {releaseCalendarWeeks[endIndex]?.startDate ?? releasePlanEndDate} (
                              {getReleaseWeekCount(
                                releaseCalendarWeeks[startIndex]?.startDate ?? releasePlanStartDate,
                                releaseCalendarWeeks[endIndex]?.startDate ?? releasePlanEndDate
                              )}{" "}
                              нед.)
                            </Label>
                            <div className="relative h-10">
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 rounded-full bg-secondary/70" />
                              <div
                                className="absolute top-1/2 -translate-y-1/2 h-2 rounded-full bg-primary/60"
                                style={{ left: `${rangeLeftPercent}%`, width: `${rangeWidthPercent}%` }}
                              />
                              <input
                                type="range"
                                min={0}
                                max={maxIndex}
                                value={startIndex}
                                onChange={(event) => {
                                  const nextStartIndex = Number(event.target.value);
                                  const nextEndIndex = Math.max(nextStartIndex, endIndex);
                                  const nextStart = releaseCalendarWeeks[nextStartIndex]?.startDate ?? releasePlanStartDate;
                                  const nextEnd = releaseCalendarWeeks[nextEndIndex]?.startDate ?? releasePlanEndDate;
                                  setReleasePlanStartDate(nextStart);
                                  setReleasePlanEndDate(nextEnd);
                                  setReleasePlanWeeklyTheaters((current) => syncReleasePlanWeeks(nextStart, nextEnd, current));
                                }}
                                className="absolute inset-0 z-20 w-full appearance-none bg-transparent pointer-events-none accent-primary [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto"
                              />
                              <input
                                type="range"
                                min={0}
                                max={maxIndex}
                                value={endIndex}
                                onChange={(event) => {
                                  const nextEndIndex = Number(event.target.value);
                                  const correctedEndIndex = Math.max(nextEndIndex, startIndex);
                                  const nextEnd = releaseCalendarWeeks[correctedEndIndex]?.startDate ?? releasePlanEndDate;
                                  setReleasePlanEndDate(nextEnd);
                                  setReleasePlanWeeklyTheaters((current) => syncReleasePlanWeeks(releasePlanStartDate, nextEnd, current));
                                }}
                                className="absolute inset-0 z-10 w-full appearance-none bg-transparent pointer-events-none accent-primary [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto"
                              />
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                  <div className="rounded-md border border-border/70 bg-background/45 p-3">
                    <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1 text-[10px] text-muted-foreground">
                      {releaseCalendarWeeks.map((week) => (
                        <div key={`release-week-head-${week.index}`} className="px-1 py-1 text-center tabular-nums" title={week.startDate}>
                          {formatWeekShortLabel(week.startDate)}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 space-y-1">
                      {releasePlanStartDate && releasePlanEndDate && (
                        (() => {
                          const calendarStart = releaseCalendarStartDate;
                          const startIndex = Math.max(0, Math.floor(diffDays(calendarStart, releasePlanStartDate) / 7));
                          const endIndex = Math.min(
                            releaseCalendarWeekCount - 1,
                            Math.floor(diffDays(calendarStart, releasePlanEndDate) / 7)
                          );
                          const widthWeeks = Math.max(1, endIndex - startIndex + 1);
                          return (
                            <div className="relative h-6 rounded border border-border/60 bg-background/35">
                              <div
                                className="absolute inset-y-0 rounded border border-primary/40 bg-primary/25"
                                style={{
                                  left: `${(startIndex / releaseCalendarWeekCount) * 100}%`,
                                  width: `${(widthWeeks / releaseCalendarWeekCount) * 100}%`
                                }}
                              />
                              <div
                                className="absolute inset-y-0 flex items-center px-2 text-[11px]"
                                style={{
                                  left: `${(startIndex / releaseCalendarWeekCount) * 100}%`,
                                  width: `${(widthWeeks / releaseCalendarWeekCount) * 100}%`
                                }}
                              >
                                <span className="truncate">{releasePlanProject.title}</span>
                              </div>
                            </div>
                          );
                        })()
                      )}
                      {plannedReleaseRows.length === 0 ? (
                        <div className="rounded border border-dashed border-border/60 p-2 text-xs text-muted-foreground">
                          Пока нет запланированных релизов.
                        </div>
                      ) : (
                        plannedReleaseRows.map((row) => {
                          const calendarStart = releaseCalendarStartDate;
                          const calendarEnd = addDaysToIsoDate(calendarStart, (releaseCalendarWeekCount - 1) * 7);
                          if (compareIsoDates(row.endDate, calendarStart) < 0 || compareIsoDates(row.startDate, calendarEnd) > 0) {
                            return null;
                          }
                          const startIndex = Math.max(0, Math.floor(diffDays(calendarStart, row.startDate) / 7));
                          const endIndex = Math.min(releaseCalendarWeekCount - 1, Math.floor(diffDays(calendarStart, row.endDate) / 7));
                          const widthWeeks = Math.max(1, endIndex - startIndex + 1);
                          const isCurrent = row.projectId === releasePlanProject.projectId;
                          return (
                            <div key={`release-row-${row.projectId}`} className="relative h-6 rounded border border-border/60 bg-background/35">
                              <div
                                className={`absolute inset-y-0 rounded ${
                                  isCurrent ? "bg-primary/45 border border-primary/60" : "bg-slate-400/35 border border-slate-300/40"
                                }`}
                                style={{
                                  left: `${(startIndex / releaseCalendarWeekCount) * 100}%`,
                                  width: `${(widthWeeks / releaseCalendarWeekCount) * 100}%`
                                }}
                              />
                              <div className="absolute inset-0 flex items-center px-2 text-[11px]">
                                <span className="truncate">{row.title}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              ) : releasePlanDialogMode === "extend" ? (
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Текущий период:</span>{" "}
                    {releasePlanProject.releasePlan?.startDate} - {releasePlanProject.releasePlan?.endDate}
                  </div>
                  {releaseWeeksStats.length > 0 && (
                    <details className="rounded-md border border-border/60 bg-background/35 p-2" open>
                      <summary className="cursor-pointer list-none space-y-2">
                        <div className="text-sm font-medium">Статистика релиза по неделям</div>
                        {renderReleaseTotals(releaseWeeksTotals.totalCost, releaseWeeksTotals.totalIncome, releaseWeeksTotals.totalProfit, true)}
                      </summary>
                      <div className="mt-2 space-y-1">
                        {releaseWeeksStats.map((row) => (
                          <div
                            key={`release-history-week-${row.week}`}
                            className="grid grid-cols-[minmax(150px,1.2fr)_minmax(52px,0.5fr)_minmax(110px,0.8fr)_minmax(110px,0.8fr)_minmax(64px,0.5fr)] items-center gap-2 rounded border border-border/50 px-2 py-1 text-xs"
                          >
                            <span
                              className={`inline-flex flex-col leading-tight ${
                                row.status === "past"
                                  ? "text-emerald-300"
                                  : row.status === "current"
                                    ? "text-amber-300"
                                    : "text-muted-foreground"
                              }`}
                            >
                              <span>Неделя {row.week}</span>
                              <span>{row.startDate} - {row.endDate}</span>
                            </span>
                            <span className="inline-flex items-center gap-2 text-muted-foreground">
                              <Film className="size-3.5" aria-label="Сеансы за неделю" />
                              <span>{row.sessions}</span>
                            </span>
                            <span className="inline-flex items-center justify-end gap-1 text-right font-medium tabular-nums">
                              <Building2 className="size-3.5 text-muted-foreground" aria-label="Затраты на сеансы за неделю" />
                              <span>{money(row.sessionCost)}</span>
                            </span>
                            <span className="inline-flex items-center justify-end gap-1 text-right font-medium tabular-nums">
                              <CircleDollarSign className="size-3.5 text-muted-foreground" aria-label="Доход за неделю" />
                              <span>{row.weeklyIncome === null ? "—" : money(row.weeklyIncome)}</span>
                            </span>
                            <span className="inline-flex items-center justify-end gap-1 text-right font-medium">
                              <Users className="size-3.5 text-muted-foreground" aria-label="Заполняемость за неделю" />
                              <span>{row.occupancy === null ? "—" : `${row.occupancy}%`}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              ) : (
                <div className="rounded-md border border-border/60 bg-background/35 p-3 text-sm">
                  <span className="text-muted-foreground">Период проката:</span> {releasePlanStartDate} - {releasePlanEndDate}
                </div>
              )}

              {(releasePlanDialogMode === "extend" || releasePlanDialogStep === "theaters") &&
                releasePlanWeeklyTheaters.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Сеансы по неделям</div>
                  <div className="rounded-md border border-border/60 bg-background/35 p-3 space-y-2">
                    <Label htmlFor="release-distribution-mode">Распределение по неделям</Label>
                    <Select
                      value={releasePlanDistributionMode}
                      onValueChange={(value) => {
                        const nextMode: ReleasePlanDistributionMode = value === "linear" ? "linear" : "manual";
                        setReleasePlanDistributionMode(nextMode);
                        if (nextMode === "linear") {
                          setReleasePlanWeeklyTheaters((current) =>
                            normalizeWeeklySessionsForPlan({
                              distributionMode: "linear",
                              requestedWeeklySessions: current,
                              availableByWeek: releasePlanEditableWeekAvailability
                            })
                          );
                        }
                      }}
                    >
                      <SelectTrigger id="release-distribution-mode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Ручной (каждая неделя отдельно)</SelectItem>
                        <SelectItem value="linear">Линейный (1-я и последняя неделя)</SelectItem>
                      </SelectContent>
                    </Select>
                    {releasePlanDistributionMode === "linear" && (
                      <div className="text-xs text-muted-foreground">
                        Настраиваются только первая и последняя недели периода. Промежуточные недели рассчитываются автоматически.
                      </div>
                    )}
                  </div>
                  {(() => {
                    const editableWeekRows = releasePlanWeeklyTheaters.map((value, index) => {
                      const baseWeekNumber =
                        releasePlanDialogMode === "extend" && releasePlanProject?.releasePlan
                          ? releasePlanProject.releasePlan.weeklyTheaters.length
                          : 0;
                      const displayWeekNumber = baseWeekNumber + index + 1;
                      const weekStart =
                        releasePlanDialogMode === "configure"
                          ? getReleaseWeekStartDate(releasePlanStartDate, index)
                          : addDaysToIsoDate((releasePlanProject?.releasePlan?.endDate ?? ui.topBar.currentDate), 1 + index * 7);
                      const reservedByOthers = getCompetitorReservedSessions(weekStart);
                      const available = Math.max(1, totalWeeklySessionCapacity - reservedByOthers);
                      const selected = clampSessions(value, 1, available);
                      const selectedPercent = (selected / totalWeeklySessionCapacity) * 100;
                      const availablePercent = (available / totalWeeklySessionCapacity) * 100;
                      return {
                        index,
                        displayWeekNumber,
                        reservedByOthers,
                        available,
                        selected,
                        selectedPercent,
                        availablePercent
                      };
                    });
                    const historicalWeekRows =
                      releasePlanDialogMode === "extend" && releasePlanProject?.releasePlan
                        ? releasePlanProject.releasePlan.weeklyTheaters.map((value, index) => {
                            const weekStart = getReleaseWeekStartDate(releasePlanProject.releasePlan?.startDate ?? "", index);
                            const reservedByOthers = getCompetitorReservedSessions(weekStart);
                            const available = Math.max(1, totalWeeklySessionCapacity - reservedByOthers);
                            const selected = clampSessions(value, 1, totalWeeklySessionCapacity);
                            return {
                              index: index * -1 - 1,
                              displayWeekNumber: index + 1,
                              reservedByOthers,
                              available,
                              selected,
                              selectedPercent: (selected / totalWeeklySessionCapacity) * 100,
                              availablePercent: (available / totalWeeklySessionCapacity) * 100
                            };
                          })
                        : [];
                    const weekRows = releasePlanDialogMode === "extend" ? [...historicalWeekRows, ...editableWeekRows] : editableWeekRows;
                    const occupancyPercentByWeek = new Map(
                      releaseWeeksStats
                        .filter((row): row is typeof row & { occupancy: number } => row.status !== "future" && row.occupancy !== null)
                        .map((row) => [row.week, row.occupancy])
                    );
                    const chartWidth = 720;
                    const chartHeight = 240;
                    const paddingTop = 12;
                    const paddingRight = 0;
                    const paddingBottom = 28;
                    const paddingLeft = 0;
                    const plotWidth = chartWidth - paddingLeft - paddingRight;
                    const plotHeight = chartHeight - paddingTop - paddingBottom;
                    const baseLineY = paddingTop + plotHeight;
                    const chartPoints = weekRows.map((row, index) => {
                      const x =
                        weekRows.length === 1
                          ? paddingLeft + plotWidth / 2
                          : paddingLeft + (index / (weekRows.length - 1)) * plotWidth;
                      const y = paddingTop + (1 - row.selected / totalWeeklySessionCapacity) * plotHeight;
                      const occupancyPercent = occupancyPercentByWeek.get(row.displayWeekNumber);
                      const occupancyValue =
                        occupancyPercent === undefined ? null : clampSessions((row.selected * occupancyPercent) / 100, 0, totalWeeklySessionCapacity);
                      return { ...row, x, y, occupancyPercent, occupancyValue };
                    });
                    const maxSelectedValue = chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => point.selected)) : 0;
                    const maxOccupancyValue =
                      chartPoints.length > 0 ? Math.max(...chartPoints.map((point) => point.occupancyValue ?? 0)) : 0;
                    const chartMaxValue =
                      releasePlanDialogMode === "extend"
                        ? Math.max(10, Math.ceil((Math.max(maxSelectedValue, maxOccupancyValue) * 1.15) / 10) * 10)
                        : totalWeeklySessionCapacity;
                    const yScaleValues = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(chartMaxValue * ratio));
                    const normalizedChartPoints = chartPoints.map((point) => {
                      const y = paddingTop + (1 - Math.min(point.selected, chartMaxValue) / chartMaxValue) * plotHeight;
                      const occupancyY =
                        point.occupancyValue === null
                          ? null
                          : paddingTop + (1 - Math.min(point.occupancyValue, chartMaxValue) / chartMaxValue) * plotHeight;
                      return { ...point, y, occupancyY };
                    });
                    const buildAreaPath = (points: Array<{ x: number; y: number }>) =>
                      points.length === 0
                        ? ""
                        : [
                            `M ${points[0].x} ${baseLineY}`,
                            ...points.map((point, index) => `${index === 0 ? "L" : "L"} ${point.x} ${point.y}`),
                            `L ${points[points.length - 1].x} ${baseLineY}`,
                            "Z"
                          ].join(" ");
                    const buildLinePath = (points: Array<{ x: number; y: number }>) =>
                      points.length === 0
                        ? ""
                        : points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
                    const selectedPoints = normalizedChartPoints.map((point) => ({ x: point.x, y: point.y }));
                    const occupancyPoints = normalizedChartPoints
                      .filter((point): point is typeof point & { occupancyY: number } => point.occupancyY !== null)
                      .map((point) => ({ x: point.x, y: point.occupancyY }));
                    const selectedAreaPath = buildAreaPath(selectedPoints);
                    const selectedLinePath = buildLinePath(selectedPoints);
                    const occupancyAreaPath = buildAreaPath(occupancyPoints);
                    const occupancyLinePath = buildLinePath(occupancyPoints);
                    const historicalWeeksCount =
                      releasePlanDialogMode === "extend" && releasePlanProject?.releasePlan
                        ? releasePlanProject.releasePlan.weeklyTheaters.length
                        : 0;
                    const extensionBoundaryX =
                      releasePlanDialogMode === "extend" && historicalWeeksCount > 0 && normalizedChartPoints.length > historicalWeeksCount
                        ? (normalizedChartPoints[historicalWeeksCount - 1].x + normalizedChartPoints[historicalWeeksCount].x) / 2
                        : null;
                    const weeklyIncomeByWeek = new Map(releaseWeeksStats.map((row) => [row.week, row.weeklyIncome]));
                    // Reserved for future marketing integration.
                    const weeklyMarketingCostByWeek = new Map<number, number>();
                    const financePoints = normalizedChartPoints.map((point) => {
                      const weekNumber = point.displayWeekNumber;
                      const rentCost = point.selected * sessionCostPerWeek;
                      const marketingCost = weeklyMarketingCostByWeek.get(weekNumber) ?? 0;
                      const weeklyCost = rentCost + marketingCost;
                      const weeklyIncome = weeklyIncomeByWeek.get(weekNumber) ?? null;
                      return {
                        ...point,
                        weeklyIncome,
                        weeklyCost
                      };
                    });
                    const maxFinanceIncome = financePoints.length > 0 ? Math.max(...financePoints.map((point) => point.weeklyIncome ?? 0)) : 0;
                    const maxFinanceCost = financePoints.length > 0 ? Math.max(...financePoints.map((point) => point.weeklyCost)) : 0;
                    const financeMaxValue = Math.max(100, Math.ceil((Math.max(maxFinanceIncome, maxFinanceCost) * 1.12) / 100) * 100);
                    const financeScaleValues = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(financeMaxValue * ratio));
                    const financeIncomePoints = financePoints
                      .filter((point): point is typeof point & { weeklyIncome: number } => point.weeklyIncome !== null)
                      .map((point) => ({
                        x: point.x,
                        y: paddingTop + (1 - Math.min(point.weeklyIncome, financeMaxValue) / financeMaxValue) * plotHeight
                      }));
                    const financeCostPoints = financePoints.map((point) => ({
                      x: point.x,
                      y: paddingTop + (1 - Math.min(point.weeklyCost, financeMaxValue) / financeMaxValue) * plotHeight
                    }));
                    const financeIncomePath = buildLinePath(financeIncomePoints);
                    const financeCostPath = buildLinePath(financeCostPoints);
                    return (
                      <>
                        <details className="rounded-md border border-border/60 bg-background/35 p-3" open>
                          <summary className="mb-2 cursor-pointer list-none text-sm font-medium">Графики</summary>
                          <div className={releasePlanDialogMode === "extend" ? "grid gap-2 xl:grid-cols-2" : ""}>
                          <div className="rounded-md border border-border/60 bg-background/35 p-3">
                            <div className="text-xs text-muted-foreground mb-2">
                              {releasePlanDialogMode === "extend"
                                ? "Наложение: выбранные сеансы и фактическая посещаемость"
                                : "Выбранные сеансы (верхняя шкала) по неделям"}
                            </div>
                            {releasePlanDialogMode === "extend" && (
                              <div className="mb-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <span className="inline-block size-2 rounded-full bg-primary" />
                                  Сеансы (шт.)
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="inline-block size-2 rounded-full bg-emerald-400" />
                                  Посещаемость (шт.)
                                </span>
                              </div>
                            )}
                            <svg
                              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                              className="h-44 w-full"
                              preserveAspectRatio="none"
                              role="img"
                              aria-label="График выбранных сеансов по неделям"
                            >
                              {yScaleValues.map((value) => {
                                const y = paddingTop + (1 - value / chartMaxValue) * plotHeight;
                                return (
                                  <g key={`release-area-y-grid-${value}`}>
                                    <line x1={paddingLeft} y1={y} x2={chartWidth - paddingRight} y2={y} stroke="currentColor" opacity="0.18" />
                                    <text x={4} y={y + 3} textAnchor="start" className="fill-muted-foreground text-[9px]">
                                      {value}
                                    </text>
                                  </g>
                                );
                              })}

                              {normalizedChartPoints.length > 0 && (
                                <>
                                  <path d={selectedAreaPath} className="fill-primary/25" />
                                  <path d={selectedLinePath} className="stroke-primary fill-none" strokeWidth="1.8" />
                                  {normalizedChartPoints.map((point) => (
                                    <circle
                                      key={`release-area-point-${point.index}`}
                                      cx={point.x}
                                      cy={point.y}
                                      r="2.6"
                                      className="fill-primary"
                                    />
                                  ))}
                                  {releasePlanDialogMode === "extend" && occupancyPoints.length > 0 && (
                                    <>
                                      <path d={occupancyAreaPath} className="fill-emerald-500/20" />
                                      <path d={occupancyLinePath} className="stroke-emerald-400 fill-none" strokeWidth="1.8" />
                                      {normalizedChartPoints
                                        .filter((point): point is typeof point & { occupancyY: number } => point.occupancyY !== null)
                                        .map((point) => (
                                          <circle
                                            key={`release-occupancy-point-${point.index}`}
                                            cx={point.x}
                                            cy={point.occupancyY}
                                            r="2.2"
                                            className={point.displayWeekNumber === releaseWeeksStats.find((row) => row.status === "current")?.week ? "fill-amber-300" : "fill-emerald-400"}
                                          />
                                        ))}
                                    </>
                                  )}
                                </>
                              )}
                              {extensionBoundaryX !== null && (
                                <line
                                  x1={extensionBoundaryX}
                                  y1={paddingTop}
                                  x2={extensionBoundaryX}
                                  y2={baseLineY}
                                  stroke="currentColor"
                                  opacity="0.4"
                                  strokeDasharray="3 3"
                                />
                              )}

                              {normalizedChartPoints.map((point) => (
                                <text
                                  key={`release-area-week-label-${point.index}`}
                                  x={point.x}
                                  y={chartHeight - 6}
                                  textAnchor="middle"
                                  className="fill-muted-foreground text-[9px]"
                                >
                                  {point.displayWeekNumber}
                                </text>
                              ))}
                            </svg>
                          </div>
                          {releasePlanDialogMode === "extend" && (
                            <div className="rounded-md border border-border/60 bg-background/35 p-3">
                              <div className="text-xs text-muted-foreground mb-2">
                                Доход и затраты по неделям (сеансы + маркетинг)
                              </div>
                              <div className="mb-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <span className="inline-block size-2 rounded-full bg-amber-300" />
                                  Доход за неделю
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="inline-block size-2 rounded-full bg-rose-400" />
                                  Затраты за неделю
                                </span>
                              </div>
                              <svg
                                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                                className="h-44 w-full"
                                preserveAspectRatio="none"
                                role="img"
                                aria-label="График дохода по неделям и накопленных затрат"
                              >
                                {financeScaleValues.map((value) => {
                                  const y = paddingTop + (1 - value / financeMaxValue) * plotHeight;
                                  return (
                                    <g key={`release-finance-y-grid-${value}`}>
                                      <line x1={paddingLeft} y1={y} x2={chartWidth - paddingRight} y2={y} stroke="currentColor" opacity="0.18" />
                                      <text x={4} y={y + 3} textAnchor="start" className="fill-muted-foreground text-[9px]">
                                        {value}
                                      </text>
                                    </g>
                                  );
                                })}
                                {financeCostPoints.length > 0 && (
                                  <>
                                    <path d={financeCostPath} className="stroke-rose-400 fill-none" strokeWidth="1.8" />
                                    {financeCostPoints.map((point, index) => (
                                      <circle key={`release-finance-cost-point-${index}`} cx={point.x} cy={point.y} r="2.2" className="fill-rose-400" />
                                    ))}
                                  </>
                                )}
                                {financeIncomePoints.length > 0 && (
                                  <>
                                    <path d={financeIncomePath} className="stroke-amber-300 fill-none" strokeWidth="1.8" />
                                    {financeIncomePoints.map((point, index) => (
                                      <circle key={`release-finance-income-point-${index}`} cx={point.x} cy={point.y} r="2.2" className="fill-amber-300" />
                                    ))}
                                  </>
                                )}
                                {extensionBoundaryX !== null && (
                                  <line
                                    x1={extensionBoundaryX}
                                    y1={paddingTop}
                                    x2={extensionBoundaryX}
                                    y2={baseLineY}
                                    stroke="currentColor"
                                    opacity="0.4"
                                    strokeDasharray="3 3"
                                  />
                                )}
                                {financePoints.map((point) => (
                                  <text
                                    key={`release-finance-week-label-${point.index}`}
                                    x={point.x}
                                    y={chartHeight - 6}
                                    textAnchor="middle"
                                    className="fill-muted-foreground text-[9px]"
                                  >
                                    {point.displayWeekNumber}
                                  </text>
                                ))}
                              </svg>
                            </div>
                          )}
                          </div>
                        </details>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {editableWeekRows.map((row) => (
                            <div key={`release-week-${row.index}`} className="space-y-1">
                              {(() => {
                                const isAutoWeek =
                                  releasePlanDistributionMode === "linear" &&
                                  editableWeekRows.length > 1 &&
                                  row.index > 0 &&
                                  row.index < editableWeekRows.length - 1;
                                const weekLabel = `Неделя ${row.displayWeekNumber}${isAutoWeek ? " (авто)" : ""}`;
                                return (
                                  <>
                                    <Label>{weekLabel}</Label>
                                    <div className="relative h-8">
                                      <div
                                        className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 rounded-full border border-border/70"
                                        style={{
                                          background: `linear-gradient(90deg, rgba(241,245,249,.95) ${row.selectedPercent}%, rgba(100,116,139,.45) ${row.selectedPercent}%, rgba(100,116,139,.45) ${row.availablePercent}%, rgba(239,68,68,.7) ${row.availablePercent}%)`
                                        }}
                                        aria-hidden
                                      />
                                      <input
                                        type="range"
                                        min={1}
                                        max={totalWeeklySessionCapacity}
                                        value={row.selected}
                                        disabled={isAutoWeek}
                                        onChange={(event) => {
                                          if (isAutoWeek) {
                                            return;
                                          }
                                          const requested = Number(event.target.value);
                                          setReleasePlanWeeklyTheaters((current) => {
                                            const next = [...current];
                                            next[row.index] = clampSessions(requested, 1, row.available);
                                            if (releasePlanDistributionMode !== "linear") {
                                              return next;
                                            }
                                            return normalizeWeeklySessionsForPlan({
                                              distributionMode: "linear",
                                              requestedWeeklySessions: next,
                                              availableByWeek: editableWeekRows.map((item) => item.available)
                                            });
                                          });
                                        }}
                                        className="absolute inset-0 w-full appearance-none bg-transparent accent-primary disabled:cursor-not-allowed disabled:opacity-60"
                                      />
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      Выбрано: {row.selected} из {totalWeeklySessionCapacity} • Недоступно (занято рынком):{" "}
                                      {row.reservedByOthers}
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeReleasePlanDialog}>
              Закрыть
            </Button>
            {releasePlanDialogMode === "configure" && releasePlanDialogStep === "period" && (
              <Button
                type="button"
                onClick={() => {
                  setReleasePlanWeeklyTheaters((current) => syncReleasePlanWeeks(releasePlanStartDate, releasePlanEndDate, current));
                  setReleasePlanDialogStep("theaters");
                }}
                disabled={
                  !releasePlanProject ||
                  !releasePlanStartDate ||
                  !releasePlanEndDate ||
                  compareIsoDates(releasePlanStartDate, releasePlanEndDate) > 0
                }
              >
                Далее
              </Button>
            )}
            {releasePlanDialogMode === "configure" && releasePlanDialogStep === "theaters" && (
              <>
                <Button type="button" variant="outline" onClick={() => setReleasePlanDialogStep("period")}>
                  Назад
                </Button>
                <Button type="button" onClick={saveReleasePlan} disabled={!releasePlanProject}>
                  Сохранить
                </Button>
              </>
            )}
            {releasePlanDialogMode === "extend" && (
              <Button type="button" onClick={saveReleasePlan} disabled={!releasePlanProject}>
                Сохранить
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={releaseResultsDialogProjectId !== null} onOpenChange={(open) => !open && setReleaseResultsDialogProjectId(null)}>
        <DialogContent className="max-w-[min(1160px,96vw)] overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>Результаты проката</DialogTitle>
            <DialogDescription>
              {releaseResultsDialogProject
                ? `Проект: ${releaseResultsDialogProject.title}`
                : "Просмотр результатов проката по неделям."}
            </DialogDescription>
          </DialogHeader>
          {releaseResultsDialogProject?.releasePlan
            ? renderReleaseResultsReadOnly(releaseResultsWeeksStats, {
                startDate: releaseResultsDialogProject.releasePlan.startDate,
                endDate: releaseResultsDialogProject.releasePlan.endDate
              })
            : (
              <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
                Нет данных проката.
              </div>
            )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReleaseResultsDialogProjectId(null)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={releaseStartPromptProjectId !== null} onOpenChange={(open) => !open && setReleaseStartPromptProjectId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Старт проката</DialogTitle>
            <DialogDescription>
              {releaseStartPromptProjectId
                ? "Проект завершил постпродакшн и готов к запуску проката. Настройте период и сеансы, когда будете готовы."
                : "Настройте старт проката для проекта."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReleaseStartPromptProjectId(null)}>
              Отложить
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!releaseStartPromptProjectId) return;
                setReleaseStartPromptProjectId(null);
                openConfigureReleaseDialog(releaseStartPromptProjectId);
              }}
            >
              Настроить старт проката
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={releaseDecisionProjectId !== null} onOpenChange={() => {}}>
        <DialogContent
          className="max-w-[min(1160px,96vw)] overflow-x-hidden [&>button]:hidden"
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Прокат завершён</DialogTitle>
            <DialogDescription>
              {releaseDecisionProject
                ? `Фильм "${releaseDecisionProject.title}" завершил текущий период проката. Выберите следующее действие.`
                : "Выберите следующее действие для завершившегося проката."}
            </DialogDescription>
          </DialogHeader>
          {releaseDecisionProject?.releasePlan
            ? renderReleaseResultsReadOnly(releaseDecisionWeeksStats, {
                startDate: releaseDecisionProject.releasePlan.startDate,
                endDate: releaseDecisionProject.releasePlan.endDate
              })
            : (
              <div className="rounded-md border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
                Нет данных проката.
              </div>
            )}
          <DialogFooter>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (!releaseDecisionProjectId) return;
                archiveProject(releaseDecisionProjectId);
                setReleaseDecisionProjectId(null);
              }}
            >
              Закончить прокат
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!releaseDecisionProjectId) return;
                setReleaseDecisionProjectId(null);
                openExtendReleaseDialog(releaseDecisionProjectId);
              }}
            >
              Продлить прокат
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {ui.modals.hireManagerOpen && <ManagerAssignmentDialog key={selectedDepartment.departmentId} ui={ui} departmentId={selectedDepartment.departmentId} open onOpenChange={open => setModalOpen('hireManagerOpen', open)}/>}

    </div>
  );
}
