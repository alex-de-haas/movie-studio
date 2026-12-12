import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(join(tmpdir(), 'preprod-board-'));
const server = createStudioServer({ dataDir: directory, env: {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1472, height: 1100 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const saved = () => page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
const snapshot = async () => { const { workspace } = await (await page.request.get(origin + '/api/workspace')).json(); return workspace.campaigns.find(c => c.id === workspace.activeCampaignId).snapshot; };
const close = async () => { await page.getByRole('dialog').getByRole('button', {name:'Close',exact:true}).click(); await page.getByRole('dialog').waitFor({state:'detached'}); };
await mkdir('output/preprod-department', { recursive: true });
try {
  await page.goto(origin + '/game/script'); await saved();
  const writingWidth = await page.locator('.sw-manager-card').evaluate(node => node.getBoundingClientRect().width);
  await page.goto(origin + '/game/preprod'); await saved();
  await page.getByRole('heading', { name:'The pre-production department',exact:true }).waitFor();
  assert.equal(await page.locator('.sw-manager-card').evaluate(node => node.getBoundingClientRect().width), writingWidth);
  assert.equal(await page.locator('.pp-management').count(), 0);
  const initial = await snapshot();
  assert.equal(await page.locator('[data-preprod-project]').count(), initial.ui.timeline.filter(p => p.stage === 'preprod').length);
  const ready = initial.ui.timeline.find(p => p.stage === 'script' && ['ready','purchased'].includes(p.scriptStatus));
  assert.ok(ready);
  for (const width of [1200,1472,1920]) {
    await page.setViewportSize({width,height:1100});
    await page.waitForFunction(() => [...document.querySelectorAll('.po-room img')].every(i => i.complete && i.naturalWidth));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({path:`output/preprod-department/overview-${width}.png`,fullPage:true});
  }
  await page.setViewportSize({width:1472,height:1100});
  await page.locator('.sw-manager-card button').click(); await page.locator('.personnel-inspector').waitFor(); await close();
  assert.equal(await page.getByRole('button',{name:'Hire crew',exact:true}).count(), 0);
  await page.getByRole('button',{name:'View film details',exact:true}).first().click(); await page.getByRole('article',{name:'Film project details',exact:true}).waitFor(); assert.equal(await page.getByRole('dialog').count(),0); await page.getByRole('button',{name:'Open department',exact:true}).click();
  await page.getByLabel('Find a ready screenplay').fill('nothing-matches');
  await page.getByText('No screenplays match this title.',{exact:true}).waitFor();
  await page.getByLabel('Find a ready screenplay').fill('');
  assert.deepEqual((await snapshot()).ui.timeline, initial.ui.timeline, 'Inspection and search preserve projects');
  await page.getByRole('button',{name:/^Choose a screenplay/}).click();
  const choice = page.getByRole('dialog').locator(`[data-ready-project="${ready.projectId}"]`);
  await choice.getByRole('button',{name:'Plan this film',exact:true}).focus(); await page.keyboard.press('Enter'); await saved();
  await page.getByRole('region',{name:'Film preparation',exact:true}).waitFor();
  const beforeSteps = (await snapshot()).ui.timeline;
  const stepButtons = page.getByRole('navigation', {name:'Preparation steps', exact:true}).getByRole('button');
  for (const [width, height] of [[1200, 800], [1279, 1044], [1920, 1100]]) {
    await page.setViewportSize({width, height});
    for (const step of [2, 1, 0]) {
      await stepButtons.nth(step).click();
      assert.equal(await stepButtons.nth(step).getAttribute('aria-current'), 'step');
      await page.waitForFunction(() => Math.abs(document.querySelector('.pw-root').getBoundingClientRect().top - document.querySelector('.studio-chrome').getBoundingClientRect().bottom) < 1);
      const before = await page.locator('.pw-root .scw-footer').boundingBox();
      assert.equal(before.x, 0); assert.equal(before.width, width); assert.equal(before.y + before.height, height);
      assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), height);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.locator('.pw-root .pp-workspace').evaluate(node => {node.scrollTop = node.scrollHeight;});
      assert.deepEqual(await page.locator('.pw-root .scw-footer').boundingBox(), before);
      assert.equal(await page.evaluate(() => scrollY), 0);
      await page.locator('.pw-root .pp-workspace').evaluate(node => {node.scrollTop = 0;});
      assert.equal(await page.locator('.pw-root .pw-panel:visible').count(), 1);
      if (step === 2) assert.equal(await page.getByRole('button', {name:'Start preparation', exact:true}).isDisabled(), true);
      if (step === 1) await page.getByRole('heading', {name:'Location cards', exact:true}).waitFor();
      if (step === 0) await page.getByRole('heading', {name:'Your casting deck', exact:true}).waitFor();
      await page.screenshot({path:`output/preprod-department/wizard-${width}-step-${step + 1}.png`});
    }
  }
  await stepButtons.nth(2).click();
  await page.getByRole('button', {name:'Assign producer',exact:true}).click();
  assert.equal(await stepButtons.nth(0).getAttribute('aria-current'), 'step');
  await page.waitForFunction(() => document.querySelector('[data-preparation-slot="producer"]') === document.activeElement);
  assert.equal(await page.locator('[data-preparation-slot="producer"]').getAttribute('data-active'), 'true');
  await stepButtons.nth(2).click();
  await page.locator('.pw-review-scenes button').first().click();
  assert.equal(await stepButtons.nth(1).getAttribute('aria-current'), 'step');
  assert.equal(await page.locator('[data-scene-slot]').first().getAttribute('data-active'), 'true');
  assert.deepEqual((await snapshot()).ui.timeline, beforeSteps, 'Step navigation never edits or commissions a film');
  await page.setViewportSize({width:1472,height:1100});

  await page.getByRole('button',{name:'Leave preparation',exact:true}).click(); await saved();
  const draft = page.locator(`[data-preprod-project="${ready.projectId}"]`);
  await draft.getByRole('button',{name:'Continue planning',exact:true}).waitFor();
  assert.equal(await page.locator(`.po-ready-list [data-ready-project="${ready.projectId}"]`).count(), 0);
  await page.reload(); await saved();
  await draft.getByRole('button',{name:'Continue planning',exact:true}).click(); await saved();
  await page.getByRole('region',{name:'Film preparation',exact:true}).waitFor();
  await page.getByRole('button',{name:'Leave preparation',exact:true}).click(); await saved();
  assert.equal((await snapshot()).ui.topBar.balance, initial.ui.topBar.balance, 'Planning navigation does not charge preparation');
  await page.screenshot({path:'output/preprod-department/with-draft.png',fullPage:true});
  await page.getByRole('button',{name:'Dismiss manager',exact:true}).click(); await saved();
  await page.getByRole('alert').filter({hasText:'The department is stopped.'}).waitFor();
  assert.equal(await page.getByRole('button',{name:/^Choose a screenplay/}).isDisabled(),true);
  assert.equal(await draft.getByRole('button',{name:'Continue planning',exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'Hire a manager',exact:true}).click(); await page.getByRole('dialog').waitFor(); await close();
  assert.deepEqual(errors,[]);
  await page.goto('about:blank');
  if (process.env.GAME_CLIENT_SCRIPT) await promisify(execFile)(process.execPath,[process.env.GAME_CLIENT_SCRIPT,'--url',origin+'/game/preprod','--actions-json','{"steps":[{"buttons":[],"frames":1}]}','--iterations','1','--pause-ms','250','--screenshot-dir','output/preprod-department/game-client']);
  console.log('PASS: shared manager layout; desktop bounds; project and manager dialogs; screenplay search and keyboard selection; planning/resume/reload without charges; stopped department and manager hiring entry.');
} catch(error) { await page.screenshot({path:'output/preprod-department/failure.png',fullPage:true}); throw error; }
finally { await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory,{recursive:true,force:true}); }
