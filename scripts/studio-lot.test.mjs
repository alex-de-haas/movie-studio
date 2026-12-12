import test from 'node:test';
import assert from 'node:assert/strict';
import { createLot, commission, advanceDays, beginResearch, researchBlock, upkeep, estimate } from '../docs/design/studio-lot-model.js';

test('construction charges once and adds operational upkeep only when ready', () => {
  let state = commission(createLot(), 4, 'workshop');
  assert.equal(state.cash, 152000);
  assert.equal(upkeep(state), 400);
  assert.throws(() => commission(state, 4, 'lab'));
  state = advanceDays(state, 13);
  assert.equal(state.plots[4].type, null);
  state = advanceDays(state, 1);
  assert.equal(state.plots[4].type, 'workshop');
  assert.equal(state.plots[4].job, null);
  assert.equal(upkeep(state), 510);
  assert.equal(state.cash, 152000);
});

test('an upgrade retains its existing capacity until completion and stops at level two', () => {
  let state = commission(createLot(), 1, 'stage', 'express');
  assert.equal(state.plots[1].level, 1);
  assert.equal(upkeep(state), 400);
  state = advanceDays(state, estimate('stage', 'express', true).days);
  assert.equal(state.plots[1].level, 2);
  assert.equal(upkeep(state), 560);
  assert.throws(() => commission(state, 1, 'stage'));
});

test('research requires two completed facilities and discovers a technique once', () => {
  let state = createLot();
  assert.throws(() => beginResearch(state));
  state = commission(state, 4, 'lab');
  state = commission(state, 5, 'workshop');
  assert.throws(() => beginResearch(state));
  state = advanceDays(state, 21);
  assert.equal(researchBlock(state), null);
  const cash = state.cash;
  state = beginResearch(state);
  assert.equal(state.cash, cash - 8000);
  assert.throws(() => beginResearch(state));
  state = advanceDays(state, 13);
  assert.deepEqual(state.discoveries, []);
  state = advanceDays(state, 1);
  assert.deepEqual(state.discoveries, ['forced-perspective']);
  assert.equal(state.research, null);
  assert.throws(() => beginResearch(state));
  assert.deepEqual(advanceDays(state, 30).discoveries, ['forced-perspective']);
});

test('monthly upkeep bills elapsed operating days once, including mid-month openings', () => {
  let state = commission(createLot(), 4, 'workshop');
  state = advanceDays(state, 29);
  assert.equal(state.cash, 152000);
  state = advanceDays(state, 1);
  assert.equal(state.cash, 152000 - 14 * 400 - 16 * 510);
  assert.equal(state.upkeepAccrued, 0);
  const balance = state.cash;
  state = advanceDays(state, 1);
  assert.equal(state.cash, balance);
  assert.equal(state.upkeepAccrued, 510);
});

test('invalid or unaffordable orders leave the original planning state intact', () => {
  const state = createLot(), snapshot = structuredClone(state);
  assert.throws(() => commission(state, 40, 'stage'));
  assert.throws(() => commission(state, 0, 'lab'));
  assert.throws(() => commission(state, 4, 'office'));
  assert.throws(() => commission({ ...state, cash: 1 }, 4, 'stage'));
  assert.throws(() => advanceDays(state, -7));
  assert.deepEqual(state, snapshot);
  assert.ok(estimate('orchestra', 'express').cost > estimate('orchestra').cost);
  assert.ok(estimate('orchestra', 'express').days < estimate('orchestra').days);
});
