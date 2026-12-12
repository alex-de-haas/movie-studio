import { isCardRarity, type CardRarity } from './cardRarity';
import { initialStoryCardRarity } from './storyCardRarity';
import type {
  LocationType,
  PersonGender,
  SceneLocationPlan,
  ScriptAct,
  ScriptAgeRating,
  ScriptDraft,
  ScriptTags,
  ShootLocationType
} from "./uiTypes";
import scriptTagCatalogJson from "./data/script-tag-catalog.json";
import scriptGenrePreferencesJson from "./data/script-genre-preferences.json";
import scriptTagSceneTemplatesJson from "./data/script-tag-scene-templates.json";

export type ScriptTagType = "PROTAGONIST" | "ANTAGONIST" | "SETTING" | "THEME" | "CONFLICT" | "FINALE";
export type CastRole = "protagonist" | "antagonist" | "supporting";
export type ScriptMetricDimension = "drama" | "suspense" | "humor" | "pace" | "emotion" | "surprise";
export type ScriptBeatRole = "setup" | "escalation" | "twist" | "payoff";

export interface ScriptTagImpactVector {
  drama: number;
  suspense: number;
  humor: number;
  pace: number;
  emotion: number;
  surprise: number;
}

export interface ScriptTagModifierOp {
  target: string;
  op: "add" | "mul" | "clamp";
  field: ScriptMetricDimension;
  value?: number;
  min?: number;
  max?: number;
}

export const scriptTagTypeLabel: Record<ScriptTagType, string> = {
  PROTAGONIST: "Протагонист",
  ANTAGONIST: "Антагонист",
  SETTING: "Сеттинг",
  THEME: "Тема",
  CONFLICT: "Конфликт",
  FINALE: "Финал"
};

export const getScriptTagTypeLabel = (tagType: ScriptTagType) => scriptTagTypeLabel[tagType];

const formatModifierTargetLabel = (target: string) => {
  if (target === "all") {
    return "Все";
  }
  if (target.startsWith("tagType:")) {
    const targetType = target.slice(8);
    return isScriptTagType(targetType) ? getScriptTagTypeLabel(targetType) : target;
  }
  if (target.startsWith("tag:")) {
    const targetTagId = target.slice(4);
    return getScriptTagInfo(targetTagId).label;
  }
  return target;
};

export const getScriptTagDisplayKindLabel = (tagInfo: ScriptTagInfo) => {
  if (!tagInfo.modifierOps || tagInfo.modifierOps.length === 0) {
    return getScriptTagTypeLabel(tagInfo.tagType);
  }
  const targets = Array.from(new Set(tagInfo.modifierOps.map((op) => formatModifierTargetLabel(op.target))));
  if (targets.length === 0) {
    return "Модификатор";
  }
  const suffix = targets.length <= 2 ? targets.join(", ") : `${targets[0]}, ${targets[1]}...`;
  return `Модификатор (${suffix})`;
};

export interface ScriptTagNarrativeSignal {
  ideas?: string[];
  themes?: string[];
  plotBeats?: string[];
  acts?: ScriptAct[];
  conflictExternal?: number;
  conflictInternal?: number;
  sceneGoal?: number;
  sceneTension?: number;
  sceneChange?: number;
  dialogueCharacterReveal?: number;
  dialoguePlotDrive?: number;
  dialogueSubtext?: number;
  visualAction?: number;
  visualCinematic?: number;
}

export interface ScriptMvpNarrativeProfile {
  ideas: string[];
  themes: string[];
  plotBeats: string[];
  structureActs: ScriptAct[];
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
}

export interface ScriptMvpValidationResult {
  blockingIssues: string[];
  warnings: string[];
}

export interface ScriptCastRequirements {
  protagonist: number;
  antagonist: number;
  supporting: number;
  total: number;
}

export interface ScriptTagInfo {
  rarity?: CardRarity;
  label: string;
  tagType: ScriptTagType;
  description: string;
  preferredActs?: ScriptAct[];
  beatRole?: ScriptBeatRole;
  castRoles?: Partial<Record<CastRole, number>>;
  castRoleRange?: Partial<Record<CastRole, { min: number; max: number }>>;
  castGender?: Partial<Record<CastRole, PersonGender>>;
  narrativeSignal?: ScriptTagNarrativeSignal;
  minAgeRating?: ScriptAgeRating;
  writeComplexity?: 1 | 2 | 3;
  power?: number;
  impactVector?: Partial<ScriptTagImpactVector>;
  modifierOps?: ScriptTagModifierOp[];
}

export interface ScriptCastSlot {
  slotId: string;
  role: CastRole;
  label: string;
  requiredGender: PersonGender | null;
  sourceTagPart: ScriptTagType;
  sourceTagLabel: string;
}

export interface ScriptTagOption {
  id: string;
  label: string;
  tagType: ScriptTagType;
  description: string;
}

export interface ScriptAutoDraftResult {
  requiredTags: ScriptTags;
  optionalTags: string[];
  optionalTagsByAct: Record<ScriptAct, string[]>;
  tagLimit: number;
  score: ScriptQualityV2Estimate;
}

export interface ScriptQualityV2Estimate {
  scriptPotential: number;
  boxOfficePotential: number;
  artisticValue: number;
  genreFit: number;
  overheatPenalty: number;
  actPlacementScore: number;
  actCurveFit: number;
  depthScore: number;
  structurePenalty: number;
  metricVector: ScriptTagImpactVector;
}

interface SceneTemplate {
  act: ScriptAct;
  title: string;
  locationType?: ShootLocationType;
  allowedLocationTypes?: ShootLocationType[];
}

const catalogListeners = new Set<() => void>();
export const subscribeCatalogChanges = (listener: () => void) => {
  catalogListeners.add(listener);
  return () => { catalogListeners.delete(listener); };
};
const notifyCatalogChanges = () => catalogListeners.forEach(listener => listener());

const scriptTagCatalogStorageKey = "movie_studio_script_tag_catalog_v1";
const scriptTagSceneTemplateCatalogStorageKey = "movie_studio_script_tag_scene_template_catalog_v1";
const scriptAgeRatingOrder: ScriptAgeRating[] = ["G", "PG", "PG-13", "R", "NC-17"];

const metricDimensions: ScriptMetricDimension[] = ["drama", "suspense", "humor", "pace", "emotion", "surprise"];

const emptyImpactVector = (): ScriptTagImpactVector => ({
  drama: 0,
  suspense: 0,
  humor: 0,
  pace: 0,
  emotion: 0,
  surprise: 0
});

const cloneScriptTagCatalog = (catalog: Record<string, ScriptTagInfo>) =>
  JSON.parse(JSON.stringify(catalog)) as Record<string, ScriptTagInfo>;

const defaultScriptTagCatalog = cloneScriptTagCatalog(scriptTagCatalogJson as Record<string, ScriptTagInfo>);
let scriptTagCatalog = cloneScriptTagCatalog(defaultScriptTagCatalog);

const isScriptTagType = (value: string): value is ScriptTagType =>
  value === "PROTAGONIST" ||
  value === "ANTAGONIST" ||
  value === "SETTING" ||
  value === "THEME" ||
  value === "CONFLICT" ||
  value === "FINALE";

const isScriptMetricDimension = (value: string): value is ScriptMetricDimension =>
  value === "drama" ||
  value === "suspense" ||
  value === "humor" ||
  value === "pace" ||
  value === "emotion" ||
  value === "surprise";

const isScriptAct = (value: string): value is ScriptAct => value === "act1" || value === "act2" || value === "act3";

const isScriptBeatRole = (value: string): value is ScriptBeatRole =>
  value === "setup" || value === "escalation" || value === "twist" || value === "payoff";

const sanitizeImpactVector = (input: unknown): Partial<ScriptTagImpactVector> | undefined => {
  if (!input || typeof input !== "object") {
    return undefined;
  }
  const source = input as Record<string, unknown>;
  const result: Partial<ScriptTagImpactVector> = {};
  for (const dimension of metricDimensions) {
    const raw = source[dimension];
    if (typeof raw === "number" && Number.isFinite(raw)) {
      result[dimension] = raw;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
};

const sanitizeModifierOps = (input: unknown): ScriptTagModifierOp[] | undefined => {
  if (!Array.isArray(input)) {
    return undefined;
  }
  const ops = input
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }
      const source = item as Record<string, unknown>;
      const target = typeof source.target === "string" ? source.target.trim() : "";
      const op = source.op;
      const field = source.field;
      if (!target || (op !== "add" && op !== "mul" && op !== "clamp") || typeof field !== "string" || !isScriptMetricDimension(field)) {
        return null;
      }
      const value = typeof source.value === "number" && Number.isFinite(source.value) ? source.value : undefined;
      const min = typeof source.min === "number" && Number.isFinite(source.min) ? source.min : undefined;
      const max = typeof source.max === "number" && Number.isFinite(source.max) ? source.max : undefined;
      return {
        target,
        op,
        field,
        ...(value !== undefined ? { value } : {}),
        ...(min !== undefined ? { min } : {}),
        ...(max !== undefined ? { max } : {})
      } satisfies ScriptTagModifierOp;
    })
    .filter((item): item is ScriptTagModifierOp => item !== null);
  return ops.length > 0 ? ops : undefined;
};

