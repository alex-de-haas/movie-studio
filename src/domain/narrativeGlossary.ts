export interface NarrativeMetricGlossaryItem {
  key: string;
  label: string;
  description: string;
  gameplayImpact: string;
}

export interface NarrativeGroupGlossary {
  key: "conflict" | "dialogue" | "visual";
  label: string;
  summary: string;
  metrics: NarrativeMetricGlossaryItem[];
}

export const narrativeGroupsGlossary: NarrativeGroupGlossary[] = [
  {
    key: "conflict",
    label: "Конфликт",
    summary: "Определяет силу противостояния и драматический драйвер истории.",
    metrics: [
      {
        key: "external",
        label: "Внешний",
        description: "Давление внешних сил: антагонист, среда, общество, обстоятельства.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла. Низкий внешний и внутренний конфликт вместе дают предупреждение."
      },
      {
        key: "internal",
        label: "Внутренний",
        description: "Личный разлом героя: страх, вина, ценностный выбор, психологическая борьба.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла. Усиливает художественную глубину и снижает риск предупреждения по конфликту."
      }
    ]
  },
  {
    key: "dialogue",
    label: "Диалоги",
    summary: "Показывают, как реплики работают на персонажей, сюжет и скрытые смыслы.",
    metrics: [
      {
        key: "characterReveal",
        label: "Раскрытие характера",
        description: "Насколько речь персонажей показывает их мотивацию, ценности и изменения.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла (блок диалогов). При низком значении вместе с движением сюжета дает warning."
      },
      {
        key: "plotDrive",
        label: "Движение сюжета",
        description: "Насколько диалоги продвигают события, решения и повороты.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла (блок диалогов). Низкое значение с раскрытием характера повышает риск warning."
      },
      {
        key: "subtext",
        label: "Подтекст",
        description: "Скрытый смысл под словами: напряжение, недосказанность, конфликт интересов.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла (блок диалогов). Повышает художественную выразительность диалогов."
      }
    ]
  },
  {
    key: "visual",
    label: "Визуал",
    summary: "Отвечает за экранную выразительность, динамику и постановочную силу сцен.",
    metrics: [
      {
        key: "action",
        label: "Действие",
        description: "Количество и сила событий, которые можно показать как экранное действие.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла (блок визуала). Низкое значение с кинематографичностью дает warning о литературности."
      },
      {
        key: "cinematic",
        label: "Кинематографичность",
        description: "Потенциал кадра, ритма монтажа и визуальной композиции для выразительной постановки.",
        gameplayImpact:
          "Входит в 25% интегрального narrative-балла (блок визуала). Усиливает ценность сценария для продакшена и восприятия зрителем."
      }
    ]
  }
];
