# Narrative event chains

## Trait and assignment interactions as event sources (2026-09-10)

A new exploratory trigger source combines a person's active traits with their actual assigned role or scene exposure. A match may increase incident risk and produce a bound event or chain, with absence, injury or delay as fictional examples. Trait acquisition and incident occurrence are separate; event chance and chain-transition chance must not accidentally duplicate one another. No new event probabilities are defined. See [personnel/story interaction proposal](personnel-trait-story-interactions.md) for the editor composition boundary and unresolved binding, timing, mitigation and scheduling decisions.


Date: 2026-09-09. Status: user direction recorded; detailed mechanics below are proposals. Documentation only; no event engine, editor or AI integration implemented in this iteration.

Related: [game design](game-design.md), [personnel development](personnel-campaign-development.md), [UI design](ui-design.md), [editor artwork](editor-ai-artwork.md), [app data](hosty-app-data-design.md), [content packs](collectible-cards-and-content-packs.md).

## Events, quests and bundled content (2026-09-10)

Status: additional user direction recorded; documentation only. The examples below are fictional design examples, not implemented quests or balanced specifications.

### Confirmed direction

- The administrator content editor covers personnel (including actors, screenwriters and producers), story tags, standalone events and quests/event chains.
- A standalone event can ask for one decision and apply consequences. Consequences may be immediate, long-term or only become apparent later; the extent of advance disclosure remains open.
- A quest can span multiple events and require gameplay actions between decisions, such as making a qualifying film or casting a specific person. It is more than a sequence of dialogue choices.
- Events/quests can start by chance or when authored conditions are met. Each quest may include its own supporting content and assets: illustrated NPCs, usable personnel cards, a prepared screenplay and unique story-tag definitions.
- A quest can directly provide a personnel card to the campaign roster and require that person in its film. Continued use after the quest is contemplated, with its exact terms still to be decided.
- Receiving quest content is an additional way to discover cards. A supplied screenplay can bring unique story tags that the player unlocks through the quest. A particular quest can make that grant automatic at its configured trigger or milestone.
- A supplied screenplay may have higher initial quality/potential than an ordinary one. This is an optional content direction, not a numerical bonus or a guaranteed box-office outcome.

### Extensions and conflicts recorded before implementation

1. Earlier personnel rules describe market appearance followed by a separate hire. An explicit quest roster grant adds another acquisition path; it need not wait for a market roll or require an ordinary hire. Installing the pack alone still grants nothing. Record whether a grant supplies a contact, employment or a temporary assignment; the user's roster example must be supported rather than silently reduced to a market offer. Salary, contract and later retention terms remain open.
2. Earlier screenplay acquisition notes left all concrete sources open. Quest-supplied tags are now an identified source alongside the research/writing direction. This does not settle general research rewards or cross-campaign usability of tags.
3. The annual personnel-appearance probability governs random market encounters. It is not an extra roll applied to an already earned quest grant. Quest trigger cadence, recurrence and era eligibility are authored separately; any exception to a character's ordinary career window must be explicit rather than silently inferred.
4. A character being known in the collection must not automatically satisfy quest objectives or replay its rewards in a new campaign. The earlier known-contact guarantee was defined for market encounters; decide whether quest-exclusive characters follow it or require quest-specific access in later campaigns. Campaign XP, relationships and quest effects remain separate from permanent discovery.
5. Runtime V3 currently derives screenplay scores from cards and the writer. A quest-authored stronger screenplay requires an explicit, validated scoring rule before implementation. Do not quietly override V3 scores or infer higher scores simply from unique tags or collectible rarity.

### Example: A favorable portrait

A fictional official approaches the studio to commission a favorable film about public officials. One condition is casting the official's son. The quest can bundle the official's NPC portrait, the son's actor definition/artwork, episode illustrations and the authored film conditions. The official's portrait alone does not make the official a hireable employee.

At the configured grant milestone, the actor card is introduced to the campaign roster and recorded as a discovery. The player must use that specific campaign person in the associated film. Casting, completing and releasing the film are possible objective checkpoints; the required checkpoint, role size, deadline and narrative criteria remain authoring decisions. A title containing particular words is not sufficient evidence that the film meets its story requirements.

