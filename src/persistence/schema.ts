import { z } from "zod";
import type { StudioUiModel } from "../domain/uiTypes";
import type { EmployeeMarketRecord } from "../domain/employeeMarket";

const number = z.number().finite();
const id = z.string().min(1).max(160);
const text = z.string().max(10000);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const stage = z.enum(["script", "preprod", "prod", "post", "release"]);
const department = z.enum(["script", "preprod", "prod", "post", "release", "pavilion"]);
const rarity = z.enum(["common", "rare", "epic", "legendary"]).optional();
const gender = z.enum(["male", "female"]);
const person = z.object({ id, rarity, name: text, role: text, gender, birthDate: date, age: number, level: number, dailyCost: number }).passthrough();
const manager = person.extend({ contractYears: number, contractEndsOn: date.optional() });
const scene = z.object({ locationCardId: id.nullable().optional(), sceneId: id, locationType: z.enum(["outdoor", "pavilion"]), allowedLocationTypes: z.array(z.enum(["outdoor", "pavilion"])).min(1) }).passthrough();
const project = z.object({
  scriptWritingCosts: z.object({ commission: number.nonnegative(), writerPayroll: number.nonnegative(), managerPayroll: number.nonnegative(), departmentUpkeep: number.nonnegative(), projectOperations: number.nonnegative(), elapsedDays: number.nonnegative(), completeHistory: z.boolean() }).optional(),
  scriptOrigin: z.enum(['manual', 'automatic', 'purchased']).optional(),
  preparationDraft: z.object({producerId: text, directorId: text, dopId: text, castAssignmentBySlotId: z.record(text), scenePlan: z.array(scene)}).optional(),
  projectId: id, scriptId: id, title: text, stage, progress: number,
  totalSpent: number, stageStartSpent: number, stageSpentByCompletedStage: z.record(number),
  releaseRevenueTotal: number, boxOfficePotentialLevel: number, artisticValueLevel: number,
  blockingReasons: z.array(text), team: z.object({ castIds: z.array(id), producerId: id.optional(), directorId: id.optional(), dopId: id.optional(), editorId: id.optional(), composerId: id.optional() }).passthrough(),
  scenePlan: z.array(scene), releasePlan: z.object({ startDate: date, endDate: date, weeklyTheaters: z.array(number) }).optional(),
  requiredTags: z.object({ protagonist: text, antagonist: text, coreConflict: text, setting: text, finale: text }).optional(),
  optionalTags: z.array(text).optional(), optionalTagsByAct: z.object({ act1: z.array(text), act2: z.array(text), act3: z.array(text) }).optional()
}).passthrough();
const buildingId = z.enum(["script", "preprod", "prod", "post", "release", "pavilion", "props", "research", "recording", "music", "wellbeing"]);
const automaticAssignment = z.object({ writerId: id, projectId: id.optional(), issue: text.optional(), pendingDraft: z.object({
    id, title: text, genre: text, writerId: id.nullable(),
    requiredTags: z.object({ protagonist: text, antagonist: text, coreConflict: text, setting: text, finale: text }),
    optionalTagsByAct: z.object({ act1: z.array(id), act2: z.array(id), act3: z.array(id) })
  }).optional() });