const sanitizeScriptTagCatalog = (input: unknown): Record<string, ScriptTagInfo> => {
  if (!input || typeof input !== "object") {
    return cloneScriptTagCatalog(defaultScriptTagCatalog);
  }

  const entries = Object.entries(input as Record<string, unknown>)
    .filter(([id]) => id.trim().length > 0)
    .map(([id, raw]) => {
      const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
      if (source.rarity !== undefined && !isCardRarity(source.rarity)) {
        throw new Error(`Invalid card rarity for "${id}". Use common, rare, epic or legendary.`);
      }
      const tagType = typeof source.tagType === "string" && isScriptTagType(source.tagType) ? source.tagType : "THEME";
      const label = typeof source.label === "string" && source.label.trim().length > 0 ? source.label : id;
      const description = typeof source.description === "string" ? source.description : "";
      const castRoles = source.castRoles && typeof source.castRoles === "object" ? source.castRoles : undefined;
      const castRoleRange =
        source.castRoleRange && typeof source.castRoleRange === "object" ? source.castRoleRange : undefined;
      const castGender = source.castGender && typeof source.castGender === "object" ? source.castGender : undefined;
      const narrativeSignal =
        source.narrativeSignal && typeof source.narrativeSignal === "object" ? source.narrativeSignal : undefined;
      const preferredActs =
        Array.isArray(source.preferredActs) && source.preferredActs.length > 0
          ? (source.preferredActs.filter((act): act is ScriptAct => typeof act === "string" && isScriptAct(act)) as ScriptAct[])
          : undefined;
      const beatRole =
        typeof source.beatRole === "string" && isScriptBeatRole(source.beatRole) ? (source.beatRole as ScriptBeatRole) : undefined;
      const minAgeRating =
        typeof source.minAgeRating === "string" && scriptAgeRatingOrder.includes(source.minAgeRating as ScriptAgeRating)
          ? (source.minAgeRating as ScriptAgeRating)
          : undefined;
      const writeComplexity =
        source.writeComplexity === 1 || source.writeComplexity === 2 || source.writeComplexity === 3
          ? source.writeComplexity
          : undefined;
      const power = typeof source.power === "number" && Number.isFinite(source.power) ? source.power : undefined;
      const impactVector = sanitizeImpactVector(source.impactVector);
      const modifierOps = sanitizeModifierOps(source.modifierOps);
      return [
        id,
        {
          label,
          tagType,
          rarity: isCardRarity(source.rarity) ? source.rarity : initialStoryCardRarity(id),
          description,
          ...(castRoles ? { castRoles: castRoles as ScriptTagInfo["castRoles"] } : {}),
          ...(castRoleRange ? { castRoleRange: castRoleRange as ScriptTagInfo["castRoleRange"] } : {}),
          ...(castGender ? { castGender: castGender as ScriptTagInfo["castGender"] } : {}),
          ...(narrativeSignal ? { narrativeSignal: narrativeSignal as ScriptTagInfo["narrativeSignal"] } : {}),
          ...(preferredActs && preferredActs.length > 0 ? { preferredActs: Array.from(new Set(preferredActs)) } : {}),
          ...(beatRole ? { beatRole } : {}),
          ...(minAgeRating ? { minAgeRating } : {}),
          ...(writeComplexity ? { writeComplexity } : {}),
          ...(power !== undefined ? { power } : {}),
          ...(impactVector ? { impactVector } : {}),
          ...(modifierOps ? { modifierOps } : {})
        } satisfies ScriptTagInfo
      ] as const;
    });

  if (entries.length === 0) {
    return cloneScriptTagCatalog(defaultScriptTagCatalog);
  }

  return Object.fromEntries(entries);
};

export const getScriptTagCatalogResource = () => cloneScriptTagCatalog(scriptTagCatalog);

export const setScriptTagCatalogResource = (nextCatalog: unknown) => {
  scriptTagCatalog = sanitizeScriptTagCatalog(nextCatalog);
  notifyCatalogChanges();
};

export const resetScriptTagCatalogResource = () => {
  scriptTagCatalog = cloneScriptTagCatalog(defaultScriptTagCatalog);
  notifyCatalogChanges();
};

export const saveScriptTagCatalogResourceToStorage = () => { notifyCatalogChanges(); };

export const loadScriptTagCatalogResourceFromStorage = () => {
  if (typeof window === "undefined") {
    return false;
  }
  const raw = window.localStorage.getItem(scriptTagCatalogStorageKey);
  if (!raw) {
    return false;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    const storedCatalog = sanitizeScriptTagCatalog(parsed);
    // Keep user overrides but always include newly added default tags from repository.
    scriptTagCatalog = {
      ...cloneScriptTagCatalog(defaultScriptTagCatalog),
      ...storedCatalog
    };
    return true;
  } catch {
    return false;
  }
};

const cloneScriptTagSceneTemplateCatalog = (catalog: Record<string, Partial<SceneTemplate> & Pick<SceneTemplate, "title">>) =>
  JSON.parse(JSON.stringify(catalog)) as Record<string, Partial<SceneTemplate> & Pick<SceneTemplate, "title">>;

const sanitizeSceneTemplate = (input: unknown): (Partial<SceneTemplate> & Pick<SceneTemplate, "title">) | null => {
  if (!input || typeof input !== "object") {
    return null;
  }
  const source = input as Record<string, unknown>;
  const title = typeof source.title === "string" ? source.title.trim() : "";
  if (!title) {
    return null;
  }
  const act = typeof source.act === "string" && isScriptAct(source.act) ? source.act : undefined;
  const locationType = source.locationType === "outdoor" || source.locationType === "pavilion" ? source.locationType : undefined;
  const allowedLocationTypes =
    Array.isArray(source.allowedLocationTypes) && source.allowedLocationTypes.length > 0
      ? Array.from(new Set(source.allowedLocationTypes.filter((item) => item === "outdoor" || item === "pavilion"))) as ShootLocationType[]
      : undefined;
  return {
    title,
    ...(act ? { act } : {}),
    ...(locationType ? { locationType } : {}),
    ...(allowedLocationTypes && allowedLocationTypes.length > 0 ? { allowedLocationTypes } : {})
  };
};

const sanitizeScriptTagSceneTemplateCatalog = (
  input: unknown
): Record<string, Partial<SceneTemplate> & Pick<SceneTemplate, "title">> => {
  if (!input || typeof input !== "object") {
    return cloneScriptTagSceneTemplateCatalog(defaultTagSceneTemplateCatalog);
  }
  const entries = Object.entries(input as Record<string, unknown>)
    .filter(([id]) => id.trim().length > 0)
    .map(([id, template]) => [id, sanitizeSceneTemplate(template)] as const)
    .filter((item): item is readonly [string, Partial<SceneTemplate> & Pick<SceneTemplate, "title">] => item[1] !== null);

  if (entries.length === 0) {
    return cloneScriptTagSceneTemplateCatalog(defaultTagSceneTemplateCatalog);
  }
  return Object.fromEntries(entries);
};

const defaultTagSceneTemplateCatalog = cloneScriptTagSceneTemplateCatalog(
  scriptTagSceneTemplatesJson as Record<string, Partial<SceneTemplate> & Pick<SceneTemplate, "title">>
);
let tagSceneTemplateCatalog = cloneScriptTagSceneTemplateCatalog(defaultTagSceneTemplateCatalog);

export const getScriptTagSceneTemplateCatalogResource = () => cloneScriptTagSceneTemplateCatalog(tagSceneTemplateCatalog);

export const setScriptTagSceneTemplateCatalogResource = (nextCatalog: unknown) => {
  tagSceneTemplateCatalog = sanitizeScriptTagSceneTemplateCatalog(nextCatalog);
  notifyCatalogChanges();
};

export const resetScriptTagSceneTemplateCatalogResource = () => {
  tagSceneTemplateCatalog = cloneScriptTagSceneTemplateCatalog(defaultTagSceneTemplateCatalog);
};

export const saveScriptTagSceneTemplateCatalogResourceToStorage = () => { notifyCatalogChanges(); };

export const loadScriptTagSceneTemplateCatalogResourceFromStorage = () => {
  if (typeof window === "undefined") {
    return false;
  }
  const raw = window.localStorage.getItem(scriptTagSceneTemplateCatalogStorageKey);
  if (!raw) {
    return false;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    tagSceneTemplateCatalog = sanitizeScriptTagSceneTemplateCatalog(parsed);
    return true;
  } catch {
    return false;
  }
};

const baseStructureSceneTemplates: SceneTemplate[] = [
  { act: "act1", title: "Завязка", allowedLocationTypes: ["outdoor", "pavilion"], locationType: "pavilion" },
  { act: "act1", title: "Инцидент", allowedLocationTypes: ["outdoor"], locationType: "outdoor" },
  { act: "act2", title: "Эскалация конфликта", allowedLocationTypes: ["outdoor", "pavilion"], locationType: "pavilion" },
  { act: "act3", title: "Кульминация и развязка", allowedLocationTypes: ["outdoor"], locationType: "outdoor" }
];

const genreTagPriority: Record<string, string[]> = {
  Noir: ["detective", "politician", "ambiguous_verdict", "rainy_city", "double_cross", "blackmail", "heist"],
  Drama: ["working_person", "public_reconciliation", "war_memory", "mentor", "legacy", "small_town"],
  Western: ["police_officer", "gangster", "duel_at_dawn", "frontier", "frontier_town", "duel", "redemption", "train_heist"]
};

const humanizeTag = (tag: string) =>
  tag
    .split("_")
    .filter((chunk) => chunk.length > 0)
    .map((chunk) => chunk[0].toUpperCase() + chunk.slice(1))
    .join(" ");

const sceneActLabel: Record<ScriptAct, string> = {
  act1: "I акт",
  act2: "II акт",
  act3: "III акт"
};

export const getScriptTagInfo = (tag: string, tagTypeOverride?: ScriptTagType): ScriptTagInfo & { id: string } => {
  const known = scriptTagCatalog[tag];
  if (known) {
    return {
      id: tag,
      ...known,
      tagType: tagTypeOverride ?? known.tagType
    };
  }

  const tagType = tagTypeOverride ?? "THEME";
  const label = humanizeTag(tag);
  return {
    id: tag,
    label,
    tagType,
    description: `Детальное описание для тега "${label}" пока не добавлено.`
  };
};

