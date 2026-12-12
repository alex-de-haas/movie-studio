export const cardRarities = ['common', 'rare', 'epic', 'legendary'] as const;
export type CardRarity = typeof cardRarities[number];

export const cardRarityPresentation: Record<CardRarity, { label: string; color: string }> = {
  common: { label: 'Common', color: '#657581' },
  rare: { label: 'Rare', color: '#357ca8' },
  epic: { label: 'Epic', color: '#865ca5' },
  legendary: { label: 'Legendary', color: '#b28a37' }
};

// Bootstrap old cards once; progression never derives rarity from the live level.
export function initialCardRarity(level: number): CardRarity {
  if (level >= 9) return 'legendary';
  if (level >= 7) return 'epic';
  if (level >= 4) return 'rare';
  return 'common';
}

export function isCardRarity(value: unknown): value is CardRarity {
  return typeof value === 'string' && cardRarities.includes(value as CardRarity);
}
