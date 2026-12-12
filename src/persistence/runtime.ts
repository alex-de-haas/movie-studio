import { appFetch, APP_SESSION_ENDED } from '@hosty-sdk/app/browser-auth';
import { migratePersonnelExperience } from './personnelExperienceMigration';
import { migratePersonnelCatalog } from './personnelCatalogMigration';
import { normalizeBuildingLevels } from '../domain/buildings';
import { migratePersonnelSalaries } from './personnelSalaryMigration';
import { migrateAutomaticWriting } from '../domain/automaticWriting';
import { migrateManagerContracts } from './managerContractMigration';
import { SAVE_CONTRACT, assertSaveContract, saveFailureStatus } from './saveContract';
import { migrateBuildingOwnership } from './buildingOwnershipMigration';
import { createScenarioSnapshot, type StartScenario } from './scenarios';
import { migrateCardRarities } from './cardRarityMigration';
import { create } from 'zustand';
import { useStudioStore } from '../store/useStudioStore';
import { cloneEmployeeMarketResource } from '../domain/employeeMarket';
import { getScriptTagCatalogResource, getScriptTagSceneTemplateCatalogResource, setScriptTagCatalogResource, setScriptTagSceneTemplateCatalogResource, subscribeCatalogChanges } from '../domain/scriptTags';
import { workspaceSchema, catalogsSchema, type Workspace, type Snapshot } from './schema';
import { suspendClock } from '../runtime/clock';

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const closedModals = { writeScriptOpen: false, buyScriptOpen: false, readyScriptsOpen: false, preprodLaunchOpen: false, hireManagerOpen: false };
export const usePersistence = create<{ status: 'loading' | 'saved' | 'pending' | 'saving' | 'error' | 'conflict'; error: string; revision: number; savedAt: string | null; workspace: Workspace | null; generation: number; recovery: { appId: string; corePublicOrigin: string | null } | null }>(() => ({ status: 'loading', error: '', revision: 0, savedAt: null, workspace: null, generation: 0, recovery: null }));
let hydrating = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let running: Promise<void> | null = null;
let pendingWrite: { revision: number; workspace: Workspace; mutationId: string } | null = null;
let ownerId: string | undefined;
let startPromise: Promise<void> | undefined;
let subscribed = false;