export const getScriptTagCatalog = (): Array<ScriptTagInfo & { id: string }> =>
  Object.entries(scriptTagCatalog)
    .filter(([id]) => !id.startsWith("market_"))
    .map(([id, info]) => ({ id, ...info }))
    .sort((a, b) => {
      const tagTypeOrder: Record<ScriptTagType, number> = {
        PROTAGONIST: 0,
        ANTAGONIST: 1,
        SETTING: 2,
        FINALE: 3,
        THEME: 4,
        CONFLICT: 5
      };
      if (tagTypeOrder[a.tagType] !== tagTypeOrder[b.tagType]) {
        return tagTypeOrder[a.tagType] - tagTypeOrder[b.tagType];
      }
      return a.label.localeCompare(b.label, "ru");
    });

const asCount = (value: number | undefined) => (typeof value === "number" && value > 0 ? value : 0);
const asRange = (value: unknown): { min: number; max: number } | null => {
  if (!value || typeof value !== "object") {
    return null;
  }
  const source = value as Record<string, unknown>;
  const minRaw = source.min;
  const maxRaw = source.max;
  if (typeof minRaw !== "number" || typeof maxRaw !== "number" || !Number.isFinite(minRaw) || !Number.isFinite(maxRaw)) {
    return null;
  }
  const min = Math.max(0, Math.round(minRaw));
  const max = Math.max(min, Math.round(maxRaw));
  return { min, max };
};

const defaultCastRolesByPart = (tagType: ScriptTagType): Partial<Record<CastRole, number>> => {
  if (tagType === "PROTAGONIST") return { protagonist: 1 };
  if (tagType === "ANTAGONIST") return { antagonist: 1 };
  return {};
};

export const getCastRolesForTag = (tagInfo: ScriptTagInfo): Partial<Record<CastRole, number>> => {
  const explicit = tagInfo.castRoles ?? {};
  const range = tagInfo.castRoleRange ?? {};
  const fallback = defaultCastRolesByPart(tagInfo.tagType);
  const protagonistRange = asRange(range.protagonist);
  const antagonistRange = asRange(range.antagonist);
  const supportingRange = asRange(range.supporting);
  const protagonistFallback = asCount(explicit.protagonist) || asCount(fallback.protagonist);
  const antagonistFallback = asCount(explicit.antagonist) || asCount(fallback.antagonist);
  const supportingFallback = asCount(explicit.supporting) || asCount(fallback.supporting);
  return {
    protagonist: protagonistRange?.max ?? protagonistFallback,
    antagonist: antagonistRange?.max ?? antagonistFallback,
    supporting: supportingRange?.max ?? supportingFallback
  };
};

export const getRecommendedScriptTags = (params: {
  genre: string;
  tagType: ScriptTagType;
}): ScriptTagOption[] => {
  const preferred = new Set(genreTagPriority[params.genre] ?? []);
  const entries = Object.entries(scriptTagCatalog).filter(([id, info]) => {
    if (id.startsWith("market_")) {
      return false;
    }
    if (info.tagType !== params.tagType) {
      return false;
    }
    return true;
  });

  return entries
    .map(([id, info]) => ({
      id,
      label: info.label,
      tagType: info.tagType,
      description: info.description,
      score: preferred.has(id) ? 1 : 0
    }))
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.label.localeCompare(b.label, "ru");
    })
    .map(({ id, label, tagType, description }) => ({ id, label, tagType, description }));
};

const flattenOptionalTagsByAct = (optionalTagsByAct: Partial<Record<ScriptAct, string[]>>) => [
  ...(optionalTagsByAct.act1 ?? []),
  ...(optionalTagsByAct.act2 ?? []),
  ...(optionalTagsByAct.act3 ?? [])
];

const writerLevelToTotalTagLimit = (writerLevel: number) => {
  const level = clamp(writerLevel, 0, 10);
  return Math.max(5, Math.min(15, Math.floor(level) + 5));
};

const writerLevelToCandidateDepth = (writerLevel: number) => {
  const level = clamp(writerLevel, 0, 10);
  return Math.max(2, Math.min(8, 2 + Math.floor(level / 2)));
};

const computeAutoDraftScore = (params: {
  genre: string;
  writerLevel: number;
  requiredTags: ScriptTags;
  optionalTagsByAct: Record<ScriptAct, string[]>;
}): number => {
  const optionalTags = flattenOptionalTagsByAct(params.optionalTagsByAct);
  if (!hasRequiredStoryCore(params.requiredTags)) {
    return Number.NEGATIVE_INFINITY;
  }
  const quality = estimateScriptQualityV2({
    genre: params.genre,
    requiredTags: params.requiredTags,
    optionalTags,
    optionalTagsByAct: params.optionalTagsByAct
  });
  const complexityPoints = [
    params.requiredTags.protagonist,
    params.requiredTags.antagonist,
    params.requiredTags.coreConflict,
    params.requiredTags.setting,
    params.requiredTags.finale,
    ...optionalTags
  ]
    .filter((tagId) => tagId.trim().length > 0)
    .reduce((sum, tagId) => sum + getTagWriteComplexity(getScriptTagInfo(tagId)), 0);
  const writerLevel = clamp(params.writerLevel, 0, 10);
  const complexityCapacity = 9 + writerLevel * 1.1;
  const complexityOverflow = Math.max(0, complexityPoints - complexityCapacity);
  const complexityPenaltyWeight = 0.45 - writerLevel * 0.025;
  const complexityPenalty = complexityOverflow * Math.max(0.15, complexityPenaltyWeight);
  const targetPotential = clamp(2.0 + writerLevel * 0.5, 2.0, 7.5);
  const potentialOverflow = Math.max(0, quality.scriptPotential - targetPotential);
  const potentialUnderflow = Math.max(0, targetPotential - quality.scriptPotential);
  const overflowPenalty =
    potentialOverflow * potentialOverflow * (16 + (10 - writerLevel) * 3) +
    potentialOverflow * (8 + (10 - writerLevel) * 2);
  const underflowPenalty = potentialUnderflow * 0.6;
  const potentialWeight = 6 + writerLevel * 0.5;
  return (
    quality.scriptPotential * potentialWeight +
    ((quality.genreFit + 1) / 2) * 6 +
    quality.actPlacementScore * 4 +
    quality.actCurveFit * 3 +
    quality.depthScore * 2 -
    complexityPenalty -
    overflowPenalty -
    underflowPenalty
  );
};

const getAutoActCandidates = (tagType: ScriptTagType): ScriptAct[] => {
  if (tagType === "CONFLICT") return ["act1", "act2", "act3"];
  if (tagType === "THEME") return ["act1", "act2", "act3"];
  return [];
};

const cloneOptionalByAct = (optionalTagsByAct: Record<ScriptAct, string[]>) => ({
  act1: [...optionalTagsByAct.act1],
  act2: [...optionalTagsByAct.act2],
  act3: [...optionalTagsByAct.act3]
});

type AutoDraftParams = { genre: string; writerLevel: number; rng?: () => number };

