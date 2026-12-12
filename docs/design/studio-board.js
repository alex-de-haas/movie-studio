import { facilities, upkeep, estimate, advanceDays, beginResearch, researchBlock } from './studio-lot-model.js';
import { facilityCards, createBuildingStudy, commissionCard } from './building-card-model.js';
const $ = selector => document.querySelector(selector);
const money = value => '$' + value.toLocaleString('en-US');
let state = createBuildingStudy(), slots = ['writing', 'stage', null, null, null, null];
let selected = 0, proposed = null, contractor = 'regular', noticeTimer;
const definition = type => facilityCards.find(c => c.type === type);
const record = type => state.plots[facilityCards.findIndex(c => c.type === type)];
const available = () => facilityCards.filter(c => !slots.includes(c.type));
const selectedType = () => slots[selected] || proposed;
const phase = p => p.job ? p.job.upgrade ? 'Expanding' : 'Under construction' : p.type ? 'In operation' : 'Proposed plan';
function notify(message) {
  clearTimeout(noticeTimer); $('#notice').textContent = message; $('#office-message').textContent = message;
  noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 3500);
}
function cardContents(type, p) {
  const c = definition(type), f = facilities[type];
  return `<img src="assets/building-${type}.png" width="1024" height="1536" alt=""><span class="card-role">${c.role}</span><span class="card-copy"><strong>${c.name}</strong><span class="card-summary">${c.summary}</span><span class="card-metrics"><span>${p.type ? `Level ${p.level}` : p.job ? 'Being built' : 'Awaiting approval'}</span><span>${p.type ? money(f.upkeep * p.level) + ' / day' : p.job ? p.job.daysLeft + ' days left' : 'Review plan'}</span></span></span>`;
}
function render() {
  $('#cash').textContent = money(state.cash);
  $('#upkeep').innerHTML = `${money(upkeep(state))}<small> / day</small>`;
  $('#day').textContent = `Day ${state.day}`;
  $('#counts').textContent = `${state.plots.filter(p => p.type).length} operating · ${state.plots.filter(p => p.job).length} in development`;
  $('#board').innerHTML = slots.map((built, index) => {
    const type = built || (index === selected ? proposed : null);
    if (!type) return `<article class="board-position"><p class="position-label"><span>Open place</span><span>＋</span></p><button class="empty-card" data-slot="${index}" aria-label="Add a department in position ${index + 1}" aria-pressed="${selected === index}"><span class="plus" aria-hidden="true">＋</span><strong>Add a department</strong><small>${available().length ? 'Choose a building plan for your studio.' : 'More departments in a future study.'}</small></button><p class="card-caption">${available().length ? 'Room for your next idea.' : 'All illustrated plans are in use.'}</p></article>`;
    const p = record(type), c = definition(type);
    return `<article class="board-position"><p class="position-label"><span class="${p.job ? 'working' : ''}">${phase(p)}</span><span>${c.role}</span></p><button class="facility-card ${!built ? 'proposed' : ''}" data-slot="${index}" aria-label="Inspect ${c.name}" aria-pressed="${selected === index}">${cardContents(type,p)}</button><div class="card-caption">${p.job ? `${p.job.daysLeft} days until ${p.job.upgrade ? 'expansion completes' : 'opening'}<progress value="${p.job.totalDays-p.job.daysLeft}" max="${p.job.totalDays}" aria-label="${c.name} progress"></progress>` : p.type ? facilities[type].benefit[p.level-1] : 'A proposal. No funds spent yet.'}</div></article>`;
  }).join('');
  renderInspector(); renderResearch();
}
function renderInspector() {
  const type = selectedType();
  if (!type) {
    $('#inspector').innerHTML = `<p class="detail-kicker">A new department</p><h2>Make room for what comes next.</h2><p class="description">${available().length ? 'Choose a plan, review its cost and give the next department a place on your studio desk.' : 'All four illustrated departments are already on your board. You can develop them further while future plans join the collection.'}</p><button id="choose-plan" class="primary">${available().length ? 'Choose a building plan' : 'View construction plans'}</button><p class="detail-note">Positions organize this study. They do not represent land or a final building limit.</p>`;
    return;
  }
  const c = definition(type), p = record(type), f = facilities[type];
  let html = `<p class="detail-kicker"><span>${c.role}</span><span>${phase(p)}</span></p><h2>${c.name}</h2><p class="description">${c.summary}</p><div class="benefit"><b>${p.type ? 'Current capability' : 'When it opens'}</b>${f.benefit[p.type ? p.level-1 : 0]}</div>`;
  if (p.job) {
    html += `<p class="description"><b>${p.job.daysLeft} days remaining</b><br>${p.job.upgrade ? 'The existing department continues working during this expansion.' : 'Its operating costs begin when construction is complete.'}</p><progress max="${p.job.totalDays}" value="${p.job.totalDays-p.job.daysLeft}" aria-label="Selected construction progress"></progress><p class="detail-note">Advance the calendar to continue construction.</p>`;
  } else if (p.type && p.level === 2) {
    html += '<p class="description">This department has reached level 2, the highest level in this study.</p>';
  } else {
    const quote = estimate(type, contractor, Boolean(p.type));
    if (p.type) html += `<p class="description"><b>Next level</b><br>${f.benefit[1]}</p>`;
    html += `<label for="contractor">Construction partner</label><select id="contractor"><option value="regular" ${contractor==='regular'?'selected':''}>Local builders · standard schedule</option><option value="express" ${contractor==='express'?'selected':''}>Specialists · faster, +25% cost</option></select><div class="quote"><div><small>${p.type?'Expansion':'Construction'}</small><strong>${money(quote.cost)}</strong></div><div><small>Ready in</small><strong>${quote.days} days</strong></div></div><button id="commission" class="primary" ${state.cash<quote.cost?'disabled':''}>${p.type?'Upgrade to level 2':'Begin construction'}</button>${!p.type?'<button id="change-plan" class="secondary">Choose another plan</button><button id="cancel-plan" class="secondary">Cancel proposal</button>':''}<p class="detail-note">${state.cash<quote.cost?'Insufficient planning budget. ':''}${money(f.upkeep*(p.type?2:1))} daily upkeep when ready, billed monthly. Capabilities are illustrative.</p>`;
  }
  $('#inspector').innerHTML = html;
}
function renderResearch() {
  const blocked = researchBlock(state), unlocked = state.discoveries.includes('forced-perspective');
  $('#research').innerHTML = `<div class="dependencies">${['lab','workshop'].map(type => `<div class="dependency"><img src="assets/building-${type}.png" alt=""><div><strong>${definition(type).name}</strong><small>${record(type).type?'Operational':record(type).job?'Under construction':'Not yet built'}</small></div></div>`).join('<span aria-hidden="true">+</span>')}</div><div class="research-action"><b class="${unlocked?'done':''}">${unlocked?'Technique discovered':'Forced perspective'}</b>${unlocked?'<p>Optical experiments meet practical miniatures. Unlocked in this preview.</p>':state.research?`<p>${state.research.daysLeft} research days remaining</p><progress max="14" value="${14-state.research.daysLeft}" aria-label="Research progress"></progress>`:`<p>${blocked||'$8,000 · 14 days to discover a technique.'}</p><button class="primary" id="research-start" ${blocked?'disabled':''}>Start research</button>`}</div>`;
}
function openPlans() {
  $('#plan-list').innerHTML = available().map(c => {
    const q=estimate(c.type);
    return `<button class="plan-option" data-plan="${c.type}"><img src="assets/building-${c.type}.png" alt=""><span><strong>${c.name}</strong><small>${money(q.cost)} · ${q.days} days<br>From ${money(facilities[c.type].upkeep)} / day</small></span></button>`;
  }).join('') || '<p class="empty-plans">All illustrated plans are already on your board. Select an existing department to upgrade it. More building types will be added in a future study.</p>';
  $('#plans').showModal();
}
function focusSlot() { $(`[data-slot="${selected}"]`)?.focus({preventScroll:true}); }
$('#plans').addEventListener('close', focusSlot);
document.addEventListener('click', event => {
  const slot = event.target.closest('[data-slot]'), plan = event.target.closest('[data-plan]');
  if(slot) {
    const next=Number(slot.dataset.slot);
    if(next!==selected) proposed=null;
    selected=next; render(); focusSlot();
    if(!selectedType()) openPlans();
    return;
  }
  if(plan) {
    if(slots[selected] || !available().some(c=>c.type===plan.dataset.plan)) return;
    proposed=plan.dataset.plan; $('#plans').close(); render(); $('#commission').focus({preventScroll:true}); return;
  }
  if(event.target.closest('#close-plans')) { $('#plans').close(); return; }
  if(event.target.closest('#choose-plan,#change-plan')) { openPlans(); return; }
  if(event.target.closest('#cancel-plan')) { proposed=null; render(); focusSlot(); return; }
  try {
    if(event.target.closest('#commission')) {
      const type=selectedType(); if(!type) return;
      const upgrading=Boolean(record(type).type);
      state=commissionCard(state,type,contractor); slots[selected]=type; proposed=null;
      render(); notify(`${definition(type).name}: ${upgrading?'expansion':'construction'} started.`); $('#advance').focus({preventScroll:true});
    }
    if(event.target.closest('#research-start')) {
      state=beginResearch(state); render(); notify('The laboratory and workshop begin their research.'); $('#advance').focus({preventScroll:true});
    }
  }catch(error){notify(error.message);}
});
document.addEventListener('change',event=>{if(event.target.id==='contractor'){contractor=event.target.value;renderInspector();$('#contractor').focus({preventScroll:true});}});
$('#advance').addEventListener('click',()=>{
  const jobs=state.plots.map(p=>Boolean(p.job)), discoveries=state.discoveries.length;
  state=advanceDays(state,7);render();
  const completed=state.plots.filter((p,i)=>jobs[i]&&!p.job);
  if(state.discoveries.length>discoveries) notify('New technique discovered: Forced perspective.');
  else if(completed.length) notify(completed.map(p=>definition(p.type).name).join(' and ')+': ready for work.');
});
$('#reset').addEventListener('click',()=>{
  state=createBuildingStudy();slots=['writing','stage',null,null,null,null];selected=0;proposed=null;contractor='regular';render();notify('The two starting departments and planning budget have been restored.');
});
document.addEventListener('keydown',event=>{
  if(event.key.toLowerCase()!=='f'||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)||event.ctrlKey||event.metaKey||event.altKey) return;
  if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen().catch(()=>{});
});
window.advanceTime=()=>{};
window.render_game_to_text=()=>JSON.stringify({mode:'studio-board',coordinates:'HTML board positions, row-major from top left; display layout only, no terrain or adjacency rules.',day:state.day,cash:state.cash,upkeepDaily:upkeep(state),upkeepAccrued:state.upkeepAccrued,selectedSlot:selected,proposedPlan:proposed,contractor,planPickerOpen:$('#plans').open,availablePlans:available().map(c=>c.type),slots:slots.map((type,index)=>({index,type,proposed:index===selected?proposed:null,...(type?{level:record(type).type?record(type).level:null,order:record(type).job}: {})})),research:state.research,discoveries:state.discoveries,notice:$('#notice').textContent});
render();
