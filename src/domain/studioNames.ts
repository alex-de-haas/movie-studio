const studioNames = [
  'Silver Lantern Pictures', 'Golden Gate Studios', 'Bluebird Pictures',
  'Starlight Film Company', 'Crescent Moon Studios', 'Amberlight Pictures',
  'Grand Oak Studios', 'Lighthouse Pictures', 'Velvet Curtain Films',
  'Copper Fox Studios', 'Morning Star Pictures', 'Ivory Tower Films',
  'Orchard Grove Studios', 'Silver Screen Pictures', 'Redwood Film Company',
  'Sunset Boulevard Studios', 'Crystal Palace Pictures', 'Wild Rose Films',
  'Northern Lights Studios', 'Black Swan Pictures', 'Cedar Hill Films',
  'Grand Avenue Pictures', 'Blue Horizon Studios', 'Marigold Film Company',
  'Dreamland Pictures', 'Silver Harbor Studios', 'Royal Palm Pictures',
  'Daybreak Film Company', 'White Feather Studios', 'Arcadia Pictures',
];

/** Avoid the current draft and existing studio names when suggesting a new name. */
export function randomStudioName(existing: string[], rng = Math.random): string {
  const used = new Set(existing.map(name => name.trim().toLowerCase()));
  const available = studioNames.filter(name => !used.has(name.toLowerCase()));
  const pool = available.length ? available : studioNames;
  const base = pool[Math.floor(rng() * pool.length)];
  let candidate = base, suffix = 2;
  while (used.has(candidate.toLowerCase())) candidate = `${base} ${suffix++}`;
  return candidate;
}