function* generateScriptTagCandidates(params: AutoDraftParams): Generator<void, ScriptAutoDraftResult> {
  const rng = params.rng ?? Math.random;
  const randomBetween = (min: number, max: number) => min + (max - min) * rng();
  const shuffleInPlace = <T,>(items: T[]) => {
    for (let index = items.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rng() * (index + 1));
      const tmp = items[index];
      items[index] = items[swapIndex];
      items[swapIndex] = tmp;
    }
    return items;
  };
  const pickFromTop = <T,>(
    candidates: Array<{ score: number; value: T }>,
    topWindow: number,
    temperature = 1.1
  ): T | null => {
    if (candidates.length === 0) {
      return null;
    }
    const sorted = [...candidates].sort((left, right) => right.score - left.score);
    const top = sorted.slice(0, Math.max(1, Math.min(topWindow, sorted.length)));
    const best = top[0].score;
    const weighted = top.map((entry) => ({
      value: entry.value,
      weight: Math.exp((entry.score - best) / Math.max(0.2, temperature))
    }));
    const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) {
      return top[0].value;
    }
    let pivot = randomBetween(0, totalWeight);
    for (const item of weighted) {
      pivot -= item.weight;
      if (pivot <= 0) {
        return item.value;
      }
    }
    return weighted[weighted.length - 1].value;
  };

  const candidateDepth = writerLevelToCandidateDepth(params.writerLevel);
  const lowSkillExpansion = Math.max(0, Math.round((5 - clamp(params.writerLevel, 0, 10)) * 3));
  const protagonists = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "PROTAGONIST" }).slice(0, candidateDepth + 2 + lowSkillExpansion)
  ).slice(0, candidateDepth);
  const settings = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "SETTING" }).slice(0, candidateDepth + 2 + lowSkillExpansion)
  ).slice(0, candidateDepth);
  const antagonists = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "ANTAGONIST" }).slice(0, candidateDepth + 2 + lowSkillExpansion)
  ).slice(0, candidateDepth);
  const themes = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "THEME" }).slice(0, candidateDepth + 4 + lowSkillExpansion)
  ).slice(0, candidateDepth + 2);
  const conflicts = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "CONFLICT" }).slice(0, candidateDepth + 4 + lowSkillExpansion)
  ).slice(0, candidateDepth + 2);
  const finales = shuffleInPlace(
    getRecommendedScriptTags({ genre: params.genre, tagType: "FINALE" }).slice(0, candidateDepth + 4 + lowSkillExpansion)
  ).slice(0, candidateDepth + 2);

  const protagonistFallback = getRecommendedScriptTags({ genre: params.genre, tagType: "PROTAGONIST" })[0]?.id ?? "detective";
  const settingFallback = getRecommendedScriptTags({ genre: params.genre, tagType: "SETTING" })[0]?.id ?? "rainy_city";
  const finaleFallback = getRecommendedScriptTags({ genre: params.genre, tagType: "FINALE" })[0]?.id ?? "ambiguous_verdict";
  const conflictFallback = getRecommendedScriptTags({ genre: params.genre, tagType: "CONFLICT" })[0]?.id ?? "blackmail";
  const themeFallback = getRecommendedScriptTags({ genre: params.genre, tagType: "THEME" })[0]?.id ?? "legacy";

  const draftCandidates: Array<{ score: number; value: ScriptAutoDraftResult }> = [];
  const includeAntagonistByLevel = clamp(params.writerLevel, 0, 10) >= 2.5;
  const maxDraftCandidates = Math.max(180, Math.round(160 + clamp(params.writerLevel, 0, 10) * 24));
  const antagonistCandidates = includeAntagonistByLevel
    ? shuffleInPlace(["", ...(antagonists.slice(0, Math.max(1, candidateDepth - 1)).map((entry) => entry.id))])
    : [""];
  const coreConflictCandidates = conflicts.slice(0, Math.max(2, candidateDepth)).map((entry) => entry.id);
  const finaleCandidates = finales.slice(0, Math.max(2, candidateDepth)).map((entry) => entry.id);

  candidate_selection:
  for (const protagonist of protagonists.length > 0 ? protagonists.map((entry) => entry.id) : [protagonistFallback]) {
    for (const setting of settings.length > 0 ? settings.map((entry) => entry.id) : [settingFallback]) {
      for (const finale of finaleCandidates.length > 0 ? finaleCandidates : [finaleFallback]) {
        for (const antagonist of antagonistCandidates) {
          const conflictOptions =
            antagonist.trim().length > 0
              ? ["", ...(coreConflictCandidates.length > 0 ? coreConflictCandidates : [conflictFallback])]
              : coreConflictCandidates.length > 0
                ? coreConflictCandidates
                : [conflictFallback];
          for (const coreConflict of conflictOptions) {
            const requiredTags: ScriptTags = {
              protagonist,
              antagonist,
              coreConflict,
              setting,
              finale
            };
            if (!hasRequiredStoryCore(requiredTags)) {
              continue;
            }
            const optionalTagsByAct: Record<ScriptAct, string[]> = {
              act1: [],
              act2: [],
              act3: []
            };

            const totalTagLimit = writerLevelToTotalTagLimit(params.writerLevel);
            const requiredCount = [
              requiredTags.protagonist,
              requiredTags.antagonist,
              requiredTags.coreConflict,
              requiredTags.setting,
              requiredTags.finale
            ].filter((tagId) => tagId.trim().length > 0).length;
            if (requiredCount > totalTagLimit) {
              continue;
            }
            const optionalLimit = Math.max(0, totalTagLimit - requiredCount);
            const pool = [...themes, ...conflicts]
              .map((entry) => entry.id)
              .filter(
                (tagId, index, list) =>
                  list.indexOf(tagId) === index &&
                  tagId !== requiredTags.coreConflict &&
                  tagId !== requiredTags.finale &&
                  tagId !== requiredTags.antagonist
              );

            while (flattenOptionalTagsByAct(optionalTagsByAct).length < optionalLimit) {
              const stepCandidates: Array<{ score: number; value: { tagId: string; act: ScriptAct } }> = [];
              const used = new Set(flattenOptionalTagsByAct(optionalTagsByAct));
              for (const tagId of pool) {
                if (used.has(tagId)) continue;
                const tagInfo = getScriptTagInfo(tagId);
                const candidateActs = getAutoActCandidates(tagInfo.tagType);
                for (const act of candidateActs) {
                  const nextByAct = cloneOptionalByAct(optionalTagsByAct);
                  nextByAct[act] = [...nextByAct[act], tagId];
                  const candidateScore = computeAutoDraftScore({
                    genre: params.genre,
                    writerLevel: params.writerLevel,
                    requiredTags,
                    optionalTagsByAct: nextByAct
                  });
                  yield;
                  stepCandidates.push({
                    score: candidateScore + randomBetween(-0.07, 0.07),
                    value: { tagId, act }
                  });
                }
              }

              const stepTopWindow = Math.max(3, Math.min(8, Math.round(3 + (10 - params.writerLevel) * 0.5)));
              const stepTemperature = 0.9 + (10 - params.writerLevel) * 0.22;
              const pickedStep = pickFromTop(stepCandidates, stepTopWindow, stepTemperature);
              if (!pickedStep) {
                break;
              }
              optionalTagsByAct[pickedStep.act] = [...optionalTagsByAct[pickedStep.act], pickedStep.tagId];
            }

            const optionalTags = flattenOptionalTagsByAct(optionalTagsByAct);
            const quality = estimateScriptQualityV2({
              genre: params.genre,
              requiredTags,
              optionalTags,
              optionalTagsByAct
            });
            const candidateScore = computeAutoDraftScore({
              genre: params.genre,
              writerLevel: params.writerLevel,
              requiredTags,
              optionalTagsByAct
            });

            draftCandidates.push({
              score: candidateScore + randomBetween(-0.05, 0.05),
              value: {
                requiredTags,
                optionalTags,
                optionalTagsByAct,
                tagLimit: totalTagLimit,
                score: quality
              }
            });
            yield;
            if (draftCandidates.length >= maxDraftCandidates) {
              break candidate_selection;
            }
          }
        }
      }
    }
  }

  const finalTopWindow = Math.max(2, Math.min(12, Math.round(3 + (10 - params.writerLevel) * 0.8)));
  const finalTemperature = 0.9 + (10 - params.writerLevel) * 0.35;
  const selectedDraft = pickFromTop(draftCandidates, finalTopWindow, finalTemperature);
  if (selectedDraft) {
    return selectedDraft;
  }

  const fallbackRequiredTags: ScriptTags = {
    protagonist: protagonistFallback,
    antagonist: "",
    coreConflict: conflictFallback,
    setting: settingFallback,
    finale: finaleFallback
  };
  const fallbackOptionalByAct: Record<ScriptAct, string[]> = {
    act1: [themeFallback],
    act2: [],
    act3: []
  };
  const fallbackOptionalTags = flattenOptionalTagsByAct(fallbackOptionalByAct);
  return {
    requiredTags: fallbackRequiredTags,
    optionalTags: fallbackOptionalTags,
    optionalTagsByAct: fallbackOptionalByAct,
    tagLimit: writerLevelToTotalTagLimit(params.writerLevel),
    score: estimateScriptQualityV2({
      genre: params.genre,
      requiredTags: fallbackRequiredTags,
      optionalTags: fallbackOptionalTags,
      optionalTagsByAct: fallbackOptionalByAct
    })
  };
};

/** Synchronous entry point for explicit generation and deterministic domain callers. */
export const generateScriptTagsByGenreAndWriterLevel = (params: AutoDraftParams): ScriptAutoDraftResult => {
  const candidates = generateScriptTagCandidates(params);
  let next = candidates.next();
  while (!next.done) next = candidates.next();
  return next.value;
};

/** Same search and scoring, yielding to input/paint between short batches. */
export async function generateScriptTagsCooperatively(params: AutoDraftParams, isCurrent: () => boolean = () => true): Promise<ScriptAutoDraftResult | null> {
  const catalog = scriptTagCatalog;
  const candidates = generateScriptTagCandidates(params);
  const yieldToBrowser = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  await yieldToBrowser();
  let batchStarted = performance.now();
  while (isCurrent() && scriptTagCatalog === catalog) {
    const next = candidates.next();
    if (next.done) return next.value;
    if (performance.now() - batchStarted >= 8) {
      await yieldToBrowser();
      batchStarted = performance.now();
    }
  }
  return null;
}

const maxAgeRating = (left: ScriptAgeRating, right: ScriptAgeRating): ScriptAgeRating =>
  scriptAgeRatingOrder[Math.max(scriptAgeRatingOrder.indexOf(left), scriptAgeRatingOrder.indexOf(right))];

export const estimateScriptAgeRating = (input: { requiredTags: ScriptTags; optionalTags: string[] }): ScriptAgeRating => {
  const tagIds = [
    input.requiredTags.protagonist,
    input.requiredTags.antagonist,
    input.requiredTags.coreConflict,
    input.requiredTags.setting,
    input.requiredTags.finale,
    ...input.optionalTags
  ].filter((tagId) => tagId && tagId.trim().length > 0);

  return tagIds.reduce<ScriptAgeRating>((rating, tagId) => {
    const tagInfo = getScriptTagInfo(tagId);
    const minAgeRating = tagInfo.minAgeRating ?? "PG";
    return maxAgeRating(rating, minAgeRating);
  }, "PG");
};

const defaultWriteComplexityByType: Record<ScriptTagType, 1 | 2 | 3> = {
  PROTAGONIST: 2,
  ANTAGONIST: 2,
  SETTING: 1,
  THEME: 1,
  CONFLICT: 2,
  FINALE: 3
};

export const getTagWriteComplexity = (tagInfo: ScriptTagInfo): 1 | 2 | 3 => {
  if (tagInfo.writeComplexity === 1 || tagInfo.writeComplexity === 2 || tagInfo.writeComplexity === 3) {
    return tagInfo.writeComplexity;
  }
  return defaultWriteComplexityByType[tagInfo.tagType];
};

export const estimateScriptWriteDaysV2 = (input: {
  requiredTags: ScriptTags;
  optionalTags: string[];
  writerLevel: number;
}) => {
  const tagIds = [
    input.requiredTags.protagonist,
    input.requiredTags.antagonist,
    input.requiredTags.coreConflict,
    input.requiredTags.setting,
    input.requiredTags.finale,
    ...input.optionalTags
  ].filter((tagId) => tagId && tagId.trim().length > 0);

  const complexityPoints = tagIds.reduce((sum, tagId) => sum + getTagWriteComplexity(getScriptTagInfo(tagId)), 0);
  const writerLevel = clamp(input.writerLevel, 0, 10);
  // Keep the full formula and worked examples in docs/scriptwriting-tag-mechanics.md.
  const writerSpeedMultiplier = 1.6 - writerLevel * 0.085;
  const tagCountMultiplier = 1 + 0.08 * Math.max(0, tagIds.length - 3);
  return Math.max(10, Math.ceil(2 * (2 + complexityPoints * writerSpeedMultiplier) * tagCountMultiplier - 1e-8));
};

