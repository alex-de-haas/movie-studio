import type { ScriptWritingCosts } from './scriptWritingCosts';
import type { CardRarity } from './cardRarity';
import type { PreparationDraft } from './preparation';
import type { AutomaticWritingAssignment } from './automaticWriting';
import type { WritingDeskDraft } from './writingDesk';
export type TimeSpeed = 0 | 1 | 2 | 3;
export type UiTheme = "default" | "blue" | "green" | "orange" | "red" | "rose" | "violet" | "yellow";

export type DepartmentId =
  | "script"
  | "preprod"
  | "prod"
  | "post"
  | "release"
  | "pavilion";

export type ScriptStatus = "in_progress" | "ready" | "purchased";
export type ScriptAgeRating = "G" | "PG" | "PG-13" | "R" | "NC-17";

export type ProjectStageUi = "script" | "preprod" | "prod" | "post" | "release";

export type LocationType = "outdoor" | "pavilion" | "vfx";
export type ShootLocationType = Extract<LocationType, "outdoor" | "pavilion">;
export type PersonGender = "male" | "female";
export type ScriptAct = "act1" | "act2" | "act3";
export type EmployeeTraitId = "gifted" | "slow_learner" | "visionary";
export type EmployeeTraitTier = "bronze" | "silver" | "gold";

export interface EmployeeTraitRef {
  id: EmployeeTraitId;
  tier: EmployeeTraitTier;
}

export interface TopBarMetrics {
  currentDate: string;
  balance: number;
  reputation: number;
  influence: number;
  timeSpeed: TimeSpeed;
}

export interface DepartmentKpi {
  efficiency: number;
  upkeepCostPerDay: number;
}

export interface DepartmentAction {
  id: string;
  label: string;
  enabled: boolean;
}

export interface StaffRef {
  contractYears?: 1 | 2 | 3 | 4 | 5;
  contractEndsOn?: string;
  rarity?: CardRarity;
  id: string;
  name: string;
  role: string;
  gender: PersonGender;
  birthDate: string;
  age: number;
  level: number;
  experience?: number;
  experienceToNextLevel?: number;
  traits?: EmployeeTraitRef[];
  dailyCost: number;
}

export interface ManagerProfile {
  rarity?: CardRarity;
  id: string;
  name: string;
  role: string;
  gender: PersonGender;
  birthDate: string;
  age: number;
  level: number;
  experience?: number;
  experienceToNextLevel?: number;
  dailyCost: number;
  contractYears: 1 | 2 | 3 | 4 | 5;
  contractEndsOn?: string;
  traits?: EmployeeTraitRef[];
}

export interface DepartmentViewModel {
  built?: boolean;
  departmentId: DepartmentId;
  name: string;
  managerId: string | null;
  kpi: DepartmentKpi;
  actions: DepartmentAction[];
  staff: StaffRef[];
}

export interface ScriptTags {
  protagonist: string;
  antagonist: string;
  coreConflict: string;
  setting: string;
  finale: string;
}

export interface ScriptDraft {
  scriptWritingCosts?: ScriptWritingCosts;
  scriptOrigin?: 'manual' | 'automatic' | 'purchased';
  scriptId: string;
  title: string;
  status: ScriptStatus;
  scriptWriterId: string | null;
  scriptAuthorId?: string | null;
  genre: string;
  ageRating: ScriptAgeRating;
  requiredTags: ScriptTags;
  optionalTags: string[];
  optionalTagsByAct: Record<ScriptAct, string[]>;
  boxOfficePotentialBase: number;
  artisticValueBase: number;
  boxOfficePotentialForecast: number;
  artisticValueForecast: number;
  writeCost: number;
  writeDaysTotal: number;
  writeDaysLeft: number;
  mvpNarrative: {
    ideas: string[];
    themes: string[];
    plotBeats: string[];
    structureActs: Array<"act1" | "act2" | "act3">;
    conflict: {
      external: number;
      internal: number;
    };
    scenes: {
      goalClarity: number;
      tension: number;
      change: number;
    };
    dialogue: {
      characterReveal: number;
      plotDrive: number;
      subtext: number;
    };
    visual: {
      action: number;
      cinematic: number;
    };
    qualityScore: number;
  };
}

export interface TeamAssignment {
  producerId?: string;
  directorId?: string;
  dopId?: string;
  editorId?: string;
  composerId?: string;
  castIds: string[];
}

