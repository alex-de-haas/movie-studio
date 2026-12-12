import { createLot, commission } from './studio-lot-model.js';

export const facilityCards = [
  { type: 'writing', name: 'Writing department', role: 'Story development', summary: 'A room for the first draft.' },
  { type: 'stage', name: 'Sound stage', role: 'Production', summary: 'Bring the imagined world to life.' },
  { type: 'workshop', name: 'Prop workshop', role: 'Practical craft', summary: 'Make the impossible tangible.' },
  { type: 'lab', name: 'Technology lab', role: 'Research', summary: 'Find a new way to tell the story.' },
];
export function createBuildingStudy() {
  const state = createLot();
  // Reuse the established order/upkeep engine as facility records, without geography.
  state.plots = facilityCards.map((c, i) => ({ id: i, type: i < 2 ? c.type : null, level: 1, job: null }));
  state.log = ['Two departments are ready for work.'];
  return state;
}
export function commissionCard(state, type, contractor) {
  const id = facilityCards.findIndex(card => card.type === type);
  if (id < 0) throw new Error('Choose one of the illustrated facility cards.');
  return commission(state, id, type, contractor);
}
