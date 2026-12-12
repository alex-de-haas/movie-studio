const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1120}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
const choosePlot=id=>page.locator(`[data-plot="${id}"]`).click();
const chooseType=id=>page.locator(`[data-type="${id}"]`).click();
const weeks=async n=>{for(let i=0;i<n;i++)await page.locator('#advance').click();};
await mkdir('output/studio-lot/browser',{recursive:true});
try{
 await page.goto(`${process.env.STUDIO_LOT_ORIGIN || 'http://127.0.0.1:4188'}/studio-lot.html`,{waitUntil:'networkidle'});
 await page.screenshot({path:'output/studio-lot/browser/initial.png',fullPage:true});
 // Select the sound-stage roof, not just the ground under it.
 const rect=await page.locator('canvas').boundingBox();
 await page.mouse.click(rect.x+764.3*rect.width/1200,rect.y+225*rect.height/820);
 assert.equal((await state()).selectedPlot,1);
 await choosePlot(4);await chooseType('workshop');
 await page.locator('#contractor').selectOption('express');
 await page.locator('#build').click();
 assert.equal((await state()).cash,145000);
 assert.equal((await state()).plots[4].job.daysLeft,10);
 assert.equal(await page.locator('#build').count(),0);
 await page.waitForFunction(()=>!document.querySelector('#notice').textContent);
 await page.screenshot({path:'output/studio-lot/browser/construction.png',fullPage:true});
 await weeks(2);assert.equal((await state()).plots[4].type,'workshop');
 await choosePlot(5);await chooseType('lab');await page.locator('#contractor').selectOption('regular');await page.locator('#build').click();
 assert.equal(await page.locator('#research-start').isDisabled(),true);
 await weeks(3);assert.equal((await state()).plots[5].type,'lab');
 assert.equal(await page.locator('#research-start').isEnabled(),true);
 await page.locator('#research-start').click();
 assert.equal((await state()).research.daysLeft,14);
 await weeks(2);assert.deepEqual((await state()).discoveries,['forced-perspective']);
 assert.equal(await page.locator('#research-start').count(),0);
 await choosePlot(1);await page.locator('#build').click();await weeks(3);
 assert.equal((await state()).plots[1].level,2);
 assert.equal(await page.locator('#build').count(),0);
 await choosePlot(8);await chooseType('orchestra');
 await page.waitForFunction(()=>!document.querySelector('#notice').textContent);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:'output/studio-lot/browser/developed.png',fullPage:true});
 for(const type of ['marketing','recording','casting','services','screening']){await chooseType(type);assert.equal((await state()).proposedType,type);}
 await page.locator('#reset').click();assert.equal((await state()).cash,180000);assert.equal((await state()).day,1);assert.deepEqual((await state()).discoveries,[]);
 for(const width of [1200,1920]){await page.setViewportSize({width,height:1080});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`output/studio-lot/browser/${width}.png`,fullPage:true});}
 assert.deepEqual(errors,[]);console.log('Passed: roof selection, catalog choices, contractor, construction, upgrade, research prerequisites/completion, reset, and desktop widths. No browser errors.');
}finally{await browser.close();}
