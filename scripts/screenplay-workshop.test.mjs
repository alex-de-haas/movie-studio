import test from 'node:test';
import assert from 'node:assert/strict';
import { createDraft, placeCard, removeCard, evaluate, startWriting, advanceWriting, durationMs, cardIds, forecast } from '../docs/design/screenplay-workshop-model.js';

test('a reversal pays off only after its relationship has been established', () => {
  let early = placeCard(createDraft(), 'loyal_friend', 'act:0');
  early = placeCard(early, 'double_cross', 'act:1');
  const late = placeCard(early, 'loyal_friend', 'act:2');
  assert.ok(evaluate(early).score > evaluate(late).score);
  assert.ok(evaluate(early).entries.some(e => e.title === 'Setup pays off'));
  assert.ok(evaluate(late).entries.some(e => e.title === 'An unsupported reversal'));
  const sameAct = placeCard(early, 'loyal_friend', 'act:1');
  assert.ok(evaluate(sameAct).entries.some(e => e.title === 'An unsupported reversal'));
});

test('adding an unsupported twist can make a screenplay worse', () => {
  const core = createDraft();
  assert.ok(evaluate(placeCard(core, 'double_cross', 'act:1')).score < evaluate(core).score);
});

test('moves preserve uniqueness and invalid placements preserve attachments', () => {
  let draft = placeCard(createDraft(), 'disgraced', 'target:detective');
  draft = placeCard(draft, 'loyal_friend', 'act:0');
  draft = placeCard(draft, 'loyal_friend', 'act:2');
  assert.equal(cardIds(draft).filter(id => id === 'loyal_friend').length, 1);
  assert.deepEqual(draft.acts, [[], [], ['loyal_friend']]);
  const snapshot = structuredClone(draft);
  assert.throws(() => placeCard(draft, 'disgraced', 'target:rainy_city'));
  assert.throws(() => placeCard(draft, 'blackmail', 'act:1'));
  assert.throws(() => placeCard(draft, 'loyal_friend', 'act:7'));
  assert.deepEqual(draft, snapshot);
  assert.deepEqual(placeCard(draft, 'detective', 'protagonist'), draft);
});

test('removing a target returns its modifier; replacing the target does not silently reattach it', () => {
  let draft = placeCard(createDraft(), 'disgraced', 'target:detective');
  draft = removeCard(draft, 'detective');
  assert.deepEqual(draft.attachments, {});
  assert.throws(() => startWriting(draft), /Complete/);
  assert.throws(() => placeCard(draft, 'disgraced', 'target:detective'));
  draft = placeCard(draft, 'detective', 'protagonist');
  assert.deepEqual(draft.attachments, {});
});

test('writing captures the submitted draft and reveals the result only on completion', () => {
  const draft = placeCard(createDraft(), 'disgraced', 'target:detective');
  let job = startWriting(draft);
  const expected = evaluate(draft);
  draft.title = 'A later edit';
  draft.writer = 'marta';
  draft.attachments = {};
  job = advanceWriting(job, durationMs - 1);
  assert.equal(job.result, null);
  job = advanceWriting(job, 1);
  assert.deepEqual(job.result, expected);
  assert.equal(advanceWriting(job, 10000), job);
  assert.throws(() => advanceWriting(job, -1));
});

test('writer expertise changes time, cost and handling of complex material', () => {
  let senior = placeCard(createDraft(), 'loyal_friend', 'act:0');
  senior = placeCard(senior, 'double_cross', 'act:1');
  senior = placeCard(senior, 'disgraced', 'target:detective');
  const junior = { ...structuredClone(senior), writer: 'marta' };
  assert.ok(forecast(junior).days > forecast(senior).days);
  assert.ok(evaluate(junior).score < evaluate(senior).score);
  assert.equal(forecast(junior).fee, forecast(junior).days * 320);
  assert.deepEqual(evaluate(senior), evaluate(senior));
  assert.equal(evaluate({ ...senior, title: '<a different title>' }).score, evaluate(senior).score);
});

test('the complete small catalog never reaches a perfect-score ceiling', () => {
  const scores = [];
  for (const writer of ['grace', 'marta']) for (const friend of [-1, 0, 1, 2]) for (const betrayal of [-1, 0, 1, 2]) for (const modifier of [false, true]) {
    let draft = { ...createDraft(), writer };
    if (friend >= 0) draft = placeCard(draft, 'loyal_friend', `act:${friend}`);
    if (betrayal >= 0) draft = placeCard(draft, 'double_cross', `act:${betrayal}`);
    if (modifier) draft = placeCard(draft, 'disgraced', 'target:detective');
    scores.push(evaluate(draft).score);
  }
  assert.equal(scores.length, 64);
  assert.ok(Math.max(...scores) < 100);
  assert.ok(new Set(scores).size > 10);
  console.log(`Workshop catalog: 64 configurations, craft ${Math.min(...scores)}–${Math.max(...scores)}, ${new Set(scores).size} distinct scores. This is a ceiling check, not a balance claim.`);
});