export const estimateScriptCastRequirements = (script: Pick<ScriptDraft, "requiredTags" | "optionalTags">): ScriptCastRequirements => {
  const protagonistInfo = getScriptTagInfo(script.requiredTags.protagonist, "PROTAGONIST");
  const antagonistInfo =
    script.requiredTags.antagonist.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.antagonist, "ANTAGONIST")
      : null;
  const coreConflictInfo =
    script.requiredTags.coreConflict.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.coreConflict, "CONFLICT")
      : null;
  const settingInfo = getScriptTagInfo(script.requiredTags.setting, "SETTING");
  const finaleInfo = getScriptTagInfo(script.requiredTags.finale, "FINALE");
  const optionalInfos = script.optionalTags.map((tag) => getScriptTagInfo(tag));
  const tagInfos = [
    protagonistInfo,
    ...(antagonistInfo ? [antagonistInfo] : []),
    ...(coreConflictInfo ? [coreConflictInfo] : []),
    settingInfo,
    finaleInfo,
    ...optionalInfos
  ];

  const baseProtagonist = Math.max(1, asCount(protagonistInfo.castRoles?.protagonist));
  const baseAntagonist = antagonistInfo ? Math.max(1, asCount(antagonistInfo.castRoles?.antagonist)) : 0;
  const extraFromTags = tagInfos.reduce(
    (acc, info) => {
      const castRoles = getCastRolesForTag(info);
      return {
        protagonist: acc.protagonist + asCount(castRoles.protagonist),
        antagonist: acc.antagonist + asCount(castRoles.antagonist),
        supporting: acc.supporting + asCount(castRoles.supporting)
      };
    },
    { protagonist: 0, antagonist: 0, supporting: 0 }
  );

  const protagonist = Math.max(baseProtagonist, extraFromTags.protagonist || 1);
  const antagonist = antagonistInfo
    ? Math.max(baseAntagonist, extraFromTags.antagonist || 1)
    : Math.max(0, extraFromTags.antagonist);
  const supporting = extraFromTags.supporting;

  return {
    protagonist,
    antagonist,
    supporting,
    total: protagonist + antagonist + supporting
  };
};

export const estimateScriptCastSlots = (script: Pick<ScriptDraft, "requiredTags" | "optionalTags">): ScriptCastSlot[] => {
  const requirements = estimateScriptCastRequirements(script);
  const protagonistInfo = getScriptTagInfo(script.requiredTags.protagonist, "PROTAGONIST");
  const antagonistInfo =
    script.requiredTags.antagonist.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.antagonist, "ANTAGONIST")
      : null;
  const coreConflictInfo =
    script.requiredTags.coreConflict.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.coreConflict, "CONFLICT")
      : null;
  const settingInfo = getScriptTagInfo(script.requiredTags.setting, "SETTING");
  const finaleInfo = getScriptTagInfo(script.requiredTags.finale, "FINALE");
  const optionalInfos = script.optionalTags.map((tag) => getScriptTagInfo(tag));
  const tagInfos = [
    protagonistInfo,
    ...(antagonistInfo ? [antagonistInfo] : []),
    ...(coreConflictInfo ? [coreConflictInfo] : []),
    settingInfo,
    finaleInfo,
    ...optionalInfos
  ];
  const protagonistGender = protagonistInfo.castGender?.protagonist ?? null;
  const antagonistGender = antagonistInfo?.castGender?.antagonist ?? null;
  const supportingGender =
    optionalInfos
      .map((tagInfo) => tagInfo.castGender?.supporting)
      .find((gender): gender is PersonGender => gender === "male" || gender === "female") ?? null;
  const roleTagSources = tagInfos.reduce(
    (acc, tagInfo) => {
      const castRoles = getCastRolesForTag(tagInfo);
      for (let index = 0; index < (castRoles.protagonist ?? 0); index += 1) {
        acc.protagonist.push({ tagType: tagInfo.tagType, label: tagInfo.label });
      }
      for (let index = 0; index < (castRoles.antagonist ?? 0); index += 1) {
        acc.antagonist.push({ tagType: tagInfo.tagType, label: tagInfo.label });
      }
      for (let index = 0; index < (castRoles.supporting ?? 0); index += 1) {
        acc.supporting.push({ tagType: tagInfo.tagType, label: tagInfo.label });
      }
      return acc;
    },
    {
      protagonist: [] as Array<{ tagType: ScriptTagType; label: string }>,
      antagonist: [] as Array<{ tagType: ScriptTagType; label: string }>,
      supporting: [] as Array<{ tagType: ScriptTagType; label: string }>
    }
  );

  const slots: ScriptCastSlot[] = [];
  for (let index = 0; index < requirements.protagonist; index += 1) {
    const source = roleTagSources.protagonist[index] ?? { tagType: protagonistInfo.tagType, label: protagonistInfo.label };
    slots.push({
      slotId: `protagonist-${index + 1}`,
      role: "protagonist",
      label: `Протагонист ${index + 1}`,
      requiredGender: protagonistGender,
      sourceTagPart: source.tagType,
      sourceTagLabel: source.label
    });
  }
  for (let index = 0; index < requirements.antagonist; index += 1) {
    const source = roleTagSources.antagonist[index] ?? {
      tagType: antagonistInfo?.tagType ?? settingInfo.tagType,
      label: antagonistInfo?.label ?? settingInfo.label
    };
    slots.push({
      slotId: `antagonist-${index + 1}`,
      role: "antagonist",
      label: `Антагонист ${index + 1}`,
      requiredGender: antagonistGender,
      sourceTagPart: source.tagType,
      sourceTagLabel: source.label
    });
  }
  for (let index = 0; index < requirements.supporting; index += 1) {
    const source = roleTagSources.supporting[index] ?? { tagType: settingInfo.tagType, label: settingInfo.label };
    slots.push({
      slotId: `supporting-${index + 1}`,
      role: "supporting",
      label: `Второй план ${index + 1}`,
      requiredGender: supportingGender,
      sourceTagPart: source.tagType,
      sourceTagLabel: source.label
    });
  }
  return slots;
};

export const getScriptTagSceneContributionCount = (tagId: string): number =>
  (tagSceneTemplateCatalog[tagId] ? 1 : 0);

export type ScriptTagSceneLocationRequirement = "outdoor" | "pavilion" | "both" | "none";

export const getScriptTagSceneLocationRequirement = (tagId: string): ScriptTagSceneLocationRequirement => {
  const template = tagSceneTemplateCatalog[tagId];
  if (!template) {
    return "none";
  }

  const locationTypes = new Set<LocationType>(resolveAllowedLocationTypes(template));

  const hasOutdoor = locationTypes.has("outdoor");
  const hasPavilion = locationTypes.has("pavilion");

  if (hasOutdoor && hasPavilion) {
    return "both";
  }
  return hasOutdoor ? "outdoor" : "pavilion";
};

const defaultActByTagPart = (tagType: ScriptTagType): ScriptAct => {
  if (tagType === "PROTAGONIST" || tagType === "SETTING" || tagType === "THEME") {
    return "act1";
  }
  if (tagType === "ANTAGONIST" || tagType === "CONFLICT") {
    return "act2";
  }
  return "act3";
};

const resolveAllowedLocationTypes = (template: Partial<SceneTemplate>): ShootLocationType[] => {
  if (template.allowedLocationTypes && template.allowedLocationTypes.length > 0) {
    return Array.from(new Set(template.allowedLocationTypes));
  }
  if (template.locationType === "outdoor" || template.locationType === "pavilion") {
    return [template.locationType];
  }
  return ["outdoor", "pavilion"];
};

const resolveSelectedLocationType = (template: Partial<SceneTemplate>): ShootLocationType => {
  const allowedLocationTypes = resolveAllowedLocationTypes(template);
  if (template.locationType && allowedLocationTypes.includes(template.locationType)) {
    return template.locationType;
  }
  return allowedLocationTypes[0];
};

const sceneLabelFromAct = (act: ScriptAct, title: string, index: number) =>
  `Сцена ${index + 1}: ${sceneActLabel[act]} - ${title}`;

