import type { StudioUiModel } from "./uiTypes";
import { buildScriptMvpNarrativeProfile } from "./scriptTags";
import { buildStudioPersonnelFromMarket } from "./employeeMarket";

const initialDate = "1920-01-01";
const initialPersonnel = buildStudioPersonnelFromMarket(initialDate, "player");

export const initialStudioUiModel: StudioUiModel = {
  theme: "default",
  topBar: {
    currentDate: initialDate,
    balance: 1_240_000,
    reputation: 41,
    influence: 17,
    timeSpeed: 0
  },
  selectedDepartmentId: "script",
  departments: [
    {
      departmentId: "script",
      name: "Сценарный отдел",
      managerId: "m_script_1",
      kpi: {
        efficiency: 63,
        upkeepCostPerDay: 240
      },
      actions: [
        { id: "write-script", label: "Написать сценарий", enabled: true },
        { id: "buy-script", label: "Купить сценарий", enabled: true },
        { id: "open-ready-scripts", label: "Архив сценариев", enabled: true }
      ],
      staff: initialPersonnel.departmentStaffById.script
    },
    {
      departmentId: "preprod",
      name: "Препродакшн",
      managerId: "m_preprod_1",
      kpi: {
        efficiency: 57,
        upkeepCostPerDay: 315
      },
      actions: [{ id: "plan-preprod", label: "Запустить проект", enabled: true }],
      staff: []
    },
    {
      departmentId: "prod",
      name: "Продакшн",
      managerId: "m_prod_1",
      kpi: {
        efficiency: 61,
        upkeepCostPerDay: 480
      },
      actions: [],
      staff: []
    },
    {
      departmentId: "post",
      name: "Постпродакшн",
      managerId: "m_post_1",
      kpi: {
        efficiency: 54,
        upkeepCostPerDay: 355
      },
      actions: [],
      staff: initialPersonnel.departmentStaffById.post
    },
    {
      departmentId: "release",
      name: "Прокат",
      managerId: "m_release_1",
      kpi: {
        efficiency: 49,
        upkeepCostPerDay: 285
      },
      actions: [],
      staff: []
    },
    {
      departmentId: "pavilion",
      name: "Павильон",
      managerId: "m_pavilion_1",
      kpi: {
        efficiency: 68,
        upkeepCostPerDay: 445
      },
      actions: [{ id: "assign-stages", label: "Назначить площадки", enabled: true }],
      staff: []
    }
  ],
  managers: initialPersonnel.managers,
  managerMarket: initialPersonnel.managerMarket,
  timeline: [
    {
      projectId: "p_script_101",
      scriptId: "s_101",
      title: "Night on Harbor Street",
      scriptStatus: "in_progress",
      scriptWriterId: null,
      genre: "Noir",
      ageRating: "PG-13",
      requiredTags: {
        protagonist: "detective",
        antagonist: "politician",
        coreConflict: "blackmail",
        setting: "rainy_city",
        finale: "ambiguous_verdict"
      },
      optionalTags: ["loyal_friend", "double_cross"],
      optionalTagsByAct: {
        act1: ["loyal_friend"],
        act2: ["double_cross"],
        act3: []
      },
      boxOfficePotentialBase: 64,
      artisticValueBase: 61,
      boxOfficePotentialForecast: 64,
      artisticValueForecast: 61,
      writeCost: 24_000,
      writeDaysTotal: 14,
      writeDaysLeft: 13,
      mvpNarrative: buildScriptMvpNarrativeProfile({
        requiredTags: {
          protagonist: "detective",
          antagonist: "politician",
          coreConflict: "blackmail",
          setting: "rainy_city",
          finale: "ambiguous_verdict"
        },
        optionalTags: ["loyal_friend", "double_cross"],
        optionalTagsByAct: {
          act1: ["loyal_friend"],
          act2: ["double_cross"],
          act3: []
        }
      }),
      totalSpent: 24_000,
      stageStartSpent: 24_000,
      stageSpentByCompletedStage: {},
      releaseRevenueTotal: 0,
      boxOfficePotentialLevel: 6.4,
      artisticValueLevel: 6.1,
      stage: "script",
      progress: 1 / 14,
      blockingReasons: [],
      team: {
        castIds: []
      },
      scenePlan: []
    },
    {
      projectId: "p_script_102",
      scriptId: "s_102",
      title: "Golden Echo",
      scriptStatus: "ready",
      scriptWriterId: null,
      genre: "Drama",
      ageRating: "PG",
      requiredTags: {
        protagonist: "working_person",
        antagonist: "politician",
        coreConflict: "",
        setting: "small_town",
        finale: "public_reconciliation"
      },
      optionalTags: ["war_memory", "mentor"],
      optionalTagsByAct: {
        act1: ["mentor"],
        act2: ["war_memory"],
        act3: []
      },
      boxOfficePotentialBase: 68,
      artisticValueBase: 74,
      boxOfficePotentialForecast: 68,
      artisticValueForecast: 74,
      writeCost: 0,
      writeDaysTotal: 0,
      writeDaysLeft: 0,
      mvpNarrative: buildScriptMvpNarrativeProfile({
        requiredTags: {
          protagonist: "working_person",
          antagonist: "politician",
          coreConflict: "",
          setting: "small_town",
          finale: "public_reconciliation"
        },
        optionalTags: ["war_memory", "mentor"],
        optionalTagsByAct: {
          act1: ["mentor"],
          act2: ["war_memory"],
          act3: []
        }
      }),
      totalSpent: 0,
      stageStartSpent: 0,
      stageSpentByCompletedStage: {},
      releaseRevenueTotal: 0,
      boxOfficePotentialLevel: 6.8,
      artisticValueLevel: 7.4,
      stage: "script",
      progress: 1,
      blockingReasons: [],
      team: {
        castIds: []
      },
      scenePlan: []
    },
    {
      projectId: "p_script_103",
      scriptId: "s_103",
      title: "Rogue of Iron Canyon",
      scriptStatus: "purchased",
      scriptWriterId: null,
      genre: "Western",
      ageRating: "PG-13",
      requiredTags: {
        protagonist: "police_officer",
        antagonist: "gangster",
        coreConflict: "",
        setting: "frontier_town",
        finale: "duel_at_dawn"
      },
      optionalTags: ["train_heist", "redemption"],
      optionalTagsByAct: {
        act1: ["redemption"],
        act2: ["train_heist"],
        act3: []
      },
      boxOfficePotentialBase: 69,
      artisticValueBase: 64,
      boxOfficePotentialForecast: 69,
      artisticValueForecast: 64,
      writeCost: 31_000,
      writeDaysTotal: 0,
      writeDaysLeft: 0,
      mvpNarrative: buildScriptMvpNarrativeProfile({
        requiredTags: {
          protagonist: "police_officer",
          antagonist: "gangster",
          coreConflict: "",
          setting: "frontier_town",
          finale: "duel_at_dawn"
        },
        optionalTags: ["train_heist", "redemption"],
        optionalTagsByAct: {
          act1: ["redemption"],
          act2: ["train_heist"],
          act3: []
        }
      }),
      totalSpent: 31_000,
      stageStartSpent: 31_000,
      stageSpentByCompletedStage: {},
      releaseRevenueTotal: 0,
      boxOfficePotentialLevel: 6.9,
      artisticValueLevel: 6.4,
      stage: "script",
      progress: 1,
      blockingReasons: [],
      team: {
        castIds: []
      },
      scenePlan: []
    },
    {
      projectId: "p_seed_preprod_1",
      scriptId: "s_seed_preprod_1",
      title: "Paper Lantern",
      totalSpent: 31_000,
      stageStartSpent: 31_000,
      stageSpentByCompletedStage: {},
      releaseRevenueTotal: 0,
      boxOfficePotentialLevel: 6.4,
      artisticValueLevel: 6.9,
      stage: "preprod",
      progress: 0.04,
      blockingReasons: [],
      team: {
        producerId: "pr_02",
        directorId: "dr_02",
        dopId: "dp_02",
        castIds: ["a_02", "a_04"]
      },
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] },
        { sceneId: "scene_3", locationType: "outdoor", allowedLocationTypes: ["outdoor"] }
      ]
    },
    {
      projectId: "p_seed_prod_1",
      scriptId: "s_seed_prod_1",
      title: "Rustline Oath",
      totalSpent: 58_000,
      stageStartSpent: 58_000,
      stageSpentByCompletedStage: {
        preprod: 58_000
      },
      releaseRevenueTotal: 0,
      boxOfficePotentialLevel: 7.1,
      artisticValueLevel: 6.5,
      stage: "prod",
      progress: 0.03,
      blockingReasons: [],
      team: {
        producerId: "pr_01",
        directorId: "dr_01",
        dopId: "dp_01",
        castIds: ["a_01", "a_03"]
      },
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] },
        { sceneId: "scene_3", locationType: "pavilion", allowedLocationTypes: ["pavilion"] },
        { sceneId: "scene_4", locationType: "outdoor", allowedLocationTypes: ["outdoor"] }
      ]
    }
  ],
  archivedProjects: [],
  stageCompletionEvents: [],
  pavilion: {
    pavilionId: "pv_01",
    name: "Stage Complex A",
    stagesTotal: 4,
    stagesBusy: 1,
    qualityLevel: 2,
    hourlyCost: 280
  },
  modals: {
    writeScriptOpen: false,
    buyScriptOpen: false,
    readyScriptsOpen: false,
    preprodLaunchOpen: false,
    hireManagerOpen: false
  }
};
