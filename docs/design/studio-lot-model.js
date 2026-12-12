// Standalone planning model; values and effects are illustrative, not campaign rules.
export const facilities = {
  office: { name: 'Studio house', category: 'Administration', cost: 24000, days: 14, upkeep: 80, benefit: ['The centre of studio operations.', 'Room for a larger studio team.'] },
  writing: { name: 'Writers’ bungalow', category: 'Story', cost: 20000, days: 14, upkeep: 70, benefit: ['A dedicated room for story development.', 'A second writing room for parallel development.'] },
  stage: { name: 'Sound stage', category: 'Production', cost: 42000, days: 21, upkeep: 160, benefit: ['One indoor shooting bay.', 'Two indoor shooting bays.'] },
  post: { name: 'Editing house', category: 'Post-production', cost: 22000, days: 16, upkeep: 90, benefit: ['An editing suite for the finishing team.', 'Two editing suites for parallel projects.'] },
  workshop: { name: 'Prop workshop', category: 'Craft', cost: 28000, days: 14, upkeep: 110, benefit: ['Practical sets and miniature fabrication.', 'Large practical sets and a second fabrication bench.'] },
  lab: { name: 'Technology lab', category: 'Research', cost: 36000, days: 21, upkeep: 130, benefit: ['Research optical techniques with a prop workshop.', 'A larger experimental floor for future research.'] },
  marketing: { name: 'Publicity office', category: 'Release', cost: 22000, days: 14, upkeep: 95, benefit: ['Plan press campaigns and poster distribution.', 'Coordinate two publicity campaigns.'] },
  recording: { name: 'Recording studio', category: 'Sound', cost: 32000, days: 18, upkeep: 120, benefit: ['Dialogue, Foley and sound-effects recording.', 'Two isolated recording rooms.'] },
  orchestra: { name: 'Scoring stage', category: 'Music', cost: 48000, days: 28, upkeep: 190, benefit: ['An orchestral hall for original film scores.', 'A larger orchestra and a dedicated control room.'] },
  casting: { name: 'Casting office', category: 'People', cost: 18000, days: 12, upkeep: 75, benefit: ['Auditions and performer recruitment.', 'Parallel auditions with a second casting room.'] },
  services: { name: 'Studio services', category: 'Operations', cost: 16000, days: 12, upkeep: 60, benefit: ['A base for maintenance and support crews.', 'A larger service crew and equipment store.'] },
  screening: { name: 'Screening room', category: 'Audience', cost: 24000, days: 14, upkeep: 80, benefit: ['Private screenings before a film is released.', 'Space for a larger preview audience.'] },
};
export const buildable = ['stage', 'workshop', 'lab', 'recording', 'orchestra', 'marketing', 'casting', 'services', 'screening'];
export const contractors = { regular: { name: 'Local builders', price: 1, speed: 1 }, express: { name: 'Specialist crew', price: 1.25, speed: 1.5 } };
export function createLot() {
  return { day: 1, cash: 180000, upkeepAccrued: 0, research: null, discoveries: [], log: ['A new chapter for the studio.'], plots: Array.from({ length: 9 }, (_, i) => ({ id: i, type: ({ 0: 'office', 1: 'stage', 3: 'writing', 6: 'post' })[i] || null, level: 1, job: null })) };
}
export function upkeep(state) { return state.plots.reduce((sum, p) => sum + (p.type ? facilities[p.type].upkeep * p.level : 0), 0); }
export function estimate(type, contractor = 'regular', upgrade = false) {
  const f = facilities[type], c = contractors[contractor];
  if (!f || !c) throw new Error('Choose a facility and a contractor.');
  return { cost: Math.round(f.cost * c.price * (upgrade ? 0.65 : 1)), days: Math.ceil(f.days / c.speed * (upgrade ? 0.7 : 1)) };
}
export function commission(state, plotId, type, contractor = 'regular') {
  const plot = state.plots[plotId];
  if (!plot || plot.job) throw new Error('Choose a plot without an active construction order.');
  if (!facilities[type] || (!plot.type && !buildable.includes(type)) || (plot.type && plot.type !== type)) throw new Error('This facility cannot be built on that plot.');
  const upgrade = Boolean(plot.type);
  if (upgrade && plot.level >= 2) throw new Error('This preview supports two levels per facility.');
  const quote = estimate(type, contractor, upgrade);
  if (state.cash < quote.cost) throw new Error('The planning budget cannot cover this order.');
  const next = structuredClone(state);
  next.cash -= quote.cost;
  next.plots[plotId].job = { type, upgrade, daysLeft: quote.days, totalDays: quote.days };
  next.log.unshift(`${upgrade ? 'Upgrading' : 'Building'} ${facilities[type].name} on plot ${plotId + 1}.`);
  return next;
}
export function researchBlock(state) {
  if (state.discoveries.includes('forced-perspective')) return 'This technique has already been discovered.';
  if (state.research) return 'The research team is already at work.';
  if (!state.plots.some(p => p.type === 'lab')) return 'Build a technology lab to begin research.';
  if (!state.plots.some(p => p.type === 'workshop')) return 'Build a prop workshop to fabricate the test miniatures.';
  if (state.cash < 8000) return 'Research needs $8,000 from the planning budget.';
  return null;
}
export function beginResearch(state) {
  const blocked = researchBlock(state);
  if (blocked) throw new Error(blocked);
  const next = structuredClone(state);
  next.cash -= 8000;
  next.research = { daysLeft: 14, totalDays: 14 };
  next.log.unshift('Research started: Forced perspective.');
  return next;
}
export function advanceDays(state, days) {
  if (!Number.isInteger(days) || days < 0 || days > 365) throw new Error('Advance a whole number of days, up to one year.');
  const next = structuredClone(state);
  for (let d = 0; d < days; d++) {
    next.upkeepAccrued += upkeep(next);
    next.day++;
    if ((next.day - 1) % 30 === 0) {
      next.cash -= next.upkeepAccrued;
      next.log.unshift(`Monthly upkeep paid: $${next.upkeepAccrued.toLocaleString('en-US')}.`);
      next.upkeepAccrued = 0;
    }
    for (const plot of next.plots) if (plot.job) {
      plot.job.daysLeft--;
      if (plot.job.daysLeft === 0) {
        plot.type = plot.job.type;
        if (plot.job.upgrade) plot.level++;
        plot.job = null;
        next.log.unshift(`${facilities[plot.type].name} is ready on plot ${plot.id + 1}.`);
      }
    }
    if (next.research) {
      next.research.daysLeft--;
      if (!next.research.daysLeft) {
        next.discoveries.push('forced-perspective'); next.research = null;
        next.log.unshift('Technique discovered: Forced perspective.');
      }
    }
  }
  next.log = next.log.slice(0, 4);
  return next;
}
