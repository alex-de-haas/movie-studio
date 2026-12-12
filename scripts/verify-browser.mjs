import assert from 'node:assert/strict';
import { mkdir, readFile, mkdtemp, rm } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const directory = process.env.STUDIO_TEST_ORIGIN ? null : await mkdtemp(join(tmpdir(), 'studio-browser-'));
const server = directory ? createStudioServer({ dataDir: directory, env: {} }) : null;
if (server) await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const origin = process.env.STUDIO_TEST_ORIGIN || `http://127.0.0.1:${server.address().port}`;
let diagnosticPage;
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
const errors = [];
await mkdir('output/browser', { recursive: true });
try {
 const context = await browser.newContext({ viewport: { width: 1600, height: 1100 } });
 const page = await context.newPage(); diagnosticPage = page; page.on('pageerror', error => errors.push(error.message));
 const saved = async (target = page) => target.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).save === 'saved');
 const data = async () => (await (await page.request.get(`${origin}/api/workspace`)).json()).workspace;
 const active = workspace => workspace.campaigns.find(campaign => campaign.id === workspace.activeCampaignId).snapshot;
 await page.goto(`${origin}/editor/employees`); await saved();
 const original = await data(), firstId = original.activeCampaignId;
 const employeeCount = active(original).employees.length;
 assert.equal(await page.locator('[data-employee-id]').count(), employeeCount);
 const portraitSources = await page.locator('.employee-gallery-card img').evaluateAll(images => images.map(image => image.getAttribute('src')));
 assert.equal(new Set(portraitSources).size,16);
 for(const src of portraitSources) assert.ok(portraitSources.filter(value => value === src).length <= 3);
 const firstEmployeeId = active(original).employees[0].id;
 const originalFace = await page.locator(`[data-employee-id="${firstEmployeeId}"] img`).getAttribute('src');

 await page.getByRole('searchbox', {name:'Find a person'}).fill('No matching employee 12345');
 assert.equal(await page.locator('[data-employee-id]').count(), 0);
 await page.getByRole('button', {name:'Show all employees',exact:true}).click();
 await page.getByLabel('Profession', {exact:true}).selectOption('actor');
 assert.equal(await page.locator('[data-employee-id]').count(), active(original).employees.filter(person => person.roleKind === 'actor').length);
 await page.getByLabel('Profession', {exact:true}).selectOption('all');
 assert.equal(await page.locator('[data-employee-id]').count(), employeeCount);
 for (const width of [1200,1440,1920]) {
   await page.setViewportSize({width,height:1100});
   await page.evaluate(() => document.querySelectorAll('.employee-gallery img').forEach(image => { image.loading = 'eager'; }));
   await page.waitForFunction(() => [...document.querySelectorAll('.employee-gallery img')].every(image => image.complete && image.naturalWidth > 0));
   await page.evaluate(() => window.scrollTo(0,0));
   await page.screenshot({path:`output/browser/employee-gallery-${width}.png`,fullPage:true});
   assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false, `Gallery overflow at ${width}`);
 }
 await page.setViewportSize({width:1600,height:1100});
 
 await page.locator('.employee-gallery-actions').getByRole('button', { name: /^Edit / }).first().click();
 await page.getByRole('textbox', { name: 'Employee name' }).fill('Persistence Test Writer');
 await page.getByRole('button', { name: 'Сохранить', exact: true }).click(); await saved();
 let current = active(await data());
 const editedId = current.employees.find(person => person.name === 'Persistence Test Writer').id;
 assert.equal(current.ui.departments.flatMap(dept => dept.staff).find(person => person.id === editedId).name, 'Persistence Test Writer');
 await page.reload(); await saved(); assert.equal(await page.getByText('Persistence Test Writer', { exact: true }).count(), 1);
 assert.equal(await page.locator(`[data-employee-id="${firstEmployeeId}"] img`).getAttribute('src'), originalFace);
 await page.locator('.save-rail > button').first().click();
 await page.getByRole('textbox', { name: 'New campaign name' }).fill('Independent test studio');
 await page.getByRole('button', { name: 'New campaign', exact: true }).click(); await saved();
 assert.notEqual(active(await data()).employees.find(person => person.id === editedId).name, 'Persistence Test Writer');
 await page.locator('.campaign-list button').first().click(); await saved();
 assert.equal((await data()).activeCampaignId, firstId);
 assert.equal(active(await data()).employees.find(person => person.id === editedId).name, 'Persistence Test Writer');
 await page.getByRole('button', { name: 'Use these cards for new campaigns' }).click(); await saved();
 await page.getByRole('textbox', { name: 'New campaign name' }).fill('Published cards test');
 await page.getByRole('button', { name: 'New campaign', exact: true }).click(); await saved();
 assert.equal(active(await data()).employees.find(person => person.id === editedId).name, 'Persistence Test Writer');
 await page.getByRole('button', {name:'Open studio navigation',exact:true}).click();
 await page.getByRole('button', { name: 'Сброс', exact: true }).click(); await saved();
 assert.equal(active(await data()).employees.find(person => person.id === editedId).name, 'Persistence Test Writer');
 await page.goto(`${origin}/editor/json`); await saved();
 const tags = JSON.parse(await page.getByRole('textbox', {name: 'Tag catalog JSON'}).inputValue());
 const tagId = Object.keys(tags)[0]; tags[tagId].label = 'Durable story tag';
 await page.getByRole('textbox', {name:'Tag catalog JSON'}).fill(JSON.stringify(tags));
 await page.getByRole('button',{name:'Apply JSON',exact:true}).click(); await saved();
 await page.reload(); await saved();
 assert.equal(JSON.parse(await page.getByRole('textbox',{name:'Tag catalog JSON'}).inputValue())[tagId].label, 'Durable story tag');
 await page.screenshot({path:'output/browser/editor-json.png'});
 // An interrupted write keeps editable state and can be retried.
 await page.route('**/api/workspace', route => route.request().method() === 'PUT' ? route.abort('failed') : route.continue());
 tags[tagId].label = 'Retried story tag';
 await page.getByRole('textbox',{name:'Tag catalog JSON'}).fill(JSON.stringify(tags));
 await page.getByRole('button',{name:'Apply JSON',exact:true}).click();
 await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).save === 'error');
 await page.unroute('**/api/workspace');
 await page.getByRole('button',{name:'Save now',exact:true}).click(); await saved();
 assert.equal(active(await data()).catalogs.tags[tagId].label,'Retried story tag');
 // A stale second window must not replace the first window's save.
 const peer = await context.newPage(); peer.on('pageerror', error => errors.push(error.message));
 await peer.goto(`${origin}/editor/json`); await saved(peer);
 tags[tagId].label = 'Newer window tag';
 await page.getByRole('textbox',{name:'Tag catalog JSON'}).fill(JSON.stringify(tags));
 await page.getByRole('button',{name:'Apply JSON',exact:true}).click(); await saved();
 tags[tagId].label = 'Conflicting unsaved tag';
 await peer.getByRole('textbox',{name:'Tag catalog JSON'}).fill(JSON.stringify(tags));
 await peer.getByRole('button',{name:'Apply JSON',exact:true}).click();
 await peer.waitForFunction(() => JSON.parse(window.render_game_to_text()).save === 'conflict');
 assert.equal(active(await data()).catalogs.tags[tagId].label,'Newer window tag');
 const downloadPromise = peer.waitForEvent('download');
 await peer.getByRole('button',{name:'Export unsaved changes',exact:true}).click();
 const download = await downloadPromise;
 const exported = JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(active(exported).catalogs.tags[tagId].label,'Conflicting unsaved tag');
 await peer.screenshot({path:'output/browser/conflict.png'});
 await peer.close();
 await page.goto(`${origin}/desk`); await saved();
 await page.getByRole('button',{name:/Night on Harbor Street, script/}).click();
 assert.equal(await page.locator('.bureau-inspector h2').innerText(),'Night on Harbor Street');
 await page.getByRole('tab',{name:'Overview',exact:true}).focus();
 await page.keyboard.press('ArrowRight');
 assert.equal(await page.getByRole('tab',{name:'Team',exact:true}).getAttribute('aria-selected'),'true');
 assert.match(await page.getByRole('tabpanel').innerText(),/No team assigned/);
 await page.getByRole('tab',{name:'Finances',exact:true}).click();
 assert.match(await page.getByRole('tabpanel').innerText(),/24,000/);
 await page.getByRole('button',{name:'Full project details',exact:true}).click();
 await page.getByRole('article',{name:'Film project details',exact:true}).waitFor(); assert.equal(await page.getByRole('dialog').count(),0);
 await page.getByRole('button',{name:'Open department',exact:true}).click(); assert.match(page.url(),/\/game\/script$/);
 await page.goto(`${origin}/desk?hosty_launch=native`); await saved();
 assert.equal(await page.locator('html').getAttribute('data-hosty-launch'),'native');
 assert.equal(new URL(page.url()).searchParams.has('hosty_launch'),false);
 assert.equal(await page.getByRole('button',{name:'Studio',exact:true}).count(),0);
 await page.reload(); await saved(); assert.equal(await page.locator('html').getAttribute('data-hosty-launch'),'native');
 await page.goto(`${origin}/desk?hosty_launch=standalone`); await saved();
 await page.locator('.studio-desk').waitFor();
 const beforeDay = JSON.parse(await page.evaluate(() => window.render_game_to_text())).currentDate;
 await page.getByRole('button',{name:'Resume time',exact:true}).click();
 await page.evaluate(() => window.advanceTime(2000));
 if (await page.getByRole('button',{name:'Pause time',exact:true}).count()) await page.getByRole('button',{name:'Pause time',exact:true}).click();
 await saved();
 assert.notEqual(JSON.parse(await page.evaluate(() => window.render_game_to_text())).currentDate,beforeDay);
 await page.reload(); await saved(); await page.locator('.studio-desk').waitFor();
 assert.equal(JSON.parse(await page.evaluate(() => window.render_game_to_text())).timeSpeed,0);
 await page.screenshot({path:'output/browser/desk.png',fullPage:true});
 for (const width of [1200,1440,1920]) {
  await page.setViewportSize({width,height:1000});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false,`Desktop overflow at ${width}`);
  await page.screenshot({path:`output/browser/desk-${width}.png`,fullPage:true});
 }
 await page.setViewportSize({width:1440,height:1000});
 for (const route of ['employees','projects','editor/employees','editor/tags','game/script','game/preprod','game/prod','game/post','game/release','game/pavilion']) {
  await page.goto(`${origin}/${route}`); await saved();
  await page.locator('.bureau-content').waitFor();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await saved();
  await page.screenshot({path:`output/browser/${route.replaceAll('/','-')}.png`,fullPage:true});
  if (route === 'editor/employees') {
   
   await page.locator('.employee-gallery-actions').getByRole('button',{name:/^Edit /}).first().click();
   await page.getByRole('dialog').waitFor();
   await page.screenshot({path:'output/browser/employee-dialog.png',animations:'disabled'});
   await page.getByRole('button',{name:'Отмена',exact:true}).click();
  }
  if (route === 'employees') {
   await page.getByRole('button',{name:'Hire crew',exact:true}).click();
   await page.getByRole('dialog').waitFor();
   await page.screenshot({path:'output/browser/hire-dialog.png',animations:'disabled'});
   await page.getByRole('dialog').focus(); await page.keyboard.press('Escape');
   await page.getByRole('dialog').waitFor({state:'hidden'});
  }
 }
 await page.goto(`${origin}/desk`); await saved(); await page.locator('.studio-desk').waitFor();
 await page.screenshot({path:'output/browser/desk.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: complete employee gallery, search/profession filters and loaded portraits; employee synchronization/reload, campaign isolation, catalog publication/reset, tag reload, failed-save retry, conflict/export, project/department navigation, Hosty native mode, desktop layouts, inspector tabs and all department/editor routes; no page errors.');
} catch (error) { if (diagnosticPage) { await diagnosticPage.screenshot({path:'output/browser/failure.png',fullPage:true}); console.log((await diagnosticPage.locator('body').innerText()).slice(-4000)); } throw error;
} finally { await browser.close(); if (server) await new Promise(resolve => server.close(resolve)); if (directory) await rm(directory, {recursive:true,force:true}); }