Potential branches include accepting, declining, renegotiating or failing the commission. Support keeping and using the actor afterward as a possible outcome; do not assume either automatic removal or unconditional permanent free employment. The example does not assign numerical rewards, penalties or a mandatory political/reputation system.

### Example: A screenplay brought to the studio

A visitor offers a prepared screenplay containing unique story tags. The quest can bundle its title, fixed story composition, tag definitions, relevant scene-template references and artwork. A configured start/acceptance/objective milestone supplies the screenplay and unlocks its attached tags. A grant can be automatic once that milestone occurs; completion of the entire quest is not a universal prerequisite.

The supplied screenplay should enter the existing canonical film/project lifecycle at the authored state, without making the player recommission writing that is already complete. Exactly when it becomes ready, which parts may be edited, whether its new tags are immediately reusable in other films and whether any writing or acquisition fee applies must be explicit. A proposed quality advantage belongs to this screenplay instance; it must not silently increase every later screenplay that uses one of its tags.

### Proposed authoring and runtime model

Use one supported conditions/effects vocabulary for both event types. A standalone event can be a short graph; a quest additionally tracks objectives, bound people/projects, progress and endings. These are proposed implementation choices, not a selected schema.

Separate presentation assets (NPC portraits and episode images) from gameplay definitions (personnel, tags and prepared screenplays). Bundles should declare stable namespaced IDs, versions, dependencies, supported grant types and grant milestones. Art generation remains an administrator-time workflow; accepting a quest does not depend on an AI request.

Objectives should inspect actual saved gameplay facts: a bound film's story composition, cast assignment and production/release milestones. Snapshot the relevant evidence when the objective is evaluated. Define what happens if a film is cancelled or a required person becomes unavailable, and provide an authored failure, replacement or renegotiation route where appropriate.

Distinguish providing a card, recording discovery, employing a person, assigning them to a film and granting a completion reward. A grant should preserve its source quest/occurrence/milestone and stable card/person identity. If the player already knows or employs that person, reuse the appropriate identity or follow an explicit alternate rule; do not silently clone the actor or reset their campaign development. No duplicate-card currency conversion is approved.

Recommended persistence: save the quest's pinned content version, objective bindings/progress, accepted terms, granted instances, discovery provenance and applied grant/reward identities. Apply a milestone and its grants consistently with the campaign and collection ledger so reload/retry cannot duplicate personnel, tags, films, money or notifications. Retain referenced content/artwork while granted cards or films remain in use after a quest ends or a pack changes. None of this state exists in the current workspace schema yet.

### TODO: quest-specific decisions

- Select initial objective predicates, including how a requested story is checked and at which film milestone casting/content requirements become final.
- Define grant timing per quest, prerequisites, deadlines, recurrence and abandonment/failure outcomes. Decide when long-term risks are hinted at and how later consequences are explained.
- Specify employment costs, temporary versus retained personnel, duplicate-person handling and quest-era compatibility.
- Decide cross-campaign contact access for quest-exclusive personnel, and separate collection discovery from campaign usability of granted tags. Define reuse/editing of supplied screenplays and their tags.
- Choose a bounded, visible-to-authors quality adjustment or other evaluation rule for supplied screenplays; keep production, cast, audience fatigue and market outcomes relevant. No formula is selected here.
- Define bundle validation, asset retention, save migration and collection-aware idempotent grant handling before implementing the editor/runtime.

## Confirmed direction

- Events can form authored stories with multiple episodes and branches determined by player choices.
- Entry can depend on game circumstances; events need not all be random.
- Some stories can involve specific actors, directors or writers, including inspiration from their actual or imagined life events.
- Authors create these chains through the content editor, under the previously established administrator-only authoring policy.
- A situation/choice episode can have its own illustration. Authors can generate these images with AI while preparing the content.

A narrative event chain concerns the studio and its people. It is a separate content type from a film screenplay assembled from story tags and modifiers, although a quest can supply such a screenplay as described above. Showing an event as an illustrated card does not itself establish event rarity, ownership or consumption; explicit quest grants are the newly described acquisition mechanic.

## Relationship to existing rules

The game design already describes context-sensitive daily events, choices with eligibility conditions, an event inbox and automatic pauses for urgent decisions. Chains extend that direction rather than replacing the production-event templates or their existing balance proposals.

