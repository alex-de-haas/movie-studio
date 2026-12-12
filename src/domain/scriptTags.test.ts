import { describe, expect, test } from "vitest";
import {
  generateScriptScenePlan,
  generateScriptTagsByGenreAndWriterLevel,
  getScriptTagCatalog,
  getScriptTagSceneContributionCount,
  hasRequiredStoryCore,
  hasTagInEachAct,
  loadScriptTagCatalogResourceFromStorage,
  resetScriptTagCatalogResource
} from "./scriptTags";
import type { ScriptDraft } from "./uiTypes";

const createScriptDraft = (overrides: Partial<ScriptDraft> = {}): ScriptDraft => ({
  scriptId: "s_test",
  title: "Test Script",
  status: "ready",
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
  boxOfficePotentialBase: 60,
  artisticValueBase: 60,
  boxOfficePotentialForecast: 60,
  artisticValueForecast: 60,
  writeCost: 20_000,
  writeDaysTotal: 10,
  writeDaysLeft: 0,
  mvpNarrative: {
    ideas: [],
    themes: [],
    plotBeats: [],
    structureActs: ["act1", "act2", "act3"],
    conflict: { external: 50, internal: 50 },
    scenes: { goalClarity: 50, tension: 50, change: 50 },
    dialogue: { characterReveal: 50, plotDrive: 50, subtext: 50 },
    visual: { action: 50, cinematic: 50 },
    qualityScore: 50
  },
  ...overrides
});

describe("generateScriptScenePlan", () => {
  test("includes base structure scenes and required-core tag scenes", () => {
    const script = createScriptDraft();
    const scenePlan = generateScriptScenePlan(script);

    expect(scenePlan.length).toBeGreaterThan(4);
    expect(scenePlan.slice(0, 4).every((scene) => (scene.sourceTags ?? []).length === 0)).toBe(true);
    expect(scenePlan.some((scene) => (scene.sourceTags ?? []).includes("blackmail"))).toBe(true);
    expect(scenePlan.some((scene) => (scene.sourceTags ?? []).includes("ambiguous_verdict"))).toBe(true);
  });

  test("works without antagonist when key conflict is set in core", () => {
    const script = createScriptDraft({
      requiredTags: {
        protagonist: "working_person",
        antagonist: "",
        coreConflict: "blackmail",
        setting: "small_town",
        finale: "public_reconciliation"
      },
      optionalTags: ["mentor"],
      optionalTagsByAct: {
        act1: ["mentor"],
        act2: [],
        act3: []
      }
    });

    const scenePlan = generateScriptScenePlan(script);
    const coreConflictScene = scenePlan.find((scene) => (scene.sourceTags ?? []).includes("blackmail"));
    const finaleScene = scenePlan.find((scene) => (scene.sourceTags ?? []).includes("public_reconciliation"));

    expect(scenePlan.length).toBeGreaterThan(4);
    expect(coreConflictScene?.act).toBe("act2");
    expect(finaleScene?.act).toBe("act3");
  });

  test("returns scene contribution count for tag cards", () => {
    expect(getScriptTagSceneContributionCount("blackmail")).toBe(1);
    expect(getScriptTagSceneContributionCount("unknown_tag")).toBe(0);
  });

  test("stores allowed location options for scene selection", () => {
    const script = createScriptDraft({
      optionalTags: ["train_heist"],
      optionalTagsByAct: {
        act1: [],
        act2: ["train_heist"],
        act3: []
      }
    });

    const scenePlan = generateScriptScenePlan(script);
    const trainHeistScene = scenePlan.find((scene) => (scene.sourceTags ?? []).includes("train_heist"));

    expect(trainHeistScene?.allowedLocationTypes).toEqual(["outdoor"]);
  });
});

