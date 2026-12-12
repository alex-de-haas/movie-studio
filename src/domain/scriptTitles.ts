export const scriptTitleParts: Record<string, { prefixes: string[]; nouns: string[] }> = {
  Noir: {
    prefixes: ["Midnight", "Broken", "Silent", "Neon", "Last", "Cold"],
    nouns: ["Alley", "Witness", "Pact", "Shadow", "Verdict", "Signal"]
  },
  Drama: {
    prefixes: ["Paper", "Hidden", "Fading", "Second", "Quiet", "Lost"],
    nouns: ["Promise", "Letters", "Season", "Memory", "Choice", "Road"]
  },
  Western: {
    prefixes: ["Dust", "Iron", "Lonely", "Crimson", "Frontier", "Wild"],
    nouns: ["Rider", "Trail", "Sheriff", "Canyon", "Duel", "Badge"]
  }
};

export function randomScriptTitle(genre: string, existing: string[], rng = Math.random): string {
  const pool = scriptTitleParts[genre] ?? scriptTitleParts.Noir;
  const title = `${pool.prefixes[Math.floor(rng() * pool.prefixes.length)]} ${pool.nouns[Math.floor(rng() * pool.nouns.length)]}`;
  const used = new Set(existing.map(value => value.toLowerCase()));
  let candidate = title, suffix = 2;
  while (used.has(candidate.toLowerCase())) candidate = `${title} ${suffix++}`;
  return candidate;
}