Scope distinction: section 8.5's daily probability checks describe random event eligibility. A scheduled or condition-triggered chain transition should not receive an additional chance roll unless explicitly authored. Personnel discovery's annual appearance probability is also a separate mechanism. Exact chain cadence remains open; no existing probabilities change here.

The earlier possibility of LLM-generated event details during gameplay remains an optional, separate proposal. Authored branches and artwork must be sufficient to play these chains without a live AI request. Content cannot introduce unsupported effect operations merely by naming them in text.

## Proposed content model

| Element | Purpose |
| --- | --- |
| Chain definition | Stable namespaced identity/version, title, description, entry conditions, participant roles, entry node, recurrence and exclusivity policy |
| Participant binding | A specific personnel identity, or a selector for an eligible campaign person; optional associated film or department |
| Episode/node | Situation text, illustration reference, timing/conditions, available choices or a noninteractive transition, and an explicit ending where applicable |
| Choice | Player-facing intent, eligibility/cost, supported consequences and the next node or conditional branch |
| Campaign occurrence | Bound participants, definition version, current node, pending decision, scheduled continuation, decisions and applied consequences |

Two useful authoring modes are a general story that finds an eligible participant and a personal story that refers to a specific personnel definition. Bind the actual campaign person when the story begins; later episodes should not silently switch to another actor. Being discovered in the collection is not equivalent to being employed or available for a production-related story.

Entry factors may include era, employment, assignments, film results, current traits, relationships, facilities or earlier decisions. This is a proposed vocabulary, not a claim that every factor is already modeled. Define supported predicates and effects before exposing them in the editor.

Allow a condition-only start, a scheduled start or an explicit chance check after eligibility. Authors should specify the check interval, repeat policy and scope; avoid an ambiguous percentage without a time unit. A continuation can wait for a date, production milestone or other supported condition. Unavailable participants, cancelled films and unmet continuation conditions need explicit fallback/expiry behavior.

## Choices and campaign consequences

[Staff-wellbeing facilities](research-and-staff-wellbeing.md) are a newly confirmed direction linked to research. Proposed chain choices can offer rest, support or relationship-building when the appropriate operational facility and capacity exist. Keep other coherent responses available; owning a particular building should not become the universal solution to every personal story. Effects, reservations and delays still need explicit supported rules.

Recommended consequences include resources, production delays, availability, motivation, relationships and supported acquired traits. Positive stories, recovery and opportunities should accompany conflicts. These remain subject to the personnel progression design; no numerical bonuses or automatic diagnoses are established.

Choices should express a tradeoff with understandable immediate commitments. Later developments may be uncertain, but a hidden branch should remain causally coherent with the situation and decision. Avoid a permanently best answer independent of studio circumstances. A prestigious role, for example, can cost time or money and need not guarantee either a hit film or earned Star status.

Proposed pacing controls: one instance of a unique personal chain per campaign, limits on competing stories for the same person, explicit cooldowns for repeatable events and priority for urgent decisions. These are configurable design candidates, not approved limits. Do not let independently authored chains stack incompatible assignments or apply the same exclusive condition without a defined conflict policy.

## Illustrative fictional chain: Beyond the familiar role

This example uses an invented performer and is not a biographical claim or a balanced event specification.

Entry: an employed performer has repeatedly received similar roles and asks to try a different kind of work. The exact history threshold is an authoring decision.

| Episode | Player choice | Proposed continuation |
| --- | --- | --- |
| A request after rehearsal | Fund a workshop | Pay the disclosed cost and reserve time; later reach A different audition |
| A request after rehearsal | Promise a suitable role in the next project | Record a commitment; reach Promise tested when a qualifying project or deadline occurs |
| A request after rehearsal | Keep the current arrangement | Continue current work; later reach A conversation about the future |
| A different audition | Offer a suitable role, or return to the regular schedule | An opportunity with a production tradeoff, or a conclusion reflecting the experience |
| Promise tested | Honor the commitment, renegotiate, or abandon it | Different relationship/availability outcomes; no guaranteed film score |
| A conversation about the future | Agree on a break, change future work, or refuse | Recovery, a revised agreement or a possible departure branch |