export const studioSchema = z.object({
  buildingLevels: z.record(buildingId, z.number().int().min(1).max(3)).optional(),
  buildingUpgrades: z.array(z.object({buildingId, targetLevel: z.union([z.literal(2), z.literal(3)]), daysRemaining: z.number().int().positive(), totalDays: z.number().int().positive()}).refine(order => order.daysRemaining <= order.totalDays, 'Invalid upgrade progress')).refine(orders => new Set(orders.map(order => order.buildingId)).size === orders.length, 'Duplicate upgrade').optional(),
  buildingConstruction: z.array(z.object({buildingId,daysRemaining:z.number().int().positive(),totalDays:z.number().int().positive()}).refine(order=>order.daysRemaining<=order.totalDays, "Invalid construction progress")).refine(orders=>new Set(orders.map(order=>order.buildingId)).size===orders.length,"Duplicate construction").optional(),
  ownedAuxiliaryBuildings: z.array(z.enum(["props", "research", "recording", "music", "wellbeing"])).refine(ids => new Set(ids).size === ids.length, "Duplicate building ownership").optional(),
  startScenario: z.enum(["developer", "sandbox"]).optional(),
  activePreparationProjectId: id.optional(),
  automaticWriting: automaticAssignment.optional(),
  continuousWriting: z.array(automaticAssignment).refine(items => new Set(items.map(item => item.writerId)).size === items.length, 'Duplicate continuous writer').optional(),
  writingDesk: z.object({
    id, title: text, genre: text, writerId: id.nullable(), submittedProjectId: id.optional(),
    requiredTags: z.object({ protagonist: text, antagonist: text, coreConflict: text, setting: text, finale: text }),
    optionalTagsByAct: z.object({ act1: z.array(id), act2: z.array(id), act3: z.array(id) })
  }).optional(),
  theme: z.enum(["default", "blue", "green", "orange", "red", "rose", "violet", "yellow"]),
  topBar: z.object({ currentDate: date, balance: number, reputation: number, influence: number, timeSpeed: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]) }),
  selectedDepartmentId: department,
  departments: z.array(z.object({ departmentId: department, built: z.boolean().optional(), name: text, managerId: id.nullable(), kpi: z.object({ efficiency: number, upkeepCostPerDay: number }), actions: z.array(z.object({ id, label: text, enabled: z.boolean() })), staff: z.array(person) })).length(6),
  managers: z.array(manager), managerMarket: z.array(manager), timeline: z.array(project), archivedProjects: z.array(project),
  stageCompletionEvents: z.array(z.object({ eventId: id, date, kind: z.enum(["script_completed", "project_stage_completed"]), title: text, message: text, staffChanges: z.array(z.object({ experienceCurve: z.literal("linear").optional(), staffId: id, name: text, role: text, gender, levelBefore: number, levelAfter: number, experienceBefore: number, experienceAfter: number, experienceToNextLevel: number })) }).passthrough()),
  pavilion: z.object({ pavilionId: id, name: text, stagesTotal: number, stagesBusy: number, qualityLevel: number, hourlyCost: number }),
  modals: z.object({ writeScriptOpen: z.boolean(), buyScriptOpen: z.boolean(), readyScriptsOpen: z.boolean(), preprodLaunchOpen: z.boolean(), hireManagerOpen: z.boolean() })
}).passthrough();
const employee = z.object({ id, rarity, salaryScaleVersion: z.literal(1).optional(), contractEndsOn: date.optional(), name: text, role: text, roleKind: z.enum(["screenwriter", "producer", "director", "actor", "operator", "composer", "editor", "manager", "sound"]), gender, birthDate: date, level: number, dailyCost: number, studioId: id.nullable(), departmentId: department.nullable() }).passthrough();
const tags = z.record(z.object({ rarity, label: text, tagType: z.enum(["PROTAGONIST", "ANTAGONIST", "SETTING", "THEME", "CONFLICT", "FINALE"]), description: text }).passthrough()).refine(value => Object.keys(value).length > 0, "A catalog cannot be empty.");
export const catalogsSchema = z.object({ tags, scenes: z.record(z.object({ title: text }).passthrough()) });
export const snapshotSchema = z.object({ schemaVersion: z.literal(1), ui: studioSchema, previousTimeSpeed: z.union([z.literal(1), z.literal(2), z.literal(3)]), dayProgress: number.min(0).max(1), employees: z.array(employee), catalogs: catalogsSchema });
export const workspaceSchema = z.object({
  schemaVersion: z.literal(1), activeCampaignId: id,
  library: z.object({ employees: z.array(employee), catalogs: catalogsSchema }),
  campaigns: z.array(z.object({ id, name: z.string().trim().min(1).max(80), updatedAt: z.string().datetime(), snapshot: snapshotSchema })).min(1).max(50)
}).superRefine((value, ctx) => {
  const ids = value.campaigns.map(campaign => campaign.id);
  if (!ids.includes(value.activeCampaignId) || new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "Invalid campaign identifiers." });
});
export type Catalogs = z.infer<typeof catalogsSchema>;
export type Snapshot = { schemaVersion: 1; ui: StudioUiModel; previousTimeSpeed: 1 | 2 | 3; dayProgress: number; employees: EmployeeMarketRecord[]; catalogs: Catalogs };
export type Workspace = { schemaVersion: 1; activeCampaignId: string; library: { employees: EmployeeMarketRecord[]; catalogs: Catalogs }; campaigns: Array<{ id: string; name: string; updatedAt: string; snapshot: Snapshot }> };
