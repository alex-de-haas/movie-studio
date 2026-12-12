/** Read-only runtime audit: run with node_modules/.bin/vite-node scripts/analyze-script-balance.ts. */
import { performance } from 'node:perf_hooks';
import {
  estimateScriptQualityV2 as estimate,
  generateScriptTagsByGenreAndWriterLevel,
  getScriptTagCatalog,
  getScriptTagCatalogResource,
  setScriptTagCatalogResource,
} from '../src/domain/scriptTags';
import { useStudioStore } from '../src/store/useStudioStore';

// All mutations are confined to this process's in-memory catalog and store.
const originalCatalog = getScriptTagCatalogResource();
const originalState = useStudioStore.getState();
let seed = 20260909;
const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const pick = <T,>(items: T[]) => items[Math.floor(rng() * items.length)];
const catalog = getScriptTagCatalog();
const ids = (type: string) => catalog.filter(t => t.tagType === type).map(t => t.id);
const requiredTags = {
  protagonist: 'detective', antagonist: 'politician', coreConflict: 'blackmail',
  setting: 'rainy_city', finale: 'ambiguous_verdict',
};
const score = (optionalTags: string[], optionalTagsByAct = { act1: optionalTags, act2: [] as string[], act3: [] as string[] }) =>
  estimate({ genre: 'Drama', requiredTags, optionalTags, optionalTagsByAct });
const report: Record<string, unknown> = {
  seed: 20260909,
  methodology: '3,000 seeded random drafts per genre; five required tags, six unique optional tags, two optional tags per act; base scores before writer and production. This is sampling, not exhaustive optimization or a profit simulation.',
  catalog: { count: catalog.length, modifiers: catalog.filter(t => t.modifierOps?.length).map(t => t.id) },
};

