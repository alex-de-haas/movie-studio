# Personnel baselines, campaign development and events

## Progression scope clarification (2026-09-11)

The user clarified that potentially unlimited progression concerns all employee professions, not only screenwriters. It remains an exploratory alternative: retaining a level-10 cap with 0.1 increments is also under consideration. No cap removal, XP formula or cross-profession reward is approved. Writer story-card rewards remain a separate candidate. Preserve brainstorming ideas for later comparison and experiments rather than treating each as an implementation commitment. See [the clarified progression note](writer-levels-and-story-card-access.md#scope-and-cap-clarification-2026-09-11).


## Contextual trait risks and composed modifiers (2026-09-10)

The user proposed combining personnel traits with the affected person's story-role or scene context to raise incident risk and potentially start an event chain. Passive effects, acquired negative traits and triggered incidents remain distinct. An editor could compose unique named personnel modifiers from supported engine behaviors; new behavior still requires code. See [the full exploratory note](personnel-trait-story-interactions.md) for examples, lifecycle boundaries, current implementation gaps and TODOs. No acquired condition, probability or new progression rule is implemented by this note.


## Fixed period portraits and optional career editions (2026-09-10)

The default portrait is authored for the card's appearance period and remains fixed while the displayed age advances with the campaign. The user also floated prepared age illustrations and different career editions of the same person, without choosing either feature. See [the complete note and unresolved mechanics](personnel-career-editions.md).

Recommendation: keep one person instance per campaign across editions and use an eligible edition only to establish the initial baseline. A later collectible edition should not replace earned experience, acquired traits, compensation agreements or credits, and historical career labels should not force a running character onto a predetermined success/decline trajectory. This extends the existing recommended lifecycle, not an implemented edition transition.


Date: 2026-09-09. Status: state boundary confirmed by the user; detailed progression and event rules open. Documentation only.

## Confirmed direction

The user extended this direction to [authored narrative event chains](narrative-event-chains.md): circumstances can start a story, choices branch into later episodes, and some stories bind to specific personnel. Episode illustrations can be generated in the administrator editor at authoring time. These chains retain the baseline/instance boundary below; occurrence history and consequences belong to the campaign. The linked document distinguishes historical inspiration, fictional outcomes and open scheduling/branch rules.

Each personnel card defines a repeatable starting character: initial level, compensation, availability period, characteristics and traits. Experience, improved skills, changed characteristics and acquired positive/negative effects belong to a particular campaign. This applies to actors, directors, screenwriters and other personnel roles.

Interpretation: a standard starting state means a stable authored baseline for each character, not an identical starting level for every person. Exact values remain content/balance decisions.

A new eligible campaign initializes from its selected definition/version. The collection remembers discovery and separately defined milestones, but does not transfer developed levels, acquired habits or current compensation into that campaign. Discovered personnel still follow career-window availability and separate paid hiring; they are not automatically granted to the starting roster.

Personnel can change through work and events. Events may offer choices whose outcomes affect the involved person. The user mentioned acquired harmful habits as one possible consequence. Presentation as event cards remains undecided; this does not establish collectible, owned or consumable event cards.

## Earned popularity is separate from rarity (2026-09-09)

The user clarified that Star describes a person's earned popularity, not collectible rarity. A performer of any rarity can become a star through successful films and favorable audience response to their work. Treat this as a campaign-local status/modifier alongside other acquired character development; a new campaign does not inherit earned stardom from the collection. Skill level, popularity, rarity and trait strength remain distinct.

The visual demo removes Star from rarity labels. It does not implement popularity accumulation or apply a Star effect to Grace. Exact thresholds, audience-recognition measures, duration/decay, effects and eligibility beyond actors remain TODOs. A film's success need not automatically give every cast member equal popularity; individual reception should be considered when designing the mechanic. No salary or box-office multiplier is approved here.

## State boundaries

| Layer | Data | Lifetime |
| --- | --- | --- |
| Personnel definition | Stable identity, edition/source/version, artwork, role, initial level/traits/compensation and availability | Authored content; each campaign retains its definition snapshot |
| Collection entry | Discovery, provenance and separately defined milestones | Across campaigns for the user |
| Campaign person | Current XP/level/skills, employment, contract compensation, traits/effects, assignments and history | One campaign, across saves and reloads |
| Event definition | Conditions, chance/cadence policy, choices and supported consequences | Versioned authored content |
| Event occurrence | Affected person, date/context, offered choices, decision and applied effects | One campaign |

Distinguish initial from acquired traits. A negative trait in the definition remains part of a fresh campaign's baseline; a negative trait acquired in play does not carry across campaigns. The same applies to benefits. Campaign-local does not mean every effect lasts until campaign end: temporary, persistent and recoverable effects need individual lifecycle rules.

## Recommended lifecycle

These are recommendations, not additional user-confirmed rules:

- Keep one stable person instance within a campaign. Dismissal and rehiring should change employment, not reset development or cleanse effects. Whether people develop or recover while off the roster remains open.
- Isolate campaigns: progress in A must not update B, the collection ledger or the authoring library. Inactive campaigns remain paused under the current lifecycle contract.
- A new campaign or explicit restart returns to its pinned baseline; continuing a save restores current state. Loading an older save restores that save's state. Stronger anti-rewind restrictions are a separate decision.
- Derive effective characteristics from baseline, progression and active effects. Preserve effect source, magnitude, duration/recovery conditions and stacking policy instead of destructively overwriting the original values.
- Persist event occurrences, offered outcomes and applied-choice identity. Reloads must not reroll an already offered event; retries must not apply consequences twice.
- Publish definitions for future campaigns, never live employee instances. An administrator can deliberately edit starting properties, but routine publication must not bake in earned progress or acquired conditions.
- Pin definition versions in campaigns so a pack update cannot silently change their starting values or ongoing personnel state.

## Event direction

The user also confirmed [research-unlocked staff-wellbeing facilities](research-and-staff-wellbeing.md). Proposed rest/support effects use the same campaign-person lifecycle as event effects. Facilities may enable responses in a chain, but their existence alone should not resolve creative frustration, override continuous work or erase acquired conditions. Fatigue, motivation, relationships, service capacity and exact recovery rules remain design candidates, not new implemented personnel fields.

Use the already documented event system with context-sensitive triggers, decisions and an inbox. Extend it with persistent character effects rather than adding an unrelated random-event loop. Existing production-event probabilities are not automatically probabilities for acquiring traits.

Repeated unsuitable work could contribute to creative frustration and make certain events eligible. Do not make low film quality or legendary rarity deterministically cause addiction. The user's example establishes a possible kind of consequence, not a causal formula or mandatory penalty.

An illustrative fictional-character chain: a performer repeatedly receives unsuitable assignments; a career dissatisfaction event offers a break, a different role, support or continued scheduling pressure; the decision changes motivation, relationships, availability or other traits. More serious consequences such as harmful habits would need separately authored conditions and follow-up paths. Later choices can support recovery or further development. No new stress stat, probability or recovery formula is approved by this example.

Include positive events too: confidence, a new creative strength, productive collaboration or renewed motivation. Rare personnel should remain valuable to manage, and adverse consequences should not be an unavoidable permanent trap associated with rarity.

Future event templates can be validated data containing conditions, choices and supported effect operations. A pack needs engine support for new mechanics. Whether event definitions ship in ordinary content packs or their own category remains open.

## Conflicts before implementation

1. **Baseline and developed level are conflated.** Current employee/staff records use `level`, `dailyCost` and `traits` directly. Catalog-to-library conversion in `src/persistence/runtime.ts` resets XP but retains current levels and traits. As documented in [app data](hosty-app-data-design.md), publication/reset may retain developed levels. This conflicts with the newly confirmed fresh-campaign baseline.
2. **Earlier universal level zero.** GDD section 6 includes an MVP starting level of 0.0, while editor rules allow authored levels. The new direction selects per-definition baselines, superseding universal zero as a future collectible-content requirement. Current seed/editor behavior remains unchanged until implementation.
3. **Compensation versus fixed contracts.** The GDD fixes salary for a contract's term and defers some salary growth. Separate starting compensation, current contract salary and future asking salary. Recommend ordinary changes at a new agreement/renewal; an event changing an active contract needs an explicit rule. The user's mutable-character direction does not silently change current payroll rules.
4. **Persistence is not the complete feature.** Independent campaign snapshots and some writer progression exist. General development across all roles, acquired harmful habits and a complete personnel-event effect system are not implemented by this note.

Runtime code and save schema are unchanged. Discovery stays in [personnel collection](personnel-discovery-and-collection.md); proposed presentation is in [UI design](ui-design.md#personnel-baseline-and-campaign-state-2026-09-09).

## TODO

- Define baseline fields, role-specific development and compensation rules.
- Design definition/instance/effect/event identities and a versioned migration. Preserve existing campaign progress. Original baselines may be unrecoverable from old saves: use trustworthy versioned source data or an explicit author decision rather than guessing or resetting progress.
- Confirm dismissal/rehire continuity, off-roster effects and restart behavior.
- Define effect duration, stacking, recovery, positive development and any mood/preference variables.
- Define event conditions, cadence, choices and consequences; distinguish possible outcomes from guaranteed ones.
- Decide event presentation and pack distribution. Personnel discovery rules do not automatically apply to events.
- Verify that two campaigns using one definition can diverge without leakage, new campaigns use baselines, saves restore acquired effects and event choices apply once.

## Writer progression and temporary conditions (2026-09-11)

Further exploratory direction proposes nearly uncapped writer levels with increasing XP requirements and a level-up choice that connects global tag discovery to current-campaign access. Burnout, exhaustion or creative plateaus could affect effective performance/development; visibility and reversibility remain open. Leave or a paid retreat could be a response to a temporary negative condition, without establishing guaranteed recovery. See [progression, explicit current-code conflicts and TODOs](writer-levels-and-story-card-access.md). Authored initial traits may also supply personal incident variants; the recording leaves trait removal open rather than imposing permanent immutability.

### Implemented salary baseline revision (2026-09-12)

The [one-time level-based salary rebalance](game-design.md#personnel-salary-rebalance-2026-09-12) now replaces prototype rates in the bundled catalog and legacy campaigns. It does not resolve or implement future mutable asking prices, negotiations or automatic increases during an active contract. Those longer-term compensation questions above remain open; XP gains still preserve agreed daily pay.


## Base-attribute exploration (2026-09-14)

See the [personnel base-attribute proposal](personnel-base-attributes-proposal.md) for profession profiles, a possible shared initial level, ability-based rarity, campaign growth and research-engineer work. This is documentation-only analysis. Existing formulas, baseline initialization and runtime behavior remain unchanged; the proposal explicitly records conflicts and decisions required before implementation.


## Authored rarity and future cast positioning (2026-09-14)

The author chooses rarity and manually tunes base abilities. Rarity must not be recomputed from attributes. The future base collection is intended to contain fictional people, with rarer curated cards predominantly drawing on real film professionals. Current prototype examples are all fictional, and acquired conditions remain campaign-local. See the [interactive prototypes and specification](design/studio-futures.md). This delivery does not change live gameplay or saved campaigns.
