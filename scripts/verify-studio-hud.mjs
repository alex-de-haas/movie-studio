import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStudioServer } from '../server/server.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const directory=await mkdtemp(join(tmpdir(),'studio-hud-'));
const server=createStudioServer({dataDir:directory,env:{}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const saved=()=>page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).save==='saved');
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
const snapshot=async()=>{const {workspace}=await(await page.request.get(`${origin}/api/workspace`)).json();return workspace.campaigns.find(c=>c.id===workspace.activeCampaignId).snapshot;};
const close=async()=>{const count=await page.locator('[role=dialog][data-state=open]').count();await page.getByRole('dialog').last().getByRole('button',{name:'Close',exact:true}).focus();await page.keyboard.press('Escape');await page.waitForFunction(expected=>document.querySelectorAll('[role=dialog][data-state=open]').length===expected,count-1);await page.locator('[role=dialog][data-state=closed]').waitFor({state:'detached'});};
await mkdir('output/studio-hud',{recursive:true});
try {
 await page.goto(`${origin}/studio`);await saved();
 await page.getByRole('navigation',{name:'Studio buildings'}).waitFor();
 const initial=await snapshot();
 assert.equal(await page.locator('[data-facility-id]').count(),5);
 assert.equal(await page.locator('.studio-command-bar small').count(),0,'Command labels have moved to tooltips');
 assert.equal(await page.getByRole('button',{name:'Open studio projects',exact:true}).locator('strong').count(),0,'Films retains its link without a count');
 assert.equal(await page.getByRole('button',{name:'Open studio decisions',exact:true}).count(),0);
 assert.ok((await page.locator('.studio-command-bar').boundingBox()).height<=48,'Compact command row');
 await page.getByRole('button',{name:'Studio reputation',exact:true}).hover();
 await page.getByRole('tooltip').filter({hasText:'Reputation'}).waitFor();
 await page.mouse.move(0,0);
 await page.getByRole('button',{name:'Open studio projects',exact:true}).focus();
 await page.getByRole('tooltip').filter({hasText:'All films and projects'}).waitFor();
 await page.keyboard.press('Escape');

 assert.equal(await page.getByRole('button',{name:'Open studio employees',exact:true}).locator('strong').innerText(),String(initial.employees.filter(p=>p.studioId==='player').length));
 assert.ok(await page.locator('[data-facility-id="script"] [aria-label="Needs attention"]').count());
 const writing=initial.ui.timeline.filter(project=>project.stage==='script');
 assert.equal(await page.locator('[data-facility-id="script"] [data-hud-project]').count(),Math.min(3,writing.length));
 assert.equal(await page.locator('.pipeline-film-state').count(),0,'Shelf statuses use icons rather than a separate text line');
 const readyShelf=writing.find(project=>['ready','purchased'].includes(project.scriptStatus));
 if(readyShelf){
  const readyCard=page.locator(`[data-hud-project="${readyShelf.projectId}"]`);
  assert.equal(await readyCard.locator('.pipeline-status-icon').count(),1);
  await readyCard.focus();await page.getByRole('tooltip').filter({hasText:'Ready for preparation'}).waitFor();await page.keyboard.press('Escape');
 }
 assert.equal(await page.getByRole('button',{name:'Inspect Sound stage 1' ,exact:true}).count(),0,'Stages have moved out of the top shelf');
 await page.getByRole('button',{name:'View Writing department projects',exact:true}).focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('[data-project-id]').count(),writing.length);
 for(const project of writing){
  const row=page.locator(`[data-project-id="${project.projectId}"]`);
  if(['ready','purchased'].includes(project.scriptStatus))assert.ok((await row.innerText()).includes('Ready for preparation'));
 }
 await page.screenshot({path:'output/studio-hud/department-projects.png',animations:'disabled'});
 assert.equal(new URL(page.url()).pathname,'/desk');
 assert.equal(new URL(page.url()).search,'?stage=script');
 assert.equal(await page.getByRole('dialog').count(),0);
 const projectId=await page.locator('[data-hud-project]').first().getAttribute('data-hud-project');
 await page.locator('[data-hud-project]').first().click();await saved();
 assert.equal(new URL(page.url()).pathname,`/film/${encodeURIComponent(projectId)}`);
 assert.deepEqual((await snapshot()).ui.timeline,initial.ui.timeline,'Project navigation is read-only');

 for(const [name,id] of [['Writing department','script'],['Pre-production','preprod'],['Production','prod'],['Post-production','post'],['Distribution','release']]) {
  await page.getByRole('button',{name:`Open ${name}`,exact:true}).click();
  assert.equal(new URL(page.url()).pathname,`/game/${id}`);
  assert.equal(await page.locator(`[data-facility-id="${id}"]`).getAttribute('aria-current'),'page');
 }
 await page.getByRole('button',{name:'Studio budget',exact:true}).click();
 await page.getByRole('heading',{name:'Расходы студии',exact:true}).waitFor();await close();
 for(const name of ['Studio reputation','Studio influence']) {
  await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('heading',{name:'Studio standing',exact:true}).waitFor();await close();
 }
 await page.getByRole('button',{name:'Open production plan from date',exact:true}).click();
 await page.getByRole('heading',{name:'Production plan',exact:true}).waitFor();
 assert.equal(new URL(page.url()).pathname,'/desk');
 assert.equal(await page.getByRole('dialog').count(),0);
 await page.getByRole('button',{name:'Open studio projects',exact:true}).click();
 assert.equal(new URL(page.url()).pathname,'/desk');
 await page.getByRole('button',{name:'Open studio employees',exact:true}).click();await saved();
 assert.equal(new URL(page.url()).pathname,'/team');
 const roster=await snapshot(),owned=roster.employees.filter(p=>p.studioId==='player').map(p=>p.id).sort();
 assert.deepEqual((await page.locator('[data-employee-id]').evaluateAll(nodes=>nodes.map(node=>node.dataset.employeeId))).sort(),owned);
 assert.equal(await page.getByRole('button',{name:'Добавить сотрудника',exact:true}).count(),0);
 await page.locator('.employee-gallery-card').first().click();
 assert.equal(await page.getByRole('dialog').getByRole('button',{name:'Редактировать',exact:true}).count(),0);await close();
 await page.getByRole('button',{name:'Open studio navigation',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'Studio board',exact:true}).count(),0);
 await page.getByRole('button',{name:/Проекты/}).click();
 assert.equal(new URL(page.url()).pathname,'/desk');
 await page.getByRole('dialog').waitFor({state:'hidden'});
 await page.locator('[role=dialog][data-state=closed]').waitFor({state:'detached'});
 const beforeDate=(await state()).currentDate;
 await page.getByRole('button',{name:'Increase speed',exact:true}).click();
 assert.equal((await state()).timeSpeed,1);
 await page.evaluate(()=>window.advanceTime(2000));
 await page.getByRole('button',{name:'Pause time',exact:true}).click();await saved();
 assert.notEqual((await state()).currentDate,beforeDate);assert.equal((await state()).timeSpeed,0);
 await page.getByRole('button',{name:'Open all buildings',exact:true}).click();
 assert.equal(await page.locator('[data-owned-building]').count(),initial.ui.departments.filter(department=>department.built!==false).length);
 const ownedArt=await page.locator('[data-owned-building] img').evaluateAll(images=>images.map(image=>image.getAttribute('src')));
 assert.equal(await page.locator('[data-owned-building="pavilion"]').count(),1);
 await page.screenshot({path:'output/studio-hud/all-buildings.png',animations:'disabled'});
 assert.equal(await page.getByRole('dialog').getByRole('button',{name:'Open building catalog',exact:true}).count(),0);
 await close();
 await page.getByRole('button',{name:'Open building catalog',exact:true}).click();
 const beforeCatalog=await snapshot();
 const shelfArt=await page.locator('.pipeline-art img').evaluateAll(images=>images.map(image=>image.getAttribute('src')));
 const planArt=await page.locator('.building-plan-card img').evaluateAll(images=>images.map(image=>image.getAttribute('src')));
 assert.equal(new Set([...ownedArt,...shelfArt,...planArt]).size,11,'Every building type must have its own illustration');
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.building-plan-card img')).every(image=>image.complete&&image.naturalWidth>0));
 await page.locator('[data-building-plan="research"]').click();
 assert.equal(await page.locator('[data-building-plan="research"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.getByRole('button',{name:'Start construction',exact:true}).isDisabled(),false);
 assert.equal(await page.locator('[data-building-plan="script"]').count(),0);
 assert.equal(await page.locator('[data-building-plan="pavilion"]').count(),0);
 assert.deepEqual(await snapshot(),beforeCatalog);
 await page.screenshot({path:'output/studio-hud/building-catalog.png',animations:'disabled'});await close();
 await page.getByRole('button',{name:'Open all buildings',exact:true}).click();
 await page.getByRole('button',{name:'Inspect sound stage complex',exact:true}).click();
 assert.equal(await page.locator('.stage-complex-list > button').count(),initial.ui.pavilion.stagesTotal);
 await page.getByRole('button',{name:'Inspect Sound stage 1',exact:true}).click();
 await page.getByRole('heading',{name:'Sound stage 1',exact:true}).waitFor();
 assert.ok(await page.getByRole('dialog').last().getByRole('button',{name:/Paper Lantern/}).count());
 await page.screenshot({path:'output/studio-hud/stage-inspector.png',animations:'disabled'});await close();
 await page.getByRole('heading',{name:'Sound stage complex',exact:true}).waitFor();
 await page.getByRole('button',{name:'Back to all buildings',exact:true}).click();
 await page.getByRole('heading',{name:'All buildings',exact:true}).waitFor(); await close();
 for(const width of [1200,1279,1440,1920]) {
  await page.setViewportSize({width,height:1000});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.pipeline-art img')).every(img=>img.complete&&img.naturalWidth>0));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`HUD overflow at ${width}`);
  assert.equal(await page.locator('.facility-shelf').evaluate(node=>node.scrollWidth<=node.clientWidth),true,`All five stages fit at ${width}`);
  assert.ok(await page.locator('.pipeline-card').evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height===126 && node.scrollHeight<=node.clientHeight)), 'Cards preserve shelf height without clipped content');
  assert.ok(await page.locator('.pipeline-progress').evaluateAll(nodes=>nodes.every(node=>{
    const card=node.closest('.pipeline-card').getBoundingClientRect();
    const track=node.getBoundingClientRect();return track.width/card.width>.58&&track.width/card.width<.68&&track.height===2;
  })), 'Progress tracks occupy roughly two thirds of each card');
  assert.ok(await page.locator('.pipeline-card').evaluateAll(cards=>cards.every(card=>{
    const bounds=card.getBoundingClientRect();
    return [...card.querySelectorAll('.pipeline-heading,.pipeline-films,.pipeline-more')].every(node=>node.getBoundingClientRect().left>=bounds.left+bounds.width/3);
  })), 'The left third stays clear of department/project text');
  assert.ok(await page.locator('.pipeline-film').evaluateAll(rows=>rows.every(row=>{
    const track=row.querySelector('.pipeline-progress').getBoundingClientRect();
    const percentage=row.querySelector('.pipeline-percent').getBoundingClientRect();
    return Math.abs(track.right-percentage.right)<1&&percentage.bottom<=track.top;
  })), 'Percentages sit above the right edge of their progress track');
  await page.mouse.move(0,0);await page.keyboard.press('Escape');
  await page.screenshot({path:`output/studio-hud/studio-${width}.png`,animations:'disabled'});
 }
 for(const route of ['/team','/editor/tags','/game/preprod','/workshop','/desk']) {
  await page.goto(origin+route);await saved();
  await page.getByRole('button',{name:'Open studio employees',exact:true}).waitFor();
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  const bounds=await page.locator('.studio-chrome').boundingBox();assert.equal(bounds.y,0);
  assert.equal(await page.getByRole('button',{name:'Resume time',exact:true}).count(),1);
 }
 await page.goto(origin+'/studio');await saved();
 await page.getByRole('button',{name:'Open studio navigation',exact:true}).click();
 await page.getByRole('button',{name:'Банк сотрудников',exact:true}).click();
 assert.equal(new URL(page.url()).pathname,'/editor/employees');
 assert.equal(await page.locator('[data-employee-id]').count(),(await snapshot()).employees.length);
 await saved();await page.goto('about:blank');
 if(process.env.GAME_CLIENT_SCRIPT)await promisify(execFile)(process.execPath,[process.env.GAME_CLIENT_SCRIPT,'--url',origin+'/studio','--actions-json','{"steps":[{"buttons":[],"frames":1}]}','--iterations','1','--pause-ms','250','--screenshot-dir','output/studio-hud/game-client']);
 assert.deepEqual(errors,[]);
 console.log('PASS: shared sticky HUD across routes; time, budget, standings and employee links; strictly owned roster versus catalog; department card navigation and attention badges; stage inspector; construction plan browsing without campaign mutation; preserved navigation/editor access; desktop layouts; no page errors.');
} catch(error) {
 await page.screenshot({path:'output/studio-hud/failure.png'});console.log((await page.locator('body').innerText()).slice(-3000));throw error;
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));await rm(directory,{recursive:true,force:true});}