describe("generateScriptTagsByGenreAndWriterLevel", () => {
  const fixedRng = () => 0.42;

  test("builds a structurally valid draft with required story core", () => {
    const generated = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 4,
      rng: fixedRng
    });

    expect(hasRequiredStoryCore(generated.requiredTags)).toBe(true);
    expect(generated.requiredTags.finale).toBeTruthy();
  });

  test("high level writer gets at least as good estimated potential as low level", () => {
    const lowLevelDraft = generateScriptTagsByGenreAndWriterLevel({
      genre: "Drama",
      writerLevel: 1,
      rng: fixedRng
    });
    const highLevelDraft = generateScriptTagsByGenreAndWriterLevel({
      genre: "Drama",
      writerLevel: 9,
      rng: fixedRng
    });

    expect(highLevelDraft.score.scriptPotential).toBeGreaterThanOrEqual(lowLevelDraft.score.scriptPotential);
  });

  test("uses +1 total tag limit for each integer writer level with minimum 5 and maximum 15", () => {
    const level09 = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 0.9,
      rng: fixedRng
    });
    const level10 = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 1.0,
      rng: fixedRng
    });
    const level99 = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 9.9,
      rng: fixedRng
    });
    const level10max = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 10,
      rng: fixedRng
    });

    expect(level09.tagLimit).toBe(5);
    expect(level10.tagLimit).toBe(6);
    expect(level99.tagLimit).toBe(14);
    expect(level10max.tagLimit).toBe(15);
  });

  test("changes generated set when rng sequence changes", () => {
    let low = 0;
    let high = 0;
    const lowRng = () => {
      low += 1;
      return (low % 4) * 0.2;
    };
    const highRng = () => {
      high += 1;
      return 0.95 - (high % 4) * 0.1;
    };
    const left = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 6,
      rng: lowRng
    });
    const right = generateScriptTagsByGenreAndWriterLevel({
      genre: "Noir",
      writerLevel: 6,
      rng: highRng
    });
    const leftFingerprint = [
      left.requiredTags.protagonist,
      left.requiredTags.antagonist,
      left.requiredTags.coreConflict,
      left.requiredTags.setting,
      left.requiredTags.finale,
      ...left.optionalTags
    ].join("|");
    const rightFingerprint = [
      right.requiredTags.protagonist,
      right.requiredTags.antagonist,
      right.requiredTags.coreConflict,
      right.requiredTags.setting,
      right.requiredTags.finale,
      ...right.optionalTags
    ].join("|");
    expect(leftFingerprint).not.toBe(rightFingerprint);
  });
});

describe("helpers", () => {
  test("hasTagInEachAct checks act coverage", () => {
    expect(hasTagInEachAct({ act1: ["a"], act2: ["b"], act3: ["c"] })).toBe(true);
    expect(hasTagInEachAct({ act1: ["a"], act2: [], act3: ["c"] })).toBe(false);
  });

  test("hasRequiredStoryCore requires finale and opposition source", () => {
    expect(
      hasRequiredStoryCore({
        protagonist: "detective",
        antagonist: "",
        coreConflict: "",
        setting: "rainy_city",
        finale: "ambiguous_verdict"
      })
    ).toBe(false);
    expect(
      hasRequiredStoryCore({
        protagonist: "detective",
        antagonist: "politician",
        coreConflict: "",
        setting: "rainy_city",
        finale: "ambiguous_verdict"
      })
    ).toBe(true);
  });
});

describe("loadScriptTagCatalogResourceFromStorage", () => {
  test("merges stored overrides with latest default catalog", () => {
    resetScriptTagCatalogResource();
    const originalWindow = (globalThis as { window?: unknown }).window;
    const storage = new Map<string, string>();
    const localStorageMock = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      }
    };
    try {
      (globalThis as { window?: unknown }).window = { localStorage: localStorageMock };
      storage.set(
        "movie_studio_script_tag_catalog_v1",
        JSON.stringify({
          detective: {
            label: "Детектив (оверрайд)",
            tagType: "PROTAGONIST",
            description: "Пользовательская версия"
          }
        })
      );

      const loaded = loadScriptTagCatalogResourceFromStorage();
      const catalog = getScriptTagCatalog();
      const detective = catalog.find((tag) => tag.id === "detective");
      const hasNewTag = catalog.some((tag) => tag.id === "war_correspondent");

      expect(loaded).toBe(true);
      expect(detective?.label).toBe("Детектив (оверрайд)");
      expect(hasNewTag).toBe(true);
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = originalWindow;
      }
      resetScriptTagCatalogResource();
    }
  });
});
