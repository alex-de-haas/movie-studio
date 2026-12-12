import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(join(tmpdir(), 'personnel-presentation-'));
const server = createStudioServer({ dataDir: directory, env: {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const saved = () => page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
const pixels = () => page.locator('.card-rarity-particle-layer').evaluate(canvas => {
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let count = 0; for (let i = 3; i < data.length; i += 4) if (data[i]) count++;
  return count;
});
const active = grade => page.waitForFunction(expected => document.querySelector('.card-rarity-particle-layer')?.dataset.activeRarity === expected, grade);
const fit = async locator => {
  const issues = await locator.evaluateAll(cards => cards.flatMap(card => {
    const box = card.getBoundingClientRect();
    return [...card.querySelectorAll('.personnel-caption, .personnel-name, .personnel-age, .personnel-stats')].filter(node => {
      const r = node.getBoundingClientRect();
      return r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom || node.scrollWidth > node.clientWidth + 1;
    }).map(node => `${card.textContent}: ${node.className}`);
  }));
  assert.deepEqual(issues, [], 'Captions must fit their cards');
};
await mkdir('output/personnel-presentation', { recursive: true });
try {
  await page.goto(origin + '/editor/employees'); await saved();
  assert.equal(await page.locator('.card-rarity-particle-layer').count(), 1, 'StrictMode leaves one layer');
  const card = page.locator('.employee-gallery-card .personnel-art-card').first();
  assert.match(await card.locator('.personnel-age').getAttribute('aria-label'), /^\d+ years old$/);
  await fit(page.locator('.employee-gallery-card .personnel-art-card'));
  for (const grade of ['common', 'rare', 'epic', 'legendary']) {
    // Exercise each visual palette without editing the campaign or rarity rules.
    await card.evaluate((node, value) => { node.dataset.rarity = value; }, grade);
    await card.hover(); await active(grade); await page.waitForTimeout(250);
    assert.ok(await pixels() > 0, `${grade} particles render`);
  }
  await page.screenshot({ path: 'output/personnel-presentation/bank-hover.png' });
  await page.mouse.move(5, 5); await active(''); await page.waitForTimeout(400); assert.equal(await pixels(), 0);
  await page.keyboard.press('Tab'); await card.locator('..').focus(); await active('legendary');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await active(''); assert.equal(await pixels(), 0);
  await card.hover(); assert.equal(await pixels(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await active('legendary');
  await card.click(); await page.locator('.personnel-inspector').waitFor(); await active(''); assert.equal(await pixels(), 0, 'No particles behind the modal');
  const large = page.locator('.personnel-inspector .personnel-art-card');
  await large.hover(); await page.waitForTimeout(250); assert.ok(await pixels() > 0);
  await fit(large);
  await page.screenshot({ path: 'output/personnel-presentation/inspector.png' });
  await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto(origin + '/game/script'); await saved();
  const compact = page.locator('.sw-deck .personnel-art-card').first();
  await compact.hover(); await page.waitForTimeout(250); assert.ok(await pixels() > 0);
  assert.match(await compact.locator('.personnel-age').innerText(), /^\d+$/);
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  await compact.dispatchEvent('dragstart', { dataTransfer }); assert.equal(await pixels(), 0, 'Dragging disables decorative motion');
  await compact.dispatchEvent('dragend', { dataTransfer });
  await dataTransfer.dispose();
  for (const width of [1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1100 });
    await fit(page.locator('.personnel-art-card'));
    await page.screenshot({ path: `output/personnel-presentation/writers-${width}.png` });
  }
  // Both catalogs share frame dimensions and column breakpoints.
  for (const width of [1200, 1440, 1472, 1920]) {
    await page.setViewportSize({ width, height: 1100 });
    const measure = async (grid, cardSelector) => page.locator(grid).evaluate((node, selector) => {
      const card = node.querySelector(selector).getBoundingClientRect();
      return { columns: getComputedStyle(node).gridTemplateColumns.split(' ').length, width: card.width, height: card.height };
    }, cardSelector);
    await page.goto(origin + '/editor/employees'); await saved();
    const employees = await measure('.employee-gallery-grid', '.personnel-art-card');
    await page.goto(origin + '/editor/tags'); await saved();
    const tags = await measure('.tag-gallery-grid', '.story-art-card');
    assert.equal(tags.columns, employees.columns, `Matching catalog columns at ${width}`);
    assert.ok(Math.abs(tags.width - employees.width) < 1 && Math.abs(tags.height - employees.height) < 1, `Matching card frames at ${width}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.deepEqual(await page.locator('.tag-gallery-grid .story-art-card').evaluateAll(cards => cards.flatMap(card => {
      const box = card.getBoundingClientRect();
      return [...card.querySelectorAll('.story-card-heading,.story-card-caption,.story-card-metrics,.story-card-footer')].filter(node => {
        const r = node.getBoundingClientRect();
        return r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom || node.scrollWidth > node.clientWidth + 1;
      }).map(node => `${card.dataset.storyId}: ${node.className}`);
    })), [], 'Story card text fits the shared dimensions');
    await page.locator('.tag-gallery-grid .story-art-card').first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `output/personnel-presentation/tags-${width}.png` });
  }
  await page.setViewportSize({ width: 1472, height: 1100 });
  const storyCard = page.locator('.tag-gallery-grid .story-art-card').first();
  for (const grade of ['common', 'rare', 'epic', 'legendary']) {
    await page.getByLabel('Rarity', { exact: true }).selectOption(grade);
    await storyCard.hover(); await active(grade); await page.waitForTimeout(250);
    assert.ok(await pixels() > 0, `${grade} story card particles render`);
    await page.screenshot({ path: `output/personnel-presentation/story-${grade}-hover.png` });
  }
  await page.mouse.move(5, 5); await active(''); await page.waitForTimeout(400); assert.equal(await pixels(), 0);
  await page.keyboard.press('Tab'); await storyCard.focus(); await active('legendary');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await active(''); assert.equal(await pixels(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await active('legendary');
  await storyCard.click(); await page.locator('.story-card-inspector').waitFor(); await active(''); assert.equal(await pixels(), 0);
  await page.locator('.story-card-inspector .story-art-card').hover(); await active('legendary'); await page.waitForTimeout(250);
  assert.ok(await pixels() > 0, 'Story inspector uses the same effect layer');
  assert.equal(await page.locator('.card-rarity-particle-layer').count(), 1);
  await page.screenshot({ path: 'output/personnel-presentation/story-inspector.png' });
  await page.keyboard.press('Escape');
  await page.goto(origin + '/studio'); await saved(); assert.equal(await pixels(), 0);
  await page.goto('about:blank');
  if (process.env.GAME_CLIENT_SCRIPT) await promisify(execFile)(process.execPath, [process.env.GAME_CLIENT_SCRIPT, '--url', origin + '/editor/tags', '--actions-json', '{"steps":[{"buttons":[],"frames":1}]}', '--iterations', '1', '--pause-ms', '250', '--screenshot-dir', 'output/personnel-presentation/game-client']);
  assert.deepEqual(errors, []);
  console.log('PASS: matching catalog dimensions and columns, story cards and inspectors with four rarity palettes, card caption bounds, age at all sizes, four hover palettes, keyboard focus, idle cleanup, reduced motion, modal occlusion, drag cleanup, navigation and 1200/1440/1920 layouts.');
} catch (error) { await page.screenshot({ path: 'output/personnel-presentation/failure.png' }); throw error; }
finally { await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }); }