try {
  report.samples = ['Noir', 'Drama', 'Western', 'Comedy'].map(genre => {
    const results = Array.from({ length: 3000 }, () => {
      const core = {
        protagonist: pick(ids('PROTAGONIST')), antagonist: pick(ids('ANTAGONIST')),
        coreConflict: pick(ids('CONFLICT')), setting: pick(ids('SETTING')), finale: pick(ids('FINALE')),
      };
      const pool = [...ids('THEME'), ...ids('CONFLICT')].filter(id => id !== core.coreConflict);
      const optionalTags: string[] = [];
      while (optionalTags.length < 6) optionalTags.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      const optionalTagsByAct = { act1: optionalTags.slice(0, 2), act2: optionalTags.slice(2, 4), act3: optionalTags.slice(4, 6) };
      return { core, optionalTagsByAct, score: estimate({ genre, requiredTags: core, optionalTags, optionalTagsByAct }) };
    });
    const sorted = results.map(r => r.score.scriptPotential).sort((a, b) => a - b);
    return {
      genre, count: results.length,
      boxOffice100: results.filter(r => r.score.boxOfficePotential === 100).length,
      artistic100: results.filter(r => r.score.artisticValue === 100).length,
      both100: results.filter(r => r.score.boxOfficePotential === 100 && r.score.artisticValue === 100).length,
      potential: { min: sorted[0], median: sorted[1500], max: sorted[sorted.length - 1] },
      bestSample: results.reduce((a, b) => a.score.scriptPotential > b.score.scriptPotential ? a : b),
    };
  });

  report.equivalentAntagonists = ids('ANTAGONIST').map(antagonist => ({
    antagonist, score: estimate({ genre: 'Drama', requiredTags: { ...requiredTags, antagonist }, optionalTags: [] }),
  }));
  report.duplicateAcrossActs = {
    one: score(['mentor']),
    repeated: score(['mentor', 'mentor', 'mentor'], { act1: ['mentor'], act2: ['mentor'], act3: ['mentor'] }),
    allInActOne: score(['mentor', 'mentor', 'mentor']),
  };
  setScriptTagCatalogResource({ ...originalCatalog,
    audit_add: { tagType: 'THEME', label: 'Add', modifierOps: [{ target: 'tag:detective', op: 'add', field: 'drama', value: 1 }] },
    audit_mul: { tagType: 'THEME', label: 'Multiply', modifierOps: [{ target: 'tag:detective', op: 'mul', field: 'drama', value: 2 }] },
  });
  report.orderSensitivity = { addThenMul: score(['audit_add', 'audit_mul']), mulThenAdd: score(['audit_mul', 'audit_add']) };
  setScriptTagCatalogResource({ ...originalCatalog,
    audit_overflow: { tagType: 'THEME', label: 'Overflow', power: 1e308, impactVector: { drama: 1e308 } },
  });
  const overflow = score(['audit_overflow']);
  report.finiteInputOverflow = { score: overflow, nonFiniteFields: Object.entries(overflow).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k) };
  setScriptTagCatalogResource(originalCatalog);

  useStudioStore.getState().reset();
  const payload = { title: 'Audit draft', genre: 'Drama', requiredTags, optionalTagsByAct: { act1: [], act2: [], act3: [] } };
  const creations = [
    { name: 'unknown required IDs', patch: { requiredTags: { protagonist: 'unknown_hero', antagonist: 'unknown_villain', coreConflict: '', setting: 'unknown_place', finale: 'unknown_ending' } } },
    { name: 'wrong required type', patch: { requiredTags: { ...requiredTags, protagonist: 'blackmail' } } },
    { name: '30 repeated optional tags', patch: { optionalTagsByAct: { act1: Array(30).fill('mentor'), act2: [], act3: [] } } },
  ];
  report.creationValidation = creations.map(({ name, patch }) => {
    const before = useStudioStore.getState().ui.timeline.length;
    useStudioStore.getState().createScript({ ...payload, ...patch });
    return { name, accepted: useStudioStore.getState().ui.timeline.length > before };
  });
  useStudioStore.getState().reset();
  const balanceBefore = useStudioStore.getState().ui.topBar.balance;
  useStudioStore.getState().createScript(payload);
  const created = useStudioStore.getState().ui.timeline[0];
  report.writingCostBooking = { writeCost: created.writeCost, totalSpent: created.totalSpent, balanceDelta: useStudioStore.getState().ui.topBar.balance - balanceBefore };

  // Fixture a nearly completed draft to isolate assignment behavior from calendar economics.
  useStudioStore.setState(state => ({ ui: { ...state.ui,
    departments: state.ui.departments.map(d => d.departmentId === 'script' ? { ...d, staff: [
      { ...d.staff[0], id: 'audit_low', level: 2, traits: [] },
      { ...d.staff[0], id: 'audit_high', level: 10, traits: [] },
    ] } : d),
    timeline: [{ ...created, scriptWriterId: 'audit_low', writeDaysTotal: 100, writeDaysLeft: 1,
      boxOfficePotentialForecast: Math.round((created.boxOfficePotentialBase ?? 0) * .2) }],
  } }));
  const beforeSwap = useStudioStore.getState().ui.timeline[0];
  useStudioStore.getState().assignScriptWriter({ scriptId: created.scriptId, writerId: 'audit_high' });
  const afterSwap = useStudioStore.getState().ui.timeline[0];
  report.lateWriterSwap = {
    fixture: '99% complete, level-2 writer replaced by level-10 writer; both already hired, no traits',
    before: { forecast: beforeSwap.boxOfficePotentialForecast, daysLeft: beforeSwap.writeDaysLeft },
    after: { forecast: afterSwap.boxOfficePotentialForecast, daysLeft: afterSwap.writeDaysLeft },
  };

  const started = performance.now();
  const draft = generateScriptTagsByGenreAndWriterLevel({ genre: 'Drama', writerLevel: 6, rng });
  report.autoDraftBenchmark = { elapsedMs: Math.round(performance.now() - started), catalogSize: catalog.length, writerLevel: 6, draft };
  console.log(JSON.stringify(report, null, 2));
} finally {
  setScriptTagCatalogResource(originalCatalog);
  useStudioStore.setState(originalState, true);
}