export interface SceneLocationPlan {
  /** Undefined preserves legacy type-only plans; null is an explicitly empty card slot. */
  locationCardId?: string | null;
  sceneId: string;
  title?: string;
  act?: ScriptAct;
  sourceTags?: string[];
  locationType: ShootLocationType;
  allowedLocationTypes: ShootLocationType[];
}

export interface ReleasePlan {
  startDate: string;
  endDate: string;
  weeklyTheaters: number[];
}

export interface TimelineProject {
  scriptWritingCosts?: ScriptWritingCosts;
  scriptOrigin?: 'manual' | 'automatic' | 'purchased';
  preparationDraft?: PreparationDraft;
  projectId: string;
  scriptId: string;
  title: string;
  scriptStatus?: ScriptStatus;
  scriptWriterId?: string | null;
  scriptAuthorId?: string | null;
  genre?: string;
  ageRating?: ScriptAgeRating;
  requiredTags?: ScriptTags;
  optionalTags?: string[];
  optionalTagsByAct?: Record<ScriptAct, string[]>;
  boxOfficePotentialBase?: number;
  artisticValueBase?: number;
  boxOfficePotentialForecast?: number;
  artisticValueForecast?: number;
  writeCost?: number;
  writeDaysTotal?: number;
  writeDaysLeft?: number;
  mvpNarrative?: ScriptDraft["mvpNarrative"];
  totalSpent: number;
  stageStartSpent: number;
  stageSpentByCompletedStage: Partial<Record<ProjectStageUi, number>>;
  releaseRevenueTotal: number;
  boxOfficePotentialLevel: number;
  artisticValueLevel: number;
  stage: ProjectStageUi;
  progress: number;
  blockingReasons: string[];
  team: TeamAssignment;
  scenePlan: SceneLocationPlan[];
  releasePlan?: ReleasePlan;
}

export interface StageCompletionStaffDelta {
  experienceCurve?: "linear";
  staffId: string;
  name: string;
  role: string;
  gender: PersonGender;
  levelBefore: number;
  levelAfter: number;
  experienceBefore: number;
  experienceAfter: number;
  experienceToNextLevel: number;
}

export interface StageCompletionScoreDelta {
  boxOfficeBefore: number;
  boxOfficeAfter: number;
  artisticBefore: number;
  artisticAfter: number;
}

export interface StageCompletionBudgetDelta {
  before: number;
  spent: number;
  after: number;
}

export interface StageCompletionEvent {
  eventId: string;
  date: string;
  kind: "script_completed" | "project_stage_completed";
  scriptId?: string;
  projectId?: string;
  title: string;
  message: string;
  stageFrom?: ProjectStageUi;
  stageTo?: ProjectStageUi;
  score?: StageCompletionScoreDelta;
  budget?: StageCompletionBudgetDelta;
  staffChanges: StageCompletionStaffDelta[];
}

export interface PavilionOverview {
  pavilionId: string;
  name: string;
  stagesTotal: number;
  stagesBusy: number;
  qualityLevel: number;
  hourlyCost: number;
}

export interface UiModalState {
  writeScriptOpen: boolean;
  buyScriptOpen: boolean;
  readyScriptsOpen: boolean;
  preprodLaunchOpen: boolean;
  hireManagerOpen: boolean;
}

export type AuxiliaryBuildingId = "props" | "research" | "recording" | "music" | "wellbeing";

export interface BuildingConstruction {
  buildingId: DepartmentId | AuxiliaryBuildingId;
  daysRemaining: number;
  totalDays: number;
}

export interface BuildingUpgrade extends BuildingConstruction {
  targetLevel: 2 | 3;
}

export interface StudioUiModel {
  buildingLevels?: Partial<Record<DepartmentId | AuxiliaryBuildingId, number>>;
  buildingUpgrades?: BuildingUpgrade[];
  buildingConstruction?: BuildingConstruction[];
  ownedAuxiliaryBuildings?: AuxiliaryBuildingId[];
  startScenario?: "developer" | "sandbox";
  writingDesk?: WritingDeskDraft;
  /** Legacy single-slot save field; migrated to continuousWriting on load. */
  automaticWriting?: AutomaticWritingAssignment;
  continuousWriting?: AutomaticWritingAssignment[];
  activePreparationProjectId?: string;
  theme: UiTheme;
  topBar: TopBarMetrics;
  selectedDepartmentId: DepartmentId;
  departments: DepartmentViewModel[];
  managers: ManagerProfile[];
  managerMarket: ManagerProfile[];
  timeline: TimelineProject[];
  archivedProjects: TimelineProject[];
  stageCompletionEvents: StageCompletionEvent[];
  pavilion: PavilionOverview;
  modals: UiModalState;
}
