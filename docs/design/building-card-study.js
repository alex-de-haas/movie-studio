import { facilities, upkeep, estimate, beginResearch, researchBlock, advanceDays } from './studio-lot-model.js';
import { facilityCards, createBuildingStudy, commissionCard } from './building-card-model.js';
const $ = s => document.querySelector(s);
const money = n => '$' + n.toLocaleString('en-US');
let state = createBuildingStudy(), selected = 2, filter = 'all', contractor = 'regular', noticeTimer;
function status(record) { return record.job ? record.job.upgrade ? 'Expanding' : 'Under construction' : record.type ? 'In operation' : 'Construction plan'; }
function notify(message) { clearTimeout(noticeTimer); $('#notice').textContent = message; noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 3500); }
function visibleCards() { return state.plots.filter(p => filter === 'all' || (filter === 'active' ? p.type : !p.type)); }
function render() {
  const visible = visibleCards();
  if (!visible.some(p => p.id === selected)) selected = visible[0]?.id ?? null;
  $('#cash').textContent = money(state.cash);
  $('#upkeep').innerHTML = `${money(upkeep(state))}<em> / day</em>`;
  $('#day').textContent = `Day ${state.day}`;
  document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  $('#cards').innerHTML = visible.map(p => {
    const c = facilityCards[p.id], f = facilities[c.type];
    const quote = estimate(c.type, contractor);
    return `<article class="facility"><p class="facility-status ${p.job ? 'building' : p.type ? '' : 'planned'}"><i aria-hidden="true"></i>${status(p)}</p><button class="card-choice" type="button" data-card="${c.type}" aria-label="Inspect ${c.name}" aria-pressed="${selected === p.id}"><span class="building-card"><img src="assets/building-${c.type}.png" alt="" width="1024" height="1536"><span class="card-role">${c.role}</span><strong class="card-title">${c.name}</strong><span class="card-summary">${c.summary}</span><span class="card-bottom"><strong>${p.type ? `Level ${p.level}` : 'Facility plan'}</strong><span>${p.type ? money(f.upkeep * p.level) + ' / day' : quote.days + ' days'}</span></span></span></button><div class="card-caption">${p.job ? `<b>${p.job.daysLeft} days until ${p.job.upgrade ? 'level 2' : 'opening'}</b><progress max="${p.job.totalDays}" value="${p.job.totalDays - p.job.daysLeft}" aria-label="${c.name} construction progress"></progress>` : p.type ? `<b>${f.benefit[p.level - 1]}</b>` : `${money(quote.cost)} to establish`}</div></article>`;
  }).join('');
  $('#empty').hidden = Boolean(visible.length);
  $('#empty').textContent = 'All four facilities are in operation. There are no unbuilt plans in this study.';
  const activeCount = state.plots.filter(p => p.type).length;
  $('#collection-count').textContent = `${activeCount} operating · ${state.plots.filter(p => p.job).length} in development`;
  renderDetails(); renderResearch();
}
function renderDetails() {
  if (selected === null) { $('#details').innerHTML = '<h2>Room to keep growing.</h2><p class="description">Open All facilities to inspect or upgrade an existing department.</p>'; return; }
  const p = state.plots[selected], c = facilityCards[selected], f = facilities[c.type];
  let html = `<p class="detail-label"><span>${c.role}</span><span>${status(p)}</span></p><h2>${c.name}</h2>`;
  const descriptions = {
    writing: 'A quiet place for screenwriters, unfinished pages and the beginnings of a film.',
    stage: 'A controlled indoor space for sets, lighting and the work of your production crew.',
    workshop: 'Carpenters and prop makers turn drawings into scenery, objects and practical illusions.',
    lab: 'Optical benches, film tests and patient experiments open up new production techniques.',
  };
  html += `<p class="description">${descriptions[c.type]}</p><div class="benefit"><b>${p.type ? 'Current capability' : 'When established'}</b>${f.benefit[p.type ? p.level - 1 : 0]}</div>`;
  if (p.job) {
    html += `<p class="description"><strong>${p.job.upgrade ? 'Expansion underway' : 'Construction underway'}</strong><br>${p.job.daysLeft} of ${p.job.totalDays} days remaining.</p><progress class="detail-progress" max="${p.job.totalDays}" value="${p.job.totalDays - p.job.daysLeft}" aria-label="Selected facility progress"></progress><p class="detail-note">Advance one week to continue. ${p.type ? 'The current department remains operational during this preview upgrade.' : 'Operating upkeep begins when the facility opens.'}</p>`;
  } else if (p.type && p.level === 2) {
    html += '<p class="description">Level 2 reached. This comparison includes one expansion per facility.</p><p class="detail-note">Department staffing and further upgrades remain open design topics.</p>';
  } else {
    const quote = estimate(c.type, contractor, Boolean(p.type));
    if (p.type) html += `<p class="description"><strong>At level 2</strong><br>${f.benefit[1]}</p>`;
    html += `<label for="contractor">Construction partner</label><select id="contractor"><option value="regular" ${contractor === 'regular' ? 'selected' : ''}>Local builders · standard schedule</option><option value="express" ${contractor === 'express' ? 'selected' : ''}>Specialist crew · faster, +25% cost</option></select><div class="quote"><div><small>${p.type ? 'Expansion cost' : 'Build cost'}</small><strong>${money(quote.cost)}</strong></div><div><small>Ready in</small><strong>${quote.days} days</strong></div></div><button class="primary" id="commission" type="button" ${state.cash < quote.cost ? 'disabled' : ''}>${p.type ? 'Upgrade to level 2' : 'Build this facility'} <span aria-hidden="true">＋</span></button><p class="detail-note">${state.cash < quote.cost ? 'Insufficient planning budget. ' : ''}${money(f.upkeep * (p.type ? 2 : 1))} daily upkeep when ready, billed monthly. Production effects are proposed capabilities.</p>`;
  }
  $('#details').innerHTML = html;
}
function renderResearch() {
  const unlocked = state.discoveries.includes('forced-perspective'), blocked = researchBlock(state);
  const dependencies = ['lab', 'workshop'].map(type => {
    const ready = state.plots.some(p => p.type === type);
    return `<div class="dependency ${ready ? 'ready' : ''}"><img src="assets/building-${type}.png" alt=""><div><strong>${facilities[type].name}</strong><small>${ready ? 'Operational' : 'Needs to be built'}</small></div></div>`;
  });
  $('#research').innerHTML = `<div><div class="dependency-path">${dependencies.join('<span class="plus" aria-hidden="true">+</span>')}</div><p class="tech-copy"><b>Forced perspective</b> — combine optical experiments with miniature sets.<br>A proposed production modifier; no screenplay card is changed.</p></div><div class="research-action">${unlocked ? '<strong class="research-done">Technique discovered</strong><p>Available in this preview. Collection persistence is not connected.</p>' : state.research ? `<p><strong>Research in progress</strong><br>${state.research.daysLeft} days remaining</p><progress max="14" value="${14 - state.research.daysLeft}" aria-label="Research progress"></progress>` : `<p>${blocked || 'Both facilities are ready. $8,000 · 14 research days.'}</p><button id="research-start" type="button" ${blocked ? 'disabled' : ''}>Research this technique</button>`}</div>`;
}
document.addEventListener('click', event => {
  const card = event.target.closest('[data-card]'), tab = event.target.closest('[data-filter]');
  if (card) {
    selected = facilityCards.findIndex(c => c.type === card.dataset.card); render();
    $(`[data-card="${card.dataset.card}"]`).focus({ preventScroll: true }); return;
  }
  if (tab) { filter = tab.dataset.filter; render(); return; }
  try {
    if (event.target.closest('#commission') && selected !== null) {
      const c = facilityCards[selected], upgrade = Boolean(state.plots[selected].type);
      state = commissionCard(state, c.type, contractor); render();
      notify(`${c.name}: ${upgrade ? 'expansion' : 'construction'} ordered.`); $('#advance').focus({ preventScroll: true });
    }
    if (event.target.closest('#research-start')) {
      state = beginResearch(state); render(); notify('The lab and workshop begin their research.'); $('#advance').focus({ preventScroll: true });
    }
  } catch (error) { notify(error.message); }
});
document.addEventListener('change', event => { if (event.target.id === 'contractor') { contractor = event.target.value; render(); $('#contractor').focus({ preventScroll: true }); } });
$('#advance').addEventListener('click', () => {
  const previous = state.discoveries.length, finished = state.plots.map(p => Boolean(p.job));
  state = advanceDays(state, 7); render();
  if (state.discoveries.length > previous) notify('New technique discovered: Forced perspective.');
  else {
    const completed = state.plots.filter(p => finished[p.id] && !p.job);
    if (completed.length) notify(completed.map(p => facilityCards[p.id].name).join(' and ') + ': ready for work.');
  }
});
$('#reset').addEventListener('click', () => { state = createBuildingStudy(); selected = 2; filter = 'all'; contractor = 'regular'; render(); notify('The two starting departments and planning budget have been restored.'); });
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'f' || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || event.metaKey || event.ctrlKey || event.altKey) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
});
window.advanceTime = () => {}; // Preview calendar advances only through the week control.
window.render_game_to_text = () => JSON.stringify({ mode: 'building-cards', coordinates: 'HTML card gallery; no terrain, placement coordinates or land slots.', day: state.day, cash: state.cash, upkeepDaily: upkeep(state), upkeepAccrued: state.upkeepAccrued, filter, selectedFacility: selected === null ? null : facilityCards[selected].type, contractor, visibleFacilities: visibleCards().map(p => facilityCards[p.id].type), facilities: state.plots.map(p => ({ definition: facilityCards[p.id].type, operational: Boolean(p.type), level: p.type ? p.level : null, order: p.job })), research: state.research, discoveries: state.discoveries, notice: $('#notice').textContent });
render();
