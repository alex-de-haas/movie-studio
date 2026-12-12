import catalog from './data/script-tag-catalog.json';
import { isCardRarity, type CardRarity } from './cardRarity';

/** Curated seed grades fill legacy cards once; custom cards default to Common. */
export function initialStoryCardRarity(id: string): CardRarity {
  const value = (catalog as Record<string, { rarity?: unknown }>)[id]?.rarity;
  return isCardRarity(value) ? value : 'common';
}
