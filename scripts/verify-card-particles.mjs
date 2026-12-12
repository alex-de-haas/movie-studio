import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.CARD_STUDY_ORIGIN || 'http://127.0.0.1:4191';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', e => { if (e.type() === 'error') errors.push(e.text()); });
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
const hasPixels = () => page.locator('.card-particle-layer').evaluate(canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0));
await mkdir('output/card-particles', { recursive: true });
try {
  await page.goto(origin + '/collectible-card-study.html?art=full');
  await page.waitForFunction(() => window.render_game_to_text && portrait.complete && portrait.naturalWidth);
  assert.equal((await state()).animating, false);
  assert.equal(await hasPixels(), false);
  for (const grade of ['common', 'rare', 'epic', 'legendary']) {
    await page.locator(`#card-grid [data-select="${grade}"] .card`).hover();
    await page.evaluate(() => window.advanceTime(500));
    assert.equal((await state()).activeGrade, grade);
    assert.equal(await hasPixels(), true);
    assert.equal(await page.locator('.card-particle-layer').evaluate(c => getComputedStyle(c).pointerEvents), 'none');
    await page.screenshot({ path: `output/card-particles/${grade}.png` });
  }
  // Leaving the page's cards drains the animation instead of running indefinitely.
  await page.mouse.move(5, 5);
  await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).animating);
  assert.equal(await hasPixels(), false);
  await page.getByLabel('Hover particles', { exact: true }).uncheck();
  await page.locator('#card-grid [data-select="epic"] .card').hover();
  assert.equal((await state()).particles, 0);
  assert.equal((await state()).animating, false);
  await page.getByLabel('Hover particles', { exact: true }).check();
  await page.mouse.move(5, 5);
  await page.keyboard.press('Tab');
  await page.locator('#card-grid [data-select="rare"]').focus();
  await page.evaluate(() => window.advanceTime(300));
  assert.equal((await state()).activeGrade, 'rare');
  // Selection rerenders, treatment switching, assignment and reversing stay intact.
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#card-grid [data-select="rare"]').getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Printed frame', exact: true }).click();
  await page.locator('#card-grid [data-select="epic"] .card').hover();
  await page.evaluate(() => window.advanceTime(300));
  assert.equal((await state()).activeGrade, 'epic');
  await page.getByRole('button', { name: 'Full artwork', exact: true }).click();
  await page.locator('[data-view="assignment"]').click();
  await page.getByRole('button', { name: 'Assign Grace', exact: true }).click();
  await page.locator('#candidate-card .card').hover();
  assert.equal((await state()).activeGrade, 'rare');
  await page.locator('[data-view="inspection"]').click();
  await page.getByRole('button', { name: 'View reverse', exact: true }).click();
  await page.locator('#inspection-card .card').hover();
  await page.evaluate(() => window.advanceTime(300));
  assert.equal((await state()).activeGrade, 'rare');
  assert.equal(await page.locator('#inspection-card .card').getAttribute('data-back'), 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('#hover-particles').disabled && !JSON.parse(window.render_game_to_text()).animating);
  assert.equal(await page.getByLabel('Hover particles', { exact: true }).isDisabled(), true);
  assert.equal(await hasPixels(), false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-view="assignment"]').click();
  assert.equal(await page.getByRole('button', { name: 'Remove assignment', exact: true }).isVisible(), true);
  await page.getByRole('button', { name: 'Remove assignment', exact: true }).click();
  await page.locator('[data-view="collection"]').click();
  for (const width of [1200, 1920]) {
    await page.setViewportSize({ width, height: 1200 });
    await page.locator('#card-grid [data-select="legendary"] .card').hover();
    await page.evaluate(() => window.advanceTime(500));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: `output/card-particles/desktop-${width}.png` });
  }
  await page.goto(origin + '/collectible-card-study.html?particles=off');
  assert.equal(await page.getByLabel('Hover particles', { exact: true }).isChecked(), false);
  if (process.env.GAME_CLIENT_SCRIPT) await promisify(execFile)(process.execPath, [process.env.GAME_CLIENT_SCRIPT, '--url', origin + '/collectible-card-study.html?art=full', '--click-selector', '#card-grid [data-select="legendary"]', '--actions-json', '{"steps":[{"buttons":[],"frames":20}]}', '--iterations', '1', '--pause-ms', '250', '--screenshot-dir', 'output/card-particles/game-client']);
  assert.deepEqual(errors, []);
  console.log('PASS: all rarity particles, pointer/keyboard activation, idle/off/reduced-motion stop, canvas pixels, click-through selection, full/printed/reverse views, assignment preservation and desktop resize.');
} finally { await browser.close(); }
