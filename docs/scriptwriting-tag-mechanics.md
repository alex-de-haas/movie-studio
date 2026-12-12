# Механики написания сценария и тегов (V3)

## Future screenplay market and analysis ideas (2026-09-15)

Documentation-only proposal: [the economic-strategy idea backlog](future-economy-ideas.md) describes a finite market where player studios, rivals and independent writers supply authored screenplays, and studios buy according to their needs. Listing a script would not guarantee a buyer, timing or revenue. Continuous writing could remain a viable specialist business, with investment and unsold inventory making profitability uncertain.

**Conflict reserved for future implementation:** this would replace immediate `sellScript` liquidation at the canonical calculated price. Completion decisions and automatic continuation must distinguish listing from an actual sale; no change to either occurs now. Re-evaluate the current 2026-09-13 duration formula together with demand and total operating costs before choosing further timing changes. The user's concern about excessive valuable output is a balance hypothesis, not a new numerical rule.

Another tentative option is to spend a writer's time analyzing an old unsold screenplay, potentially consuming it for a chance of inspiration or a new story tag. Neither a reward nor destruction rules are settled. TODO: define eligibility, time, rights/ownership, discovery interactions and safeguards against cheap-script reward farming; reconcile independent authors with employment and collection discovery. Current writing, sale, research and tag-unlock behavior is unchanged.

## Progression proposal clarification (2026-09-11)

Potentially unlimited development applies to all employee professions as an idea, while the user also considers keeping the current 10-level scale with 0.1 increments. Neither option is selected. The writer's card-discovery/access choice remains a profession-specific proposal and does not imply rewards for other staff or changed tag-generation limits. See [scope and cap clarification](writer-levels-and-story-card-access.md#scope-and-cap-clarification-2026-09-11).


## Writer progression as a card-access choice (2026-09-11)

Exploratory voice-note proposal: a writer level gain offers chance-based discovery of a new tag or selection of a globally known, era-eligible tag for the current campaign. This concretizes the open discovery/access distinction, while reward cadence, ownership, guarantee/failure semantics and research/quest interactions remain unresolved. Practically uncapped progression with increasing XP conflicts with the current 0–10 writer clamps and bounded auto-generation rules; do not increase card budgets or quality without an explicit mapping. See [the full progression note](writer-levels-and-story-card-access.md). A separate proposal lets a story tag reference a supported incident category and contribute context-specific narrative detail; see [base incidents and variants](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11). Existing modifierOps and screenplay formulas are unchanged.


## Story context interacting with personnel traits (2026-09-10)

Exploratory proposal: a story tag or modifier could identify context for a particular role or scene, such as an alcohol-related detective role or physically demanding performance. When the affected employee is assigned to that context, an active personnel trait could increase incident risk or qualify an event. This is a proposed production/personnel interaction, not a new mathematical screenplay-quality modifier. Existing tag `modifierOps`, writing forecasts, cast requirements and evaluation remain unchanged. Role-to-scene participation, rule storage and supported effects still require design; see [the complete proposal and TODOs](personnel-trait-story-interactions.md).


## Shooting order and location cards (2026-09-10)

The preparation card plan consumes the existing generated scenes and their `allowedLocationTypes`. Story tags and scene templates still determine whether a scene needs a sound stage, an outdoor location or permits either. Moving scenes for shooting changes only execution order in the saved preparation plan; act placement, story tag composition, cast slots and screenplay evaluation do not change. No new synergy, quality, cost or duration modifier is introduced.

The [location forecast](scene-location-planning.md) distributes existing aggregate shooting days across scenes to show estimated resource conflicts. These estimates are not new screenplay complexity scores. Future actor calendars require an explicit mapping from cast roles to scene attendance; current film-level cast requirements do not supply it. Event delays and the schedule's effect on production remain open design work.

## Quest-supplied screenplays and tags (2026-09-10)

