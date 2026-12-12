import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(join(tmpdir(), 'film-details-'));
const server = createStudioServer({ dataDir: directory, env: {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1279, height: 1044 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const saved = () => page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
const read = async () => (await page.request.get(origin + '/api/workspace')).json();
const active = workspace => workspace.campaigns.find(c => c.id === workspace.activeCampaignId).snapshot;
const close = async () => { await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click(); await page.getByRole('dialog').waitFor({ state: 'detached' }); };
await mkdir('output/film-project', { recursive: true });
try {
  await page.goto(origin + '/game/script'); await saved();
  const stored = await read(); await page.goto('about:blank');
  // Add coverage fixtures only to this disposable campaign, never the live studio.
  const seed = active(stored.workspace);
  const writing = seed.ui.timeline.find(p => p.stage === 'script');
  writing.scriptStatus = 'in_progress'; writing.writeDaysTotal = 20; writing.writeDaysLeft = 7;
  writing.scriptWriterId = seed.employees.find(p => p.roleKind === 'screenwriter' && p.studioId === 'player').id;
  writing.scriptAuthorId = writing.scriptWriterId;
  const extra = Object.keys(seed.catalogs.tags).find(id => !Object.values(writing.requiredTags).includes(id));
  writing.optionalTagsByAct = { act1: [], act2: [], act3: [] }; writing.optionalTags = [extra];
  const released = structuredClone(writing);
  Object.assign(released, { projectId: 'archived-fixture', scriptId: 'archived-script', title: 'An archived picture', stage: 'release', progress: 1, totalSpent: 1500, stageStartSpent: 1400,
    stageSpentByCompletedStage: { preprod: 200, prod: 800, post: 300 }, releaseRevenueTotal: 2200,
    releasePlan: { startDate: '1919-01-01', endDate: '1919-01-15', weeklyTheaters: [10, 20] } });
  released.team.editorId = seed.employees.find(p => p.roleKind === 'editor').id;
  released.team.composerId = seed.employees.find(p => p.roleKind === 'composer').id;
  released.team.castIds = ['missing-actor'];
  released.blockingReasons = ['Historical production delay'];
  seed.ui.archivedProjects.push(released);
  const scheduled = { ...structuredClone(released), projectId: 'scheduled-fixture', scriptId: 'scheduled-script', title: 'A scheduled picture', progress: 0,
    releasePlan: { startDate: '1921-01-01', endDate: '1921-01-15', weeklyTheaters: [10, 20] } };
  seed.ui.timeline.push(scheduled);
  const response = await page.request.put(origin + '/api/workspace', { headers: { 'x-studio-request': '1' }, data: { ...stored, mutationId: 'film-details-fixtures' } });
  assert.equal(response.status(), 200);
  await page.goto(origin + '/game/script'); await saved();
  const baseline = active((await read()).workspace);
  await page.getByRole('button', { name: writing.title, exact: true }).last().click();
  await page.waitForURL('**/film/*');
  const filmPage = page.getByRole('article', { name: 'Film project details', exact: true }); await filmPage.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.getByRole('heading', { name: '7 days left', exact: true }).waitFor();
  assert.equal(await page.getByRole('progressbar', { name: 'Film stage progress' }).getAttribute('value'), '65');
  for (const width of [1200, 1279, 1920]) {
    await page.setViewportSize({ width, height: 1044 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.waitForFunction(() => [...document.querySelectorAll('.fp-page img')].filter(i => i.getBoundingClientRect().top < innerHeight).every(i => i.complete && i.naturalWidth));
    await page.screenshot({ path: `output/film-project/overview-${width}.png`, animations: 'disabled' });
  }
  const tagButton = filmPage.locator(`[data-story-id="${extra}"]`);
  await tagButton.focus(); await page.keyboard.press('Enter');
  const description = seed.catalogs.tags[extra].description;
  assert.ok((await page.getByRole('dialog').innerText()).includes(description));
  await page.screenshot({ path: 'output/film-project/story-detail.png', animations: 'disabled' }); await close();
  assert.equal(await tagButton.evaluate(el => el === document.activeElement), true);
  await filmPage.getByRole('button', { name: /^View card:/ }).first().click();
  await page.locator('.personnel-inspector').waitFor(); await close();
  await page.goto(origin + '/film/archived-fixture'); await saved();
  await filmPage.waitFor();
  assert.equal(await page.getByRole('button', { name: 'Prepare this film', exact: true }).count(), 0);
  const finances = page.getByRole('region', { name: 'Project finances', exact: true });
  assert.ok((await finances.innerText()).includes('$700'));
  assert.ok((await finances.innerText()).includes('$2,200'));
  assert.equal(await finances.locator('.fp-fact').count(), 5);
  assert.ok((await page.getByRole('region', { name: 'Release plan', exact: true }).innerText()).includes('1919-01-15'));
  for (const role of ['Editor', 'Composer']) {
    const slot = page.locator(`[data-team-role="${role}"]`);
    await slot.getByRole('button', { name: /^View card:/ }).click(); await page.locator('.personnel-inspector').waitFor(); await close();
  }
  assert.ok((await page.locator('[data-team-role="Actor 1"]').innerText()).includes('missing-actor'));
  await page.setViewportSize({ width: 1279, height: 1044 });
  await page.locator('[aria-label="Project team"]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'output/film-project/team.png', animations: 'disabled' });
  await page.goto(origin + '/film/scheduled-fixture'); await saved();
  assert.ok((await finances.innerText()).includes('-$1,500'));
  assert.ok(!(await finances.innerText()).includes('$2,200'));
  await page.goto(origin + '/film/not-in-this-campaign'); await saved();
  await page.getByRole('heading', { name: 'Project unavailable', exact: true }).waitFor();
  assert.deepEqual(active((await read()).workspace), baseline, 'Viewing films and cards must not change campaign data');
  await page.goto('about:blank');
  if (process.env.GAME_CLIENT_SCRIPT) await promisify(execFile)(process.execPath, [process.env.GAME_CLIENT_SCRIPT, '--url', origin + '/film/' + encodeURIComponent(writing.projectId), '--actions-json', '{"steps":[{"buttons":[],"frames":1}]}', '--iterations', '1', '--pause-ms', '250', '--screenshot-dir', 'output/film-project/game-client']);
  assert.deepEqual(errors, []);
  console.log('PASS: desk navigation; actual writing progress; legacy tags and full descriptions; all crew inspectors; missing cast fallback; stage finances, scheduled revenue and archive guard; responsive layouts; read-only browsing; unavailable project.');
} catch (error) { await page.screenshot({ path: 'output/film-project/failure.png' }); throw error; }
finally { await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }); }
