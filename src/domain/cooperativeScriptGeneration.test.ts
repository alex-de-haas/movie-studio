import { expect, it } from 'vitest';
import { generateScriptTagsByGenreAndWriterLevel, generateScriptTagsCooperatively, getScriptTagCatalogResource, setScriptTagCatalogResource } from './scriptTags';

const random = () => { let seed = 42; return () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }; };
it('yields to the event loop and produces the same draft and scores for the same random sequence', async () => {
  const expected = generateScriptTagsByGenreAndWriterLevel({genre:'Noir',writerLevel:5.9,rng:random()});
  let turns = 0;
  const timer = setInterval(() => turns++, 0);
  try {
    const actual = await generateScriptTagsCooperatively({genre:'Noir',writerLevel:5.9,rng:random()});
    expect(actual).toEqual(expected);
    expect(turns).toBeGreaterThan(2);
  } finally { clearInterval(timer); }
}, 15000);
it('abandons cancelled and outdated-catalog searches', async () => {
  let current = true;
  const cancelled = generateScriptTagsCooperatively({genre:'Noir',writerLevel:9}, () => current);
  current = false;
  expect(await cancelled).toBeNull();
  const stale = generateScriptTagsCooperatively({genre:'Noir',writerLevel:9});
  setScriptTagCatalogResource(getScriptTagCatalogResource());
  expect(await stale).toBeNull();
});
