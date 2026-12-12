import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(join(tmpdir(), 'production-plan-'));
const server = createStudioServer({ dataDir: directory, env: {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1585, height: 1100 } });
const errors = []; page.on('pageerror', error => errors.push(error.message));
const saved = () => page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
const read = async () => (await page.request.get(origin + '/api/workspace')).json();
const active = workspace => workspace.campaigns.find(c => c.id === workspace.activeCampaignId).snapshot;
await mkdir('output/production-plan', { recursive: true });
try {
  await page.goto(origin + '/projects'); await saved();
  assert.equal(new URL(page.url()).pathname, '/desk', 'Legacy project links redirect to the single overview');
  const stored = await read(); await page.goto('about:blank');
  // The fixture belongs to this disposable server, never the live campaign.
  const seed = active(stored.workspace);
  const writing = seed.ui.timeline.find(p => p.stage === 'script');
  Object.assign(writing, { scriptStatus: 'in_progress', writeDaysTotal: 20, writeDaysLeft: 7 });
  writing.scriptWriterId = seed.employees.find(p => p.roleKind === 'screenwriter' && p.studioId === 'player').id;
  const released = { ...structuredClone(writing), projectId: 'archive-test', scriptId: 'archive-script', title: 'Archived picture', stage: 'release', progress: 1,
    totalSpent: 1500, stageStartSpent: 1400, stageSpentByCompletedStage: { preprod: 200, prod: 800, post: 300 }, releaseRevenueTotal: 2200,
    releasePlan: { startDate: '1919-01-01', endDate: '1919-01-15', weeklyTheaters: [10, 20] } };
  seed.ui.archivedProjects.push(released);
  const blocked = seed.ui.timeline.find(p => p.stage === 'preprod');
  blocked.blockingReasons = ['Cast is busy on another picture.'];
  const post = { ...structuredClone(released), projectId: 'post-test', scriptId: 'post-script', title: 'Editing picture', stage: 'post', progress: .4, blockingReasons: [], releasePlan: undefined };
  delete post.team.editorId; delete post.team.composerId;
  seed.ui.timeline.push(post);
  const response = await page.request.put(origin + '/api/workspace', { headers: { 'x-studio-request': '1' }, data: { ...stored, mutationId: 'plan-fixture' } });
  assert.equal(response.status(), 200);
  await page.goto(origin + '/desk'); await saved();
  const baseline = active((await read()).workspace);
  const plan = page.getByRole('region', { name: 'Studio production plan' });
  await plan.waitFor();
  assert.equal(await page.locator('[data-project-id]').count(), baseline.ui.timeline.length);
  const row = page.locator(`[data-project-id="${writing.projectId}"]`);
  assert.ok((await row.getAttribute('aria-label')).includes('65 percent'));
  await row.click();
  assert.ok((await page.locator('.bureau-inspector').innerText()).includes('7'));
  assert.ok((await page.locator('.bureau-inspector').innerText()).includes('Box-office potential'));
  await page.locator(`[data-project-id="${blocked.projectId}"]`).click();
  assert.ok((await page.locator('.bureau-inspector').innerText()).includes('Cast is busy on another picture.'));
  assert.equal(await page.locator('[data-project-id="post-test"]').getAttribute('data-tone'), 'attention');
  await row.click();
  for (const width of [1200, 1585, 1920]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.screenshot({ path: `output/production-plan/overview-${width}.png`, fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  await page.getByRole('button', { name: 'View Pre-production projects', exact: true }).click();
  assert.equal(await page.getByRole('combobox', { name: 'Filter by stage' }).inputValue(), 'preprod');
  assert.equal(await page.locator('[data-project-id]').count(), baseline.ui.timeline.filter(p => p.stage === 'preprod').length);
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.getByRole('button', { name: 'Open studio projects', exact: true }).click();
  assert.equal(await page.getByRole('combobox', { name: 'Filter by stage' }).inputValue(), 'all');
  await page.getByRole('textbox', { name: 'Find a film' }).fill('no such picture');
  await page.getByText('No films match these filters.', { exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Full project details', exact: true }).count(), 0);
  await page.getByRole('button', { name: 'Open production plan from date', exact: true }).click();
  assert.equal(await page.getByRole('textbox', { name: 'Find a film' }).inputValue(), '');
  await page.getByRole('button', { name: /^Archive \d/ }).click();
  assert.equal(await page.locator('[data-project-id="archive-test"]').count(), 1);
  await page.locator('[data-project-id="archive-test"]').click();
  assert.equal(await page.locator('.bureau-inspector-actions .bureau-primary').count(), 0);
  await page.getByRole('tab', { name: 'Finances', exact: true }).click();
  const finances = await page.getByRole('tabpanel').innerText();
  for (const value of ['$2,200', '$700', '$1,500', 'Screenplay']) assert.ok(finances.includes(value));
  await page.getByRole('button', { name: 'Full project details', exact: true }).click();
  await page.getByRole('article', { name: 'Film project details', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Production plan', exact: true }).click();
  assert.equal(new URL(page.url()).pathname, '/desk');
  await page.goBack(); await page.goBack();
  assert.equal(await page.getByRole('button', { name: /^Archive \d/ }).getAttribute('aria-pressed'), 'true');
  await saved();
  assert.deepEqual(active((await read()).workspace), baseline, 'Overview navigation must not mutate the campaign');
  assert.deepEqual(errors, []);
  console.log('Production plan: unified entry points, stage filters, history, search, archive, finances, details, responsive layout and read-only navigation passed.');
} catch (error) {
  await page.screenshot({ path: 'output/production-plan/failure.png', fullPage: true }); throw error;
} finally {
  await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true });
}