Each episode can have a separate illustration: an empty rehearsal room, an audition under stage lights, a script discussion or a quiet office conversation. Branches may reuse an image when the depicted situation is the same; no need to generate an image for every outgoing edge. Endings record the choice history and supported effects in this campaign only.

## Personal stories and historical inspiration

Recommended metadata distinguishes fictional stories, historically inspired stories and sourced historical context. Keep source notes for factual biographical material separate from the game's alternative outcomes. In a variable campaign, a real-world event should not be asserted to have happened merely because a named person exists in the catalog.

Use fictional personnel for invented sensitive negative biographies. For a recognizable real person, distinguish sourced context from fictional choices and do not present invented misconduct or health conditions as historical facts. Personal chains should adapt to campaign circumstances rather than force an incompatible real-life timeline onto them. The desired level of historical fidelity remains open.

## Editor and artwork

The proposed administrator editor provides a chain overview and node graph, with an HTML/React inspector for conditions, participant bindings, episode text, choices, effects, links and artwork. See [UI design](ui-design.md#narrative-event-chains-2026-09-09).

Use the existing [versioned art direction](design/card-art-style.md) for realistic painted images. Add the node situation, era, location, mood and participant appearance references to the generation brief. Maintain participant identity and setting continuity across a chain. Keep dialogue and choices as UI text rather than baked into images.

Generation follows draft → generate/upload candidate → preview in the episode layout → accept artwork → validate → publish. Editing the episode after generation should flag the accepted image for review, without deleting it automatically. Runtime choices select the prepared content; they do not require runtime image generation. Manual artwork remains supported.

Before publication, validate references, entry/reachable nodes, explicit endings, participant selectors, supported predicates/effects, required assets and choice availability. Flag unreachable content, ambiguous conditional branches, unbounded cycles and situations with no eligible choice or fallback. Provide a dry-run traversal with test campaign context; preview must not mutate a real campaign. Exact schema and graph controls are future work.

## Persistence and content versions

Store approved definitions and accepted image assets durably in Hosty application data. Keep each campaign occurrence separate from collection discovery and shared baseline definitions. Pin the chain version or snapshot used by an active occurrence so an author edit or pack update cannot change an already offered choice.

Persist participant IDs, current node, pending choices, due dates, resolved random outcomes, decisions and applied-effect identities. Resolve a choice and its consequences atomically with a revision check; repeated submissions or save retries must not charge twice. Reload restores the same offered episode and resolved branch. Newly started campaigns do not inherit personal story progress or effects; inactive campaigns remain paused.

Data/asset packs could distribute chains using supported engine capabilities, but the packaging contract is still proposed. Missing dependencies should prevent activation with an explanation. Retain referenced definitions/artwork for active campaigns across pack changes or provide an explicit migration; do not silently skip the story. See [app-data boundaries](hosty-app-data-design.md).

## TODO before implementation

- Select the first supported triggers/effects and a small authored chain for an end-to-end implementation.
- Define recurrence, pacing, competing chains and deterministic ordering of simultaneous events.
- Define interruption/expiry when participants leave, become unavailable, or a referenced project ends.
- Specify delay semantics, conditional branch precedence, cycle limits and safe handling of a node with no eligible choice.
- Decide which choices are urgent, deadlines/default outcomes, and how much future risk the UI reveals.
- Decide historical-fidelity labeling, localization, and whether chain completion has any separate archive milestone; collectible event ownership remains unapproved.
- Define the editor schema, validation, versioning and durable asset migration. Keep publishing authorization separate from ordinary campaign decision writes.
- Add and verify the Hosty image-generation contract when implementation is authorized; current adapter availability does not establish that capability.

## Base incident categories and authored variants (2026-09-11)

A voice-note proposal distinguishes a supported mechanical incident (for example, injury) from its specific narrative variant. Generic event packs, the relevant story tag or the affected person's card may provide era- and context-specific text, artwork or a personal mini-story. Variant precedence, supported consequences and fallback behavior are not decided; adding narrative variants must not implicitly add independent incident checks. See [the detailed extension proposal](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11). Event-only packs, themed personnel packs and a single actor/director bundled with personal events are candidate packaging forms.
