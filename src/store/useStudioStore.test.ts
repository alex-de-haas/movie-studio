import { describe, expect, test } from "vitest";
import { estimateScriptSalePrice } from "../lib/scriptEconomy";
import { useStudioStore } from "./useStudioStore";

const getScripts = () =>
  useStudioStore
    .getState()
    .ui.timeline.filter((project) => project.stage === "script")
    .map((project) => ({
      ...project,
      status: project.scriptStatus,
      boxOfficePotentialBase: project.boxOfficePotentialBase ?? 0,
      artisticValueBase: project.artisticValueBase ?? 0,
      boxOfficePotentialForecast: project.boxOfficePotentialForecast ?? 0,
      artisticValueForecast: project.artisticValueForecast ?? 0,
      writeCost: project.writeCost ?? 0,
      writeDaysTotal: project.writeDaysTotal ?? 0,
      writeDaysLeft: project.writeDaysLeft ?? 0
    }));

describe("useStudioStore", () => {
  test("does not create script without required tags", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "Broken Draft",
      genre: "Noir",
      requiredTags: {
        protagonist: "",
        antagonist: "villain",
        coreConflict: "blackmail",
        setting: "city",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: [], act2: [], act3: [] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount);
  });

  test("does not create script without title", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "   ",
      genre: "Noir",
      requiredTags: {
        protagonist: "hero",
        antagonist: "villain",
        coreConflict: "blackmail",
        setting: "city",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: [], act2: [], act3: [] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount);
  });

  test("creates script when core is valid even if some acts have no optional tags", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "Act Gap",
      genre: "Noir",
      requiredTags: {
        protagonist: "hero",
        antagonist: "villain",
        coreConflict: "blackmail",
        setting: "city",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: ["mentor"], act2: ["heist"], act3: [] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount + 1);
  });

  test("does not create script without required finale in core", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "No Finale",
      genre: "Noir",
      requiredTags: {
        protagonist: "hero",
        antagonist: "villain",
        coreConflict: "blackmail",
        setting: "city",
        finale: ""
      },
      optionalTagsByAct: { act1: ["mentor"], act2: ["heist"], act3: ["legacy"] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount);
  });

  test("creates script without antagonist when key conflict is set in core", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "Against The Storm",
      genre: "Drama",
      requiredTags: {
        protagonist: "working_person",
        antagonist: "",
        coreConflict: "blackmail",
        setting: "small_town",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: ["mentor"], act2: ["blackmail"], act3: ["public_reconciliation"] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount + 1);
  });

  test("does not create script without antagonist and without key conflict in core", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = getScripts().length;

    state.createScript({
      title: "Quiet Memories",
      genre: "Drama",
      requiredTags: {
        protagonist: "working_person",
        antagonist: "",
        coreConflict: "",
        setting: "small_town",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: ["mentor"], act2: ["legacy"], act3: ["public_reconciliation"] }
    });

    const afterCount = getScripts().length;
    expect(afterCount).toBe(beforeCount);
  });

  test("createScript auto-assigns preselected writer when available", () => {
    const state = useStudioStore.getState();
    state.reset();

    state.createScript({
      title: "Auto Assigned Writer",
      genre: "Noir",
      requiredTags: {
        protagonist: "detective",
        antagonist: "politician",
        coreConflict: "blackmail",
        setting: "rainy_city",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: {
        act1: ["legacy"],
        act2: ["blackmail"],
        act3: []
      },
      preselectedWriterId: "w_01"
    });

    const createdScript = getScripts().find((script) => script.title === "Auto Assigned Writer");
    expect(createdScript?.scriptWriterId).toBe("w_01");
  });

  test("createScript does not auto-assign busy preselected writer", () => {
    const state = useStudioStore.getState();
    state.reset();

    const existingInProgress = getScripts().find((script) => script.status === "in_progress");
    expect(existingInProgress).toBeTruthy();
    if (!existingInProgress) {
      return;
    }
    state.assignScriptWriter({ scriptId: existingInProgress.scriptId, writerId: "w_01" });

    state.createScript({
      title: "Busy Preselected Writer",
      genre: "Noir",
      requiredTags: {
        protagonist: "detective",
        antagonist: "politician",
        coreConflict: "blackmail",
        setting: "rainy_city",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: {
        act1: ["legacy"],
        act2: ["blackmail"],
        act3: []
      },
      preselectedWriterId: "w_01"
    });

    const createdScript = getScripts().find((script) => script.title === "Busy Preselected Writer");
    expect(createdScript?.scriptWriterId).toBeNull();
  });

  test("creates preprod project with required crew", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.filter((project) => project.stage === "script")
      }
    }));
    const beforeCount = useStudioStore.getState().ui.timeline.length;
    const sourceScript = getScripts().find((script) => script.scriptId === "s_102");
    expect(sourceScript).toBeTruthy();
    if (!sourceScript) {
      return;
    }

    state.launchProject({
      scriptId: "s_102",
      producerId: "pr_01",
      directorId: "dr_01",
      dopId: "dp_01",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });

    const afterCount = useStudioStore.getState().ui.timeline.length;
    expect(afterCount).toBe(beforeCount);
    const createdProject = useStudioStore
      .getState()
      .ui.timeline.find((project) => project.scriptId === "s_102" && project.stage === "preprod");
    expect(createdProject).toBeTruthy();
    if (!createdProject) {
      return;
    }
    expect(createdProject.title).toBe(sourceScript.title);
  });

  test("launching ready script includes its write cost in initial project spending", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.filter((project) => project.stage === "script")
      }
    }));
    const initialScriptCost = 18_500;
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.stage === "script" && project.scriptId === "s_102"
            ? {
                ...project,
                scriptStatus: "ready",
                writeCost: initialScriptCost
              }
            : project
        )
      }
    }));

    state.launchProject({
      scriptId: "s_102",
      producerId: "pr_01",
      directorId: "dr_01",
      dopId: "dp_01",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });

    const launchedProject = useStudioStore
      .getState()
      .ui.timeline.find((project) => project.scriptId === "s_102" && project.stage === "preprod");
    expect(launchedProject).toBeTruthy();
    if (!launchedProject) {
      return;
    }
    expect(launchedProject.scriptId).toBe("s_102");
    expect(launchedProject.totalSpent).toBe(initialScriptCost);
    expect(launchedProject.stageStartSpent).toBe(initialScriptCost);
  });

  test("launching purchased script includes purchase price in initial project spending", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.filter((project) => project.stage === "script")
      }
    }));
    const purchasedScript = getScripts().find((script) => script.scriptId === "s_103");
    expect(purchasedScript?.status).toBe("purchased");
    expect(purchasedScript?.writeCost).toBe(31_000);

    state.launchProject({
      scriptId: "s_103",
      producerId: "pr_01",
      directorId: "dr_01",
      dopId: "dp_01",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });

    const launchedProject = useStudioStore
      .getState()
      .ui.timeline.find((project) => project.scriptId === "s_103" && project.stage === "preprod");
    expect(launchedProject).toBeTruthy();
    if (!launchedProject) {
      return;
    }
    expect(launchedProject.scriptId).toBe("s_103");
    expect(launchedProject.totalSpent).toBe(31_000);
    expect(launchedProject.stageStartSpent).toBe(31_000);
  });

  test("project moves to postproduction without post team, but postproduction progress is blocked until assignment", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.filter((project) => project.stage === "script")
      }
    }));

    state.launchProject({
      scriptId: "s_102",
      producerId: "pr_01",
      directorId: "dr_01",
      dopId: "dp_01",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });

    const launchedProject = useStudioStore.getState().ui.timeline[0];
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.projectId === launchedProject.projectId
            ? {
                ...project,
                stage: "prod",
                progress: 0.99,
                blockingReasons: []
              }
            : project
        )
      }
    }));

    state.advanceDay();
    const postProjectWithoutTeam = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect(postProjectWithoutTeam?.stage).toBe("post");
    expect(postProjectWithoutTeam?.progress).toBe(0);
    expect(postProjectWithoutTeam?.team.editorId).toBeUndefined();
    expect(postProjectWithoutTeam?.team.composerId).toBeUndefined();

    state.advanceDay();
    const stalledPostProject = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect(stalledPostProject?.stage).toBe("post");
    expect(stalledPostProject?.progress).toBe(0);
    expect(stalledPostProject?.blockingReasons.some((reason) => reason.includes("постпродакшна"))).toBe(true);

    state.assignPostProductionTeam({
      projectId: launchedProject.projectId,
      editorId: "ed_01",
      composerId: "cp_01"
    });
    const postProjectWithTeam = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect(postProjectWithTeam?.team.editorId).toBe("ed_01");
    expect(postProjectWithTeam?.team.composerId).toBe("cp_01");
    state.advanceDay();
    const movingPostProject = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect((movingPostProject?.progress ?? 0)).toBeGreaterThan(0);
  });

  test("completed stage costs are accumulated in project stage breakdown", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.filter((project) => project.stage === "script")
      }
    }));

    state.launchProject({
      scriptId: "s_102",
      producerId: "pr_01",
      directorId: "dr_01",
      dopId: "dp_01",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });
    const launchedProject = useStudioStore.getState().ui.timeline[0];

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.projectId === launchedProject.projectId
            ? {
                ...project,
                stage: "preprod",
                progress: 0.99,
                blockingReasons: []
              }
            : project
        )
      }
    }));
    state.advanceDay();
    const afterPreprod = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect(afterPreprod?.stage).toBe("prod");
    expect(afterPreprod?.stageSpentByCompletedStage.preprod).toBe(0);

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.projectId === launchedProject.projectId
            ? {
                ...project,
                stage: "prod",
                progress: 0.99,
                blockingReasons: []
              }
            : project
        )
      }
    }));
    state.advanceDay();
    const afterProd = useStudioStore.getState().ui.timeline.find((project) => project.projectId === launchedProject.projectId);
    expect(afterProd?.stage).toBe("post");
    expect(afterProd?.stageSpentByCompletedStage.preprod).toBe(0);
    expect(afterProd?.stageSpentByCompletedStage.prod).toBe(0);
  });

  test("does not launch project if producer or director/operator already busy on other active stages", () => {
    const state = useStudioStore.getState();
    state.reset();
    const beforeCount = useStudioStore.getState().ui.timeline.length;

    state.launchProject({
      scriptId: "s_102",
      producerId: "pr_01",
      directorId: "dr_02",
      dopId: "dp_02",
      castIds: ["a_01"],
      scenePlan: [
        { sceneId: "scene_1", locationType: "outdoor", allowedLocationTypes: ["outdoor"] },
        { sceneId: "scene_2", locationType: "pavilion", allowedLocationTypes: ["pavilion"] }
      ]
    });

    const afterCount = useStudioStore.getState().ui.timeline.length;
    expect(afterCount).toBe(beforeCount);
  });

  test("preprod project waits before moving to production if cast is busy in another production project", () => {
    const state = useStudioStore.getState();
    state.reset();

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.projectId === "p_seed_preprod_1"
            ? {
                ...project,
                progress: 0.99,
                team: {
                  ...project.team,
                  castIds: ["a_01", "a_04"]
                },
                blockingReasons: []
              }
            : project
        )
      }
    }));

    state.advanceDay();
    const preprodProject = useStudioStore.getState().ui.timeline.find((project) => project.projectId === "p_seed_preprod_1");
    expect(preprodProject?.stage).toBe("preprod");
    expect(preprodProject?.blockingReasons.some((reason) => reason.includes("Актерский состав занят"))).toBe(true);
  });

  test("togglePause restores previous speed", () => {
    const state = useStudioStore.getState();
    state.reset();
    state.setTimeSpeed(3);
    state.togglePause();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(0);
    state.togglePause();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(3);
  });

  test("increase and decrease time speed by steps", () => {
    const state = useStudioStore.getState();
    state.reset();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(0);
    state.increaseTimeSpeed();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(1);
    state.increaseTimeSpeed();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(2);
    state.decreaseTimeSpeed();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(1);
    state.decreaseTimeSpeed();
    expect(useStudioStore.getState().ui.topBar.timeSpeed).toBe(0);
  });

  test("firing manager stops department and hiring restores manager", () => {
    const state = useStudioStore.getState();
    state.reset();

    const scriptDepartmentBefore = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script");
    expect(scriptDepartmentBefore?.managerId).toBeTruthy();

    state.fireDepartmentManager("script");
    const scriptDepartmentAfterFire = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script");
    expect(scriptDepartmentAfterFire?.managerId).toBeNull();

    const marketManager = useStudioStore.getState().ui.managerMarket[0];
    state.hireDepartmentManager({ departmentId: "script", managerId: marketManager.id });
    const scriptDepartmentAfterHire = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script");
    expect(scriptDepartmentAfterHire?.managerId).toBe(marketManager.id);
  });

  test("daily expenses include managers payroll", () => {
    const state = useStudioStore.getState();
    state.reset();

    const snapshot = useStudioStore.getState().ui;
    const upkeepCost = snapshot.departments.reduce((sum, department) => sum + department.kpi.upkeepCostPerDay, 0);
    const staffCost = snapshot.departments.reduce(
      (sum, department) => sum + department.staff.reduce((staffSum, member) => staffSum + member.dailyCost, 0),
      0
    );
    const managersCost = snapshot.managers.reduce((sum, manager) => sum + manager.dailyCost, 0);
    const expectedDailyExpenses = upkeepCost + staffCost + managersCost;
    const balanceBefore = snapshot.topBar.balance;

    state.advanceDay();

    const balanceAfter = useStudioStore.getState().ui.topBar.balance;
    expect(balanceAfter).toBe(balanceBefore - expectedDailyExpenses);
  });

  test("configuring release plan does not charge session cost upfront", () => {
    const state = useStudioStore.getState();
    state.reset();

    const snapshot = useStudioStore.getState().ui;
    const seedProject = snapshot.timeline[0];
    expect(seedProject).toBeTruthy();
    if (!seedProject) {
      return;
    }
    const releaseProject = {
      ...seedProject,
      stage: "release" as const,
      releasePlan: undefined,
      blockingReasons: []
    };

    const weeklyTheaters = [40, 22];
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        topBar: {
          ...store.ui.topBar,
          balance: 1_000_000
        },
        timeline: [
          {
            ...releaseProject,
            totalSpent: 200_000,
            stageStartSpent: 200_000,
            releaseRevenueTotal: 0,
            progress: 0,
            blockingReasons: [],
            releasePlan: undefined
          }
        ]
      }
    }));

    state.setProjectReleasePlan({
      projectId: releaseProject.projectId,
      startDate: "1920-01-05",
      endDate: "1920-01-18",
      weeklyTheaters
    });

    const afterConfigure = useStudioStore.getState().ui;
    expect(afterConfigure.timeline[0]?.totalSpent).toBe(200_000);
    expect(afterConfigure.topBar.balance).toBe(1_000_000);
  });

  test("release session rent is charged once at week start and extension does not charge upfront", () => {
    const state = useStudioStore.getState();
    state.reset();

    const snapshot = useStudioStore.getState().ui;
    const seedProject = snapshot.timeline[0];
    expect(seedProject).toBeTruthy();
    if (!seedProject) {
      return;
    }
    const releaseProject = {
      ...seedProject,
      stage: "release" as const,
      releasePlan: {
        startDate: "1920-01-05",
        endDate: "1920-01-18",
        weeklyTheaters: [40, 22]
      },
      blockingReasons: []
    };

    const extensionWeeks = [25, 30];
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        topBar: {
          ...store.ui.topBar,
          balance: 900_000,
          currentDate: "1920-01-18"
        },
        timeline: store.ui.timeline.map((project) =>
          project.projectId === seedProject.projectId
            ? {
                ...releaseProject,
                totalSpent: 150_000,
                stageStartSpent: 150_000,
                releaseRevenueTotal: 0,
                releasePlan: {
                  startDate: "1920-01-05",
                  endDate: "1920-01-18",
                  weeklyTheaters: [40, 22]
                }
              }
            : project
        )
      }
    }));

    state.extendProjectReleasePlan({
      projectId: releaseProject.projectId,
      weeklyTheaters: extensionWeeks
    });

    const afterExtend = useStudioStore.getState().ui;
    const extendedProject = afterExtend.timeline.find((project) => project.projectId === releaseProject.projectId);
    expect(extendedProject?.totalSpent).toBe(150_000);
    expect(afterExtend.topBar.balance).toBe(900_000);

    state.advanceDay();
    const afterNextDay = useStudioStore.getState().ui;
    const projectAfterNextDay = afterNextDay.timeline.find((project) => project.projectId === releaseProject.projectId);
    expect(projectAfterNextDay?.totalSpent).toBe(150_000 + 25 * 50);

    state.advanceDay();
    const afterSecondDay = useStudioStore.getState().ui;
    const projectAfterSecondDay = afterSecondDay.timeline.find((project) => project.projectId === releaseProject.projectId);
    expect(projectAfterSecondDay?.totalSpent).toBe(150_000 + 25 * 50);
  });

  test("age increases on birthday based on hidden birthDate", () => {
    const state = useStudioStore.getState();
    state.reset();

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        topBar: {
          ...store.ui.topBar,
          currentDate: "1920-05-09"
        },
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_01"
                    ? {
                        ...member,
                        birthDate: "1886-05-10",
                        age: 33
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    state.advanceDay();

    const updatedWriter = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_01");
    expect(updatedWriter?.age).toBe(34);
  });

  test("script writing does not progress while script department has no manager", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    const beforeDaysLeft = inProgressScript.writeDaysLeft;
    state.fireDepartmentManager("script");
    state.advanceDay();
    const afterDaysLeft = getScripts().find((script) => script.scriptId === inProgressScript.scriptId)
      ?.writeDaysLeft;
    expect(afterDaysLeft).toBe(beforeDaysLeft);
  });

  test("script writing does not progress while writer is not assigned to script", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: "w_01" });
    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: null });
    const beforeDaysLeft = getScripts().find((script) => script.scriptId === inProgressScript.scriptId)
      ?.writeDaysLeft;
    state.advanceDay();
    const afterDaysLeft = getScripts().find((script) => script.scriptId === inProgressScript.scriptId)
      ?.writeDaysLeft;
    expect(afterDaysLeft).toBe(beforeDaysLeft);
  });

  test("can assign script writer to concrete script", () => {
    const state = useStudioStore.getState();
    state.reset();

    const targetScript = getScripts().find((script) => script.status === "in_progress");
    expect(targetScript).toBeTruthy();
    if (!targetScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: "w_02" });
    const updatedScript = getScripts().find((script) => script.scriptId === targetScript.scriptId);
    expect(updatedScript?.scriptWriterId).toBe("w_02");
  });

  test("assigned writer level scales script estimates by writer factor", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_01"
                    ? { ...member, level: 9 }
                    : member.id === "w_03"
                      ? { ...member, level: 1 }
                      : member
                )
              }
            : department
        )
      }
    }));

    const targetScript = getScripts().find((script) => script.status === "in_progress");
    expect(targetScript).toBeTruthy();
    if (!targetScript) {
      return;
    }

    const baseBoxOfficePotential = targetScript.boxOfficePotentialBase;
    const baseArtisticValue = targetScript.artisticValueBase;
    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: "w_01" });
    const highWriterScript = getScripts().find((script) => script.scriptId === targetScript.scriptId);
    expect((highWriterScript?.boxOfficePotentialForecast ?? 0)).toBeLessThanOrEqual(baseBoxOfficePotential);
    expect((highWriterScript?.artisticValueForecast ?? 0)).toBeLessThanOrEqual(baseArtisticValue);

    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: "w_03" });
    const lowWriterScript = getScripts().find((script) => script.scriptId === targetScript.scriptId);
    expect((lowWriterScript?.boxOfficePotentialForecast ?? 100)).toBeLessThanOrEqual(
      highWriterScript?.boxOfficePotentialForecast ?? 100
    );
    expect((lowWriterScript?.artisticValueForecast ?? 100)).toBeLessThanOrEqual(
      highWriterScript?.artisticValueForecast ?? 100
    );

    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: null });
    const restoredScript = getScripts().find((script) => script.scriptId === targetScript.scriptId);
    expect(restoredScript?.boxOfficePotentialForecast).toBe(baseBoxOfficePotential);
    expect(restoredScript?.artisticValueForecast).toBe(baseArtisticValue);
  });

  test("visionary trait gives extra artistic value bonus", () => {
    const state = useStudioStore.getState();
    state.reset();
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_02"
                    ? {
                        ...member,
                        level: 7
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    const targetScript = getScripts().find((script) => script.status === "in_progress");
    expect(targetScript).toBeTruthy();
    if (!targetScript) {
      return;
    }

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_02"
                    ? {
                        ...member,
                        traits: []
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: "w_02" });
    const artisticWithoutTrait = getScripts().find((script) => script.scriptId === targetScript.scriptId)
      ?.artisticValueForecast;

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_02"
                    ? {
                        ...member,
                        traits: [{ id: "visionary", tier: "silver" }]
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    state.assignScriptWriter({ scriptId: targetScript.scriptId, writerId: "w_02" });
    const artisticWithTrait = getScripts().find((script) => script.scriptId === targetScript.scriptId)
      ?.artisticValueForecast;
    expect(artisticWithTrait).toBeGreaterThan(artisticWithoutTrait ?? 0);
  });

  test("cannot assign same writer to two scripts in progress", () => {
    const state = useStudioStore.getState();
    state.reset();

    state.createScript({
      title: "Second Draft",
      genre: "Noir",
      requiredTags: {
        protagonist: "p",
        antagonist: "a",
        coreConflict: "blackmail",
        setting: "s",
        finale: "ambiguous_verdict"
      },
      optionalTagsByAct: { act1: ["legacy"], act2: ["heist"], act3: [] }
    });

    const inProgress = getScripts().filter((script) => script.status === "in_progress");
    expect(inProgress.length).toBeGreaterThanOrEqual(2);
    const firstScript = inProgress[0];
    const secondScript = inProgress[1];

    state.assignScriptWriter({ scriptId: firstScript.scriptId, writerId: "w_01" });
    state.assignScriptWriter({ scriptId: secondScript.scriptId, writerId: "w_01" });

    const updated = getScripts();
    const firstUpdated = updated.find((script) => script.scriptId === firstScript.scriptId);
    const secondUpdated = updated.find((script) => script.scriptId === secondScript.scriptId);
    expect(firstUpdated?.scriptWriterId).toBe("w_01");
    expect(secondUpdated?.scriptWriterId).toBeNull();
  });

  test("can sell ready script by dual-metric price", () => {
    const state = useStudioStore.getState();
    state.reset();

    const readyScript = getScripts().find((script) => script.status === "ready");
    expect(readyScript).toBeTruthy();
    if (!readyScript) {
      return;
    }

    const balanceBefore = useStudioStore.getState().ui.topBar.balance;
    const expectedSalePrice = estimateScriptSalePrice(
      readyScript.boxOfficePotentialForecast,
      readyScript.artisticValueForecast
    );

    state.sellScript(readyScript.scriptId);

    const soldScript = getScripts().find((script) => script.scriptId === readyScript.scriptId);
    const balanceAfter = useStudioStore.getState().ui.topBar.balance;
    expect(soldScript).toBeUndefined();
    expect(balanceAfter).toBe(balanceBefore + expectedSalePrice);
  });

  test("writer gains experience when assigned script is completed", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: "w_02" });
    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_02"
                    ? {
                        ...member,
                        experience: 10,
                        experienceToNextLevel: 100
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    const writerBefore = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_02");
    expect(writerBefore).toBeTruthy();
    if (!writerBefore) {
      return;
    }

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.stage === "script" && project.scriptId === inProgressScript.scriptId
            ? {
                ...project,
                writeDaysLeft: 1
              }
            : project
        )
      }
    }));

    state.advanceDay();

    const writerAfter = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_02");
    expect(writerAfter?.experience).toBe((writerBefore.experience ?? 0) + 40);
    expect(writerAfter?.level).toBe(writerBefore.level);
    const completedScript = getScripts().find((script) => script.scriptId === inProgressScript.scriptId);
    expect(completedScript?.scriptAuthorId).toBe("w_02");
  });

  test("writer level increases when experience bar is filled", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: "w_03" });

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.stage === "script" && project.scriptId === inProgressScript.scriptId
            ? {
                ...project,
                writeDaysLeft: 1
              }
            : project
        ),
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_03"
                    ? {
                        ...member,
                        experience: 80,
                        experienceToNextLevel: 100
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    const writerBefore = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_03");
    expect(writerBefore).toBeTruthy();
    if (!writerBefore) {
      return;
    }

    state.advanceDay();

    const writerAfter = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_03");
    expect(writerAfter?.level).toBe(Number((writerBefore.level + 0.1).toFixed(1)));
    expect(writerAfter?.experience).toBe(8);
  });

  test("gifted writer gets bonus experience from completed script", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: "w_01" });

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.stage === "script" && project.scriptId === inProgressScript.scriptId
            ? {
                ...project,
                writeDaysLeft: 1
              }
            : project
        ),
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_01"
                    ? {
                        ...member,
                        experience: 0,
                        experienceToNextLevel: 100
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    state.advanceDay();

    const writerAfter = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_01");
    expect(writerAfter?.experience).toBe(54);
  });

  test("slow learner writer gets reduced experience from completed script", () => {
    const state = useStudioStore.getState();
    state.reset();

    const inProgressScript = getScripts().find((script) => script.status === "in_progress");
    expect(inProgressScript).toBeTruthy();
    if (!inProgressScript) {
      return;
    }

    state.assignScriptWriter({ scriptId: inProgressScript.scriptId, writerId: "w_03" });

    useStudioStore.setState((store) => ({
      ...store,
      ui: {
        ...store.ui,
        timeline: store.ui.timeline.map((project) =>
          project.stage === "script" && project.scriptId === inProgressScript.scriptId
            ? {
                ...project,
                writeDaysLeft: 1
              }
            : project
        ),
        departments: store.ui.departments.map((department) =>
          department.departmentId === "script"
            ? {
                ...department,
                staff: department.staff.map((member) =>
                  member.id === "w_03"
                    ? {
                        ...member,
                        experience: 0,
                        experienceToNextLevel: 100
                      }
                    : member
                )
              }
            : department
        )
      }
    }));

    state.advanceDay();

    const writerAfter = useStudioStore
      .getState()
      .ui.departments.find((department) => department.departmentId === "script")
      ?.staff.find((member) => member.id === "w_03");
    expect(writerAfter?.experience).toBe(28);
  });

});
