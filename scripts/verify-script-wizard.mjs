import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(join(tmpdir(), 'script-wizard-'));
const server = createStudioServer({ dataDir: directory, env: {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const saved = () => page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
const snapshot = async () => { const { workspace } = await (await page.request.get(origin + '/api/workspace')).json(); return workspace.campaigns.find(c => c.id === workspace.activeCampaignId).snapshot; };
const nextCards = () => page.getByRole('button', { name: 'Next: story cards', exact: true });
const nextForecast = () => page.getByRole('button', { name: 'Next: forecast', exact: true });
const closeInspector = async () => { await page.keyboard.press('Escape'); await page.locator('.personnel-inspector').waitFor({ state: 'detached' }); };
const chromeGeometry = () => page.evaluate(() => {
  const rect = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, bottom: r.bottom }; };
  return { hud: rect('.studio-chrome'), header: rect('.scw-header'), steps: rect('.scw-steps'), footer: rect('.scw-footer'), scroll: scrollY };
});
const checkPinnedLayout = async () => {
  await page.waitForFunction(() => Math.abs(document.querySelector('.scw-header').getBoundingClientRect().y - document.querySelector('.studio-chrome').getBoundingClientRect().bottom) < 1);
  const before = await chromeGeometry();
  const { width, height } = page.viewportSize();
  assert.equal(before.footer.x, 0);
  assert.equal(before.footer.width, width);
  assert.equal(before.footer.bottom, height);
  assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), height, 'No background page overflow remains');
  assert.equal(before.hud.y, 0);
  assert.ok(Math.abs(before.header.y - before.hud.bottom) < 1);
  const scroll = await page.locator('.scw-workspace').evaluate(node => {
    node.scrollTop = node.scrollHeight;
    const content = node.lastElementChild.getBoundingClientRect();
    return { top: node.scrollTop, end: content.bottom, bottom: node.getBoundingClientRect().bottom, max: node.scrollHeight - node.clientHeight };
  });
  assert.ok(Math.abs(scroll.top - scroll.max) <= 1);
  assert.ok(scroll.end <= scroll.bottom + 1, 'Final content is reachable above the footer');
  assert.ok(scroll.bottom <= before.footer.y);
  await page.locator('.scw-hand').evaluate(node => { node.scrollTop = node.scrollHeight; });
  await page.mouse.move(width / 2, before.footer.y + 5);
  await page.mouse.wheel(0, 500);
  assert.deepEqual(await chromeGeometry(), before, 'Only the workspace and hand scroll');
  await page.locator('.scw-workspace, .scw-hand').evaluateAll(nodes => nodes.forEach(node => { node.scrollTop = 0; }));
};
await mkdir('output/script-wizard', { recursive: true });
try {
  await page.goto(origin + '/game/script'); await saved();
  const initial = await snapshot();
  await page.getByRole('button', { name: 'New screenplay', exact: true }).click();
  await page.getByRole('heading', { name: 'Create a screenplay', exact: true }).waitFor();
  assert.equal(await nextCards().isDisabled(), true);
  assert.equal(await page.getByLabel('Age rating', { exact: true }).count(), 0, 'No derived rating on the details step');
  assert.equal(await page.locator('.scw-shell').evaluate(node => getComputedStyle(node).borderTopWidth), '0px');
  await page.getByRole('textbox', { name: 'Working title', exact: true }).fill('A voice in the rain');
  await page.getByRole('combobox', { name: 'Genre', exact: true }).selectOption('Drama');
  const writerId = await page.locator('[data-wizard-writer]').first().getAttribute('data-wizard-writer');
  const writer = initial.employees.find(p => p.id === writerId);
  await page.locator(`[data-wizard-writer="${writerId}"]`).dragTo(page.getByRole('button', { name: 'Choose screenplay writer', exact: true }));
  assert.equal(await page.locator('.scw-writer-slot .personnel-name').innerText(), writer.name);
  assert.equal(await page.locator(`[data-wizard-writer="${writerId}"]`).count(), 0);
  assert.equal(await page.locator('.personnel-inspector').count(), 0);
  await page.locator('.scw-author').getByRole('button', { name: /^View card:/ }).click();
  await page.locator('.personnel-inspector').getByRole('heading', { name: writer.name, exact: true }).waitFor();
  await closeInspector();
  assert.deepEqual(await snapshot(), initial);
  await page.getByRole('button', { name: 'Clear writer', exact: true }).click();
  assert.equal(await page.locator(`[data-wizard-writer="${writerId}"]`).count(), 1);
  assert.equal(await page.locator('.scw-writer-slot.is-empty > span > b').evaluate(node => getComputedStyle(node).fontSize), '35px');
  await page.locator(`[data-wizard-writer="${writerId}"]`).focus(); await page.keyboard.press('Enter');
  for (const width of [950, 1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1044 });
    const stats = await page.locator('.scw-writer-slot .personnel-stats').evaluate(node => {
      const bounds = node.getBoundingClientRect();
      return {
        fits: node.scrollWidth <= node.clientWidth + 1 && [...node.children].every(child => {
          const rect = child.getBoundingClientRect();
          return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
        }),
        values: [...node.querySelectorAll('b')].map(value => ({
          size: parseFloat(getComputedStyle(value).fontSize),
          weight: getComputedStyle(value).fontWeight,
        })),
      };
    });
    assert.ok(stats.fits, `Selected writer statistics fit at ${width}px`);
    assert.equal(stats.values.length, 2);
    assert.ok(stats.values.every(value => value.size <= 20 && value.weight === '600'), `Shared card typography at ${width}px`);
    await page.locator('.scw-writer-slot').screenshot({ path: `output/script-wizard/writer-${width}.png` });
  }
  for (const width of [1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.waitForFunction(() => [...document.querySelectorAll('.scw img')].every(i => i.complete && i.naturalWidth));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await checkPinnedLayout();
    await page.screenshot({ path: `output/script-wizard/basics-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 1100 });
  // A forged unknown card cannot replace the selected author.
  await page.locator('.scw-writer-slot').evaluate(node => { const dataTransfer = new DataTransfer(); dataTransfer.setData('application/x-moviestudio-writer', 'missing-person'); node.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer })); });
  await page.getByText('This writer is no longer available. Choose another card.', { exact: true }).waitFor();
  assert.equal(await page.locator('.scw-writer-slot .personnel-name').innerText(), writer.name);
  await nextCards().click();
  assert.equal(await nextForecast().isDisabled(), true);
  await page.getByLabel('Age rating', { exact: true }).waitFor();
  assert.equal(await page.getByLabel('Age rating', { exact: true }).textContent(), 'PG');
  await page.getByRole('button', { name: 'Auto-select tags', exact: true }).click();
  // Existing manual tag pickers remain available after automatic composition.
  await page.locator('.scw-tags button').first().click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Влияние:' }).first().click();
  await page.waitForFunction(() => document.querySelectorAll('[role=dialog]').length === 0);
  await page.locator('.scw-tags button').filter({ hasText: 'Модификатор протагониста' }).click();
  const modifierOptions = page.getByRole('dialog').locator('.grid button');
  if (await modifierOptions.count()) await modifierOptions.first().click();
  else await page.getByRole('dialog').getByRole('button', { name: 'Без модификатора', exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll('[role=dialog]').length === 0);
  await page.setViewportSize({ width: 1440, height: 800 });
  await checkPinnedLayout();
  assert.ok(await page.locator('.scw-workspace').evaluate(node => node.scrollHeight > node.clientHeight), 'Long composition scrolls in a short viewport');
  await page.screenshot({ path: 'output/script-wizard/story-short.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1100 });
  const compositionRating = await page.getByLabel('Age rating', { exact: true }).textContent();
  assert.ok(['PG', 'PG-13', 'R'].includes(compositionRating));
  const composition = await page.locator('.scw-tags').innerText();
  assert.ok(composition.length > 100);
  await page.screenshot({ path: 'output/script-wizard/story.png', fullPage: true });
  await nextForecast().click();
  await checkPinnedLayout();
  assert.equal(await page.getByLabel('Age rating', { exact: true }).textContent(), compositionRating, 'Forecast uses the current composition rating');
  const forecast = { days: parseInt(await page.getByTestId('wizard-days').innerText()), boxOffice: parseInt(await page.getByTestId('wizard-box-office').innerText()), artistic: parseInt(await page.getByTestId('wizard-artistic').innerText()) };
  await page.screenshot({ path: 'output/script-wizard/forecast.png', fullPage: true });
  await page.getByRole('button', { name: 'Previous step', exact: true }).click();
  assert.equal(await page.locator('.scw-tags').innerText(), composition);
  await page.getByRole('button', { name: 'Previous step', exact: true }).click();
  assert.equal(await page.locator('#script-title').inputValue(), 'A voice in the rain');
  assert.equal(await page.locator('#scw-genre').inputValue(), 'Drama');
  assert.equal(await page.getByLabel('Age rating', { exact: true }).count(), 0);
  assert.equal(await page.locator('.scw-writer-slot .personnel-name').innerText(), writer.name);
  assert.deepEqual(await snapshot(), initial, 'Wizard steps and automatic composition are not commissions');
  await nextCards().click(); await nextForecast().click();
  await page.getByRole('button', { name: 'Start writing', exact: true }).click(); await saved();
  await page.getByRole('heading', { name: 'The writing department', exact: true }).waitFor();
  const createdState = await snapshot();
  const created = createdState.ui.timeline.find(p => p.title === 'A voice in the rain');
  assert.ok(created);
  assert.equal(created.scriptWriterId, writer.id);
  assert.equal(created.ageRating, compositionRating, 'Commission keeps the rating shown on steps two and three');
  assert.equal(created.writeDaysTotal, forecast.days);
  assert.equal(created.boxOfficePotentialForecast, forecast.boxOffice);
  assert.equal(created.artisticValueForecast, forecast.artistic);
  assert.equal(createdState.ui.topBar.balance, initial.ui.topBar.balance - created.writeCost);
  assert.equal(createdState.ui.timeline.length, initial.ui.timeline.length + 1);
  await page.reload(); await saved();
  assert.equal((await snapshot()).ui.timeline.find(p => p.projectId === created.projectId).scriptWriterId, writer.id);
  // An already assigned writer is absent and forged drops cannot select them.
  await page.getByRole('button', { name: 'New screenplay', exact: true }).click();
  assert.equal(await page.locator(`[data-wizard-writer="${writer.id}"]`).count(), 0);
  await page.locator('.scw-writer-slot').evaluate((node, id) => { const dataTransfer = new DataTransfer(); dataTransfer.setData('application/x-moviestudio-writer', id); node.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer })); }, writer.id);
  assert.equal(await nextCards().isDisabled(), true);
  await page.locator('#script-title').fill('An unfinished thought');
  await page.locator('[data-wizard-writer]').first().click();
  // A selected writer fired from the shared inspector cannot be used by the wizard.
  await page.locator('.scw-author').getByRole('button', { name: /^View card:/ }).click();
  await page.locator('.personnel-inspector').getByRole('button', { name: 'Dismiss writer', exact: true }).click(); await saved();
  await page.locator('.personnel-inspector').waitFor({ state: 'detached' });
  assert.equal(await nextCards().isDisabled(), true);
  const beforeCancel = await snapshot();
  await page.getByRole('button', { name: 'Back to department', exact: true }).click();
  assert.deepEqual(await snapshot(), beforeCancel);
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden', 'Closing restores page scrolling');
  assert.deepEqual(errors, []);
  await saved();
  // Release the test campaign before a second browser opens it.
  await page.goto('about:blank');
  if (process.env.GAME_CLIENT_SCRIPT) await promisify(execFile)(process.execPath, [process.env.GAME_CLIENT_SCRIPT, '--url', origin + '/game/script', '--actions-json', '{"steps":[{"buttons":[],"frames":1}]}', '--iterations', '1', '--pause-ms', '250', '--screenshot-dir', 'output/script-wizard/game-client']);
  console.log('PASS: rating absent on step one and shared by composition, forecast and commission; viewport-pinned chrome, independent content scrolling at desktop widths and short height, three-step wizard, author drag/keyboard/inspection, retained inputs and tags, invalid/busy/stale writer rejection, exact forecast/commission agreement, one debit, reload and cancellation.');
} catch (error) {
  await page.screenshot({ path: 'output/script-wizard/failure.png', fullPage: true });
  console.error((await page.locator('body').innerText()).slice(-4000)); throw error;
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }); }
