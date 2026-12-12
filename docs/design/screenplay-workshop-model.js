// Isolated design experiment. This does not implement or replace runtime V3.
export const cards = {
  detective: { name: 'Detective', role: 'Protagonist', slot: 'protagonist', art: 'story-detective.png', grade: 'common', complexity: 2, description: 'An investigator who notices what everyone else overlooks.', traits: ['investigator'] },
  rainy_city: { name: 'Rainy city', role: 'Setting', slot: 'setting', art: 'workshop-rainy-city.png', grade: 'common', complexity: 1, description: 'A city of closed doors, wet streets and half-told truths.', traits: ['noir'] },
  blackmail: { name: 'Blackmail', role: 'Conflict', slot: 'conflict', art: 'story-blackmail.png', grade: 'rare', complexity: 2, description: 'Someone knows a secret. Keeping it has a price.', traits: ['secret'] },
  ambiguous_verdict: { name: 'Ambiguous verdict', role: 'Finale', slot: 'finale', art: 'story-ambiguous_verdict.png', grade: 'legendary', complexity: 3, description: 'The case closes. The question of justice remains.', traits: ['ambiguity'] },
  loyal_friend: { name: 'Loyal friend', role: 'Story beat', art: 'workshop-loyal-friend.png', grade: 'common', complexity: 2, description: 'Establish a relationship the audience can believe in.', provides: ['trust'] },
  double_cross: { name: 'Double cross', role: 'Story beat', art: 'workshop-double-cross.png', grade: 'rare', complexity: 3, description: 'Turn an established alliance into a betrayal.', needs: ['trust'] },
  disgraced: { name: 'Disgraced', role: 'Modifier', art: 'story-disgraced.png', grade: 'epic', complexity: 1, description: 'Give the investigator a damaged reputation and a personal reason to pursue the truth.', targets: ['investigator'], traits: ['moral-cost'] },
};
export const roles = ['protagonist', 'setting', 'conflict', 'finale'];
export const writers = {
  grace: { name: 'Grace Holloway', level: 5.9, daily: 450 },
  marta: { name: 'Marta Ilyin', level: 0.9, daily: 320 },
};
export const actNames = ['Act I', 'Act II', 'Act III'];
export const durationMs = 4500;
export function createDraft() {
  return { title: 'The city keeps its secrets', core: { protagonist: 'detective', setting: 'rainy_city', conflict: 'blackmail', finale: 'ambiguous_verdict' }, acts: [[], [], []], attachments: {}, writer: 'grace' };
}
export function location(draft, id) {
  const role = roles.find(r => draft.core[r] === id);
  if (role) return role;
  const act = draft.acts.findIndex(a => a.includes(id));
  if (act >= 0) return `act:${act}`;
  const target = Object.keys(draft.attachments).find(t => draft.attachments[t] === id);
  return target ? `target:${target}` : null;
}
export function removeCard(draft, id) {
  const next = structuredClone(draft);
  for (const role of roles) if (next.core[role] === id) next.core[role] = null;
  next.acts = next.acts.map(a => a.filter(c => c !== id));
  for (const target of Object.keys(next.attachments)) {
    if (target === id || next.attachments[target] === id) delete next.attachments[target];
  }
  return next;
}
export function placeCard(draft, id, destination) {
  const card = cards[id];
  if (!card) throw new Error('Unknown card.');
  if (location(draft, id) === destination) return structuredClone(draft);
  // Validate before removing; an invalid move must preserve the current draft.
  if (card.slot) {
    if (destination !== card.slot) throw new Error(`This card belongs in ${card.slot}.`);
  } else if (card.targets) {
    const targetId = destination.startsWith('target:') ? destination.slice(7) : null;
    if (!Object.values(draft.core).includes(targetId) || !cards[targetId]?.traits?.some(t => card.targets.includes(t))) throw new Error('Place Detective first, then attach this modifier.');
    if (draft.attachments[targetId] && draft.attachments[targetId] !== id) throw new Error('This card already has a modifier.');
  } else {
    if (!/^act:[0-2]$/.test(destination)) throw new Error('Choose one of the three acts.');
    if (draft.acts[Number(destination.slice(4))].filter(c => c !== id).length >= 2) throw new Error('An act holds at most two story beats.');
  }
  const next = removeCard(draft, id);
  if (card.slot) next.core[card.slot] = id;
  else if (card.targets) next.attachments[destination.slice(7)] = id;
  else next.acts[Number(destination.slice(4))].push(id);
  return next;
}
export function cardIds(draft) {
  return [...Object.values(draft.core), ...draft.acts.flat(), ...Object.values(draft.attachments)].filter(Boolean);
}
export function forecast(draft) {
  const writer = writers[draft.writer];
  const complexity = cardIds(draft).reduce((sum, id) => sum + cards[id].complexity, 0);
  const days = Math.ceil((10 + complexity * 2) / (0.8 + writer.level * 0.05));
  return { complexity, days, fee: days * writer.daily, capacity: 6 + writer.level };
}
export function missingRoles(draft) { return roles.filter(r => !draft.core[r]); }
function supported(draft, card, actIndex) {
  return (card.needs || []).every(need => draft.acts.slice(0, actIndex).flat().some(id => cards[id].provides?.includes(need)));
}
export function hints(draft) {
  const notes = [];
  if (missingRoles(draft).length) notes.push('Complete the four core roles before commissioning a screenplay.');
  for (let i = 0; i < 3; i++) for (const id of draft.acts[i]) {
    const card = cards[id];
    if (card.needs) notes.push(supported(draft, card, i) ? `${card.name} has an earlier relationship to build on.` : `${card.name} needs trust established in an earlier act.`);
    if (card.provides && i > 0) notes.push('A late introduction leaves less room to develop the relationship.');
  }
  if (draft.attachments.detective) notes.push('The damaged reputation makes the investigation personal.');
  if (!draft.acts.flat().length) notes.push('The premise is clear. A relationship could give the mystery a human stake.');
  const f = forecast(draft);
  if (f.complexity > f.capacity) notes.push('This material stretches the selected writer. Extra ideas may lose clarity.');
  if (!notes.length) notes.push('The core is in place. Consider what the audience learns in each act.');
  return notes;
}
export function evaluate(draft) {
  if (missingRoles(draft).length) throw new Error('The core story is incomplete.');
  const entries = [{ points: 45, title: 'A complete premise', detail: 'A protagonist, a world, a conflict and an ending form a workable story.' }];
  const add = (points, title, detail) => entries.push({ points, title, detail });
  const writer = writers[draft.writer];
  add(writer.level * 3, 'Writing craft', `${writer.name} brings level ${writer.level.toFixed(1)} craft to the material.`);
  const traits = cardIds(draft).flatMap(id => cards[id].traits || []);
  if (traits.includes('investigator') && traits.includes('noir')) add(6, 'A fitting world', 'The closed-off city supports an investigative story.');
  if (traits.includes('moral-cost')) add(5, 'Personal stakes', 'Disgrace gives the detective something to lose beyond the case.');
  if (traits.includes('moral-cost') && traits.includes('ambiguity')) add(5, 'An earned question', 'The unresolved verdict echoes the protagonist’s compromised reputation.');
  for (let i = 0; i < 3; i++) for (const id of draft.acts[i]) {
    const card = cards[id];
    if (card.provides) add(i === 0 ? 7 : -4, i === 0 ? 'Room for attachment' : 'A late relationship', `${card.name} arrives in ${actNames[i]}; ${i === 0 ? 'the audience has time to invest.' : 'the emotional groundwork arrives late.'}`);
    if (card.needs) add(supported(draft, card, i) ? 10 : -12, supported(draft, card, i) ? 'Setup pays off' : 'An unsupported reversal', supported(draft, card, i) ? 'The betrayal changes a relationship established in an earlier act.' : 'The betrayal asks for emotional investment the earlier acts did not establish.');
  }
  const f = forecast(draft);
  if (f.complexity > f.capacity) add(-(f.complexity - f.capacity) * 3, 'More than the writer can carry', 'The density of ideas reduces clarity at this writer’s current level.');
  const score = Math.max(0, Math.min(100, Math.round(entries.reduce((s, e) => s + e.points, 0))));
  return { score, entries: entries.map(e => ({ ...e, points: Math.round(e.points * 10) / 10 })), forecast: f, title: draft.title.trim() || 'Untitled screenplay', outline: outline(draft) };
}
export function outline(draft) {
  const opening = draft.attachments.detective ? 'A disgraced detective returns to the rain-soaked city, hoping to recover a name worth keeping.' : 'A detective follows a secret through the rain-soaked city.';
  const base = [opening, 'A blackmailer turns the investigation into a choice between exposing the truth and protecting those it would destroy.', 'The verdict closes the case without settling whether justice has been served.'];
  return base.map((text, i) => {
    const extra = draft.acts[i].map(id => id === 'loyal_friend' ? 'An old friend offers shelter and a reason to trust someone again.' : supported(draft, cards[id], i) ? 'That trust fractures when an ally sells the detective’s secret.' : 'An apparent ally sells the detective’s secret, although their relationship has barely been established.');
    return { act: actNames[i], text: [text, ...extra].join(' ') };
  });
}
export function startWriting(draft) {
  if (missingRoles(draft).length) throw new Error('Complete the core story first.');
  return { draft: structuredClone(draft), elapsed: 0, result: null };
}
export function advanceWriting(job, ms) {
  if (!Number.isFinite(ms) || ms < 0) throw new Error('Time must be a finite, non-negative number.');
  if (job.result) return job;
  const elapsed = Math.min(durationMs, job.elapsed + ms);
  return { ...job, elapsed, result: elapsed === durationMs ? evaluate(job.draft) : null };
}
