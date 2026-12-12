import { cards, roles, writers, actNames, durationMs, createDraft, location, removeCard, placeCard, forecast, missingRoles, hints, startWriting, advanceWriting } from './screenplay-workshop-model.js';

const $ = selector => document.querySelector(selector);
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = value => '$' + value.toLocaleString('en-US');
const symbols = { protagonist: '◇', setting: '⌂', conflict: '⤨', finale: '◈' };
const beats = ['loyal_friend', 'double_cross'];
let draft = createDraft();
let job = null;
let selected = null;
let lastFrame = performance.now();
let noticeTimer;
const locked = () => Boolean(job);

function cardMarkup(id, { compact = false, inert = false } = {}) {
  const c = cards[id];
  const tag = inert ? 'div' : 'button';
  return `<${tag} class="card ${c.grade}" ${inert ? '' : `type="button" data-inspect="${id}" aria-label="Inspect ${escape(c.name)}" ${locked() ? 'disabled' : ''}`}>
    <img src="assets/${c.art}" alt="" width="1024" height="1536"><span class="card-top">${c.role}</span>
    <span class="card-text"><strong>${c.name}</strong>${compact ? '' : `<small>${shortDescription(id)}</small>`}<span class="card-complexity">COMPLEXITY ${'·'.repeat(c.complexity)} ${c.complexity}</span></span>
  </${tag}>`;
}
function shortDescription(id) {
  return { detective: 'A mind trained to find the truth.', rainy_city: 'Every street holds a secret.', blackmail: 'Silence comes at a price.', ambiguous_verdict: 'A verdict without an answer.', loyal_friend: 'Someone worth trusting.', double_cross: 'An alliance turns against you.', disgraced: 'The past follows them home.' }[id];
}
function where(id) {
  const loc = location(draft, id);
  if (!loc) return 'Available to place';
  if (loc.startsWith('act:')) return `${actNames[Number(loc.slice(4))]} · on the board`;
  if (loc.startsWith('target:')) return `Attached to ${cards[loc.slice(7)].name}`;
  return 'In the premise';
}
function render() {
  $('#film-title').value = draft.title;
  $('#film-title').disabled = locked();
  $('#writer').value = draft.writer;
  $('#writer').disabled = locked();
  $('#new-draft').disabled = Boolean(job && !job.result);
  $('#core').innerHTML = roles.map(role => {
    const id = draft.core[role];
    return `<div class="core-slot"><div class="slot-label"><b aria-hidden="true">${symbols[role]}</b>${role}</div>${id ? cardMarkup(id) : `<button class="empty-core" type="button" data-inspect="${Object.keys(cards).find(k => cards[k].slot === role)}"><b>+</b>Add ${role}</button>`}${role === 'protagonist' ? `<button class="attachment ${draft.attachments.detective ? '' : 'empty'}" type="button" data-inspect="disgraced" ${locked() ? 'disabled' : ''}><span aria-hidden="true">↳</span>${draft.attachments.detective ? 'Disgraced' : 'Attach a modifier'}<span aria-hidden="true">${draft.attachments.detective ? '↗' : '+'}</span></button>` : '<div class="slot-space"></div>'}</div>`;
  }).join('');
  $('#acts').innerHTML = draft.acts.map((ids, index) => `<section class="act" aria-label="${actNames[index]}"><header><h3>${actNames[index]}</h3><span>${['Establish', 'Complicate', 'Resolve'][index]}</span></header>${ids.map(id => `<button class="beat" type="button" data-inspect="${id}" ${locked() ? 'disabled' : ''}><img src="assets/${cards[id].art}" alt=""><span>${cards[id].name}</span><small aria-hidden="true">↗</small></button>`).join('')}${Array.from({ length: 2 - ids.length }, (_, slot) => `<button class="act-empty" type="button" data-add-beat="${index}" aria-label="Add beat ${ids.length + slot + 1} to ${actNames[index]}" ${locked() ? 'disabled' : ''}>+ ${slot === 0 && !ids.length ? ['A first connection', 'A turn of events', 'A final consequence'][index] : 'Another beat'}</button>`).join('')}</section>`).join('');
  $('#library').innerHTML = Object.keys(cards).map(id => `<div class="library-item ${location(draft, id) ? 'used' : ''}">${cardMarkup(id, { compact: true })}<p>${location(draft, id) ? '↳ ' : '+ '}${where(id)}</p></div>`).join('');
  const writer = writers[draft.writer];
  $('#writer-profile').innerHTML = `${draft.writer === 'grace' ? '<img class="portrait" src="assets/grace-holloway.png" alt="Grace Holloway">' : '<span class="portrait" aria-hidden="true">MI</span>'}<div><strong>${writer.name}</strong><small>${money(writer.daily)} / day · ${draft.writer === 'grace' ? 'Experienced voice' : 'An emerging voice'}</small></div>`;
  const f = forecast(draft);
  $('#forecast').innerHTML = `<div><small>Writing time</small><strong>${f.days} <em>days</em></strong></div><div><small>Writer’s fee</small><strong>${money(f.fee)}</strong></div>`;
  $('#hints').innerHTML = hints(draft).map(note => `<li>${escape(note)}</li>`).join('');
  renderWriting();
}
function renderWriting() {
  const btn = $('#write');
  btn.disabled = Boolean(job && !job.result) || missingRoles(draft).length > 0;
  btn.innerHTML = job?.result ? 'Read the screenplay <span aria-hidden="true">↗</span>' : job ? 'Writing in progress…' : 'Write screenplay <span aria-hidden="true">↗</span>';
  if (!job) { $('#writing-status').innerHTML = ''; return; }
  const days = forecast(job.draft).days;
  const day = Math.min(days, Math.floor(days * job.elapsed / durationMs));
  // Avoid announcing every animation frame to assistive technology.
  const key = `${day}:${Boolean(job.result)}`;
  if ($('#writing-status').dataset.key === key) return;
  $('#writing-status').dataset.key = key;
  $('#writing-status').innerHTML = job.result ? `The draft is ready. ${days} writing days completed.` : `Day ${day} of ${days} · ${day < days / 2 ? 'Finding the through-line' : 'Revising the final pages'}<progress max="${days}" value="${day}" aria-label="Writing progress"></progress><small>Accelerated preview · no campaign time is spent</small>`;
}
function notify(text) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = text;
  noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 3500);
}
function inspect(id) {
  if (locked()) return;
  selected = id;
  const c = cards[id];
  const loc = location(draft, id);
  const destinations = c.slot ? [[c.slot, `Place as ${c.slot}`]] : c.targets ? [['target:detective', 'Attach to Detective']] : actNames.map((name, i) => [`act:${i}`, `Place in ${name}`]);
  $('#inspector-body').innerHTML = `<div class="inspected-art">${cardMarkup(id, { inert: true })}</div><div class="inspector-copy"><button class="close-button" type="button" data-close="inspector" aria-label="Close card details">×</button><p class="eyebrow">${c.role} / ${c.grade}</p><h2 id="inspector-title">${c.name}</h2><p>${c.description}</p><div class="detail-meta">Complexity ${c.complexity} · ${where(id)}<br>${c.targets ? 'One modifier per compatible protagonist.' : c.slot ? 'Required core role · one card per role.' : 'Optional beat · each card can be placed once.'}</div><div class="destinations">${destinations.map(([dest, label]) => `<button class="destination" type="button" data-place="${id}" data-destination="${dest}" ${loc === dest || (c.targets && !draft.core.protagonist) ? 'disabled' : ''}>${loc === dest ? 'Already here' : label} <span aria-hidden="true">↗</span></button>`).join('')}</div>${loc ? `<button class="text-button" type="button" data-remove="${id}">${c.targets ? 'Detach modifier' : 'Return to library'}</button>` : ''}<p class="dialog-error" role="alert"></p></div><p class="dialog-foot">${c.targets ? 'A modifier changes its target. Removing the target also returns the modifier to the library.' : 'Rarity is the frame. Narrative purpose comes from the card and its place in your story.'}</p>`;
  $('#inspector').showModal();
}
function chooseBeat(index) {
  if (locked()) return;
  selected = null;
  $('#inspector-body').innerHTML = `<div class="inspector-copy" style="grid-column:1/-1"><button class="close-button" type="button" data-close="inspector" aria-label="Close beat picker">×</button><p class="eyebrow">${actNames[index]} / ${['ESTABLISH', 'COMPLICATE', 'RESOLVE'][index]}</p><h2 id="inspector-title">What happens here?</h2><p>Choose a story beat. A card already on the board will move to this act.</p><div class="destinations">${beats.map(id => `<button type="button" class="destination" data-place="${id}" data-destination="act:${index}" ${draft.acts[index].includes(id) ? 'disabled' : ''}><strong>${cards[id].name}</strong> · ${where(id)}<br>${cards[id].description}</button>`).join('')}</div><p class="dialog-error" role="alert"></p></div>`;
  $('#inspector').showModal();
}
function showResult() {
  if (!job?.result) return;
  const r = job.result;
  $('#result-body').innerHTML = `<div class="result-top"><p class="eyebrow">STORY DEPARTMENT / COMPLETED DRAFT</p><button type="button" data-revise>← Return to the writing desk</button></div><div class="result-grid"><article class="manuscript-page"><h2 id="result-title">${escape(r.title)}</h2><p class="byline">Written by ${writers[job.draft.writer].name} · Noir · ${r.forecast.days} days<br>Template synopsis · AI generation is not connected</p>${r.outline.map(a => `<h3>${a.act}</h3><p class="prose">${escape(a.text)}</p>`).join('')}</article><aside class="assessment" aria-label="Screenplay assessment"><span class="eyebrow">SCREENPLAY CRAFT</span><strong class="score">${r.score}<small> / 100</small></strong><p>Experimental assessment of this draft. Audience reception and box office are not simulated here.</p><ul>${r.entries.map(e => `<li class="${e.points < 0 ? 'negative' : ''}"><span>${e.points > 0 ? '+' : ''}${e.points}</span><strong>${e.title}</strong><small>${e.detail}</small></li>`).join('')}</ul><button class="text-button" type="button" data-revise>Revise this combination</button></aside></div>`;
  $('#manuscript').showModal();
}
document.addEventListener('click', event => {
  const inspectButton = event.target.closest('[data-inspect]');
  if (inspectButton) return inspect(inspectButton.dataset.inspect);
  const beatButton = event.target.closest('[data-add-beat]');
  if (beatButton) return chooseBeat(Number(beatButton.dataset.addBeat));
  const closeButton = event.target.closest('[data-close]');
  if (closeButton) return $('#' + closeButton.dataset.close).close();
  const placement = event.target.closest('[data-place]');
  const removal = event.target.closest('[data-remove]');
  if ((placement || removal) && !locked()) {
    try {
      const id = placement?.dataset.place || removal.dataset.remove;
      draft = placement ? placeCard(draft, id, placement.dataset.destination) : removeCard(draft, id);
      $('#inspector').close();
      render();
      notify(`${cards[id].name} · ${where(id)}`);
      $(`#library [data-inspect="${id}"]`).focus({ preventScroll: true });
    } catch (error) { $('.dialog-error').textContent = error.message; }
  }
  if (event.target.closest('[data-revise]')) {
    $('#manuscript').close();
    job = null;
    $('#writing-status').dataset.key = '';
    render();
    $('#film-title').focus({ preventScroll: true });
    notify('The draft is back on the desk. Change the combination and write it again.');
  }
});
$('#film-title').addEventListener('input', event => { if (!locked()) draft.title = event.target.value; });
$('#writer').addEventListener('change', event => { if (!locked()) { draft.writer = event.target.value; render(); } });
$('#write').addEventListener('click', () => {
  if (job?.result) return showResult();
  if (job || missingRoles(draft).length) return;
  job = startWriting(draft);
  $('#writing-status').dataset.key = '';
  lastFrame = performance.now();
  render();
});
$('#new-draft').addEventListener('click', () => {
  if (job && !job.result) return;
  draft = createDraft(); job = null; selected = null;
  $('#writing-status').dataset.key = '';
  render(); notify('The opening premise is back on the desk.');
});
function update(ms) {
  if (!job || job.result) return;
  job = advanceWriting(job, ms);
  if (job.result) { render(); showResult(); }
  else renderWriting();
}
function frame(now) {
  update(Math.min(Math.max(0, now - lastFrame), 100));
  lastFrame = now;
  requestAnimationFrame(frame);
}
window.advanceTime = ms => { update(ms); lastFrame = performance.now(); };
window.render_game_to_text = () => JSON.stringify({
  mode: job?.result ? 'completed' : job ? 'writing' : 'assembly',
  coordinates: 'HTML board; origin is viewport top-left; x increases right, y down; scroll to the card library.',
  draft: structuredClone(draft), selectedCard: $('#inspector').open ? selected : null,
  dialog: $('#inspector').open ? 'card-details' : $('#manuscript').open ? 'manuscript' : null,
  missingRoles: missingRoles(draft), forecast: forecast(draft), hints: hints(draft),
  writingProgress: job ? job.elapsed / durationMs : null,
  result: job?.result || null,
});
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'f' || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || event.metaKey || event.ctrlKey || event.altKey) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
});
render();
requestAnimationFrame(frame);
