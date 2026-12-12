# Personnel traits, story context and event risks

Date: 2026-09-10. Status: exploratory user proposal recorded for later design. Documentation only; no new traits, risks, events, probabilities, staff types or editor functionality are implemented.

Related: [personnel development](personnel-campaign-development.md), [event chains](narrative-event-chains.md), [story mechanics](scriptwriting-tag-mechanics.md), [content packs](collectible-cards-and-content-packs.md), [scene planning](scene-location-planning.md), [UI design](ui-design.md).

## Proposed direction

Personnel modifiers can have different kinds of behavior. A simple positive trait can continuously improve an existing calculation, such as Gifted increasing experience gain. A contextual trait can instead affect the chance of an incident when the person encounters a matching assignment, story element or production circumstance. Negative traits may be authored in a character's baseline or acquired during a campaign through circumstances or events; acquisition is separate from an incident caused by an already active trait.

The proposed interaction is:

**Active personnel trait + relevant assigned role or scene context → changed incident risk → possible event or event chain → consequences and player decisions.**

This is not a guaranteed incident or an automatic screenplay-quality penalty. Contextual effects may be relevant at different production stages. The affected person, project and context must be identified rather than treating the mere presence of any matching actor and tag in a film as sufficient.

## Fictional gameplay examples

| Personnel trait | Matching assignment/context | Possible outcome | Open mitigation idea |
| --- | --- | --- | --- |
| Alcohol misuse | The affected actor is cast specifically as a detective whose role involves alcohol misuse, represented by a story tag or its modifier | Increased chance of a drinking-related absence; an event or chain may interrupt filming | Responses, support and recovery rules are undecided |
| Fragile bones | The affected actor participates in a physically demanding scene identified by authored story/scene context | Increased injury risk; an injury event may affect availability or delay filming | A future stunt-performer profession could reduce relevant exposure |

These are fictional game-design examples, not assertions about real people, medical predictions or fixed consequences. Portraying a trait does not confer that trait on the actor. Stunt performers, their historical availability and their exact effects are tentative ideas; no profession, research date, universal immunity or mandatory facility is added here.

## Engine behavior versus authored modifier definitions

The user distinguishes a finite vocabulary of supported behavior from the content built with that vocabulary:

- **Engine-supported primitives:** calculations, condition checks and effect operations that the game knows how to execute. A genuinely new kind of behavior requires an engine change.
- **Authored personnel modifiers:** named definitions built from a supported primitive or a combination of primitives, potentially with authored parameters and presentation. These could provide unique character modifiers without introducing arbitrary new executable behavior.
- **Authored story context and interaction rules:** a story tag or scene can describe a demand or exposure and its compatibility with personnel traits. A matching rule can adjust a risk or make an event eligible. Whether this mapping lives on the tag, modifier, event or a separate rule definition is still open.
- **Campaign instances:** which traits a person currently has, their source and lifecycle, the bound incident, the player's choices and resulting consequences belong to that campaign.

Thus “new modifiers cannot be created” refers to unsupported mechanical primitives. It does not rule out the proposed editor composing new named modifiers from existing supported behaviors. This direction extends the existing content-pack boundary: data can reference supported mechanics, while genuinely new mechanics need a compatible game update.

“Permanent” passive bonuses mean persistent while the trait remains active, subject to its eventual lifecycle rules. Acquired traits do not become a cross-campaign progression reward. Preserve the existing distinction between authored initial traits and campaign-acquired effects; removal, recovery and expiry remain undecided. Collectible rarity and trait strength remain separate from the underlying behavior.

## Integration boundaries and current gaps

Current personnel traits are the closed `EmployeeTraitId` set (`gifted`, `slow_learner`, `visionary`) in `src/domain/uiTypes.ts`, with definitions in `src/domain/employeeTraits.ts`. Supported effects currently cover experience multipliers and a writer-quality level bonus. There is no general-purpose personnel modifier composer, contextual injury/absence system or stunt-performer role.

**Implementation gap to resolve before implementation:** existing IDs and effect fields cannot represent the proposed composable definitions and conditional event interactions. This would require explicit model, validation, simulation and editor work; documentation of the proposal must not imply current packs can add such behavior. Existing `modifierOps` on story tags belong to screenplay evaluation and do not currently execute personnel effects or start event chains.

The proposal is consistent with previously recorded personnel development and authored event chains. It adds a possible trigger source, not a replacement event loop or a change to existing event probabilities. Incident occurrence and event-chain transitions need separate semantics so a matched incident does not accidentally roll its chance twice.

Role/scene binding is a prerequisite. Current scene forecasts do not fully map each cast role to scene participation; the broader actor-calendar dependency is already recorded in scene planning. Until that mapping is designed, a demanding scene cannot reliably identify which actor is exposed. Event delays also need an explicit scope: one participant, the current scene or the whole project. Their interaction with provisional bookings remains unresolved.

