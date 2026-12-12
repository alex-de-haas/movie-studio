# Collectible cards and content packs

## Possible personnel career editions (2026-09-10)

The user proposed optional collectible versions of one individual at different career periods, potentially with different baselines, rarity and artwork. Multiple prepared age illustrations are a separate possible cosmetic feature. Fictional versus real-person content remains undecided. See [periods, portraits and editions](personnel-career-editions.md).

Proposed person identity and collectible-edition identity must remain distinct. The recommendation is one campaign person even when several editions are collected. No duplicate hires, automatic later-edition unlock, stat replacement or rarity-to-popularity conversion is approved. Cross-pack identity, overlapping windows, edition-specific probability and migration need decisions before implementation.


## Quest bundles and card grants (2026-09-10)

The user expanded the narrative direction to standalone events and objective-based quests with their own content/assets: NPC illustrations, usable personnel cards, prepared screenplays and unique story tags. Explicit quest milestones can grant/discover those cards, including direct roster entry. Pack installation remains eligibility only. An installed personal story does not itself grant its participant; a configured quest grant does. See [details and examples](narrative-event-chains.md#events-quests-and-bundled-content-2026-09-10).

Proposed bundles declare namespaced definitions, accepted artwork, screenplay/tag/scene-template dependencies and grant timing separately from presentation-only NPCs. Packaging, duplicate identities, retained assets and later-campaign access remain TODOs. Authored grants use supported engine operations; a data pack cannot supply arbitrary executable effects. This is a content-model extension, not an implemented Marketplace or reward system.

## Proposed narrative content extension (2026-09-09)

The user described [authored branching event chains](narrative-event-chains.md), including stories tied to particular personnel and illustrations prepared with AI in the administrator editor. Packaging chain definitions and accepted artwork alongside related personnel is a proposed extension of data/asset packs, not an established distribution contract. Use namespaced versioned references and declared dependencies; packs may use only engine-supported conditions/effects. An installed personal story does not grant its participant, bypass hiring or guarantee that its entry conditions occur. Event-card presentation does not establish collection ownership or rarity. Active campaign occurrences need retained versions/assets when content changes.

## Confirmed personnel state boundary (2026-09-09)

Personnel definitions provide initial level, compensation, availability and characteristics. Development, acquired traits and event consequences belong to the campaign instance; they do not upgrade or damage the shared collection definition. See [personnel development](personnel-campaign-development.md) for confirmed scope, implementation conflicts and proposed lifecycle rules. Event presentation as cards remains open and does not imply event ownership or collection mechanics.

Date: 2026-09-09. Status: product direction recorded; proposed design, not implemented.

Related: [game design](game-design.md), [UI design](ui-design.md), [art direction](design/studio-bureau.md), [Hosty app data](hosty-app-data-design.md).

## Confirmed direction

- The game combines film-studio management with collectible cards. Cards are central game objects, not merely compact database records.
- Cards represent directors, actors and other personnel. Whether the catalog uses fictional or real film-industry figures remains undecided. The user also explicitly confirmed screenplay tags as another card family: protagonists, antagonists, settings, themes, conflicts and finales, including tags with modifier operations. Further families remain open.
- Cards have different grades and values. The exact grades and their effects are not yet defined.
- The earlier Solitaire comparison concerned the card-game nature and interaction, not a requirement to copy Solitaire's art style.
- The schematic HTML prototype defines existing capabilities, not the final visual composition. Illustrated 2D cards and richer presentation are welcome.
- Content sets may be distributed through a future Hosty Marketplace extension mechanism. The intended content is predominantly data/assets; the exact distribution contract remains undecided. Adding a personnel pack does not grant its full roster or guarantee market appearances; see [personnel discovery](personnel-discovery-and-collection.md).
- Desktop remains the target. Existing gameplay functions, editors, campaign isolation and durable Hosty app data remain required.

## Conflicts and extensions to the current design

1. **Document-oriented UI versus collectible objects.** Production Bureau remains the shared shell and management overview. Its treatment of personnel as compact dossiers is no longer sufficient for collection, card inspection and assignment. Those contexts need illustrated cards with distinct identity and grade treatment. Preserve all existing fields/actions through the card, its reverse/detail view and contextual controls.
2. **No current rarity model.** Personnel currently have a level from 0 to 10, experience and traits with bronze/silver/gold strength tiers. Card grade is a new concept. Do not reinterpret existing levels or trait tiers as card rarity, and do not automatically rebalance saved personnel.
3. **Definition versus runtime person.** The current employee-market record mixes card-like definition data and campaign employment/progression. Collection ownership, editions and duplicate cards would require explicit identities and a save migration before implementation.
4. **Campaign catalogs versus account collection.** Existing campaigns keep private catalog snapshots and an explicit library for new campaigns. A collection shared across a Hosty user's campaigns is a proposed addition; it must coexist with those snapshots without retroactively changing historical games.
5. **Marketplace availability.** This document does not establish that Hosty already supports data-only content extensions. A game-readable pack format and a Hosty distribution mechanism are separate contracts. The latter must be verified and designed against the platform when implemented.

## Proposed game objects

| Object | Meaning | Proposed scope |
| --- | --- | --- |
| Content pack | Versioned definitions, card artwork and metadata | Installed app content |
| Card definition | Stable identity, subject, type, grade, base properties, edition/source and artwork | A named pack/version or user-authored catalog |
| Collection entry | A discovered personnel identity; other card-family acquisition remains open | Private to the Hosty user; persistence into future campaigns is the proposed collection loop |
| Campaign person/card instance | A card used in a particular game, with employment, XP, level and assignments | One campaign |
| Film/project | The existing production object and its staff assignments | One campaign |

Installation makes content eligible for use by the game; it does not grant all personnel cards or guarantee they appear for hire. The user describes chance-based labor-market encounters within pack/character time windows, with past encounters remembered for future campaigns. [Personnel discovery and collection](personnel-discovery-and-collection.md) distinguishes encounter, collection entry, later availability, hire and assignment. The user approved first-appearance discovery, a new-card notification and guaranteed known-contact access during the applicable period in later compatible campaigns; a hire remains separate. Screenplay-card acquisition remains open.

A stable person/character ID should be distinct from a collectible card edition ID if multiple editions of the same director/actor are allowed. Multiple editions do not automatically imply that two copies of the same person can work simultaneously in one campaign; that is a gameplay decision.

## Proposed card value and presentation

### User clarification: rarity versus stardom (2026-09-09)

Rarity is identified visually through the frame only. Remove rarity plaques, seals, glow and decorative effects outside the border. The user suggested familiar rarity/material tiers; the current demo uses Common, Rare, Epic and Legendary with slate, blue, violet and gold frames as working examples. Exact tier names and colors remain open. Names can be read in details and accessible comparison controls without becoming face badges.

Star is explicitly **not** a rarity tier. It is a possible earned popularity status for a performer of any rarity during a campaign; see [personnel development](personnel-campaign-development.md#earned-popularity-is-separate-from-rarity-2026-09-09). Earlier Standard/Notable/Star/Legend experiments below are historical references. The current frame-only decision supersedes their rarity-emblem and special-finish recommendations; story-role symbols and trait-strength labels are independent.

Keep these concepts independent:

- **Grade/rarity:** a card's collectible classification. Current demo names are Common, Rare, Epic and Legendary; the final taxonomy and colors remain open. Star is reserved for earned popularity.
- **Level/experience:** existing campaign development and skill values.
- **Trait strength:** the existing bronze/silver/gold modifier tiers.
- **Economics:** salary, hiring cost, collection acquisition value and any resale/trade value are separate quantities. Only existing economics remain implemented.

Card value can come from distinctive traits, creative strengths, combinations with other cards, edition/artwork or availability. The user clarified that the pack/card author sets each character's annual first-appearance probability and period. Grade remains separate; do not apply an implicit rarity multiplier or dilute that probability through a weighted global pool. Gameplay effects should require meaningful budget and team decisions. New synergies, rarity multipliers and balance changes are proposals, not active rules.

Suggested card anatomy:

- Large illustrated portrait or film-inspired character art.
- Name and professional role that remain readable in a compact hand/roster.
- Plain rarity frame on the face, with its name available in details and accessible controls.
- Visible level and a small set of relevant traits; full numerical explanations in details.
- Hiring/employment/assignment state and contextual cost, kept visually separate from collectible grade.
- Set/edition mark, with provenance and full description on the reverse/detail view.

Frame complexity, print-like texture, selective metallic accents and restrained light response can distinguish grades. Effects must preserve text contrast. Use animation to explain picking up, inspecting, placing and returning a card. Card interaction does not require freeform dragging everywhere; clicks and keyboard alternatives retain the same validation and actions.

Projects can become film folders or poster-like cards. Screenplay tags are confirmed as cards, presented as a collection/hand and placed into the story core or optional-act areas. Exact treatment depends on their gameplay role; personnel are the first candidate for a fully illustrated collectible card. Financial tables and content editors continue to use clear HTML forms within the shared art direction.

## Proposed content pack boundary

A pack should declare a pack ID, schema version, content version, display metadata, compatible game version, required packs, card definitions and asset references. Namespaced IDs avoid collisions between authors and between shipped and user-authored content. The format can begin as a directory or archive plus a declarative manifest; JSON is a candidate format.

Definitions should refer to mechanics already understood by the game: supported roles, traits, tag effects and scene templates. A pack requiring a new mechanic needs a compatible game update. No arbitrary executable pack scripts are proposed. Validate schemas, referenced IDs, compatibility and local asset paths before publishing a pack into the active catalog.

The future Marketplace delivery should hand the application a compatible data package or versioned reference. Do not hard-code a speculative Hosty extension API into the game. Manual/local pack import is a possible first implementation of the same game-level loader; Marketplace distribution can be connected once its contract is established.

### Persistence and update policy proposal

Keep installed pack metadata/assets and collection ownership in Hosty application data, scoped appropriately for private users. Keep the current campaign snapshot boundary for runtime instances. Record source pack/version and definition identity when a card enters a campaign.

A pack update should offer updated content for future use without silently replacing active campaign definitions. Removing or disabling a set should not erase owned cards or break existing assignments. Retaining the definitions and assets referenced by active saves is the recommended starting policy; exact removal/retention behavior needs an implementation contract.

Preserve current user-authored cards and advanced tags during migration. Explicit overrides should retain their source provenance. Existing saves need a documented migration into stable definition/instance IDs; the current schema version must not be repurposed silently.

## TODO: gameplay and platform decisions

- Define grade names, count, visual treatment and whether grade has direct gameplay effects.
- Finalize the [personnel market-discovery loop](personnel-discovery-and-collection.md): within-year/partial-year scheduling for author-defined annual probabilities, offer lifetime, window validation and migration. First-appearance unlock and the known-contact guarantee are approved. Define screenplay-card acquisition separately. No paid boosters or prices are approved. The 0.1% annual / ten-year example illustrates the contract, not mandatory tier balancing.
- Refine the user-proposed persistence of discovered personnel across new campaigns, including simultaneous active campaigns and resets. Discovery is separate from hiring; installation is not a starting-roster grant.
- Decide whether duplicates, alternate editions, trading, consumption, upgrades or deck/loadout limits exist. None is implied by the collectible-card direction alone.
- Define which historical/recognizable people and artwork sources will be used, and how availability relates to campaign year.
- Specify a first data-pack schema and prototype import/update/removal behavior before integrating a Marketplace channel.
- Determine the Hosty platform contract for discovering, installing and updating app-specific data extensions. Its existence is not assumed here.

## Recommended next design slice

The [interactive visual study](design/collectible-card-study.html) now presents Grace Holloway in Standard, Notable, Star and Legend candidate frames with identical gameplay statistics. It includes collection, project assignment and detailed front/reverse inspection. See the [study specification](design/collectible-card-study.md) for scope, source values and artwork provenance. It is independent of the runtime and saves. After visual review, define the grade/ownership/instance model and a small fixed-content sample pack before adding distribution or acquisition mechanics.

No runtime, persistence schema, mechanics or Marketplace integration was changed by this design note.

## Screenplay-card clarification and examples

The user approved the personnel visual direction and requested matching examples for screenplay tags. The [story-card study](design/story-card-study.md) uses four real catalog entries with generated cinematic illustrations. Type, complexity, act preference, modifier power and any future collectible rarity remain separate. Story cards currently have no implemented ownership, consumption or rarity rules. Future data packs may contain both personnel and story-card definitions/assets; preserve advanced tag fields and scene-template references alongside existing campaign snapshots.

## Administrator authoring and AI illustration

The user confirmed that personnel and screenplay-card editors are administrator-only. Planned illustration generation should use a shared style profile through Hosty's AI Gateway, with platform image support added if necessary. See [editor AI artwork](editor-ai-artwork.md). Generated art is adopted into a draft and saved explicitly; it does not change card rules or publish a content pack. Implementation is explicitly deferred; current editor permissions and persistence remain unchanged.

## Screenplay acquisition remains open

The user supports discovery through research and screenwriters' work as a direction, while explicitly leaving the concrete mechanism undecided. [Scriptwriting mechanics](scriptwriting-tag-mechanics.md#screenplay-card-discovery-open-design-2026-09-09) records candidate approaches and the unresolved distinction between permanent collection history and current-campaign usability. Do not infer a research tree, consumption rule, numerical reward formula or personnel-style automatic availability from that directional agreement.

## Runtime personnel rarity (2026-09-10)

The prototype Common/Rare/Epic/Legendary frames are now implemented for personnel. The bank edits rarity independently of level. Existing cards and legacy saves receive a one-time level-based assignment; this supersedes the earlier demo-only status for personnel and does not introduce rarity-based gameplay bonuses or change pack discovery odds. See [runtime rules](game-design.md#personnel-card-rarity-2026-09-10) and [editor presentation](ui-design.md#personnel-card-rarity-2026-09-10).

## Composed personnel modifiers (2026-09-10)

Exploratory user proposal: authors could create unique named personnel modifiers from an engine-supported behavior or a combination of supported behaviors. Genuinely new effects or condition types require a game update; arbitrary executable pack logic is not proposed. Story context could interact with these traits to change incident risks and qualify events. This is not supported by the current closed personnel trait registry or existing screenplay `modifierOps`. Definition schema, parameter limits, composition/stacking rules and compatibility remain TODOs in [the interaction design note](personnel-trait-story-interactions.md).

## Incident detail packs and era-aware story-card access (2026-09-11)

Voice-note proposals extend supported mechanics through authored incident variants: packs may provide event stories, themed personnel sets or a single person with several personal events. Story tags and personnel cards can contribute specific text/artwork to supported incident categories; compatibility, selection and effect limits remain open. See [incident extension points](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11).

A separate [writer-level reward proposal](writer-levels-and-story-card-access.md) distinguishes global discovery from selecting an era-eligible known story card for a particular campaign. The user suggested that time periods might apply broadly to all cards, but this is not yet a universal validated pack requirement. Neither authored variants nor campaign tag entitlements are implemented by these notes.