async function request(path: string, body?: unknown, method = 'POST') {
  const response = await appFetch(path, { method: body === undefined ? 'GET' : method, credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-studio-request': '1' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(10_000) }, body === undefined);
  // A failed save stays pending for the player's explicit retry after renewal.
  if (response.status === 401 && body !== undefined) window.dispatchEvent(new Event(APP_SESSION_ENDED));
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error || result.message || 'The request failed.'), { status: response.status, code: result.code, recovery: result.recovery });
  return result;
}
export function captureSnapshot(): Snapshot {
  const state = useStudioStore.getState();
  return clone({ schemaVersion: 1, ui: { ...state.ui, modals: closedModals }, previousTimeSpeed: state.previousTimeSpeed, dayProgress: state.dayProgress, employees: state.employeeMarket, catalogs: catalogsSchema.parse({ tags: getScriptTagCatalogResource(), scenes: getScriptTagSceneTemplateCatalogResource() }) });
}
function restore(snapshot: Snapshot) {
  hydrating = true;
  try {
    setScriptTagCatalogResource(snapshot.catalogs.tags);
    setScriptTagSceneTemplateCatalogResource(snapshot.catalogs.scenes);
    useStudioStore.setState({ screenplayResumeSpeed: 0, ui: { ...normalizeBuildingLevels(migrateAutomaticWriting(clone(snapshot.ui))), topBar: { ...snapshot.ui.topBar, timeSpeed: 0 }, modals: { ...closedModals } }, previousTimeSpeed: snapshot.previousTimeSpeed, dayProgress: snapshot.dayProgress, employeeMarket: clone(snapshot.employees) });
  } finally { hydrating = false; }
}
function snapshotWorkspace() {
  const workspace = usePersistence.getState().workspace;
  if (!workspace) throw new Error('No campaign loaded.');
  return { ...workspace, campaigns: workspace.campaigns.map(campaign => campaign.id === workspace.activeCampaignId ? { ...campaign, updatedAt: new Date().toISOString(), snapshot: captureSnapshot() } : campaign) };
}
function fail(error: unknown) {
  const failure = error as Error & { status?: number; recovery?: { appId: string; corePublicOrigin: string | null } };
  usePersistence.setState({ status: saveFailureStatus(failure), error: failure.message || 'Could not save data.', recovery: failure.recovery ?? null });
  suspendClock(true);
}
function scheduleSave() {
  if (hydrating || !usePersistence.getState().workspace) return;
  dirty = true;
  if (['error', 'conflict'].includes(usePersistence.getState().status)) return;
  usePersistence.setState({ status: 'pending' });
  if (!timer) timer = setTimeout(() => { timer = undefined; void flushSave().catch(() => {}); }, 750);
}
export function flushSave(): Promise<void> {
  if (running) return running;
  if (!dirty && !pendingWrite) return Promise.resolve();
  if (timer) { clearTimeout(timer); timer = undefined; }
  if (usePersistence.getState().status === 'conflict') return Promise.reject(new Error('Export your changes before reloading the newer save.'));
  running = Promise.resolve().then(async () => {
    try {
      while (dirty || pendingWrite) {
        if (!pendingWrite) {
          const workspace = snapshotWorkspace();
          workspaceSchema.parse(workspace);
          pendingWrite = { revision: usePersistence.getState().revision, workspace: clone(workspace), mutationId: crypto.randomUUID() };
          dirty = false;
        }
        usePersistence.setState({ status: 'saving', error: '', recovery: null });
        const result = await request('/api/workspace', { ...pendingWrite, ownerId, saveContract: SAVE_CONTRACT }, 'PUT');
        // Keep newer campaign metadata until its following write completes.
        usePersistence.setState({ revision: result.revision, savedAt: result.savedAt });
        pendingWrite = null;
      }
      usePersistence.setState({ status: 'saved', error: '' });
      suspendClock(false);
    } catch (error) { fail(error); throw error; }
    finally { running = null; }
  });
  return running;
}
export function initializePersistence() {
  if (startPromise) return startPromise;
  startPromise = (async () => {
    suspendClock(true);
    try {
      const response = await request('/api/workspace');
      assertSaveContract(response.saveContract);
      ownerId = response.ownerId;
      let workspace: Workspace;
      if (response.workspace) {
        workspaceSchema.parse(response.workspace);
        workspace = response.workspace;
      } else {
        const snapshot = captureSnapshot();
        const id = crypto.randomUUID();
        workspace = { schemaVersion: 1, activeCampaignId: id, library: { employees: clone(snapshot.employees), catalogs: clone(snapshot.catalogs) }, campaigns: [{ id, name: 'My studio', updatedAt: new Date().toISOString(), snapshot }] };
      }
      const migration = migrateCardRarities(workspace);
      const ownership = migrateBuildingOwnership(migration.workspace);
      const contracts = migrateManagerContracts(ownership.workspace);
      const salaries = migratePersonnelSalaries(contracts.workspace);
      const experience = migratePersonnelExperience(salaries.workspace);
      const personnel = migratePersonnelCatalog(experience.workspace);
      workspace = personnel.workspace;
      restore(workspace.campaigns.find(campaign => campaign.id === workspace.activeCampaignId)!.snapshot);
      usePersistence.setState({ workspace, revision: response.revision, savedAt: response.savedAt, status: 'saved', error: '' });
      if (!subscribed) {
      subscribed = true;
      useStudioStore.subscribe(scheduleSave);
      subscribeCatalogChanges(scheduleSave);
      window.addEventListener('beforeunload', event => { if (dirty || pendingWrite) { event.preventDefault(); event.returnValue = ''; } });
      }
      dirty = !response.workspace || migration.changed || ownership.changed || contracts.changed || salaries.changed || experience.changed || personnel.changed;
      await flushSave();
      suspendClock(false);
    } catch (error) { fail(error); startPromise = undefined; }
  })();
  return startPromise;
}
export async function switchCampaign(id: string) {
  suspendClock(true);
  await flushSave();
  const current = snapshotWorkspace();
  const next = current.campaigns.find(campaign => campaign.id === id);
  if (!next) { suspendClock(false); return; }
  restore(next.snapshot);
  usePersistence.setState(state => ({ workspace: { ...current, activeCampaignId: id }, generation: state.generation + 1 }));
  scheduleSave();
  await flushSave();
}
export async function createCampaign(name: string, scenario: StartScenario = 'sandbox') {
  if (!name.trim() || name.trim().length > 80) throw new Error('Use a campaign name of 1–80 characters.');
  suspendClock(true);
  await flushSave();
  const workspace = snapshotWorkspace();
  if (workspace.campaigns.length >= 50) { suspendClock(false); throw new Error('The campaign limit is 50.'); }
  const id = crypto.randomUUID();
  const snapshot = createScenarioSnapshot(workspace.library, scenario);
  restore(snapshot);
  usePersistence.setState(state => ({ workspace: { ...workspace, activeCampaignId: id, campaigns: [...workspace.campaigns, { id, name: name.trim(), updatedAt: new Date().toISOString(), snapshot }] }, generation: state.generation + 1 }));
  scheduleSave();
  await flushSave();
}
export async function deleteCampaign(id: string) {
  if (usePersistence.getState().workspace?.activeCampaignId === id) {
    throw new Error('The current campaign cannot be deleted. Switch to another studio first.');
  }
  // Finish pending writes before changing the campaign list, then recheck the active ID.
  await flushSave();
  const workspace = snapshotWorkspace();
  if (workspace.activeCampaignId === id) {
    throw new Error('The current campaign cannot be deleted. Switch to another studio first.');
  }
  if (!workspace.campaigns.some(campaign => campaign.id === id)) return;
  usePersistence.setState({ workspace: { ...workspace, campaigns: workspace.campaigns.filter(campaign => campaign.id !== id) } });
  scheduleSave();
  await flushSave();
}