## Recommendations for later design

These are design recommendations, not settled rules:

- Use explicit identifiers for traits, context and supported effects rather than inferring risk from names, descriptions or generated text.
- Record an incident's person, role/scene, project and triggering rule so explanations and consequences stay consistent.
- Resolve risk at defined simulation points; viewing, dragging, reopening a page or reloading must not generate additional rolls. Preserve resolved occurrences and apply event effects once across save retries.
- Reuse the planned event/quest system and campaign-person lifecycle. Support measures should affect the specific exposure or consequence they address.
- Validate composed modifiers and references before publishing; define stacking and conflict rules before allowing combinations to multiply the same risk repeatedly.

## TODO before implementation

- Choose the first engine primitives and what an author may configure or combine; define typed parameters, limits, compatibility and versioning for existing saves and packs.
- Decide where interaction rules live, how tags attach context to roles/scenes, and how actual participant exposure is determined.
- Separate baseline traits, acquired traits, temporary effects and incidents; define acquisition conditions, recovery, removal, persistence and rehire continuity.
- Define base risk, conditional adjustments, check cadence, repeat/cooldown policy, interaction stacking and how mitigation works. No numerical probabilities are approved.
- Choose whether a match adjusts an existing risk, directly qualifies a particular event, or enters an event pool; avoid duplicate incidents for equivalent composed effects.
- Define interruption scope, availability changes and scheduling consequences, including overlapping productions and delayed bookings.
- Decide which risks and causes are visible during assignment and which require experience or later discovery; preserve meaningful choice without promising an exact probability display.
- Decide whether stunt performers become a separate profession, how they unlock and which scenes they can cover. Do not infer historical dates from the example.
- Select one bounded example for a later prototype after these decisions; this note does not authorize or implement that prototype.

## Base incidents and authored variants (voice notes, 2026-09-11)

Status: further exploratory detail from two voice notes; not an implemented or fully specified system.

The proposed authoring location is now more concrete: when defining a story tag, an author could specify that a participating actor with a particular personnel modifier has a chance of triggering a supported base incident, such as an injury. The actor must actually participate in the relevant scene. Probability units, check frequency and the authoritative storage of interaction rules remain undecided; this refines the earlier open question without selecting a schema.

Separate the mechanical incident category from its authored narrative variant:

1. A supported contextual rule makes a base incident eligible and resolves its occurrence.
2. Compatible authored content gives the incident a specific description, optional illustration and possibly a personal mini-story.
3. The existing supported event/chain machinery handles any configured choices and consequences.

Possible sources of narrative detail include generic event packs, the story tag that knows what the scene requires, and the affected person's card. Packs could provide several injury stories with different circumstances or era eligibility. A particular actor card could contribute a personal variant of an alcohol-related absence rather than always showing the same generic incident message. Whether variants may also change supported consequences, or only presentation, is still open.

The user described an authored personnel card for a particular career period with an initial alcohol-related trait. They initially described it as permanent, then explicitly left possible removal undecided. Do not convert this example into an irrevocable-trait rule or erase the distinction between baseline and campaign state. A matching personal story may be historically inspired; the existing distinction between documented history and fictional gameplay outcomes remains in force.

### Extension points and packaging

Supported base modifiers and incidents should expose defined extension points for authored detail. Content can be packaged as a themed personnel set, an event pack, or one actor/director with several personal events. An illustrative theme is action-film performers of the 1980s or 1990s; actual people, historical assertions and exact included content have not been selected. This extends the composition proposal without allowing new mechanical primitives through content alone.

### Additional TODOs

- Define incident categories, variant requirements and participant/scene bindings. Decide whether the tag references a category, a particular event definition, or both.
- Choose selection and precedence when a generic pack, story tag and personnel card all supply eligible variants. Decide fallback behavior when none matches.
- Separate the chance of an incident from the weight used to choose its narrative variant. Adding several stories should not silently create several independent incident checks.
- Define era restrictions, duplicate/exclusive variants, recurrence and whether a variant can begin a branching mini-story.
- Specify which supported mechanical parameters a variant may change, and which are fixed by the base incident.
- Preserve the selected variant, participant and resolved occurrence across reloads; content updates need explicit version and compatibility behavior.

## Manager efficiency and upkeep traits — deferred ideas (2026-09-12)

Candidate manager-level effects include department speed, quality, XP and reduced upkeep. Individual traits could add a further upkeep discount (an illustrative 20%, with **Efficient Steward** as a working name) or faster personal progression. These extend the shared personnel-modifier discussion; no new trait ID, engine primitive, formula or modifier-composition rule is implemented. Team XP recipients, stacking, cost floors and interaction with existing salary attribution need design. See [the complete maintenance and manager note](building-maintenance-and-manager-effects.md#manager-level-and-individual-modifiers), which also distinguishes existing XP behavior from proposed bonuses.