export const generateScriptScenePlan = (script: Pick<ScriptDraft, "requiredTags" | "optionalTagsByAct">): SceneLocationPlan[] => {
  const scenes: SceneLocationPlan[] = baseStructureSceneTemplates.map((sceneTemplate, index) => ({
    ...sceneTemplate,
    sceneId: `scene_base_${index + 1}`,
    title: sceneLabelFromAct(sceneTemplate.act, sceneTemplate.title, index),
    act: sceneTemplate.act,
    sourceTags: [],
    allowedLocationTypes: resolveAllowedLocationTypes(sceneTemplate),
    locationType: resolveSelectedLocationType(sceneTemplate)
  }));

  const tagEntries: Array<{ tagId: string; actHint: ScriptAct | null }> = [
    { tagId: script.requiredTags.protagonist, actHint: null },
    ...(script.requiredTags.antagonist.trim().length > 0 ? [{ tagId: script.requiredTags.antagonist, actHint: null }] : []),
    ...(script.requiredTags.coreConflict.trim().length > 0 ? [{ tagId: script.requiredTags.coreConflict, actHint: "act2" as const }] : []),
    { tagId: script.requiredTags.setting, actHint: null },
    { tagId: script.requiredTags.finale, actHint: "act3" as const },
    ...(script.optionalTagsByAct.act1 ?? []).map((tagId) => ({ tagId, actHint: "act1" as const })),
    ...(script.optionalTagsByAct.act2 ?? []).map((tagId) => ({ tagId, actHint: "act2" as const })),
    ...(script.optionalTagsByAct.act3 ?? []).map((tagId) => ({ tagId, actHint: "act3" as const }))
  ];

  tagEntries.forEach(({ tagId, actHint }) => {
    const tagInfo = getScriptTagInfo(tagId);
    const template = tagSceneTemplateCatalog[tagId];
    if (!template) {
      return;
    }
    const act = template.act ?? actHint ?? defaultActByTagPart(tagInfo.tagType);
    const allowedLocationTypes = resolveAllowedLocationTypes(template);
    const locationType = resolveSelectedLocationType(template);
    const title = template.title;
    const sceneIndex = scenes.length;

    scenes.push({
      sceneId: `scene_tag_${sceneIndex + 1}`,
      title: sceneLabelFromAct(act, title, sceneIndex),
      act,
      sourceTags: [tagId],
      allowedLocationTypes,
      locationType
    });
  });

  return scenes;
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const uniqueStrings = (values: string[]) => Array.from(new Set(values.filter((value) => value.trim().length > 0)));

const defaultNarrativeSignalByPart = (tagType: ScriptTagType, label: string): ScriptTagNarrativeSignal => {
  if (tagType === "PROTAGONIST") {
    return {
      ideas: [label],
      acts: ["act1"],
      conflictInternal: 16,
      sceneGoal: 16,
      dialogueCharacterReveal: 16
    };
  }
  if (tagType === "ANTAGONIST") {
    return {
      plotBeats: [label],
      acts: ["act2"],
      conflictExternal: 24,
      sceneTension: 16,
      dialoguePlotDrive: 10
    };
  }
  if (tagType === "SETTING") {
    return {
      plotBeats: [label],
      sceneGoal: 10,
      visualAction: 12,
      visualCinematic: 20
    };
  }
  if (tagType === "FINALE") {
    return {
      plotBeats: [label],
      acts: ["act3"],
      sceneChange: 24,
      dialogueSubtext: 8
    };
  }
  if (tagType === "THEME") {
    return {
      themes: [label],
      conflictInternal: 12,
      dialogueCharacterReveal: 12,
      dialogueSubtext: 12
    };
  }
  return {
    plotBeats: [label],
    acts: ["act2"],
    conflictExternal: 18,
    sceneTension: 20,
    sceneChange: 10,
    dialoguePlotDrive: 10,
    visualAction: 10
  };
};

const getNarrativeSignalForTag = (tagInfo: ScriptTagInfo): ScriptTagNarrativeSignal => {
  const base = defaultNarrativeSignalByPart(tagInfo.tagType, tagInfo.label);
  return {
    ...base,
    ...tagInfo.narrativeSignal,
    ideas: [...(base.ideas ?? []), ...(tagInfo.narrativeSignal?.ideas ?? [])],
    themes: [...(base.themes ?? []), ...(tagInfo.narrativeSignal?.themes ?? [])],
    plotBeats: [...(base.plotBeats ?? []), ...(tagInfo.narrativeSignal?.plotBeats ?? [])],
    acts: [...(base.acts ?? []), ...(tagInfo.narrativeSignal?.acts ?? [])]
  };
};

export const buildScriptMvpNarrativeProfile = (script: {
  requiredTags: ScriptDraft["requiredTags"];
  optionalTags: string[];
  optionalTagsByAct?: Partial<Record<ScriptAct, string[]>>;
}): ScriptMvpNarrativeProfile => {
  const protagonistInfo = getScriptTagInfo(script.requiredTags.protagonist, "PROTAGONIST");
  const antagonistInfo =
    script.requiredTags.antagonist.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.antagonist, "ANTAGONIST")
      : null;
  const coreConflictInfo =
    script.requiredTags.coreConflict.trim().length > 0
      ? getScriptTagInfo(script.requiredTags.coreConflict, "CONFLICT")
      : null;
  const settingInfo = getScriptTagInfo(script.requiredTags.setting, "SETTING");
  const finaleInfo = getScriptTagInfo(script.requiredTags.finale, "FINALE");
  const optionalTagsByAct = script.optionalTagsByAct ?? {};
  const optionalTagEntries: Array<{ tagId: string; act: ScriptAct | null }> = [
    ...((optionalTagsByAct.act1 ?? []).map((tagId) => ({ tagId, act: "act1" as const }))),
    ...((optionalTagsByAct.act2 ?? []).map((tagId) => ({ tagId, act: "act2" as const }))),
    ...((optionalTagsByAct.act3 ?? []).map((tagId) => ({ tagId, act: "act3" as const })))
  ];
  const tagsFromActs = new Set(optionalTagEntries.map((entry) => entry.tagId));
  for (const tagId of script.optionalTags) {
    if (!tagsFromActs.has(tagId)) {
      optionalTagEntries.push({ tagId, act: null });
    }
  }
  const optionalInfos = optionalTagEntries.map((entry) => ({
    info: getScriptTagInfo(entry.tagId),
    assignedAct: entry.act
  }));
  const tagInfos = [
    { info: protagonistInfo, assignedAct: null },
    ...(antagonistInfo ? [{ info: antagonistInfo, assignedAct: null as ScriptAct | null }] : []),
    ...(coreConflictInfo ? [{ info: coreConflictInfo, assignedAct: "act2" as ScriptAct | null }] : []),
    { info: settingInfo, assignedAct: null },
    { info: finaleInfo, assignedAct: "act3" as ScriptAct | null },
    ...optionalInfos
  ];

  const totals = tagInfos.reduce(
    (acc, tagEntry) => {
      const signal = getNarrativeSignalForTag(tagEntry.info);
      const acts = tagEntry.assignedAct ? [...(signal.acts ?? []), tagEntry.assignedAct] : signal.acts ?? [];
      return {
        ideas: [...acc.ideas, ...(signal.ideas ?? [])],
        themes: [...acc.themes, ...(signal.themes ?? [])],
        plotBeats: [...acc.plotBeats, ...(signal.plotBeats ?? [])],
        acts: [...acc.acts, ...acts],
        conflictExternal: acc.conflictExternal + (signal.conflictExternal ?? 0),
        conflictInternal: acc.conflictInternal + (signal.conflictInternal ?? 0),
        sceneGoal: acc.sceneGoal + (signal.sceneGoal ?? 0),
        sceneTension: acc.sceneTension + (signal.sceneTension ?? 0),
        sceneChange: acc.sceneChange + (signal.sceneChange ?? 0),
        dialogueCharacterReveal: acc.dialogueCharacterReveal + (signal.dialogueCharacterReveal ?? 0),
        dialoguePlotDrive: acc.dialoguePlotDrive + (signal.dialoguePlotDrive ?? 0),
        dialogueSubtext: acc.dialogueSubtext + (signal.dialogueSubtext ?? 0),
        visualAction: acc.visualAction + (signal.visualAction ?? 0),
        visualCinematic: acc.visualCinematic + (signal.visualCinematic ?? 0)
      };
    },
    {
      ideas: [] as string[],
      themes: [] as string[],
      plotBeats: [] as string[],
      acts: [] as ScriptAct[],
      conflictExternal: 0,
      conflictInternal: 0,
      sceneGoal: 0,
      sceneTension: 0,
      sceneChange: 0,
      dialogueCharacterReveal: 0,
      dialoguePlotDrive: 0,
      dialogueSubtext: 0,
      visualAction: 0,
      visualCinematic: 0
    }
  );

  const structureActs = uniqueStrings(totals.acts) as ScriptAct[];
  const qualityScore = clampPercent(
    0.25 * (totals.conflictExternal + totals.conflictInternal) +
      0.25 * (totals.sceneGoal + totals.sceneTension + totals.sceneChange) / 3 +
      0.25 * (totals.dialogueCharacterReveal + totals.dialoguePlotDrive + totals.dialogueSubtext) / 3 +
      0.25 * (totals.visualAction + totals.visualCinematic) / 2
  );

  return {
    ideas: uniqueStrings(totals.ideas),
    themes: uniqueStrings(totals.themes),
    plotBeats: uniqueStrings(totals.plotBeats),
    structureActs,
    conflict: {
      external: clampPercent(totals.conflictExternal),
      internal: clampPercent(totals.conflictInternal)
    },
    scenes: {
      goalClarity: clampPercent(totals.sceneGoal),
      tension: clampPercent(totals.sceneTension),
      change: clampPercent(totals.sceneChange)
    },
    dialogue: {
      characterReveal: clampPercent(totals.dialogueCharacterReveal),
      plotDrive: clampPercent(totals.dialoguePlotDrive),
      subtext: clampPercent(totals.dialogueSubtext)
    },
    visual: {
      action: clampPercent(totals.visualAction),
      cinematic: clampPercent(totals.visualCinematic)
    },
    qualityScore
  };
};

export const validateScriptMvpNarrativeProfile = (profile: ScriptMvpNarrativeProfile): ScriptMvpValidationResult => {
  const blockingIssues: string[] = [];
  const warnings: string[] = [];

  if (!profile.structureActs.includes("act1") || !profile.structureActs.includes("act3")) {
    blockingIssues.push("Структура не покрывает обязательные акты I и III.");
  }
  if (!profile.structureActs.includes("act2")) {
    warnings.push("Не хватает явной эскалации II акта.");
  }
  if (profile.scenes.change < 30) {
    warnings.push("Слабый результат сцен: в эпизодах может не хватать ощутимого изменения состояния.");
  }
  if (profile.dialogue.characterReveal < 25 && profile.dialogue.plotDrive < 25) {
    warnings.push("Диалоги пока слабо раскрывают персонажей и не двигают сюжет.");
  }
  if (profile.visual.action < 20 && profile.visual.cinematic < 20) {
    warnings.push("Мало визуального действия: риск слишком литературного сценария.");
  }
  if (profile.conflict.external < 30 && profile.conflict.internal < 30) {
    warnings.push("Конфликт низкой интенсивности: внешний и внутренний драйверы слабо выражены.");
  }

  return { blockingIssues, warnings };
};

