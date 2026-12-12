# Спецификация V3: Потенциал сценария и каркас тегов

## 0) Назначение
- Документ описывает целевую V3-модель расчета потенциала сценария без ручной парной синергии тегов.
- Используется как формальная спецификация для `docs/scriptwriting-tag-mechanics.md`.

## 1) Обязательный каркас сценария
- Обязательные поля:
  - `requiredTags.protagonist`;
  - `requiredTags.setting`;
  - `requiredTags.finale`;
  - источник оппозиции: `requiredTags.antagonist` **или** `requiredTags.coreConflict`.
- Валидатор каркаса:
  - `hasRequiredStoryCore(requiredTags)`.

## 2) Структура тегов V3
- Канонические типы тегов: `PROTAGONIST | ANTAGONIST | SETTING | THEME | CONFLICT | FINALE`.
- Новые опциональные мета-поля тегов:
  - `preferredActs: ScriptAct[]`;
  - `beatRole: "setup" | "escalation" | "twist" | "payoff"`.
- Если поля не заданы, используются fallback-правила по `tagType`.

## 3) Потенциал сценария (V3, без парной синергии)
### 3.1 Компоненты
- `GenreFit`: близость суммарного `impactVector` к жанровому вектору.
- `ActPlacementScore`: насколько теги размещены в подходящих актах.
- `ActCurveFit`: соответствие векторов актов жанровой кривой (`act1/act2/act3`).
- `DepthScore`: насыщенность сценария дополнительными тегами и покрытие актов.
- `Penalties`: штрафы за перегрев метрик и структурные перекосы.

### 3.2 Формула потенциала
- Используемые нормализованные величины:
  - `genreFit01 = (GenreFit + 1) / 2`;
  - `narrativeScore = qualityScore / 100`.
- Формула:
  - `ScriptPotentialV3 = clamp(10 * (0.35*genreFit01 + 0.20*ActPlacementScore + 0.20*ActCurveFit + 0.15*DepthScore + 0.10*narrativeScore) - (1.8*OverheatPenalty + StructurePenalty), 0, 10)`.

### 3.3 Производные оценки
- `КП = clamp(35 + 6*ScriptPotentialV3 + pace*12 + surprise*10 + humor*8 - 8*OverheatPenalty, 0, 100)`.
- `ХЦ = clamp(30 + 6.5*ScriptPotentialV3 + drama*10 + emotion*12 + suspense*4 - 6*OverheatPenalty, 0, 100)`.

## 4) Влияние сценариста
- Влияние сценариста применяется **после** расчета потенциала по тегам:
  - `WriterFactor = clamp(WriterLevel / 10, 0, 1)`;
  - `FinalForecast = BaseForecast * WriterFactor`.
- Для черт сценариста используется эффективный уровень (`WriterLevel + traitBonus`) с итоговым clamp до `10`.
- Аддитивная финальная «полировка» при завершении написания не применяется.

## 5) Автоподбор тегов
- Автоподбор формирует обязательный каркас (`protagonist`, `setting`, `finale`, opposition).
- Опциональные теги подбираются из `THEME/CONFLICT` и раскладываются по актам.
- Лимит тегов:
  - `TotalTagLimit = clamp(floor(WriterLevel) + 5, 5, 15)`;
  - `optionalLimit = max(0, TotalTagLimit - requiredCount)`.
- Кандидаты ранжируются по `computeAutoDraftScore`, основанному на V3-компонентах.

## 6) Ограничения и масштабирование
- Явные pairwise-матрицы совместимости (`tag A x tag B`) не используются.
- Новые теги из любых паков участвуют в расчете автоматически при наличии `impactVector`.
- Без `impactVector` применяется fallback от `tagType + narrativeSignal`.