The user identified quests as another story-card acquisition source: a triggered quest can provide a prepared screenplay containing unique tags and unlock those tags at its configured grant milestone. This extends the earlier open research/writing discussion; it does not replace research or establish permanent tag usability across campaigns. Entry versus acceptance versus later objective completion, reuse in other films, screenplay editing and any fees remain TODOs. See [the screenplay-delivery example](narrative-event-chains.md#example-a-screenplay-brought-to-the-studio).

A supplied screenplay may have higher initial quality/potential. This conflicts with assuming every initial score comes solely from current V3 card/writer evaluation: choose and validate an explicit adjustment/override policy before implementation. Recommend storing any authored advantage with that screenplay instance and its provenance, with bounded authoring controls, rather than permanently strengthening its tags. Exact values, interaction with fatigue and eligibility for bonuses are unresolved. Higher initial evaluation must not imply guaranteed revenue; later production and market outcomes remain relevant. A supplied ready screenplay should continue through the canonical project lifecycle without an obligatory second writing commission. No runtime scoring or acquisition changes are made here.

## Facilities as research prerequisites (2026-09-09)

The user proposed laboratories that could unlock modifiers, plus a separately built and upgradeable screenplay department. The [studio grounds study](design/studio-lot.md) demonstrates a laboratory + prop workshop discovering Forced perspective, explicitly a proposed production modifier. It is not added to the V3 story catalog, attached to screenplay tags or granted to campaign collections.

Narrative research could instead combine a screenplay department, assigned writers and relevant work. Exact discoveries, compatibility, staff/time/cost requirements and permanent collection versus session usability remain TODOs. No rule requiring buildings to access the initial core story cards is introduced. Keep the earlier open acquisition discussion below.

## Workshop experiment (2026-09-09)

The [standalone workshop](design/screenplay-workshop.html) tests a small complete assembly → writing → assessment loop. **CONFLICT, declared before implementation:** final scores are withheld, modifiers attach to compatible targets, and the formula differs from V3 below. These rules apply only to this experiment; campaign gameplay and V3 are unchanged. See [prototype specification](design/screenplay-workshop.md#experimental-evaluation) for the exact formula, timing and placement semantics, and [UI flow](ui-design.md#interactive-writing-room-2026-09-09).

The local template synopsis reflects chosen beats and their ordering; it is not AI output or a full screenplay. Craft is not a predicted critic score, audience score or revenue guarantee. No simulated audience fatigue or external model result enters this calculation. The catalog is intentionally too small to demonstrate durable strategic variety; dominant-combination testing across broader content remains a TODO.

## Hidden evaluation and AI screenplay alternatives (2026-09-09)

The subsequent [film identity proposal](scriptwriting-evaluation-and-ai.md#film-titles-and-posters-2026-09-09) adds title suggestions and a poster derived from the accepted screenplay. Naming and image generation do not change the chosen cards, evaluation or executable scenes. Free-form plot overrides are excluded; actors are selected after this initial screenplay stage. No mechanics changed.

The user proposed underlying card-combination properties, revealing results after writing, and an alternative AI evaluator that also generates a readable screenplay. The [evaluation design discussion](scriptwriting-evaluation-and-ai.md) compares mathematical authority, AI judging and a recommended hybrid. These are alternatives under discussion, not selected mechanics. Immediate forecasts, V3's exclusion of pairwise synergy, current scene-template rules and administrator-only Gateway access create explicit implementation conflicts. Current formulas and UI remain unchanged.

## Balance review and modifier-card proposal (2026-09-09)

The [implementation and balance review](scriptwriting-balance-review.md) records 12,000 sampled drafts, reproducible technical findings and a proposal for extensible modifier attachments. It does not change the V3 rules. Its TODO section identifies decisions and conflicts concerning duplicate cards, attachment-only semantics, writer contribution, manual/auto limits and writing-cost accounting; screenplay research remains open.

The user additionally proposed audience fatigue: repeated narrative devices can become cliches and lose audience appeal, potentially affecting critics too. See the [proposed exposure, recovery and compatibility rules](scriptwriting-balance-review.md#audience-fatigue-and-cliches). This is a new design direction, not an implemented V3 penalty. A rarity-based hard cooldown remains an alternative, not a confirmed rule.

## 0) Назначение документа
- Документ фиксирует актуальную игровую логику для этапа `script`.
- Источник истины для правил создания сценария, валидации, формул качества и времени написания.
- Основной GDD ссылается на этот файл: `docs/game-design.md`.
- Детальная математическая спецификация V3: `docs/scriptwriting-v3-spec.md`.

## 1) CONFLICT с предыдущей реализацией
- было: `финал` выбирался внутри `III` акта как часть optional-тегов;
- стало: `финал` вынесен в отдельный обязательный required-тег `requiredTags.finale`.

- было: при отсутствии `антагониста` требовался тег категории `CONFLICT` в `II` или `III` акте;
- стало: введен required-параметр `requiredTags.coreConflict`, источник оппозиции задается на уровне каркаса (`antagonist` или `coreConflict`).

- было: создание сценария блокировалось, если в любом акте нет optional-тега;
- стало: empty-акты допустимы, обязательность сохранена только для каркаса сценария.

- было: потенциал опирался на `SynergyBonus` (в т.ч. через суррогатный diversity-бонус);
- стало: потенциал считается без pairwise-синергии, через жанровое соответствие, актовое размещение и актовую кривую.

- было: влияние сценариста было аддитивным к базе, плюс финальная полировка при завершении;
- стало: влияние сценариста мультипликативное (`writer factor`), финальная аддитивная полировка удалена.

## 2) Каркас сценария (обязательные поля)
- Обязательные поля:
  - `requiredTags.protagonist`;
  - `requiredTags.setting`;
  - `requiredTags.finale`;
  - источник оппозиции: `requiredTags.antagonist` или `requiredTags.coreConflict`.
- Сценарий считается валидным по каркасу только при `hasRequiredStoryCore(requiredTags) = true`.

## 3) Теги и структура
### 3.1 Типы тегов
- `PROTAGONIST`, `ANTAGONIST`, `SETTING`, `THEME`, `CONFLICT`, `FINALE`.

### 3.2 Дополнительные мета-поля (V3)
- `preferredActs: ScriptAct[]` — предпочтительные акты для тега.
- `beatRole: "setup" | "escalation" | "twist" | "payoff"` — драматургическая роль.
- Если поля не заданы, применяются fallback-правила по `tagType`.

### 3.3 Optional-теги по актам
- Optional-теги распределяются по `act1/act2/act3`.
- Для optional-слотов используются категории `THEME` и `CONFLICT`.
- Категория `FINALE` исключена из optional-слотов и задается только как required.

## 4) Автосборка сценаристом
- Вход: `genre`, `writerLevel`.
- Выход: required-каркас + optional-теги + оценка V3.
- Лимит тегов:
  - `TotalTagLimit = clamp(floor(WriterLevel) + 5, 5, 15)`.
  - `optionalLimit = max(0, TotalTagLimit - requiredCount)`.
- Required-каркас автосборки:
  - обязательно подбираются `protagonist`, `setting`, `finale`;
  - оппозиция задается через `antagonist` и/или `coreConflict`.
- Optional-теги подбираются из пулов `THEME/CONFLICT` с проверкой score-кандидатов.

## 5) Формулы качества (V3)
- Потенциал по тегам рассчитывается без pairwise-связок.
- Ключевые компоненты:
  - `GenreFit`;
  - `ActPlacementScore`;
  - `ActCurveFit`;
  - `DepthScore`;
  - `OverheatPenalty` и `StructurePenalty`.
- Формула и коэффициенты зафиксированы в `docs/scriptwriting-v3-spec.md`.
- Производные метрики `КП/ХЦ` считаются от `ScriptPotentialV3` и метрик вектора.

## 6) Влияние сценариста
- Прогноз от тегов хранится как база (`boxOfficePotentialBase`, `artisticValueBase`).
- Назначенный сценарист применяет мультипликативный фактор:
  - `WriterFactor = clamp(WriterLevel / 10, 0, 1)`;
  - `Forecast = Base * WriterFactor`.
- При снятии сценариста прогноз возвращается к базе.
- Финальная аддитивная надбавка при завершении `script` не используется.

## 7) Writing duration (rebalanced 2026-09-13)

This replaces the former `max(5, round(2 + C × (1.35 − 0.06 × L)))` rule. The shared implementation is `estimateScriptWriteDaysV2` in [scriptTags.ts](../src/domain/scriptTags.ts); manual previews, commissions, automatic writing and writer reassignment all use it.

- `N` = number of nonempty required and optional tag entries, including act cards and modifiers. Empty optional slots do not count.
- `C` = sum of each selected tag's writing complexity. Explicit complexity is 1–3; type fallbacks are protagonist 2, antagonist 2, setting 1, theme 1, conflict 2, finale 3.
- `L = clamp(WriterLevel, 0, 10)`. Use the earned level, not unspent XP toward the next 0.1 step; XP affects speed when a level step is earned. Quality-only trait bonuses do not raise writing speed.
- `WriterTimeMultiplier = 1.60 − 0.085 × L` (1.60 for a novice; 0.75 at level 10).
- `TagCountMultiplier = 1 + 0.08 × max(0, N − 3)`.
- `WriteDays = max(10, ceil(2 × (2 + C × WriterTimeMultiplier) × TagCountMultiplier))`.

Round upward once, at the end (ignore floating-point residue within 1e-8 of a whole day). This is at least twice the former duration for the same tags and level. Every additional card adds its own complexity and, after three cards, eight percentage points to the coordination multiplier. A better writer remains faster for the same story; adding cards can outweigh that benefit.

| Selected cards | Total complexity | Writer level | Days |
| --- | --- | --- | --- |
| 4 | 8 | 0 | 32 |
| 4 | 8 | 5 | 25 |
| 4 | 8 | 10 | 18 |
| 6 | 11 | 5 | 38 |

The four-card example uses Detective, Blackmail, Rainy city and Ambiguous verdict; the six-card example adds Loyal friend and Double cross. These examples assume the bundled complexities.

New work stores the quoted total and remaining days. A staffed, operational writing department consumes one remaining day per working day; stopped departments retain the remaining duration. Existing saved projects keep their stored totals and remaining days on load. Reassigning a writer recalculates the total using the new formula and retains the completed fraction: `Remaining = round(NewTotal × (OldRemaining / OldTotal))`. Removing the writer pauses work without recalculating the stored duration.

Longer writing increases accumulated salary and upkeep shares through the existing daily accounting. Per-completion XP awards and sale-price formulas are unchanged. There is no new upfront writing fee or active manager speed bonus. See the [calculation reference](calculation-formulas.md) for related active formulas and their code locations.

## 8) Интеграция с проектом
- `script` — первый этап единого проекта в `timeline`.
- Поля сценария (`requiredTags`, `optionalTagsByAct`, `mvpNarrative`, `writeDays*`, прогнозы `КП/ХЦ`) живут в объекте проекта.
- Переход в `preprod` выполняется сменой стадии того же проекта.

## 9) TODO (баланс V3)
- Проверить баланс коэффициентов `ActPlacementScore/ActCurveFit/DepthScore` на расширенном каталоге тегов (включая внешние паки).
- Уточнить целевую кривую акта для комедийных жанровых профилей на реальных игровых прогонах.

## Hybrid app persistence (2026-09-09)

Version 0.2.0 stores the active campaign's tag definitions and scene templates together in Hosty application data. Basic tag edits preserve advanced fields absent from the form, including act preferences, beat role, power, modifier operations and existing numeric narrative values when their influence group remains enabled. Advanced JSON editing is available at `/editor/json`. Publishing definitions for future campaigns is explicit; existing campaigns keep their own snapshots. These are persistence/editor changes and do not change script-quality or writing-progress formulas. See [app data](hosty-app-data-design.md).

## Screenplay-card presentation (2026-09-09)

Confirmed product direction: screenplay tags are a card family, alongside personnel cards. This changes their visual representation, not the V3 mechanics. See [UI design](ui-design.md#04-screenplay-tags-as-cards-2026-09-09) and the [story-card study](design/story-card-study.md).

The study uses existing Detective, Disgraced, Blackmail and Ambiguous verdict definitions. Disgraced remains THEME with `modifierOps` targeting Detective; its displayed raw vector additions must not be described as a new pairwise synergy bonus or direct script-quality increase. Finale remains required and excluded from optional-act slots. Blackmail retains its minimum PG-13 restriction. Scene templates are shown only when present; illustrations do not add cast or scenes.

The bounded placement demo is not the production validator: it chooses one illustrative destination per card and keeps the missing setting visible. No formulas, tag limits, defaults, storage schema, acquisition or card consumption rules change. TODO: define whether these cards have collectible rarity/ownership, independently of tag type, writing complexity and existing modifier power.

## Screenplay-card discovery: open design (2026-09-09)

The user agrees with research and screenwriters' work as the direction for discovering collectible screenplay cards, but explicitly has not selected a concrete acquisition model. This agreement is not approval of an unlock formula, research tree, currency, reward cadence or cross-campaign availability rule.

The central tradeoff is between permanent collection progress and meaningful development of a new studio. Automatically granting all previously discovered tags at campaign start may weaken research progression; requiring identical discoveries from scratch may make the collection feel irrelevant. Keep discovery history and current-campaign usability conceptually distinguishable until this is decided. Do not automatically copy personnel known-contact rules onto story tags.

Candidate mechanics for later evaluation, not approved rules:

- Provide enough starting cards for the required story core, so a player can always begin writing without first researching a missing protagonist, setting, opposition or finale.
- Let screenwriting work lead to thematic discoveries: work on detective stories could reveal related conflicts, themes or endings. Exact triggers and genre associations require authored data and balancing.
- Let deliberate research target a narrative direction, giving the player an alternative to waiting for random rewards. A choice among a few relevant new cards is one possible reward presentation.
- Treat acquired story cards as reusable narrative vocabulary rather than consumables; consumption remains undecided and is not implied by their card appearance.

Possible cross-campaign policies include permanent usability of discoveries, or permanent collection history with a separate, predictable studio-learning step in later campaigns. Neither policy is selected. Avoid designing that learning step as repeated random rediscovery without considering player frustration.

### TODO: screenplay acquisition decisions

- Define what counts as research and which completed screenwriting activity can reveal a card; decide targeted versus random versus choice-based rewards.
- Decide permanent collection scope and when previously discovered cards become usable in a new campaign.
- Decide reuse/consumption and whether research has costs, staff assignments or progression requirements.
- Specify a viable starter catalog, duplicate reward handling and how pack/era restrictions interact with discovery.
- Preserve existing scripts and auto-assembly during migration. Future availability filtering must use the same eligible catalog for manual selection and automatic generation, with a valid required-core fallback.

No current tag availability, V3 calculations, defaults, editor permissions or campaign state is changed. This open design does not block the separately defined personnel-discovery prototype. See [collection direction](collectible-cards-and-content-packs.md).

## Connected writing desk (2026-09-09)

The [first connected studio slice](connected-studio-first-slice.md) keeps the runtime V3 tag model, optional-act modifiers, validation, scores and writing duration. Its saved draft is not a new screenplay evaluation system. Submission creates the canonical project in the script stage with its selected writer and immutable submitted composition. The writing cost already recorded by createScript is now debited once from studio funds, with an affordability check and no retroactive charges. Preparation keeps accumulated spending and starts its expense baseline at that amount. The separate HTML workshop remains an experiment; its fixed core/attachment model is not imported into campaigns.

## Saved screenplay preparation (2026-09-10)

A ready/purchased screenplay can now retain crew/cast and location selections in a project-local preparation draft. Existing V3 cast-slot generation and scene-template rules are reused. A draft does not change the screenplay composition, score or writing cost. Start verifies distinct compatible actors, valid available crew roles and a complete valid scene plan against the current catalog, then moves the same project into preparation. If catalog changes invalidate the scene plan, Refresh scene plan restores current defaults while retaining selected personnel. No draft choice reserves stages or changes their production-time capacity checks. See [UI and persistence behavior](ui-design.md#saved-preparation-board-2026-09-10).


## Creation wizard author and forecast consistency (2026-09-10)

The department wizard explicitly chooses a free employed screenwriter before composition. This replaces the old UI's optional “writer for auto-selection” dropdown and implicit best-writer fallback. That selected person both supplies the existing generator's writer-level input and is passed as the canonical project's initial writer. Busy or removed authors are rejected at selection and checked again immediately before submission; the wizard cannot silently commission an unassigned screenplay instead. The lower-level createScript compatibility path remains unchanged for older callers and saves.

The wizard's displayed writing duration now uses the selected author's level instead of a fixed level of five. Displayed potential/artistic estimates reuse the canonical writer contribution formula and existing trait quality-level bonus; raw story diagnostics remain separate and clearly labeled before writer contribution. Cost includes the same optional act cards and inserted protagonist/antagonist modifiers that are submitted. The existing single commission charge, salary/upkeep behavior, tag-derived age rating and narrative validation are unchanged. No generation algorithm, balance coefficient, modifier compatibility rule or evaluation formula is replaced.


## Independent card rarity (2026-09-10)

Each tag can store Common, Rare, Epic or Legendary rarity. This is authored collectible metadata and does not enter screenplay quality, writing duration, complexity, cast, scene or modifier calculations. Grade-only editor saves preserve the existing tag and scene data. Initial assignments, legacy backfill and persistence are documented in [story card rarity](game-design.md#story-card-rarity-2026-09-10). No rarity-based unlock or research rule is introduced by adding this field.

## Continuous writing slot (2026-09-12)

One automatic slot is available on the writing desk alongside manual creation. Assigning an employed, free screenwriter reserves them until removed. The slot selects a random supported genre and title and uses the existing genre/writer-level tag generator, the current campaign catalog, ordinary forecasts and writing duration. A later commission uses the writer's updated level. Titles avoid current and archived project titles; sold titles are not retained as a naming history.

Each screenplay is a canonical script-stage project and charges the normal commission once (`16000 + 2200 × optional card count`). Salary and department upkeep continue. The slot does not bypass the operational writing-department requirement. If funds, manager or valid story cards are missing, it keeps the generated draft and reports the issue. Retry or a subsequent game day checks that same draft again, without charging or rerolling it while blocked.

Completion grants the usual writer/manager XP and pauses the clock through the standard completion report. The writer remains reserved while awaiting a decision. Keeping the screenplay in the archive, selling it, starting its preparation, or closing the report resolves it and commissions the next story. Sale proceeds are available for that commission. Repeated report dismissal is idempotent. After the last screenplay report is resolved, the clock resumes at the speed used before completion. An explicit pause, another blocking stage/release decision, or reloading the campaign prevents this automatic continuation (updated 2026-09-12).

Removing the writer deletes only the slot's unfinished script, with no commission refund and no completion XP. Finished scripts and their pending reports remain. Dismissing the employee also clears the slot and cancels unfinished work. Assignment, project reference and any blocked draft persist per campaign; older saves without a slot remain valid. The same writer cannot simultaneously occupy this slot and a manual writing assignment.

### Future progression decision / conflict

Making automatic writing the only starting method would conflict with the currently available manual creation flow. This is a proposed future progression change, not part of this implementation. Research-based extra slots and unlocking manual composition are also undecided. TODO: define slot expansion, research prerequisites and whether manual writing should be locked at campaign start before changing those rules.

## Continuous writing as an employee task (2026-09-12)

This supersedes the single-slot limit in the previous section: there are no separate desk slots or slot-capacity requirements. Each free employed screenwriter can independently enable continuous writing. Each assignment owns at most one active commission or cached blocked draft; resolving one writer's completion report restarts only that writer. Multiple commissions use the latest studio balance in sequence. Stopping or dismissing one writer never cancels another writer's work.

The original generation, commission, completion-decision and cancellation rules remain. Existing single-slot saves migrate to one employee assignment without replacing the in-flight project, charging again or losing progress. Paused assignments and independent reports persist normally. New projects retain `scriptOrigin` as `manual`, `automatic` or `purchased` throughout the film lifecycle; the manual creation wizard is classified as manual even when its tag suggestion button assists composition. Legacy projects without reliable origin information remain unspecified; the migrated slot's linked project is known to be automatic.

The random draft generator and canonical commission path remain domain/store functions, independent of the writer-card UI. Future competitor studios can reuse the generation mechanics, but rival studio scheduling, ownership and decisions are not implemented in this change. The earlier research-based slot-capacity proposal is superseded by employee tasks; any future research restrictions need a separate design decision.

## Completion cost report (2026-09-12)

New writing commissions store a separate `scriptWritingCosts` breakdown. The initial commission includes the existing base and optional-tag charges. Each game day while the project is an unfinished screenplay records its assigned writer's actual daily salary, its share of the writing manager's daily salary, its share of writing-department upkeep, and the existing $1,200 daily project operating charge. Costs accrue even when department operation is blocked because those studio charges still occur. Unassigned writers and reserve managers are studio overhead and are not charged to an individual screenplay's report.

Manager salary and department upkeep are split equally among unfinished screenplay projects at the beginning of each day, including that day's completions. Shares use stable project-ID order for cent remainders, so the total allocation equals the daily charge. If malformed data assigns one writer to several unfinished scripts, their salary is shared rather than counted multiple times. Changes of writer, salary or manager affect subsequent days only. At completion the breakdown freezes and survives archive/preparation; later holding and film-production costs are excluded.

This is accounting attribution only. Balance deductions, commission prices, sale-price formula and existing project `totalSpent` semantics are unchanged; the breakdown must not be deducted again. The existing $1,200 daily charge is now visible rather than being mistaken for writer salary or department upkeep. Balance tuning and the studio-wide monthly/yearly ledger remain outside this change.

Legacy scripts lack historical salary and assignment records. Their fallback is explicitly estimated from commission, recorded writing duration, current employed writer pay when available, and the existing daily project rate. Historical department shares cannot be reconstructed and are omitted. An unfinished legacy script starts daily tracking but retains an incomplete-history marker. The completion report must not call these reconstructed amounts exact actual costs. New fully tracked scripts show allocated writing cost and sale proceeds minus that cost; this is not total studio profitability.


## Salary-based writing costs (2026-09-12)

**Approved rule conflict:** this replaces the base $16,000 commission, $2,200 optional-card surcharge and generic $1,200 daily project fee described above. New manual and automatic screenplays have no upfront charge. All project stages stop paying the generic daily fee; explicit purchases, salaries, upkeep and release rent remain unchanged. Existing paid charges stay in historical records and are not refunded.

The minimum writing estimate is `forecast days × (writer daily pay + (assigned writing-manager daily pay + writing-department upkeep) / employed screenwriter count)`. It assumes every employed writer is busy, at current rates for the forecast duration. No selected employed writer means no monetary estimate. This estimate is informational, not an upfront affordability check. Actual cost can be higher with idle colleagues, a longer writing period, or changed staff/rates.

Actual daily attribution includes the assigned writer's salary plus manager/upkeep shares split across unfinished screenplays at the start of that day. Completion-day costs count; completed reports then freeze. Allocation does not deduct the balance a second time. The same daily attributed amount now increases project total spending. Existing totals and previously recorded commission/project charges are retained; legacy missing history remains explicitly estimated, not reconstructed as exact actuals. Unassigned staff costs remain studio overhead.

### Deferred research and writer workload ideas

Tag limits, tag availability, automatic selection and quality/duration formulas are unchanged in this implementation. Research could later unlock modifiers, additional act cards and larger optional-card budgets. Core story categories (including conflict) should be accessible initially; whether all five become mandatory is unresolved and does not replace the current opposition rule. Writer experience could govern how much of the unlocked optional capacity automatic generation uses, with novices choosing simpler stories; coherent combinations may improve quality while overload or incompatible combinations may harm it. TODO: define research tiers, capacities and workload/quality formulas when designing research. No research unlocks or encyclopedia changes are included now.

## Personnel pay scale update (2026-09-12)

The [personnel salary rebalance](game-design.md#personnel-salary-rebalance-2026-09-12) changes writer and manager daily rates used by writing estimates and future daily accrual. Full-utilization forecast allocation and actual active-project sharing are unchanged. Existing accumulated writer/manager shares and completed screenplay cost reports are not rewritten; an in-progress screenplay can contain costs from both sides of the rebalance date. No per-script fee returns and pay does not automatically increase with XP.

## Department level and writer capacity (2026-09-12)

The writing department supports 2, 5 and 10 hired screenwriters at levels 1, 2 and 3 respectively. The manager occupies no writer place. Upgrades take time and preserve the old hiring limit until completion; dismissal frees a place immediately. Existing writers and ongoing manual/continuous drafts survive upgrades. Building levels do not change the current story-card limits, generation policy, writing quality formula, salaries or research availability. See [building progression](game-design.md#building-levels-and-timed-upgrades-2026-09-12) for prices, timings and legacy-capacity migration.

## Deferred manager and building-condition effects (2026-09-12)

The user suggested that a writing manager's level could modestly improve writing time, quality or XP, and potentially lower building upkeep. A separate exploratory option would let the player suspend upkeep, allowing building condition to decline and penalize departmental results. Neither proposal changes the current screenplay formulas, XP, cost attribution or staff requirements. There is no active wear stat or maintenance department. See [manager effects and maintenance alternatives](building-maintenance-and-manager-effects.md) for the earlier options, final deferral and unresolved decisions.

## Staffing before the writing department opens (2026-09-12)

A pending writing-department construction order permits entering its desk, assigning/hiring a manager and hiring up to two writers. This uses level-1 hiring capacity without granting operational status or completed ownership. Payroll begins immediately; operating upkeep begins after completion. New manual screenplays, screenplay purchases and activation of continuous writing remain blocked during construction, even when a manager is assigned. Completion preserves the team and unlocks work under normal manager requirements. This supersedes the previous completion-only hiring boundary. See [construction staffing](game-design.md#staffing-buildings-during-construction-2026-09-12).

## Shared screenwriter picker (2026-09-12)

Screenwriter recruitment, author selection for a new draft and assignment to an existing manuscript use the [shared personnel picker](ui-design.md#unified-employee-assignment-and-recruitment-2026-09-12). Explicit **Hire writer** opens market candidates only. Author selection shows employed writers, with busy/continuous writers unavailable, and offers recruitment through a plus card. Recruiting from author selection immediately assigns the new writer to that draft/manuscript. Building capacity and writing readiness remain enforced; browsing, flipping and inspecting cards do not start work or hire anyone.


## Rising personnel XP thresholds (2026-09-12)

Writing reward amounts and trait multipliers are unchanged. Each 0.1 level step now costs `100 × destination level` XP: 10 for level 0.1, 20 for 0.2, 100 for 1.0, up to 1,000 for 10.0. Subtract each step cost in sequence; retain leftover XP unless capped at 10. A writer starting at zero with no XP modifier earns 40 XP from a screenplay, reaches level 0.2 and retains 10/30 XP. A writing manager starting at zero earns 14 XP, reaches 0.1 and retains 4/20 XP. Existing personnel migrate without losing earned levels or fractional bar progress. See [the complete progression rule](game-design.md#linear-xp-cost-per-personnel-level-step-2026-09-12).

## Responsive automatic continuation (2026-09-13)

After resolving a completion report, continuous writing searches for its next story in cooperative batches (target 8 ms between browser yields). Search candidates, scoring, limits and random selection are identical to the synchronous generator; this is a scheduling change, not a balance change. Initial explicit generation keeps its synchronous domain entry point. Day-driven pending automatic work also uses cooperative search.

The writer remains reserved by the saved continuous-writing assignment. In-flight search state is transient; reload retains the assignment and can restart the search. Before commissioning, recheck the assignment identity, writer level, current catalog and normal staffing/story validation. Stopped/dismissed writers, replaced campaigns and outdated catalogs cannot receive stale results. A missing manager retains the generated pending draft and its existing retry behavior. No new persistence field or upfront charge is introduced.


## Base-attribute exploration (2026-09-14)

See the [personnel base-attribute proposal](personnel-base-attributes-proposal.md) for profession profiles, a possible shared initial level, ability-based rarity, campaign growth and research-engineer work. This is documentation-only analysis. Existing formulas, baseline initialization and runtime behavior remain unchanged; the proposal explicitly records conflicts and decisions required before implementation.