export async function publishCatalog() {
  const workspace = snapshotWorkspace();
  const snapshot = captureSnapshot();
  // Definitions use the current edited properties, but reset campaign employment/XP to seed defaults for a new game.
  const defaults = new Map(cloneEmployeeMarketResource().map(person => [person.id, person]));
  const employees = snapshot.employees.map(person => ({ ...person, studioId: defaults.get(person.id)?.studioId ?? null, departmentId: defaults.get(person.id)?.departmentId ?? null, experience: defaults.get(person.id)?.experience ?? 0 }));
  usePersistence.setState({ workspace: { ...workspace, library: { employees, catalogs: snapshot.catalogs } } });
  scheduleSave();
  await flushSave();
}
export function downloadSave() {
  const workspace = snapshotWorkspace();
  const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'movie-studio-save.json'; link.click(); URL.revokeObjectURL(url);
}
export async function importSave(value: unknown) {
  workspaceSchema.parse(value);
  await flushSave();
  const imported = migratePersonnelCatalog(migratePersonnelExperience(migratePersonnelSalaries(migrateManagerContracts(migrateBuildingOwnership(migrateCardRarities(value as Workspace).workspace).workspace).workspace).workspace).workspace).workspace;
  // Import as new campaigns so no existing save is overwritten.
  const current = snapshotWorkspace();
  if (current.campaigns.length + imported.campaigns.length > 50) throw new Error('The campaign limit is 50.');
  const campaigns = imported.campaigns.map(campaign => ({ ...campaign, id: crypto.randomUUID() }));
  usePersistence.setState({ workspace: { ...current, campaigns: [...current.campaigns, ...campaigns] } });
  scheduleSave();
  await flushSave();
}
export function legacyCatalogsAvailable() {
  try { return Boolean(localStorage.getItem('movie_studio_script_tag_catalog_v1') || localStorage.getItem('movie_studio_script_tag_scene_template_catalog_v1')); } catch { return false; }
}
export async function importLegacyCatalogs() {
  const tags = localStorage.getItem('movie_studio_script_tag_catalog_v1');
  const scenes = localStorage.getItem('movie_studio_script_tag_scene_template_catalog_v1');
  const catalogs = { tags: tags ? { ...getScriptTagCatalogResource(), ...JSON.parse(tags) } : getScriptTagCatalogResource(), scenes: scenes ? JSON.parse(scenes) : getScriptTagSceneTemplateCatalogResource() };
  catalogsSchema.parse(catalogs);
  setScriptTagCatalogResource(catalogs.tags); setScriptTagSceneTemplateCatalogResource(catalogs.scenes);
  usePersistence.setState(state => ({ generation: state.generation + 1 }));
  await flushSave();
}

export async function resetCampaign() {
  await flushSave();
  const snapshot = captureSnapshot();
  const defaults = new Map(cloneEmployeeMarketResource().map(person => [person.id, person]));
  const employees = snapshot.employees.map(person => ({ ...person, studioId: defaults.get(person.id)?.studioId ?? null, departmentId: defaults.get(person.id)?.departmentId ?? null, experience: 0 }));
  restore(createScenarioSnapshot({ employees, catalogs: snapshot.catalogs }, snapshot.ui.startScenario ?? 'developer'));
  usePersistence.setState(state => ({ generation: state.generation + 1 }));
  scheduleSave();
  await flushSave();
}
