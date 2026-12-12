import type { EmployeeTraitId, EmployeeTraitRef, EmployeeTraitTier } from "./uiTypes";

export type EmployeeTraitPolarity = "positive" | "negative" | "neutral";

export interface EmployeeTraitTierEffect {
  xpMultiplier?: number;
  writerQualityLevelBonus?: number;
}

export interface EmployeeTraitDefinition {
  id: EmployeeTraitId;
  label: string;
  description: string;
  polarity: EmployeeTraitPolarity;
  tierEffects: Record<EmployeeTraitTier, EmployeeTraitTierEffect>;
}

const employeeTraitRegistry: Record<EmployeeTraitId, EmployeeTraitDefinition> = {
  gifted: {
    id: "gifted",
    label: "Одаренный",
    description: "Быстрее набирает опыт на профильных задачах.",
    polarity: "positive",
    tierEffects: {
      bronze: { xpMultiplier: 1.15 },
      silver: { xpMultiplier: 1.35 },
      gold: { xpMultiplier: 1.6 }
    }
  },
  slow_learner: {
    id: "slow_learner",
    label: "Медленное обучение",
    description: "Медленнее набирает опыт.",
    polarity: "negative",
    tierEffects: {
      bronze: { xpMultiplier: 0.9 },
      silver: { xpMultiplier: 0.7 },
      gold: { xpMultiplier: 0.55 }
    }
  },
  visionary: {
    id: "visionary",
    label: "Визионер",
    description: "Дает бонус к качеству сценария.",
    polarity: "positive",
    tierEffects: {
      bronze: { writerQualityLevelBonus: 0.1 },
      silver: { writerQualityLevelBonus: 0.25 },
      gold: { writerQualityLevelBonus: 0.45 }
    }
  }
};

export const getEmployeeTraitDefinition = (traitId: EmployeeTraitId) => employeeTraitRegistry[traitId];

export const getEmployeeTraitTierLabel = (tier: EmployeeTraitTier) => {
  if (tier === "bronze") return "Бронза";
  if (tier === "silver") return "Серебро";
  return "Золото";
};

const formatSignedPercent = (value: number) => {
  const percent = Math.round(value * 100);
  return `${percent >= 0 ? "+" : ""}${percent}%`;
};

export const getEmployeeTraitTooltip = (trait: EmployeeTraitRef) => {
  const definition = employeeTraitRegistry[trait.id];
  const effect = definition.tierEffects[trait.tier];
  const lines = [definition.description];

  if (typeof effect.xpMultiplier === "number") {
    const delta = effect.xpMultiplier - 1;
    const kind = delta >= 0 ? "ускорение" : "замедление";
    lines.push(`Опыт: ${kind} ${formatSignedPercent(delta)}.`);
  }

  if (typeof effect.writerQualityLevelBonus === "number") {
    const bonus = effect.writerQualityLevelBonus;
    lines.push(`Качество: шанс улучшения 100%, бонус +${bonus.toFixed(2)} к уровню сценариста.`);
  }

  return lines.join(" ");
};

export const getEmployeeTraitXpMultiplier = (traits?: EmployeeTraitRef[]) => {
  if (!traits || traits.length === 0) {
    return 1;
  }

  return traits.reduce(
    (multiplier, trait) => multiplier * (employeeTraitRegistry[trait.id].tierEffects[trait.tier].xpMultiplier ?? 1),
    1
  );
};

export const getWriterTraitQualityLevelBonus = (traits?: EmployeeTraitRef[]) => {
  if (!traits || traits.length === 0) {
    return 0;
  }

  return traits.reduce(
    (sum, trait) => sum + (employeeTraitRegistry[trait.id].tierEffects[trait.tier].writerQualityLevelBonus ?? 0),
    0
  );
};