export const hasTagInEachAct = (optionalTagsByAct: Partial<Record<ScriptAct, string[]>>) =>
  (optionalTagsByAct.act1?.length ?? 0) > 0 &&
  (optionalTagsByAct.act2?.length ?? 0) > 0 &&
  (optionalTagsByAct.act3?.length ?? 0) > 0;

export const hasRequiredOppositionSource = (requiredTags: Pick<ScriptDraft["requiredTags"], "antagonist" | "coreConflict">) =>
  requiredTags.antagonist.trim().length > 0 || requiredTags.coreConflict.trim().length > 0;

export const hasRequiredStoryCore = (requiredTags: ScriptDraft["requiredTags"]) =>
  requiredTags.protagonist.trim().length > 0 &&
  requiredTags.setting.trim().length > 0 &&
  requiredTags.finale.trim().length > 0 &&
  hasRequiredOppositionSource(requiredTags);

export const getScriptTagMvpInfluenceAreas = (tagId: string, tagTypeOverride?: ScriptTagType): string[] => {
  const tagInfo = getScriptTagInfo(tagId, tagTypeOverride);
  const signal = getNarrativeSignalForTag(tagInfo);
  const areas: string[] = [];

  if (signal.conflictExternal || signal.conflictInternal) {
    areas.push("Конфликт");
  }
  if (signal.sceneGoal || signal.sceneTension || signal.sceneChange) {
    areas.push("Сцены");
  }
  if (signal.dialogueCharacterReveal || signal.dialoguePlotDrive || signal.dialogueSubtext) {
    areas.push("Диалоги");
  }
  if (signal.visualAction || signal.visualCinematic) {
    areas.push("Визуал");
  }
  if (
    (signal.ideas && signal.ideas.length > 0) ||
    (signal.themes && signal.themes.length > 0) ||
    (signal.plotBeats && signal.plotBeats.length > 0) ||
    (signal.acts && signal.acts.length > 0)
  ) {
    areas.push("Сюжет/структура");
  }

  return Array.from(new Set(areas));
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const normalizeVector = (vector: ScriptTagImpactVector): ScriptTagImpactVector => {
  const length = Math.sqrt(
    metricDimensions.reduce((sum, dimension) => {
      const component = vector[dimension];
      return sum + component * component;
    }, 0)
  );
  if (length <= 0.00001) {
    return emptyImpactVector();
  }
  const normalized = emptyImpactVector();
  for (const dimension of metricDimensions) {
    normalized[dimension] = vector[dimension] / length;
  }
  return normalized;
};

const dotImpactVector = (left: ScriptTagImpactVector, right: ScriptTagImpactVector) =>
  metricDimensions.reduce((sum, dimension) => sum + left[dimension] * right[dimension], 0);

const mergeImpactVector = (base: ScriptTagImpactVector, addition: Partial<ScriptTagImpactVector>, scale = 1) => {
  for (const dimension of metricDimensions) {
    const value = addition[dimension];
    if (typeof value === "number") {
      base[dimension] += value * scale;
    }
  }
};

const defaultGenrePreferenceVector: ScriptTagImpactVector = {
  drama: 0.5,
  suspense: 0.4,
  humor: 0,
  pace: 0.4,
  emotion: 0.5,
  surprise: 0.4
};

const sanitizeGenrePreferenceVectors = (input: unknown): Record<string, ScriptTagImpactVector> => {
  if (!input || typeof input !== "object") {
    return {};
  }
  const source = input as Record<string, unknown>;
  const entries = Object.entries(source)
    .filter(([genre]) => genre.trim().length > 0)
    .map(([genre, rawVector]) => {
      const vector = sanitizeImpactVector(rawVector);
      if (!vector) {
        return null;
      }
      return [
        genre,
        {
          ...defaultGenrePreferenceVector,
          ...vector
        } satisfies ScriptTagImpactVector
      ] as const;
    })
    .filter((entry): entry is readonly [string, ScriptTagImpactVector] => entry !== null);
  return Object.fromEntries(entries);
};

const genrePreferenceVectors = sanitizeGenrePreferenceVectors(scriptGenrePreferencesJson);

const baseImpactByTagType: Record<ScriptTagType, ScriptTagImpactVector> = {
  PROTAGONIST: { drama: 0.2, suspense: 0.1, humor: 0.05, pace: 0.1, emotion: 0.35, surprise: 0.1 },
  ANTAGONIST: { drama: 0.25, suspense: 0.35, humor: -0.05, pace: 0.2, emotion: 0.1, surprise: 0.2 },
  SETTING: { drama: 0.1, suspense: 0.15, humor: 0, pace: 0.1, emotion: 0.05, surprise: 0.1 },
  THEME: { drama: 0.3, suspense: 0.1, humor: 0.1, pace: 0, emotion: 0.35, surprise: 0.1 },
  CONFLICT: { drama: 0.35, suspense: 0.45, humor: -0.1, pace: 0.25, emotion: 0.2, surprise: 0.25 },
  FINALE: { drama: 0.35, suspense: 0.2, humor: 0, pace: 0.2, emotion: 0.25, surprise: 0.4 }
};

const buildFallbackImpactVector = (tagInfo: ScriptTagInfo): ScriptTagImpactVector => {
  const signal = getNarrativeSignalForTag(tagInfo);
  const vector = { ...baseImpactByTagType[tagInfo.tagType] };
  vector.drama += ((signal.conflictInternal ?? 0) + (signal.dialogueSubtext ?? 0)) / 220;
  vector.suspense += ((signal.sceneTension ?? 0) + (signal.conflictExternal ?? 0)) / 180;
  vector.pace += ((signal.sceneChange ?? 0) + (signal.visualAction ?? 0)) / 220;
  vector.emotion += ((signal.dialogueCharacterReveal ?? 0) + (signal.conflictInternal ?? 0)) / 180;
  vector.surprise += ((signal.sceneChange ?? 0) + (signal.plotBeats?.length ?? 0) * 10) / 220;
  if (tagInfo.tagType === "THEME") {
    vector.humor += 0.1;
  }
  for (const dimension of metricDimensions) {
    vector[dimension] = clamp(vector[dimension], -1.5, 1.5);
  }
  return vector;
};

const getTagImpactVector = (tagInfo: ScriptTagInfo): ScriptTagImpactVector => {
  const fallback = buildFallbackImpactVector(tagInfo);
  const vector = { ...fallback };
  if (tagInfo.impactVector) {
    for (const dimension of metricDimensions) {
      const explicit = tagInfo.impactVector[dimension];
      if (typeof explicit === "number" && Number.isFinite(explicit)) {
        vector[dimension] = explicit;
      }
    }
  }
  return vector;
};

interface ScriptTagComputationEntry {
  tagId: string;
  tagInfo: ScriptTagInfo & { id: string };
  assignedAct: ScriptAct | null;
  power: number;
  vector: ScriptTagImpactVector;
}

const matchesModifierTarget = (entry: ScriptTagComputationEntry, target: string) => {
  if (target === "all") {
    return true;
  }
  if (target.startsWith("tag:")) {
    return entry.tagId === target.slice(4);
  }
  if (target.startsWith("tagType:")) {
    return entry.tagInfo.tagType === target.slice(8);
  }
  return false;
};

const applyModifierOps = (entries: ScriptTagComputationEntry[]) => {
  for (const sourceEntry of entries) {
    for (const op of sourceEntry.tagInfo.modifierOps ?? []) {
      for (const targetEntry of entries) {
        if (!matchesModifierTarget(targetEntry, op.target)) {
          continue;
        }
        if (op.op === "add") {
          targetEntry.vector[op.field] += op.value ?? 0;
          continue;
        }
        if (op.op === "mul") {
          targetEntry.vector[op.field] *= op.value ?? 1;
          continue;
        }
        const min = op.min ?? -2;
        const max = op.max ?? 2;
        targetEntry.vector[op.field] = clamp(targetEntry.vector[op.field], min, max);
      }
    }
  }
};

const getGenrePreferenceVector = (genre: string): ScriptTagImpactVector =>
  genrePreferenceVectors[genre] ?? defaultGenrePreferenceVector;

export const getScriptGenrePreferenceVector = (genre: string): ScriptTagImpactVector => ({
  ...getGenrePreferenceVector(genre)
});

const clampQuality = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const actIndexById: Record<ScriptAct, number> = {
  act1: 0,
  act2: 1,
  act3: 2
};

const preferredActsByBeatRole: Record<ScriptBeatRole, ScriptAct[]> = {
  setup: ["act1"],
  escalation: ["act2"],
  twist: ["act2", "act3"],
  payoff: ["act3"]
};

const defaultPreferredActsByTagType: Record<ScriptTagType, ScriptAct[]> = {
  PROTAGONIST: ["act1"],
  ANTAGONIST: ["act2", "act3"],
  SETTING: ["act1"],
  THEME: ["act1", "act2", "act3"],
  CONFLICT: ["act2", "act3"],
  FINALE: ["act3"]
};

const resolvePreferredActsForTag = (tagInfo: ScriptTagInfo): ScriptAct[] => {
  if (tagInfo.preferredActs && tagInfo.preferredActs.length > 0) {
    return tagInfo.preferredActs;
  }
  if (tagInfo.beatRole) {
    return preferredActsByBeatRole[tagInfo.beatRole];
  }
  return defaultPreferredActsByTagType[tagInfo.tagType];
};

const scoreActPlacement = (tagInfo: ScriptTagInfo, assignedAct: ScriptAct | null) => {
  if (!assignedAct) {
    return 0.55;
  }
  const preferredActs = resolvePreferredActsForTag(tagInfo);
  if (preferredActs.includes(assignedAct)) {
    return 1;
  }
  const assignedIndex = actIndexById[assignedAct];
  const nearestDistance = preferredActs.reduce((best, act) => Math.min(best, Math.abs(assignedIndex - actIndexById[act])), 2);
  return clamp(1 - nearestDistance * 0.45, 0.1, 0.85);
};

const actCurveBias: Record<ScriptAct, ScriptTagImpactVector> = {
  act1: { drama: 0.2, suspense: 0.05, humor: 0.05, pace: -0.1, emotion: 0.2, surprise: -0.1 },
  act2: { drama: 0.05, suspense: 0.25, humor: 0, pace: 0.2, emotion: 0.05, surprise: 0.1 },
  act3: { drama: 0.15, suspense: 0.1, humor: 0, pace: 0.05, emotion: 0.25, surprise: 0.25 }
};

const buildActTargetVector = (genrePreference: ScriptTagImpactVector, act: ScriptAct): ScriptTagImpactVector => {
  const target = emptyImpactVector();
  for (const dimension of metricDimensions) {
    target[dimension] = genrePreference[dimension] + actCurveBias[act][dimension];
  }
  return target;
};

export const estimateScriptQualityV2 = (input: {
  genre: string;
  requiredTags: ScriptTags;
  optionalTags: string[];
  optionalTagsByAct?: Partial<Record<ScriptAct, string[]>>;
}): ScriptQualityV2Estimate => {
  const narrativeProfile = buildScriptMvpNarrativeProfile({
    requiredTags: input.requiredTags,
    optionalTags: input.optionalTags,
    optionalTagsByAct: input.optionalTagsByAct
  });
  const optionalTagActById = new Map<string, ScriptAct>();
  for (const act of ["act1", "act2", "act3"] as const) {
    for (const tagId of input.optionalTagsByAct?.[act] ?? []) {
      if (!optionalTagActById.has(tagId)) {
        optionalTagActById.set(tagId, act);
      }
    }
  }
  const entries: ScriptTagComputationEntry[] = [
    ...(input.requiredTags.protagonist.trim().length > 0
      ? [
          {
            tagId: input.requiredTags.protagonist,
            tagInfo: getScriptTagInfo(input.requiredTags.protagonist, "PROTAGONIST"),
            assignedAct: "act1" as ScriptAct,
            power: 1,
            vector: getTagImpactVector(getScriptTagInfo(input.requiredTags.protagonist, "PROTAGONIST"))
          }
        ]
      : []),
    ...(input.requiredTags.antagonist.trim().length > 0
      ? [
          {
            tagId: input.requiredTags.antagonist,
            tagInfo: getScriptTagInfo(input.requiredTags.antagonist, "ANTAGONIST"),
            assignedAct: "act2" as ScriptAct,
            power: 1,
            vector: getTagImpactVector(getScriptTagInfo(input.requiredTags.antagonist, "ANTAGONIST"))
          }
        ]
      : []),
    ...(input.requiredTags.coreConflict.trim().length > 0
      ? [
          {
            tagId: input.requiredTags.coreConflict,
            tagInfo: getScriptTagInfo(input.requiredTags.coreConflict, "CONFLICT"),
            assignedAct: "act2" as ScriptAct,
            power: 1,
            vector: getTagImpactVector(getScriptTagInfo(input.requiredTags.coreConflict, "CONFLICT"))
          }
        ]
      : []),
    ...(input.requiredTags.setting.trim().length > 0
      ? [
          {
            tagId: input.requiredTags.setting,
            tagInfo: getScriptTagInfo(input.requiredTags.setting, "SETTING"),
            assignedAct: "act1" as ScriptAct,
            power: 1,
            vector: getTagImpactVector(getScriptTagInfo(input.requiredTags.setting, "SETTING"))
          }
        ]
      : []),
    ...(input.requiredTags.finale.trim().length > 0
      ? [
          {
            tagId: input.requiredTags.finale,
            tagInfo: getScriptTagInfo(input.requiredTags.finale, "FINALE"),
            assignedAct: "act3" as ScriptAct,
            power: 1,
            vector: getTagImpactVector(getScriptTagInfo(input.requiredTags.finale, "FINALE"))
          }
        ]
      : []),
    ...input.optionalTags.map((tagId) => {
      const tagInfo = getScriptTagInfo(tagId);
      return {
        tagId,
        tagInfo,
        assignedAct: optionalTagActById.get(tagId) ?? null,
        power: typeof tagInfo.power === "number" && Number.isFinite(tagInfo.power) ? tagInfo.power : 1,
        vector: getTagImpactVector(tagInfo)
      };
    })
  ];

  applyModifierOps(entries);

  const totalVector = emptyImpactVector();
  for (const entry of entries) {
    mergeImpactVector(totalVector, entry.vector, entry.power);
  }
  const entryCount = Math.max(1, entries.length);
  const averageVector = emptyImpactVector();
  for (const dimension of metricDimensions) {
    averageVector[dimension] = totalVector[dimension] / entryCount;
  }

  const genrePreference = getGenrePreferenceVector(input.genre);
  const genreFit = clamp(dotImpactVector(normalizeVector(averageVector), normalizeVector(genrePreference)), -1, 1);
  const genreFit01 = (genreFit + 1) / 2;

  const actPlacementScore =
    entries.reduce((sum, entry) => sum + scoreActPlacement(entry.tagInfo, entry.assignedAct), 0) / Math.max(1, entries.length);

  const optionalEntries = entries.filter((entry) => input.optionalTags.includes(entry.tagId));
  const optionalCount = input.optionalTags.length;
  const optionalActCounts = {
    act1: optionalEntries.filter((entry) => entry.assignedAct === "act1").length,
    act2: optionalEntries.filter((entry) => entry.assignedAct === "act2").length,
    act3: optionalEntries.filter((entry) => entry.assignedAct === "act3").length
  };
  const optionalActCoverage =
    (Number(optionalActCounts.act1 > 0) + Number(optionalActCounts.act2 > 0) + Number(optionalActCounts.act3 > 0)) / 3;
  const optionalTagTypeVariety =
    optionalCount > 0
      ? clamp(new Set(optionalEntries.map((entry) => entry.tagInfo.tagType)).size / 2, 0, 1)
      : 0;
  const depthScore = clamp(
    clamp(optionalCount / 6, 0, 1) * 0.55 + optionalActCoverage * 0.25 + optionalTagTypeVariety * 0.2,
    0,
    1
  );

  const actCurveFit =
    (["act1", "act2", "act3"] as const).reduce((sum, act) => {
      const actEntries = entries.filter((entry) => entry.assignedAct === act);
      if (actEntries.length === 0) {
        return sum + 0.35;
      }
      const actAverageVector = emptyImpactVector();
      const actWeight = actEntries.reduce((weight, entry) => weight + entry.power, 0);
      for (const entry of actEntries) {
        mergeImpactVector(actAverageVector, entry.vector, entry.power);
      }
      for (const dimension of metricDimensions) {
        actAverageVector[dimension] = actAverageVector[dimension] / Math.max(1, actWeight);
      }
      const targetVector = buildActTargetVector(genrePreference, act);
      const fit = clamp(dotImpactVector(normalizeVector(actAverageVector), normalizeVector(targetVector)), -1, 1);
      return sum + (fit + 1) / 2;
    }, 0) / 3;

  const overheatPenalty = metricDimensions.reduce((sum, dimension) => {
    const preferred = Math.max(0, genrePreference[dimension]);
    const overflow = Math.max(0, averageVector[dimension] - (preferred + 0.35));
    return sum + 0.35 * overflow * overflow;
  }, 0);

  const meanOptionalByAct = optionalCount / 3;
  const optionalActStd =
    optionalCount > 0
      ? Math.sqrt(
          ((optionalActCounts.act1 - meanOptionalByAct) ** 2 +
            (optionalActCounts.act2 - meanOptionalByAct) ** 2 +
            (optionalActCounts.act3 - meanOptionalByAct) ** 2) /
            3
        )
      : 0;
  const structurePenalty =
    overheatPenalty * 0.4 +
    optionalActStd * 0.22 +
    (optionalCount === 0 ? 1.1 : optionalCount < 2 ? 0.5 : 0) +
    Math.max(0, 0.55 - actPlacementScore) * 0.8;
  const narrativeScore = narrativeProfile.qualityScore / 100;
  const scriptPotential = clamp(
    10 * (0.35 * genreFit01 + 0.2 * actPlacementScore + 0.2 * actCurveFit + 0.15 * depthScore + 0.1 * narrativeScore) -
      (overheatPenalty * 1.8 + structurePenalty),
    0,
    10
  );

  const boxOfficePotential = clampQuality(
    35 + scriptPotential * 6 + averageVector.pace * 12 + averageVector.surprise * 10 + averageVector.humor * 8 - overheatPenalty * 8
  );
  const artisticValue = clampQuality(
    30 + scriptPotential * 6.5 + averageVector.drama * 10 + averageVector.emotion * 12 + averageVector.suspense * 4 - overheatPenalty * 6
  );

  return {
    scriptPotential: Number(scriptPotential.toFixed(2)),
    boxOfficePotential,
    artisticValue,
    genreFit: Number(genreFit.toFixed(3)),
    overheatPenalty: Number(overheatPenalty.toFixed(3)),
    actPlacementScore: Number(actPlacementScore.toFixed(3)),
    actCurveFit: Number(actCurveFit.toFixed(3)),
    depthScore: Number(depthScore.toFixed(3)),
    structurePenalty: Number(structurePenalty.toFixed(3)),
    metricVector: {
      drama: Number(averageVector.drama.toFixed(3)),
      suspense: Number(averageVector.suspense.toFixed(3)),
      humor: Number(averageVector.humor.toFixed(3)),
      pace: Number(averageVector.pace.toFixed(3)),
      emotion: Number(averageVector.emotion.toFixed(3)),
      surprise: Number(averageVector.surprise.toFixed(3))
    }
  };
};
