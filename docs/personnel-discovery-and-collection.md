# Personnel discovery and collection

## Appearance periods apply to every discovery state (2026-09-10)

The user reaffirmed that an authored personnel card can appear only within its time window, whether it has been discovered before or not. Discovery bypasses the random roll for known contacts, not the time restriction. The portrait depicts the person during that period; age continues to advance after hiring while the default portrait stays fixed.

Possible career editions of one individual are now recorded as an optional idea in [personnel periods and editions](personnel-career-editions.md). Do not assume person discovery unlocks every edition or that overlapping editions get independent extra chances. Edition-level discovery, guarantees and acquisition while the person already exists in the campaign remain TODOs. Existing single-edition rules remain the baseline; no market or ledger implementation changed.


## Additional quest acquisition source (2026-09-10)

The user now explicitly describes quests that grant a personnel card directly to the campaign roster, require that person in a film and may allow later use. This is an extension to the market-appearance/separate-paid-hire path described below. An authored quest grant can discover and introduce the actor without a random market roll; installing or previewing its content pack still cannot. NPC portraits supplied by a quest do not automatically become personnel. See [quest requirements and conflicts](narrative-event-chains.md#extensions-and-conflicts-recorded-before-implementation).

Recommended discovery records distinguish market and quest provenance and issue the existing new-card notification once per new identity. Roster entry, employment terms and film assignment remain distinct. Repeated grants must not clone an existing person or reset their campaign progression. TODO: decide grant milestone, salary/retention, career-window exceptions and whether quest-exclusive personnel gain normal known-contact access in later campaigns or need a quest-specific access rule. Ordinary market probabilities and guarantees remain as documented below; their automatic extension to quest-exclusive content is not assumed. Documentation only; no market or collection code changes.

## Confirmed boundary with personnel development (2026-09-09)

Discovery persists across campaigns, but employee development and acquired positive/negative effects do not. In a new eligible campaign, a known person starts from the selected card definition's initial values; the career-window access guarantee and separate paid hire still apply. See [personnel development](personnel-campaign-development.md). Within-campaign dismissal/rehire continuity is recommended there to prevent effect resets, but remains a lifecycle decision to confirm.

Date: 2026-09-09. Status: core collection rules approved by the user; implementation details remain open. No runtime implementation started in this design discussion.

Related: [cards and content packs](collectible-cards-and-content-packs.md), [UI design](ui-design.md), [Hosty app data](hosty-app-data-design.md), [game design](game-design.md).

## User-described model

- Adding a content pack does not immediately grant all its personnel cards or guarantee that every character appears for hire.
- Packs can cover different historical periods, including broad or overlapping periods. Individual personnel can have their own appearance windows.
- During a campaign, an undiscovered eligible character may appear on the labor market by chance, or may never appear. The pack/card author defines that character's annual appearance probability and appearance period. Rarity is separate metadata; it does not replace the explicit authored probability.
- A market appearance gives the player an opportunity to hire. Discovery and hiring are distinct: adding a pack, encountering a character and employing them are separate events.
- Previously encountered personnel remain discovered across new campaigns. The user approved known contacts: guaranteed opportunity to approach within the applicable period in a later compatible campaign, with a separate paid hire.
- A dedicated collection tab should show discovered cards. The description here concerns personnel, especially directors, actors and screenwriters. Discovery rules for screenplay cards and other families are still open.

No purchase mechanism, randomized paid booster or monetary price is implied. The user's 0.1% annual chance over ten years is an illustrative author-defined probability, not a mandatory value for all legendary cards. A pack is a source of possible content, not an immediate roster grant.

## Approved decisions (2026-09-09 follow-up)

The user explicitly confirmed discovery on market appearance, requested a special new-card notification, and accepted the recommendations presented in the preceding conversation:

- First market appearance unlocks a personnel card without requiring a hire. Opening the market screen is not a prerequisite: the offer's appearance is the discovery event.
- Adding a pack only enables possible content. Applicable pack/personnel periods still constrain encounters and known contacts.
- Known contacts persist across new campaigns; they become approachable during their applicable career window without a second random discovery. Hiring and salary remain campaign costs, not a free starting-roster grant.
- The collection distinguishes Discovered from Worked at your studio and can show films involving the character. These are history/milestones, not extra stat bonuses.
- Follow-up clarification: the pack/card author sets the annual first-appearance probability per character. Rarity can communicate that design choice but supplies no additional automatic multiplier. The sample 0.1% per year is illustrative, not a global legendary-tier balance rule.
- Show a notification that a new card has been discovered.

This approval covers the recommendations actually presented in conversation. Unpresented implementation suggestions below, such as cross-campaign snapshot timing or within-year scheduling, remain proposals/TODOs.

## Recorded conflicts with current behavior

1. Current employee records and crew pools expose eligible records from the campaign catalog based on role/employment. They do not implement pack windows, rarity, encounter rolls or a persistent encounter history (`src/domain/employeeMarket.ts`). Birth date currently supports age calculation; it is not a career or appearance window.
2. Existing workspace data isolates campaigns and has a library of definitions for new campaigns. A private collection spanning campaigns is new state, distinct from both that library and hired staff.
3. Earlier design notes left personnel acquisition and cross-campaign ownership completely open. This direction narrows those questions toward discovery through the market and persistent known characters; the core encounter/known-contact rules are now approved, while timing and balance parameters remain open.
4. The earlier weighted-pool/bad-luck proposals do not define the new contract. A fixed authored annual probability must not be diluted by pack size, multiplied by market refresh count or silently increased after failed rolls.
5. Card definitions mix authored and runtime properties. Discovery must refer to stable identities, while employment, salary commitments, XP and project assignment remain campaign-specific. Existing saves and authored catalogs need explicit migration.

These conflicts are recorded before implementation. No market filters, editor fields, hiring rules or save schema changed in this pass.

## Approved collection of known contacts

State distinction:

| State | Meaning | Proposed persistence |
| --- | --- | --- |
| Pack available | Its definitions can be selected for a campaign | Installed content / campaign pack selection |
| Eligible in this period | The campaign permits the pack and the character's appearance window | Derived from the campaign snapshot and game date |
| Encountered / discovered | A qualifying market opportunity has been made available to this player at least once | Player collection across campaigns |
| Available to approach | The character can currently be considered for hiring | This campaign and date |
| Hired / assigned | The player has employed the character or placed them on a project | This campaign only |

Unlock on the first actual market offer, without requiring a hire or an explicit visit to the market screen. Do not count merely installing a pack, browsing its preview or an administrator opening a definition as an encounter. Persist the offer and discovery consistently. Show the requested new-card notification once the discovery is durably recorded; see UI design for the proposed presentation.

For subsequent campaigns, use a **known contacts** list: a discovered character becomes available immediately when their eligible period starts, without an annual roll or wait for a random market refresh. If a campaign starts inside that period, the known character is immediately available then. Hiring still follows the campaign's normal costs and applicable conditions. This list can sit beside random market offers, so a large existing collection does not crowd undiscovered characters out of the offer slots.

This approved rule guarantees access to a hiring opportunity, not a free hire, a staff member at game start or access in every historical period. It is not yet implemented.

## Time windows and later campaigns

- Use game time, not wall-clock time. Preserve the existing rule that closed/inactive campaigns do not advance offline.
- A pack's optional period and a person's appearance/career window are separate metadata. Recommend using the overlap of applicable restrictions. An unbounded pack permits mixed eras; character-specific windows still apply.
- Require the relevant content to be enabled and compatible with the new campaign. A collection entry alone should not silently install or enable a pack.
- A later campaign starting before a known character's window keeps the contact unavailable until that window begins. If the campaign begins inside the window, make the contact available then under the approved guarantee. A campaign starting after the window retains the historical collection entry without offering that character.
- The appearance window controls entering the hiring pool. Its end must not automatically dismiss an already-hired character or terminate a contract. Retirement, death and other career rules need separate design if introduced.
- Recommend taking the known-contact baseline when creating a campaign. An unlock in another concurrently running campaign affects future campaigns, without silently rewriting the already-running one's market. Live sharing is an alternative, not decided here.

Illustrative dates only: a character eligible in 1930–1945 might not appear in the first playthrough. An encounter in 1937 records discovery even if no hire occurs. In a new campaign starting in 1920, the known contact becomes available in 1930. A campaign starting in 1940 could offer the known contact immediately; one starting in 1950 would only show the historical entry.

## Author-defined annual appearance probability

The user clarified the contract: a pack/card author sets an individual undiscovered character's annual probability `p`, together with the period during which that character can appear. A previously discovered character bypasses this probability and becomes available as soon as their eligible period begins. Discovery, notification and hiring retain the approved rules above.

Keep grade and probability as separate fields. The author may give a legendary character a small annual probability, but neither a universal grade-to-probability table nor an additional rarity multiplier is approved. Do not normalize a character's probability against the number or weight of other cards in enabled packs. A larger pack must not silently reduce its stated chance, and multiple successful discoveries must not be silently discarded to fit a visual market-slot limit.

### Cumulative probability

For `n` full eligible years, assuming constant `p` and independent yearly opportunities conditional on still being undiscovered:

```text
P(at least one first appearance) = 1 - (1 - p)^n
```

The user's example is `p = 0.001` (0.1% per year), `n = 10`:

```text
1 - 0.999^10 = 0.009955119790... ≈ 0.995512% chance of discovery
0.999^10 ≈ 99.004488% chance of no discovery
```

Thus “less than 1% in a ten-year window” is correct under this model. `n × p = 1%` is a useful small-probability approximation/upper bound here, not the exact probability and not a guaranteed reward after ten years. The number applies to a campaign that actually traverses all ten eligible years; a shorter overlap must not automatically receive ten opportunities.

Annual probability is distinct from the frequency of market UI refreshes. Repeated opening of a page, loading a save or advancing many simulation ticks must not independently retry the annual chance. Persist encounter outcomes and random progression. No pity counter or undisclosed increasing probability is part of this authored fixed-rate contract; the earlier bad-luck suggestion is superseded unless the user later approves a separately declared model.

### Proposed authoring fields and scheduling details

Candidate field names, not a shipped schema: `appearanceStart`, `appearanceEnd`, `annualAppearanceProbability`, plus the independent existing/proposed grade field. Show probability in percent in the administrator editor and explain its time unit. A storage fraction of `0.001` displays as `0.1%`; do not interpret it as `0.001%` or `10%`. Validate range/units and provide a computed full-window probability preview, with assumptions visible.

The user has specified a yearly probability, not an exact roll date. Still choose between a yearly scheduled opportunity and a within-year process with the same annual probability. One possible subdivision is `q = 1 - (1 - p)^Δt` for a fraction `Δt` of a game year under a constant-hazard interpretation. This preserves the full-year probability when intervals are combined; it is a scheduling proposal, not an extra daily chance of `p` and not an approved formula for partial years.

Define calendar/leap-year handling, partial first/last years, inclusive/exclusive period endpoints and campaign starts midway through a year before implementation. Known characters do not wait for any of these random-roll dates. Preserve the existing paused/offline clock semantics.

## Collection earned through studio survival

The user emphasized that collection should emerge from playing the studio-management game: maintaining a viable studio, advancing to a character's historical period and encountering them during a limited appearance window. Reaching the period is part of the achievement; the annual chance remains authored and a first encounter is not guaranteed. Short windows are an authoring/balance lever, not a fixed duration imposed on all characters.

Operating costs and a meaningful bankruptcy condition make passive waiting costly. A narrow eligible window limits the opportunities within one campaign, while persistent discoveries give successful runs lasting value. Keep this as gameplay motivation rather than introduce a separate mandatory card-farming activity. It does not change the approved rule that a market encounter unlocks the card without requiring a hire or opening the market page.

### Limits and dependencies

- This reduces effortless waiting; it does not prove that all farming is impossible. A financially sustainable studio can still advance time, and new campaigns can produce new legitimate discovery opportunities. Do not silently alter authored probabilities to counter those cases.
- Same-campaign reloads must not reroll resolved opportunities. The existing proposed persisted random state/outcomes remains required. Additional restrictions on repeated campaign creation or imported saves are not approved.
- The current design document defines bankruptcy at a configurable deep-negative balance. The inspected runtime daily update deducts operating costs but does not implement a bankruptcy/game-over transition. Negative balance alone is not yet an enforced end to passive waiting; implement/verify that existing design requirement before claiming this deterrent works.
- The current documented MVP ends in 1940. Modern-era packs therefore require a later or extended playable timeline and compatible campaign rules. Decide selectable starting eras and their collection eligibility: a start inside a character's period changes the effort needed to reach them. Do not promise modern-personnel encounters in the existing MVP timeline or retroactively require one universal starting year.
- Distinguish earning the opportunity to discover from being able to afford the eventual hire. A rare discovery remains valuable even if the studio cannot currently employ the character.

## Collection UI direction

The collection is a player-facing, read-only catalog of discoveries; it is separate from the administrator content editor. Filters can include personnel role, content pack, era and grade. Use distinct labels for historical discovery and current campaign availability: Discovered, Before career window, Available to approach, Employed, After career window, or Pack not enabled. Availability belongs to the selected campaign; discovery belongs to the player.

Record first encounter date/campaign, a separate “worked at your studio” milestone and film participation history, following the accepted collection-history recommendation. These milestones confer no stat bonuses or duplicated characters. Exact layout and how much history to retain remain implementation details.

Undiscovered content may be represented by silhouettes or aggregate set progress. Decide spoiler visibility explicitly; installing a pack must not visually mark every card as already discovered. The collection may eventually have personnel and screenplay sections, but the personnel hiring loop must not be applied to screenplay tags by analogy.

## Storage and content lifecycle proposal

Keep a durable discovery ledger private to the Hosty user in MovieStudio app data. Store stable character/definition identity, source pack/edition, first encounter game date/campaign and optional employment-history milestones. Keep an event identity or equivalent idempotency key so replaying an acknowledged encounter does not award it twice.

Persist the campaign offer and its discovery event consistently. Concurrent campaigns should merge discoveries as a union, not replace the collection with whichever workspace was last saved. Reuse or extend the current revision checks with explicit migration; do not embed a mutable account collection copy in every campaign save.

Campaign reset/deletion should not erase the collection under this proposed persistent-progress model. Define separate collection-reset and import rules. Restoring an old campaign must not accidentally roll back newer collection entries. Backup/export should include the ledger and its required definition/artwork references once implemented.

Record campaign pack versions and definition snapshots. Updating or removing a pack should preserve historical discovery and referenced campaign assets; whether a removed pack can still provide contacts in new campaigns remains a policy question. Alternate editions should not silently become extra simultaneous employees; shared person identity versus collectible edition unlocks remains open.

For migration, the current runtime does not record every past market offer. Do not pretend it can reconstruct encounter history. Decide which existing evidence (for example, hired personnel or project credits) seeds the collection and how other legacy catalog entries are treated.

## TODO: decisions before implementation

- [ ] Define within-year scheduling and partial-year semantics for the authored annual probability, plus offer duration and repeat appearance after discovery.
- [ ] Define time-window boundaries and data validation, including pack/card overlap and a campaign starting mid-career.
- [ ] Confirm campaign-start snapshot versus live sharing of later discoveries between active campaigns.
- [ ] Define collection identity for characters/editions, legacy migration, pack removal, reset and import behavior.
- [ ] Specify the supported campaign timeline/starting-era policy for collection and verify the existing bankruptcy requirement; do not assume costs alone prevent farming.
- [ ] Define discovery sources for screenplay tags and any additional card families separately.
- [ ] Specify administrator-authored discovery metadata and player collection UI, then implement and verify the actual market/save transitions and one-time discovery notifications.

## Recommended next delivery

Build one complete personnel discovery loop using a small local content pack and the saved artwork before expanding the full content catalog:

1. Define stable card/character IDs, career windows, authored annual appearance probabilities, campaign offers and the player discovery ledger; specify migration of current employee records.
2. Implement period-filtered random offers, durable first discovery and the new-card notification.
3. Add the player Collection and Known contacts views, retaining the existing hiring actions and campaign costs.
4. Verify save/reload, no reroll from reload, duplicate notification suppression, new-campaign contact availability and out-of-period exclusion. Preserve existing gameplay and editor functions.

Before coding, settle within-year/partial-year scheduling and offer lifetime (without changing authored annual probabilities) and the legacy migration policy. These can start as clearly labeled prototype configuration, rather than final balance.

Screenplay-card acquisition is the next separate design question. A candidate approach is to provide enough starting cards for a valid story core, then unlock additional themes/conflicts/finales through writing or research; the user supports the research/writing direction but has not chosen the concrete mechanics. See [the open screenplay acquisition design](scriptwriting-tag-mechanics.md#screenplay-card-discovery-open-design-2026-09-09). AI generation and Marketplace delivery remain deferred and are not prerequisites for the local discovery loop.

## Verification

This is a design-only update. Checked current employee-market types/filtering and existing persistence boundaries; checked related document links and whitespace. No build, gameplay test or random encounter simulation was run because no runtime code or gameplay configuration changed.
