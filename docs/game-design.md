# Game Design Document (Draft)

The accepted studio composition is now applied to the main application. See [runtime presentation and calendar limitations](ui-design.md#accepted-studio-layout-in-the-main-application-2026-09-16). This migration preserves current simulation rules; the configurable staffing and future support mechanics below remain separate planned work.

## Configurable gameplay rules and balance (2026-09-16)

**Approved architectural direction:** keep role/stage participation, required staffing and exclusive occupation as separate settings in validated game data. The role matrix below is a provisional starting configuration, not permanently hardcoded logic. Make numerical balance parameters easy to tune through domain-specific data as mechanics are implemented or revised. No configuration editor is requested now; a future balancing/admin workspace remains an idea. See [configuration boundaries, consumers and open save-versioning questions](gameplay-configuration.md). No runtime extraction or new balance values are implemented by this note. Campaign scenarios may override supported base rules, and concrete activities may create shorter personnel commitments inside a stage—for example, an actor attending a Distribution press tour. These remain distinct from whole-stage occupation. See [scenario precedence, activity intervals and open decisions](gameplay-configuration.md#scenario-overrides-and-activity-specific-occupancy-2026-09-16).

## Film team planning discussion (2026-09-16)

**Confirmed direction:** retain the accepted prototype composition and use separate results for actual activity completion, as described in [UI design](ui-design.md#accepted-prototype-composition-and-completion-results-2026-09-16). Do not add more standalone result demonstrations. Remove the prototype's independent location-selection action: buildings provide scouting capability, while outdoor/stage choices belong to the film preparation flow. Existing creation/preparation screens remain the baseline.

**Approved planning direction:** the player may select staff for all future film stages during preparation, but is not required to fill later-stage roles immediately. Advance selection reduces repeated staffing work at transitions; it does not occupy a future specialist early or guarantee availability. This resolves part of the earlier [advance staffing discussion](#advance-film-staffing-and-the-long-term-era-range-2026-09-14).

### Stage participation and staffing gates

**Configuration clarification:** the following role assignments are the current proposed defaults, subject to playtesting. Participation, required assignment and exclusive occupation must be independently configurable through the [shared gameplay rules](gameplay-configuration.md); this follow-up supersedes treating the matrix as fixed engine behavior.

- Actors and the cinematographer participate in both Pre-production and Production. Their baseline stage assignment ends when shooting completes, and they are not required for Post-production. Scenario overrides or later explicit tasks, such as actor promotional appearances during Distribution, may define additional commitments. This supersedes the earlier tentative actors-only-during-shooting recommendation.
- Producer and director remain the continuous core team across preparation, shooting and finishing. Producer participation during Release remains an open boundary; the proposed handoff to Distribution is not yet a confirmed rule.
- Editor, composer and applicable post sound/VFX roles are planned optionally in advance and become occupied during their relevant work. A role being optional to select early does not make a required deliverable optional for the film.
- At each transition, validate only the roles and capabilities needed for the next stage, including employment, contracts, leave and conflicting active work. Preserve valid advance choices. Never silently take a specialist from another active project.
- The completed-stage result window remains part of the flow even when everybody is ready. The player reviews results and explicitly starts the next stage; advance staffing does not bypass this confirmation.

### Completion report and waiting between stages

The result reports the completed stage, its spending, cumulative film spending, changes to expected critic and audience ratings, and experience/development for the people who actually worked on that stage. Planned future staff do not earn experience for earlier work. Completion and its rewards are recorded once; deferring or reopening the report must not award them again. See [the transition-window specification](ui-design.md#stage-results-staffing-and-delays-2026-09-16).

If the next stage has missing required roles, the same window asks the player to fill them before starting. The player can instead defer; cancelling the film is not mandatory. A busy but otherwise eligible future specialist may be selected deliberately, with a clear availability estimate and the resulting delay shown before confirming that choice. For example, the player can wait two estimated days for the preferred composer rather than replace them.

Represent this as **previous stage complete / next stage waiting**, with a visible reason, waiting duration and revised forecast on the film card and calendar. Do not roll back completed work or stretch the completed stage's actual duration. Unstarted downstream stages move later as waiting accumulates, and affected personnel/location forecasts must be rechecked. An unknown release date remains unknown, not zero delay. Other projects continue under their own normal rules; deferral must not leave the entire studio permanently paused.

This adopts a gate before the next stage starts: deliberately waiting for a required composer delays the start of Post-production. It supersedes the earlier recommendation to start other post tasks immediately despite that missing entry requirement. It does not decide how independent tasks behave if a worker becomes unavailable after Post-production has already begun.

**Conflicts before implementation:** current rules occupy actors only during Production and the cinematographer through Post-production (sections 4.4 and 5); both change under this direction. Advance selection across all stages, persistent between-stage waiting and propagated forecasts require a revision of the current stage-transition flow. Existing scene-location forecast checks remain relevant. These are approved future requirements, not implemented runtime, save-schema, salary or contract changes.

### TODO — remaining decisions before implementation

- Decide whether confirmed “wait for this person” starts work automatically when everybody becomes eligible, or returns to the start confirmation. Distinguish that from a plain manual deferral, and define fair priority for simultaneous waiting films. Recheck availability at the actual start; estimates are not reservations.
- Decide which continuous-core employees remain occupied during a between-stage delay, and which waiting costs accrue. Record actual waiting costs separately from already-finalized stage spending; do not invent fees or suspend existing salaries implicitly.
- Confirm producer handoff during Release, any future production sound role, and era/capability-specific sound/VFX or contractor requirements.
- Define replacement consequences once work has begun, particularly recasting after footage exists. Free changes to tentative plans and limited role-specific handover costs remain recommendations, not approved balance rules.
- Define independent post-task interruption/assembly behavior, forecast propagation after delays, and any explicit reservation system beyond tentative plans.
- Align personnel activity labels with canonical occupancy guards: the current display helper differs from preparation/store rules for directors, cinematographers and cast. Resolve this with the agreed staffing implementation.

## Future economic strategy ideas (2026-09-15)

The [future economy and studio specialization backlog](future-economy-ideas.md) records user-proposed directions: sell staffed facility services and rent spare stages, support specialist businesses, replace guaranteed screenplay liquidation with demand from rival studios and supply from studios and independent authors, explore consuming unsold scripts for possible inspiration, and consider relationships, technology trade and optional intrigue. The intended identity is an economic strategy with collectible-card elements and approachable industry realism.

**Future conflict, not an implemented revision:** a finite screenplay market would replace today's immediate buyer-free sale and requires revisiting continuous-writing economics. Writing duration already received a rebalance; further timing, demand and profitability changes need evaluation together. No examples, UI, formulas or runtime behavior are changed by this idea capture. Speculative mechanics and open decisions are explicitly separated in the linked backlog; screenplay-specific boundaries are also recorded in [screenwriting mechanics](scriptwriting-tag-mechanics.md#future-screenplay-market-and-analysis-ideas-2026-09-15).

## Central R&D and engineer-led research teams (2026-09-14)

**Approved revision:** R&D becomes the seventh permanent department. This supersedes the six-department maximum and department-local research teams described earlier. R&D has its own manager, engineer positions and technology projects. Other departments use its research results; their building and film workflows stay in place.

An R&D level limits engineer positions. Each assigned engineer leads exactly one team, which can research at most one technology at a time. Two engineers support two concurrent technologies; five support five. Empty positions do not generate teams or research capacity. A person cannot lead multiple teams, and a technology cannot be researched twice. A manager coordinates the whole department rather than consuming an engineer slot. Missing managers pause all teams; a missing engineer pauses only that team and preserves its project progress.

The standalone prototype compares level 1 with two positions and level 2 with five. These are free capacity previews, not priced upgrades or approved live balance. Two previously commissioned example projects begin in progress. New projects deduct their displayed cost once. Advance 7 days advances every staffed active team concurrently using the assigned engineer’s illustrative research rate. Completed technologies remain available and free that team to choose another project. Existing color-format and maintenance demo consumers read the centralized results. Reducing the preview capacity is blocked while extra slots contain engineers or unfinished work.

TODO before live implementation: define upgrade costs/durations and the complete capacity curve, engineer employment contracts, staff handoff, team operating costs and technology prerequisites. The abstract team has one visible engineer; no additional team-member hiring is introduced. Film progress and payroll remain static fixtures during the research time preview. See [R&D UI](ui-design.md#central-research-department-2026-09-14).


## Parallel task completion estimates — prototype (2026-09-14)

Post-production task fixtures now carry independent `daysRemaining` values, not estimates inferred from percentages. The example film has Editing 70% / 9 days, external Sound 30% / 4 days and Music 45% / 6 days. Because these tasks run concurrently from the current date, the film's displayed remaining time is their maximum: 9 days, not 19. This is a presentation estimate; it adds no clock advancement, payroll or scheduling simulation.

TODO for the future scheduler: account for delayed starts, dependencies and blocked or uncertain tasks in completion forecasts rather than treating unknown availability as zero days. Current fixtures assume all three tasks are underway and no extra finishing delay.

## Shared Post-production project table (2026-09-14)

**Revision to the nested-workspace prototype:** internal building selectors filter personnel only. All Post-production films stay on one shared table. Each film shows independent progress for editing, sound and music; a future film can also show VFX when required. These tasks may proceed in parallel after shooting finishes, subject to their own available teams or external services. They are not sequential stages or separate project lists per facility.

The fixture shows The Last Light with Editing 70%, Sound 30% from an external studio, and Music 45%. These authored percentages do not depend on the selected personnel group. Constructing an internal Recording studio reveals its sample team but does not silently transfer or reset the film's existing external sound work. Contractor selection and assignment changes remain outside this mockup.

This supersedes the earlier UI description of replacing the entire work table on facility selection. Separate building managers and teams remain. The runtime scheduler is unchanged; progress aggregation, completion gates and resource conflicts remain TODOs before simulation implementation. See [the compact shared-table UI](ui-design.md#compact-departments-and-shared-post-production-table-2026-09-14).

## Advance film staffing and the long-term era range (2026-09-14)

The full game spans the 1920s through the 2020s and beyond, including contemporary digital filmmaking. The 1924 prototype date and early-cinema artwork are scenario fixtures, not a limit on the game's technology or facility model. This clarifies the existing full-game scope; the older 1920–1940 MVP boundary remains an implementation scope, not the target campaign limit.

A film's future team can be planned before its relevant stage, whenever the corresponding capabilities and eligible personnel are available. In particular, the player may choose an editor, composer and sound team before shooting ends, or fill those roles after entering Post-production. Advance planning does not perform the work early: editing, sound recording/mixing and music work begin only in Post-production in this game model.

Separate a planned assignment from active work and confirmed availability. A named person may be expected to finish another project before this film needs them; their presence in the plan must not imply that they are already working on this film or guaranteed to be free. Availability and capability readiness need to be checked when the relevant work starts. Existing active-work exclusivity is not removed by this direction.

**Implementation boundary / conflict:** current runtime behavior requests editors and composers at the Production completion event and pauses the shared Post-production progress until required roles are filled. Advance role planning across earlier stages, building-specific work and contractor delivery are a future revision to that flow, not changes implemented by this note. The existing advance actor selection provides a related precedent but is not a universal scheduling implementation.

Future Post-production facilities can include a computer graphics / visual effects studio. As with sound and music, a film can use the studio's own eligible capability or buy the service from another company. Such facilities stay inside Post-production rather than adding a seventh permanent department. Technology and era govern which capabilities become available; no exact unlock dates, VFX professions, staffing numbers or costs are defined yet.

The [2026-09-16 decisions](#film-team-planning-discussion-2026-09-16) now confirm optional advance staffing, next-stage entry checks, explicit completion reports and deferral/waiting. They supersede the earlier open question about starting Post-production while required entry roles are missing.

Remaining TODO before implementation: decide whether advance selections are tentative or can reserve a time window; how to show competing plans, delayed availability and reassignment; whether unavailable specialists block only their facility task or the whole stage; and how future technologies enable internal and external service options. Do not infer automatic reservations, replacements or guaranteed delivery from a planned employee.

See [prototype notes](design/studio-futures.md#advance-planning-and-future-eras-2026-09-14) and [UI implications](ui-design.md#planned-teams-and-era-dependent-facilities-2026-09-14).

## Post-production facility teams — prototype revision (2026-09-14)

**Resolved design conflict:** the new requested direction replaces the earlier one-manager-per-department rule for the Post-production prototype. Editing, sound and music each have a separate building manager and specialist team, while Post-production remains a single top-level department. Other prototype departments keep their earlier layout pending a separate design decision. The runtime is unchanged.

- Creating Post-production includes the Editing room. Its editors develop the footage and assemble the final picture in-house. Editing is mandatory and is not outsourced in this proposal.
- An optional Recording studio owns sound recording and mixing, with sound specialists and its own manager.
- An optional Scoring hall owns composition and music recording, with composers and its own manager.
- Before either optional facility exists, its work can be purchased from an external studio for a particular film. Contractor selection, prices, quality and delivery are documented intentions only, not simulated or selectable in this iteration.
- Film development is handled automatically by Editing for now. A separate laboratory, development stage and development contractor are explicitly deferred.
- A single film can have work in multiple internal facilities. Their deliverables return to Editing for final assembly. The shown task percentages and dates are illustrative, not a new scheduler or a historically gated technology model.

The standalone mockup starts with Editing and Scoring built and Recording unbuilt. Building Recording debits the prototype balance once and reveals a fixture manager and two sound specialists; this is not a proposed free-hiring rule. See [workspace UI](ui-design.md#nested-post-production-workspaces-2026-09-14) and [study notes](design/studio-futures.md).

TODO before a live implementation: agree whether building-level management applies to all departments; define contract/staff assignment and hiring after construction; decide contractor delivery dependencies, technology prerequisites, capacity and operating costs. No film-development expansion is planned in this revision.

## Six departments, authored rarity and trait cards — prototype (2026-09-14)

The user requests an isolated HTML exploration, not a live refactor. Six departments organize multiple buildings: Writing, Pre-production, Production, Post-production, Distribution and Administration. The original study used one manager per department; the Post-production revision above supersedes that rule for its internal facilities. Internal facilities unlock capabilities without adding permanent navigation cards. Ownership and workflow are distinct: Production's stages can be selected during preparation; Distribution can advertise while editing continues. Writing remains separately modeled and potentially optional when buying scripts. Research should be simpler and department-specific, not obligatorily split into four phases.

**Conflicts reserved for future implementation:** the live sound-stage complex currently has a separate manager, building ownership is not grouped under these six departments, and Administration is absent. No migration is performed. See the [interactive study and open boundaries](design/studio-futures.md).

Rarity is explicitly authored, with base attributes manually selected to match the intended grade; this supersedes automatic rarity-from-attribute recommendations. The prototype has one Legendary, Epic and Rare per profession, with remaining fixtures Common. A future fictional starter set of roughly a hundred people and predominantly real-person collectible rarities is a content direction, not a request to generate or publish that catalog now. Trait cards illustrate repeatable positive, mixed and acquired negative effects, including staff support possibilities, without making conditions disposable inventory or guaranteeing recovery.


## Base personnel attributes and research engineers — proposal (2026-09-14)

The user requests analysis of profession-specific starting abilities, rarity based on those abilities, campaign-local level growth and a future research engineer. The [attribute proposal](personnel-base-attributes-proposal.md) defines candidate profiles for eight operational professions, the reserved sound role and a new research engineer, with illustrative growth, rarity and salary rules. No runtime implementation or reset is requested. Keep current XP steps and the level-10 cap for now. A universal initial level 1.0 is a candidate for future campaigns.

**Conflicts before implementation:** equal starting levels would revise authored individual baselines; ability-based rarity and pay would revise the current cosmetic rarity and level-only salary rules. Existing writer output uses level / 10, so resetting levels alone would collapse starting quality. The proposal records these dependencies, trait overlap, contract preservation, research prerequisites and unresolved balance decisions. Current rules remain authoritative until a later implementation decision.


## Personnel progression: all roles, cap undecided (2026-09-11)

The user clarified that potentially unlimited progression concerns all employee professions, not only screenwriters. It remains an exploratory alternative: retaining a level-10 cap with 0.1 increments is also under consideration. No cap removal or new cross-profession reward is approved. The XP formula was subsequently approved on 2026-09-12; see the linear step-cost section below. Writer story-card rewards remain a separate candidate. Preserve brainstorming ideas for later comparison and experiments rather than treating each as an implementation commitment. See [the clarified progression note](writer-levels-and-story-card-access.md#scope-and-cap-clarification-2026-09-11).


## Voice-note proposals: event variants and writer progression (2026-09-11)

Two further ideas are recorded without changing gameplay: supported base incidents can receive era-, story- or person-specific narrative variants from content packs; and writer level gains could offer either chance-based discovery of a new story tag or selection of an already globally discovered, era-eligible tag for the current campaign. Practically uncapped levels with increasing XP requirements, creative plateaus and temporary negative conditions remain proposals. **Conflict:** current progression and writer-dependent formulas use a 0–10 level scale; collection rewards remain unimplemented; the rising XP curve was subsequently approved on 2026-09-12 under the existing cap. See [incident variants](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11), [writer progression and its TODOs](writer-levels-and-story-card-access.md), [writing mechanics](scriptwriting-tag-mechanics.md) and [UI design](ui-design.md).


## Personnel traits interacting with story context (2026-09-10)

Exploratory proposal: an active personnel trait can interact with the person's assigned role or scene demands to change incident risk and start an event or chain. Examples include alcohol misuse combined with a matching detective role, and fragile bones combined with a demanding scene; future stunt performers are only a mitigation idea. The user distinguishes engine-supported behavior from unique named modifiers composed in an editor from supported primitives. No risk formula, profession or runtime change is approved. See [the proposal, current implementation gaps and TODOs](personnel-trait-story-interactions.md), [personnel lifecycle](personnel-campaign-development.md) and [story mechanics](scriptwriting-tag-mechanics.md).


## Personnel card rarity (2026-09-10)

Employee cards now carry an independent collectible `rarity`: `common`, `rare`, `epic` or `legendary`. The employee bank can set it on creation or edit it later. Current bundled personnel are initially assigned by level: below 4 Common, 4–below 7 Rare, 7–below 9 Epic, 9+ Legendary. This is a requested bootstrap for existing data, not a permanent relationship between rarity and ability: XP, level changes, hiring, dismissal and popularity do not change an authored grade. Rarity does not add salary, quality, discovery-probability or trait-effect multipliers.

Older v1 saves remain supported through an optional, enum-validated field. Loading or importing fills missing grades in every campaign and the shared library, synchronizes staff/manager references and saves the upgraded workspace. Explicit grades and other campaign data are preserved. New employee creation defaults to Common with an explicit editor choice. Publish/reset/new-campaign flows retain the authored field through the existing data lifecycle. This adopts the prototype taxonomy and frame colors for runtime personnel; it does not assign rarity to buildings or story tags. See [UI design](ui-design.md#personnel-card-rarity-2026-09-10).

## Employee bank deletion (2026-09-10)

The editor can delete an unused employee card from the current campaign's bank after a preview confirmation. Deletion is distinct from dismissal: an employed person cannot be deleted, including employees of other studios. Current and archived project credits, preparation assignments, the persisted writing-workshop draft, department/manager assignments and pending staff reports protect a card from deletion. The store rechecks these references when confirming, so a changed assignment cannot leave dangling IDs. Unused manager candidates are also removed from the manager market. Deletion does not rewrite project history, dismiss anyone, charge money or alter bundled starting data. See [card controls and trait presentation](ui-design.md#employee-bank-card-actions-2026-09-10).

## Screenplay creation wizard (2026-09-10)

The department creates screenplays through details/author, story composition and forecast steps. **UI behavior superseded:** the former optional writer-for-autogeneration choice could fall back to a different author or create without one. The requested wizard instead requires a free explicit author, uses that author for generation, and rechecks availability before commissioning. The existing lower-level creation compatibility behavior and saved projects remain unchanged. Forecast duration and writer-adjusted scores now match canonical creation for the selected author; balance formulas, cost and tag-derived rating are unchanged. See [writing mechanics](scriptwriting-tag-mechanics.md#creation-wizard-author-and-forecast-consistency-2026-09-10) and [UI design](ui-design.md#screenplay-creation-wizard-2026-09-10).


## Shared studio HUD and building navigation (2026-09-10)

The user requested a persistent upper dashboard for date/time controls, money, reputation, influence and employees, followed by a card shelf of owned buildings. Cards open their departments and surface attention/events; a final empty card opens a construction catalog. The original proposal allowed repeatable stages; the unique-complex rule below supersedes that proposal.

**Current implementation and scope conflict:** runtime departments are pre-existing records and sound stages are an aggregate complex count; there is no runtime acquisition/construction engine or research ownership tree. Do not treat the isolated building-study economy as campaign rules. The shelf reflects owned production departments; All buildings presents one card per owned department or sound stage complex. The catalog is explicitly a preview: selecting a plan shows its purpose and proposed uniqueness, but does not build, charge, grant bonuses or claim research eligibility. Owned departments and the owned sound stage complex are omitted from the catalog; unowned definitions remain visible regardless of scenario, era or research. Costs, durations, upkeep and ownership/schema transitions remain TODOs.

The HUD employee total and `/team` roster include only current `studioId = player` records, rather than the larger pool of candidates eligible for project assignment. This corrects the navigation count without changing hiring, contracts or assignment rules. Existing personnel management and the full catalog remain reachable. Stage inspection reuses the existing provisional scene forecast and does not create authoritative bookings.

See [UI behavior](ui-design.md#shared-studio-dashboard-and-building-shelf-2026-09-10) and [data boundary](hosty-app-data-design.md#dashboard-roster-and-building-catalog-2026-09-10).


## Scene cards and provisional scheduling (2026-09-10)

Preparation now assigns individual location cards to an ordered scene plan with estimated shooting dates. Conflicting named-stage forecasts block assignment and Start; screenplay location constraints remain intact. Saved preparation drafts contribute provisional commitments, extending the previous no-stage-reservation scope. Existing saves retain their type-only plans until edited. All current stages share the complex's quality; individual building levels are future work.

The user considered whole-film reservations but also supported the depth of scene scheduling if actors' and stages' commitments are visually accessible. Retain the scene forecast for now; record resource calendars, actor participation by scene, delays and rescheduling as follow-up design. **Correction:** existing aggregate pavilion occupancy does not enforce an individual shooting calendar. The new forecast checks do not implement actual scene dispatch, resource waits or parallel actor scheduling.

See [rules, conflicts and open decisions](scene-location-planning.md), [UI](ui-design.md#scene-location-cards-and-calendars-2026-09-10) and [screenplay implications](scriptwriting-tag-mechanics.md#shooting-order-and-location-cards-2026-09-10).

## Personnel periods and possible career editions (2026-09-10)

Personnel cards are authored for appearance periods. Both random first encounters and discovered known contacts remain restricted to those periods; the portrait represents that period while displayed age advances during play. Fixed artwork remains the default. Real-person content, prepared age illustrations and distinct career editions are optional unresolved ideas. The user highlighted the risk of duplicate versions of one actor in the roster.

See [confirmed scope, optional ideas, recommendations and conflicts](personnel-career-editions.md). The recommended model separates a person from collectible editions and retains one continuing campaign person without resetting experience, effects or contracts. Edition-level discovery, overlapping windows and effects on existing employees are not decided. Current rarity, market, progression and save rules are unchanged.


## Illustrated personnel presentation (2026-09-10)

Follow-up clarification: the enlarged portrait library depicts distinct people, with fixed assignments across the current employee bank and occasional shared demo faces. It does not implement aging transformations or automatic portrait swaps. Occupational backgrounds are visual authoring guidance only. See [fixed identities and occupational context](ui-design.md#distinct-fixed-personnel-faces-2026-09-10).

Preparation now uses full-art personnel cards, a side deck and drag-and-drop or slot-then-card assignment. The employee bank displays every current catalog record with the same art treatment and retains creation/editing. Six reusable demo portraits do not change employee identities, collection, rarity, hiring rules, levels or preparation costs. See [UI behavior and the superseded text-only fallback](ui-design.md#illustrated-personnel-deck-and-employee-gallery-2026-09-10) and [artwork provenance](design/personnel-portraits.md).

## Saved film preparation (2026-09-10)

The next connected slice redesigns crew/cast selection and scene planning while retaining existing preparation rules. Each ready screenplay/project owns a resumable preparation draft; opening, leaving, reloading or switching campaigns must not replace its choices. Draft choices do not reserve people, employ candidates or debit funds. The later scene-card forecast adds provisional stage commitments between saved plans. Start revalidates current project, department, crew roles/availability, distinct compatible cast slots and scene locations, then commits the same canonical project. Failed validation keeps the draft. Existing eligible pools include uncontracted and player-employed candidates; this delivery does not introduce a mandatory separate hire or actor exclusivity across films.

This supersedes earlier notes that unfinished preparation was transient. Save schema additions must accept older snapshots. The current UI omits some stale-selection checks (removed/changed staff, empty scenes); restoring drafts makes these checks necessary before launch. The aggregate pavilion indicator is informational; the later scene-card slice adds provisional preparation checks, while authoritative shooting reservations remain future work. No new budget formula, discovery, quest or production rule is introduced. See [UI](ui-design.md#saved-preparation-board-2026-09-10).


## Events and quests as content/discovery sources (2026-09-10)

The user distinguished standalone choice events from quests that require gameplay actions across an event chain. Quests may bundle NPC artwork, directly granted personnel, prepared screenplays and unique story tags; they can unlock cards at authored triggers or milestones. A supplied screenplay may have a higher starting evaluation, with the rule still undecided. See [confirmed scope, examples and conflicts](narrative-event-chains.md#events-quests-and-bundled-content-2026-09-10), [screenplay rules](scriptwriting-tag-mechanics.md#quest-supplied-screenplays-and-tags-2026-09-10) and [UI](ui-design.md#events-and-quest-authoring-2026-09-10).

Explicit quest roster grants extend the earlier market-appearance/separate-hire path. Quest tag grants add an acquisition source alongside research/writing. Pack installation still grants neither, and no quest guarantees a hit film. Grant timing, retention/costs, cross-campaign access and score adjustments remain TODOs. This update records requirements only; no runtime, editor or save schema changes.

## Connected writing-to-project slice (2026-09-09)

The first step connected a runtime studio board, a saved card-based writing desk and a film project using the existing campaign store and Hosty application data. As of 2026-09-11, the board and writing-room screens are retired: Production plan and the writing department wizard provide the canonical navigation, including explicit recovery of unsubmitted legacy drafts. See [current navigation and compatibility](ui-design.md#retired-studio-board-and-writing-room-2026-09-11). See [scope and declared conflicts](connected-studio-first-slice.md) and [UI](ui-design.md#connected-studio-workflow-2026-09-09). The connected desk uses V3 rather than the standalone experiment's scoring/attachment semantics. Commissioning debits the previously recorded writing cost exactly once and rejects insufficient funds; old saves are not retroactively charged. Moving into preparation preserves accumulated project spending and uses it as the next stage’s baseline instead of resetting it to the initial writing price. Research, construction and authored narrative chains remain follow-on work.

## Open question: spatial building-card field (2026-09-09)

The user tentatively suggested that the facility-card field should also resemble a map. The final presentation remains open; see [UI direction](ui-design.md#open-spatial-card-direction-2026-09-09) and [comparison proposal](design/studio-board.md#open-direction-cards-on-a-studio-map). The existing board's lack of geography describes that prototype, not a permanent rejection of spatial design. Adjacency, travel, service coverage and land expansion are not approved by this suggestion. No runtime or demo mechanics change.

## Research tree and staff wellbeing (2026-09-09)

The user confirmed a separate research tree that unlocks additional buildings, including facilities supporting actors', directors' and writers' wellbeing. The Movies is a reference for this management direction, not a specification copied here. See [research and wellbeing](research-and-staff-wellbeing.md) for the proposed branches/roster, links to personnel events and unresolved mechanics, and [UI](ui-design.md#research-and-wellbeing-2026-09-09).

Unlocking a plan, constructing a building and using its capabilities are distinct proposed steps. Research access must have a viable starter path. Wellbeing effects belong to campaign personnel; their variables, capacity, staffing and formulas are not yet selected. Cross-campaign research/plan discovery remains open. This extends the documented construction/research direction; the existing single-technique demos and runtime formulas remain unchanged.

## Studio card board study (2026-09-09)

The user requested an overall building-card field with places to add departments. The [studio board study](design/studio-board.md) explores operating cards, empty display positions, plan selection, construction and upgrades, while preserving the gallery and map comparisons. **Scope differences:** six positions are a layout sample, not a gameplay capacity/land rule; four illustrated definitions and a two-department start remain reduced preview scope. Existing prototype economics/research are reused without changing campaign production, staffing, saves or the broader building requirements. See [UI](ui-design.md#studio-card-board-2026-09-09).

## Narrative event chains (2026-09-09)

The user proposed authored branching stories triggered by game circumstances, including personal stories tied to particular personnel. Each situation/choice episode can have an illustration generated during administrator content authoring. See [narrative event chains](narrative-event-chains.md) for confirmed direction, a fictional branching example, recommended campaign/version boundaries and open mechanics, and [UI presentation](ui-design.md#narrative-event-chains-2026-09-09).

These stories extend the existing contextual events and decision inbox; they are distinct from film screenplay/tag composition. Scope clarification for section 8.5: scheduled or condition-only transitions need not roll a random daily chance. Existing event probability proposals remain unchanged. The older optional idea of runtime LLM event details is not required for prepared chains and authoring-time illustrations. Event ownership/rarity is not implied. This update is documentation only; the engine, editor, art generation and save migration remain future work.

## Building-card alternative (2026-09-09)

The user finds the schematic isometric campus visually inconsistent with the more realistic card illustrations and prefers exploring buildings as cards, while remaining uncertain about the final choice. An [alternative facility-card study](design/building-card-study.html) now presents illustrated departments with construction, upgrades and research, without a terrain or placement UI. The [map study](design/studio-lot.html) remains available for comparison.

This changes the presentation proposal, not the existing construction requirements or implemented campaign rules. The four-card comparison starts with two operating facilities; its scope and differences from the broader campus are declared in [the design notes](design/building-card-study.md). All additional departments remain in the proposed catalog. Building cards do not automatically imply rarity, pack acquisition or permanent ownership rules. See [UI](ui-design.md#buildings-as-cards-2026-09-09).

## Studio grounds and facility progression (2026-09-09)

The user requested a buildable studio map with upgradeable starter facilities, sound stages, prop workshops and research laboratories. Additional suggestions include publicity, recording, orchestral scoring, a separate screenplay department, casting/recruitment and support services. These develop the existing construction direction in sections 12.8 and 16; they do not imply replacing existing departments or dropping their functions.

A standalone [studio grounds study](design/studio-lot.html) explores plot selection, construction, contractor price/time, upgrades and a lab/workshop research example. See [scope and design](design/studio-lot.md) and [UI](ui-design.md#studio-grounds-study-2026-09-09).

**Differences declared before implementation:** the study has nine fixed plots, four starter facilities, two levels, illustrative prices/benefits and one research example. It does not implement the canonical seven-department start, contractor quality, deterioration/repair, bankruptcy, staff hiring, film effects or Hosty persistence. The existing runtime is unchanged. Recording and orchestral facilities are proposed specializations; their relationship to production/post-production departments remains open. Card acquisition and cross-campaign usability remain undecided.

## Screenplay workshop experiment (2026-09-09)

A standalone [interactive writing room](design/screenplay-workshop.html) now explores the approved next prototype: full-art core cards, three act lanes, an attached modifier, writer selection, accelerated writing and a readable result with explanations. See [design and scope](design/screenplay-workshop.md), [UI](ui-design.md#interactive-writing-room-2026-09-09) and [experimental mechanics](scriptwriting-tag-mechanics.md#workshop-experiment-2026-09-09).

**CONFLICT, declared before implementation:** this prototype withholds the final score until writing and uses targeted modifier placement and a separate evaluation formula. It does not replace V3 or alter runtime campaigns. Its tiny noir catalog cannot establish game-wide balance. Hosty persistence, multiple campaigns, audience fatigue, research and AI prose/posters remain outside this study.

## Screenplay evaluation alternatives (2026-09-09)

The user also proposed [film title suggestions and posters](scriptwriting-evaluation-and-ai.md#film-titles-and-posters-2026-09-09) derived from the generated screenplay and selected cards/modifiers. The free-form custom plot description was withdrawn. Actors are selected later, so initial posters do not assume cast membership. One poster is the initial direction, variants optional. This concerns presentation, without an implicit score/revenue bonus or implementation of AI evaluation. See [UI proposal](ui-design.md#generated-film-titles-and-posters-2026-09-09).

The user proposed hidden, meaningful card-combination parameters with post-writing result discovery, or AI evaluation plus generation of a readable screenplay. See [scriptwriting evaluation and AI](scriptwriting-evaluation-and-ai.md) and [UI proposal](ui-design.md#screenplay-evaluation-and-reading-proposal-2026-09-09). Mathematical authority with optional AI prose is a recommendation, not a selected rule. The linked discussion flags conflicts with immediate forecasts, V3 combination rules, executable scene templates and current Hosty Gateway access. No implementation is implied.

## Personnel baseline and campaign development (2026-09-09)

The user further distinguished collectible rarity from earned popularity: Star is a campaign status a performer of any rarity may acquire through successful work and positive audience reception. It is not a card grade. See [personnel popularity](personnel-campaign-development.md#earned-popularity-is-separate-from-rarity-2026-09-09) for scope and unresolved effects/thresholds. Runtime popularity mechanics are not implemented by the visual-demo changes.

Confirmed direction: each personnel definition supplies repeatable initial level, compensation, availability and characteristics. Earned development and acquired traits/event effects belong only to the current campaign; collection discovery persists independently. Personnel events can offer choices with character consequences; card presentation and detailed rules remain open. See [personnel development](personnel-campaign-development.md) and [UI presentation](ui-design.md#personnel-baseline-and-campaign-state-2026-09-09).

**CONFLICT before implementation:** runtime baseline and developed levels share a field, so publication can preserve progression. The earlier universal level-0 MVP baseline is superseded as a future collectible-content requirement by per-definition values. Mutable compensation also needs reconciliation with fixed-term contract salary. These are design requirements, not completed changes; see the linked migration TODOs.

## 0) Статус документа
- Версия: `0.2`
- Дата фиксации: `2026-02-20`
- Статус: рабочий черновик (зафиксированы ответы по разделам 1-10, добавлены формулы и vertical slice)
- Формат спецификации: подробные правила + формулы + таблицы параметров (без избыточной воды).
- UI/HUD документ: `docs/ui-design.md`.
- Документ сценарных механик: `docs/scriptwriting-tag-mechanics.md` (детальная математика V3: `docs/scriptwriting-v3-spec.md`).
- Review only: [screenplay balance and extensible modifier cards](scriptwriting-balance-review.md) records measured behavior, technical gaps and proposed next steps; it does not implement or replace the current gameplay rules.

### Collectible-card direction (2026-09-09)

The user clarified that the game combines studio management with a collectible-card game. Personnel cards should have distinct grades/values and richer illustrated presentation. Additional card sets may eventually be delivered as data/asset extensions through a Marketplace; delivery and acquisition rules remain undecided. See [collectible cards and content packs](collectible-cards-and-content-packs.md) for confirmed intent, proposed identities and unresolved decisions, and [UI design](ui-design.md#03-collectible-card-presentation-2026-09-09) for presentation implications.

Screenplay tags are also confirmed as cards. The [story-card study](design/story-card-study.md) presents their roles, restrictions and existing modifier operations; see [script mechanics](scriptwriting-tag-mechanics.md#screenplay-card-presentation-2026-09-09). The user supports discovering screenplay cards through research and screenwriters' work, but the concrete system, rarity and cross-campaign usability remain open; see [the acquisition discussion](scriptwriting-tag-mechanics.md#screenplay-card-discovery-open-design-2026-09-09). Their V3 behavior is unchanged.

The [standalone card study](design/collectible-card-study.md) now demonstrates this presentation in four candidate grades and three contexts. Its local assignment interaction does not execute game commands, and all variants preserve the same source statistics.

The requested [full-width artwork comparison](ui-design.md#full-width-artwork-comparison-2026-09-09) is available for personnel and screenplay cards. The user selected full artwork as the preferred direction and asked to retain the printed-frame comparison in the demo. The user subsequently selected frame-only rarity identification; Star is reserved for an earned campaign popularity status, independent of rarity.

Conflict recorded before implementation: current employee records have level/XP and trait strength, but no card rarity, ownership or edition model. Card grade must be introduced separately. The existing campaign catalog snapshots, employment rules and balance remain in force until the new mechanics and save migration are specified. The production-office shell remains useful; existing HTML composition is not a constraint on the final card interactions.

### Personnel discovery and persistent collection (2026-09-09)

Adding a personnel content pack must not grant every character or guarantee a labor-market appearance. The user describes chance-based encounters within appropriate pack/character periods, with a market appearance providing an opportunity to hire. The user confirmed that first market appearance unlocks the character, without requiring hire or a market-page visit, and requested a new-card notification. Known contacts persist across new campaigns and are guaranteed an opportunity to be hired within the appropriate period of a compatible campaign. Hiring, salary, progression and assignment remain separate campaign concerns. Collection history distinguishes discovery, employment and film participation; the pack/card author specifies each undiscovered character's annual appearance probability and eligible period. A known character becomes available immediately at period entry. The 0.1% annual example yields about 0.9955% over ten full independent eligible years; rarity adds no implicit multiplier. Within-year/partial-year scheduling remains to be specified.

See [personnel discovery and collection](personnel-discovery-and-collection.md) for the user-described process, the approved known-contact rules, time-window examples, notification requirement and remaining implementation decisions. Conflict: the current market is derived from catalog records without encounter scheduling, career windows or persistent discovery state. No such mechanics are implemented by this documentation pass. Screenplay-card acquisition needs its own design; personnel hiring does not define it.

### Collection through studio survival (2026-09-09)

The user intends rare personnel discoveries to reward sustaining the studio long enough to reach the relevant era and its limited appearance window. Operating costs and bankruptcy pressure make passive waiting costly; persistent discoveries carry value into later campaigns. This motivation leaves author-defined annual probabilities and encounter-triggered unlocking unchanged.

Dependencies/conflicts recorded before implementation: this document's MVP ends in 1940, so modern-era content requires a later/extended playable timeline and a defined starting-era policy. The current daily simulation deducts costs but does not implement the documented bankruptcy transition; a negative balance is not yet an enforced end to the run. Do not claim the design eliminates all farming: sustainable studios and new campaigns still offer repeated play, while same-save rerolls must be prevented through persistent encounter state. See [collection survival rationale](personnel-discovery-and-collection.md#collection-earned-through-studio-survival). No runtime rules were changed.

### Administrator content authoring (2026-09-09)

The user specified that personnel and screenplay-card editors are administrator-only. Their planned artwork workflow uses a shared style profile and Hosty's AI Gateway; missing image-generation capability should be added to the platform as future work. See [UI design](ui-design.md#05-administrator-editors-and-generated-artwork-2026-09-09) and [editor AI artwork](editor-ai-artwork.md).

Conflict recorded: the current prototype exposes editing within the authenticated app and stores catalogs alongside gameplay state, without an editor-specific administrator gate. Future enforcement must distinguish catalog authoring from gameplay progression, assignments and campaign saves. This is a documentation-only decision: implementation, role changes and image-generation requests are explicitly deferred. Gameplay formulas are unchanged.

### Hybrid presentation migration (2026-09-09)

Visual requirement revision: the user rejected Solitaire as a design reference and excluded mobile UI work. The replacement desktop direction is documented in [UI/HUD design](ui-design.md#02-revised-visual-direction-production-bureau-2026-09-09). This changes presentation scope only; gameplay, campaign saves and editor capabilities remain required.

Implementation decisions (2026-09-09): the first delivery adds per-Hosty-user application data and independent campaigns. Saves reopen paused, retaining the previous speed; inactive/offline campaigns do not advance. The editor works on the active campaign's catalog; publishing it as the library for new campaigns is explicit, and other campaigns keep their own catalog snapshot. This resolves the former browser-only storage and shared mutable catalog assumptions. Campaign reset preserves the campaign's catalog; resetting tag defaults remains a separate action. The daily clock and time commands honor unresolved stage/release decisions. These changes are required for reliable saving and do not alter production or script quality formulas.

The planned Hosty adaptation uses a hybrid 2D and HTML/React interface and must preserve all current functionality and gameplay rules. The employee-card and script-tag editors remain available on a dedicated HTML/React editor page. Presentation requirements, the navigation conflict, and feature-parity acceptance criteria are specified in [UI/HUD design, section 0.1](ui-design.md#01-hybrid-2d-migration-requirements-2026-09-09). Version 0.2.0 implements the shared persistence layer, independent campaigns and editor routes. The approved Production Bureau presentation is now applied to the production overview, inspector and shared React interface. Department management and detailed dialogs retain their existing HTML implementation and gameplay commands.

The [source-based feature inventory](hybrid-ui-feature-inventory.md) and [proposed screen map](hybrid-ui-screen-map.md) distinguish existing functionality from partial implementations and design-only requirements. Employee definitions, script tags, tag-scene templates and current game state must be persisted in Hosty app data; see [app data and campaign saves](hosty-app-data-design.md). The first delivery includes multiple independent campaigns. The storage and timing decisions above supersede the earlier planning options; production, release and script-quality formulas remain unchanged.

### 0.1 Конфликт требований (зафиксирован)
- Конфликт с версией `0.2`:
  - было: `финал` выбирался внутри optional-тегов `III` акта;
  - стало: `финал` вынесен в отдельный обязательный required-тег `requiredTags.finale`.
- Дополнительный конфликт с версией `0.2`:
  - было: `антагонист` обязательный required-тег;
  - стало: `антагонист` опционален, а источник оппозиции задается через `антагонист` или `requiredTags.coreConflict`.
- Дополнительный конфликт с версией `0.2`:
  - было: менеджеры считались специализированными по отделам и отображались с отдел-специфичными названиями ролей;
  - стало: используется единый пул менеджеров с единым названием роли `Менеджер`, назначаемых в любой отдел.
- Дополнительный конфликт с версией `0.2`:
  - было: для тегов использовался fallback `+1 сцена`, и площадка сцены фактически считалась одной фиксированной;
  - стало: теги добавляют сцены только при явном scene-template (`0..1`), а каждая сцена хранит список допустимых площадок (`натура`, `павильон`) и текущий выбранный вариант.
- Дополнительный конфликт с версией `0.2`:
  - было: один тег мог добавлять несколько сцен (`0..N`) и в UI отображался числовой счетчик сцен;
  - стало: один тег добавляет не более одной сцены (`0..1`), в UI показываются только иконки доступной площадки без числового счетчика.
- Дополнительный конфликт с версией `0.2`:
  - было: каталог тегов был жестко зашит в TypeScript-коде;
  - стало: базовый каталог тегов хранится в JSON-ресурсе репозитория (`src/domain/data/script-tag-catalog.json`), а в игре доступен JSON-редактор с сохранением пользовательской версии между сессиями.
- Дополнительный конфликт с версией `0.2`:
  - было: редактирование каталога тегов было доступно только в JSON-формате внутри сценарного отдела;
  - стало: добавлен отдельный UI-редактор в боковом меню (`Редактор -> Каталог тегов`) с формой добавления/редактирования тегов.
- Дополнительный конфликт с версией `0.2`:
  - было: рынок сотрудников редактировался только через исходники;
  - стало: добавлен отдельный экран `Редактор -> Банк сотрудников` с формой добавления/редактирования кандидатов рынка.
- Дополнительный конфликт с версией `0.2`:
  - было: у сотрудников и отделов учитывался процентный параметр `workload`, а в редакторе рынка можно было вручную задавать `XP`;
  - стало: параметр `workload` удален из системы, а новые кандидаты рынка создаются с базовым уровнем `0.0` и progression based on the next 0.1 step: `10 × next step index` XP (updated 2026-09-12).
- Дополнительный конфликт с версией `0.2`:
  - было: часть неключевого персонала (например продюсеры) могла работать на нескольких проектах одновременно;
  - стало: введены жесткие ограничения эксклюзивной занятости по ролям и этапам (продюсер/режиссер/оператор/актеры/монтажер/композитор).
- Дополнительный конфликт с версией `0.2`:
  - было: уровень кандидата в `Банке сотрудников` задавался только автоматически (`0.0`);
  - стало: уровень кандидата редактируется в форме через слайдер `0..10` с шагом `0.1` (по умолчанию `0.0`).
- Дополнительный конфликт с версией `0.2`:
  - было: персонал игрока и кандидаты найма хранились в нескольких разрозненных источниках;
  - стало: введен единый data-driven рынок труда в JSON (`src/domain/data/employee-market.json`), включающий и свободных кандидатов, и уже занятых сотрудников студий.
- Дополнительный конфликт с версией `0.2`:
  - было: тип тега в JSON-каталоге хранился в поле `part` русскими строками;
  - стало: тип тега хранится в поле `tagType` фиксированным enum на английском (`PROTAGONIST`, `ANTAGONIST`, `SETTING`, `THEME`, `CONFLICT`, `FINALE`), UI-подписи локализуются отдельно.
- Дополнительный конфликт с версией `0.2`:
  - было: жанровые векторы предпочтений для расчета v2 (`drama/suspense/humor/pace/emotion/surprise`) были захардкожены в TypeScript;
  - стало: жанровые векторы вынесены в отдельный JSON-ресурс `src/domain/data/script-genre-preferences.json`.
- Дополнительный конфликт с версией `0.2`:
  - было: возрастной рейтинг выбирался игроком вручную при создании сценария;
  - стало: рейтинг сценария вычисляется автоматически от выбранных тегов через их `minAgeRating` (максимум из ограничений тегов).
- Дополнительный конфликт с версией `0.2`:
  - было: `impactVector` тега редактировался только через JSON-редактор каталога;
  - стало: `impactVector` редактируется в форме редактора тегов через ползунки `0..1` с шагом `0.05` (по метрикам `drama/suspense/humor/pace/emotion/surprise`).
- Дополнительный конфликт с версией `0.2`:
  - было: модификаторы персонажей выбирались только через общие актовые секции опциональных тегов;
  - стало: в форме создания сценария добавлены отдельные необязательные селекторы модификаторов для `Протагониста` и `Антагониста`.
- Дополнительный конфликт с версией `0.2`:
  - было: `финал` выбирался как optional-тег в `III` акте;
  - стало: `финал` вынесен в отдельный обязательный required-тег `requiredTags.finale`.
- Дополнительный конфликт с версией `0.2`:
  - было: при отсутствии антагониста требовался конфликтный тег только в `II/III` акте;
  - стало: введен отдельный required-параметр `requiredTags.coreConflict`, источник оппозиции задается на уровне каркаса (`antagonist` или `coreConflict`).
- Дополнительный конфликт с версией `0.2`:
  - было: создание сценария требовало минимум по одному optional-тегу в каждом акте;
  - стало: empty-акты допустимы, обязательность сохранена только для required-каркаса.
- Дополнительный конфликт с версией `0.2`:
  - было: влияние сценариста было аддитивным к базовому прогнозу и усиливалось финальной полировкой при завершении;
  - стало: влияние сценариста мультипликативное (`writer factor`), финальная аддитивная полировка отключена.
- Дополнительный конфликт с версией `0.2`:
  - было: сценарий был отдельной сущностью, а проект в `timeline` начинался только с этапа `препродакшн`;
  - стало: используется единая сущность `проект`, где `сценарий` — это стартовый этап `script` того же проекта.
- Решение применено в логике и UI с даты `2026-02-15`.

## 1) Vision и рамки
### 1.1 Основная цель игрока
- Базовая цель: не обанкротиться.
- В мире есть конкурирующие студии, с которыми идет борьба за зрителя.
- На старте доступны настраиваемые условия:
  - стартовый капитал;
  - доступные технологии;
  - дополнительные модификаторы кампании.

### 1.2 Условия победы
- Полноценные условия победы будут настраиваться позже.
- Формулировка "топ-3" в документе используется как пример.
- В примере метрика трактуется как место по средствам на счете (денежному балансу), а не по капитализации компании.
- Для MVP:
  - режим `Sandbox`;
  - завершение сессии в `1940` году;
  - ключевая цель игрока: не обанкротиться до конца периода.

### 1.3 Условия поражения
- Пока явных условий поражения кроме банкротства не добавляется.
- Возможны дополнительные условия позже, в зависимости от стартовых настроек.

### 1.4 Масштаб управления
- Игрок управляет одной студией.

### 1.5 Временной охват кампании
- Полная игра: охват от `1920` до современного периода.
- Кампания настраивается игроком:
  - выбор стартового года;
  - выбор конечного года.
- MVP: ограниченный период `1920-1940`.

### 1.6 Целевая глубина симуляции
- Целевой профиль: средняя глубина между аркадой и хардкор-симулятором.
- Принцип:
  - симулятор с значимыми системными решениями;
  - без перегруза рутиной и мелким микроменеджментом.

## 2) Время и темп (дни + активная пауза)
### 2.1 Базовый цикл времени
- Модель: `real-time` с активной паузой.
- Деления дня на сегменты нет.
- Логика и события рассчитываются один раз на каждый игровой день.

### 2.2 Что можно делать на паузе
- На паузе доступны любые действия:
  - принятие решений;
  - раздача задач;
  - строительство;
  - управленческие операции.
- Часть действий может быть доступна только на паузе.
- При важных событиях игра автоматически ставится на паузу.

### 2.3 Длительность действий
- Действия занимают время по "реалистичному" принципу.
- Примеры длительных действий:
  - строительство;
  - изучение технологий;
  - написание сценария;
  - препродакшен;
  - продакшен.

### 2.4 Скорости времени
- Поддерживаются несколько скоростей времени.
- Скорость определяет задержку до перехода к следующему дню.

### 2.5 Автопауза
- На текущем этапе автопауза включается для любых событий, требующих срочного решения.
- В будущем планируется более гибкая настройка по типам событий.
- Для MVP автопауза также срабатывает при завершении ключевых этапов:
  - завершение написания сценария;
  - завершение этапов проекта (`препродакшн`, `продакшн`, `постпродакшн`) и переход на следующий этап.
- При такой автопаузе игрок получает окно результата этапа с изменениями метрик.
- Для события `завершение написания сценария` окно результата содержит 3 действия:
  - `Положить на полку` (закрыть окно, сценарий остается в списке готовых сценариев);
  - `Продать сценарий` (закрыть окно и продает сценарий с начислением денег по расчетной цене продажи);
  - `Начать препродакшн` (сразу открыть запуск проекта в препродакшн по этому сценарию).
- В этом же окне для завершения сценария `КП/ХЦ` показываются только как финальные значения (без сравнения `до -> после`).
- Для завершения этапа проекта окно также показывает расход по этапу в формате:
  - `было` + `потрачено за этап` = `стало`.

### 2.6 Дедлайны и задержки
- У каждого этапа есть расчетная длительность (`PlannedDays`).
- При событиях возможны два типа сдвига:
  - `Slowdown`: этап продолжается, но с пониженной эффективностью (добавляет дни);
  - `Pause`: этап полностью останавливается на фиксированный срок.
- Во время `Slowdown` и `Pause` персонал продолжает получать оплату.
- Базовые формулы этапа:
  - `FinalDays = PlannedDays + SlowdownDays + PauseDays`;
  - `FinalStageCost = FinalDays * StageDailyCost + MitigationCosts`.
- Пример:
  - `PlannedDays = 100`, `StageDailyCost = 1000`, `PauseDays = 20`;
  - итог: `FinalStageCost = 120 * 1000 = 120000`.

## 3) Экономика студии
### 3.1 Валюты и ресурсы
- Основная валюта: доллары США (`USD`).
- Ключевые параметры:
  - деньги;
  - репутация;
  - возможно влияние (в проработке).
- Для MVP инфляция и автоматический рост ставок/обслуживания по времени не применяются.
- Рост затрат и зарплат переносится на пост-MVP (может вводиться по событиям и/или календарному времени).
- Кредиты доступны; условия зависят от:
  - уровня финансового отдела;
  - репутации;
  - доступных банков.

### 3.2 Категории персонала и расходы
- Три категории персонала:
  - зарплатный персонал отделов (менеджеры отделов и часть штатных специалистов);
  - персонал на время конкретного этапа проекта;
  - звездные контрактники (актеры, режиссеры, продюсеры, операторы и т.д.).
- Обслуживающий персонал студии не выделяется как отдельная категория:
  - его затраты учитываются через обслуживание зданий.
- Для каждого активного проекта учитывается накопленный бюджетный расход (`суммарные расходы проекта`):
  - в MVP проект ежедневно накапливает фиксированный операционный расход;
  - это значение отображается в карточке проекта как текущий накопленный расход.
- Для этапа `Release` дополнительно учитываются накопленные проектные метрики монетизации:
  - `Доход с проката` (сумма ежедневных поступлений проекта в период релиза);
  - `Прибыль с проката = Доход с проката - Суммарные расходы проекта`.
- На карточках проектов метрики `Доход с проката` и `Прибыль с проката` показываются только для этапа `Release`; на этапах до `Release` отображаются только накопленные расходы.
- После окончания периода проката проект требует решения игрока:
  - игра автоматически ставится на паузу;
  - сначала показываются результаты проката за прошедшие недели (таблица + графики);
  - затем игрок обязательно выбирает `продлить прокат` или `закончить прокат` (архивировать).
- При выборе `закончить прокат` проект удаляется из активного `timeline`, но сохраняется в отдельном архиве проектов студии и доступен на экране `Проекты`.
- При переходе проекта в `Release`, если план проката ещё не задан:
  - показывается отдельное окно старта проката с предложением сразу настроить план;
  - игрок может отложить настройку и закрыть это окно.

### 3.3 Кредитная система
- Без избыточной сложности.
- Доступность кредита определяется репутацией.
- Процент фиксируется на весь срок кредита.
- Ставка зависит от банка, срока и суммы.

### 3.4 Инвесторы и доля владения
- На текущем этапе не используется.
- Игрок считается единственным владельцем студии.

### 3.5 Оценка студии
- Отдельной механики капитализации компании пока нет.
- Учет ведется через денежный баланс:
  - расходы уменьшают баланс;
  - доходы от проката увеличивают баланс.

### 3.6 Налоги и бухгалтерия
- Глубокая детализация не нужна.
- План: налог на прибыль.
- Ставка может меняться по годам с учетом исторического экономического контекста США.

## 4) Производственная цепочка фильма
### 4.1 Базовая цепочка
- Референс: подход из Hollywood Animals.
- Основные этапы:
  - сценарий;
  - препродакшен;
  - продакшен;
  - постпродакшен;
  - прокат.
- Сценарий — первый этап проекта (`script`) в единой проектной сущности.
- Проект фильма в таймлайне начинается с этапа `script`.
- Маркетинг и релиз настраиваются:
  - когда начинать маркетинг;
  - когда запускать прокат;
  - период проката (`дата начала` -> `дата завершения`) и количество кинотеатров на каждую неделю выбранного периода.
- Отмена проката:
  - базово нельзя;
  - либо можно с выплатой неустойки (вариант в проработке).
- При переводе проекта из этапа `script` в `preprod`:
  - используется тот же `projectId` (новый проект не создается);
  - рабочее название проекта сохраняется;
  - накопленные расходы этапа `script` становятся стартовыми расходами проекта на `preprod`:
    - для написанного сценария: накопленные затраты на его написание (`writeCost`);
    - для купленного сценария: цену покупки сценария.

### 4.2 Создание сценария
- Варианты:
  - собрать из тегов вручную (в стиле Hollywood Animals);
  - купить готовый сценарий;
  - поручить сценаристу собрать сценарий из доступных тегов в выбранном жанре.
- Для автосборки:
  - в форме создания сценария игрок может выбрать сценариста для автоподбора тегов;
  - доступен режим `Автовыбор` (берется самый сильный по уровню сценарист отдела);
  - качество подбора тегов зависит от уровня выбранного сценариста;
  - общее число тегов в автосборке зависит от уровня сценариста по правилу `+1` за каждый целый уровень с минимумом `5` (`5..15`, детали в `docs/scriptwriting-tag-mechanics.md`).
  - если выбран конкретный сценарист для автоподбора, при создании сценария он автоматически назначается на этот сценарий (при доступности по правилам занятости).
- Обязательный каркас сценария в MVP V3:
  - `Протагонист`;
  - `Сеттинг`;
  - `Финал`;
  - источник оппозиции: `Антагонист` или `Ключевой конфликт`.
- Optional-теги (`Темы/События`) распределяются по актам `I/II/III` и влияют на глубину и актовую кривую, но не являются обязательными для валидности каркаса.
- Для сценариев в MVP используются две отдельные оценки:
  - `Кассовый потенциал` (`0..100`) — прямой вклад в коммерческий результат;
  - `Художественная ценность` (`0..100`) — влияет на оценки критиков и косвенно усиливает сарафан.
- Для сценария в статусе `in_progress` должен быть назначен конкретный сценарист.
- Сценарист назначается на конкретный сценарий, а не на отдел в целом.
- В сценарном отделе доступен найм новых сценаристов через отдельный список кандидатов.
- В сценарном отделе доступно увольнение сценариста из штатного списка.
- Если увольняется сценарист, закрепленный за сценарием `in_progress`, его назначение снимается, а прогноз сценария возвращается к базовым значениям без модификатора сценариста.
- В MVP V3 итоговые оценки рассчитываются в 2 шага:
  - сначала считается потенциал сценария только по тегам (жанровый вектор + актовое размещение + актовая кривая + глубина, без pairwise-синергии);
  - затем применяется множитель сценариста (`writer factor`), который масштабирует итог от базового потенциала.
- Если сценарист не назначен, этот сценарий в статусе `in_progress` не продвигается по дням.
- Проекты на этапе `script` отображаются в таймлайне как полноценные проектные элементы сценарного отдела.
- Для готового сценария доступен просмотр деталей: жанр, рейтинг, список тегов с описаниями и вкладом в требования к актерскому составу.
- В карточке тега в UI дополнительно отображается возрастной рейтинг тега:
  - если у тега задан `minAgeRating`, показывается его значение;
  - если `minAgeRating` не задан, отображается `PG` как базовый fallback в соответствии с формулой расчета рейтинга сценария.
- Для каждого сценария в MVP дополнительно считается структурированный narrative-профиль (см. раздел `5.6`):
  - конфликт (внешний/внутренний);
  - покрытие актов структуры;
  - сцены (цель/напряжение/изменение);
  - диалоги (раскрытие характера/движение сюжета/подтекст);
  - визуальное действие.

### 4.3 Риски и события
- Случайные события зависят от параметров и черт участников.
- Примеры:
  - актер с чертой "Пьяница" может уйти в запой;
  - конфликт актера и режиссера при соответствующих чертах.
- При таких событиях включается пауза и игрок выбирает реакцию.
- План на будущее: шаблоны событий + генерация деталей через LLM по контексту.

### 4.4 Параллельные проекты и занятость
- Допускается любое количество проектов на разных стадиях.
- Ограничение: доступность персонала.
- Занятость ролей в MVP:
  - продюсер: эксклюзивно `1` проект одновременно, занят на этапах `Pre-Production`, `Production`, `Post-Production`, `Release`;
  - режиссер: эксклюзивно `1` проект одновременно, занят на этапах `Pre-Production`, `Production`, `Post-Production`;
  - оператор: эксклюзивно `1` проект одновременно, занят на этапах `Pre-Production`, `Production`, `Post-Production`;
  - актер: занят только на этапе `Production`;
  - монтажер: эксклюзивно `1` проект одновременно на этапе `Post-Production`;
  - композитор: эксклюзивно `1` проект одновременно на этапе `Post-Production`.
- На старте препродакшна актерский состав назначается по слотам ролей, рассчитанным из тегов сценария.
- Запуск проекта в препродакшн выполняется через отдел `Pre-Production`:
  - выбор готового сценария;
  - назначение команды (`продюсер`, `режиссер`, `оператор`, актеры по слотам);
  - UI назначения команды: карточки-слоты по ролям + отдельные диалоги выбора сотрудников;
  - в режиме списка проектов отдела доступна отдельная кнопка `Нанять` с диалогом найма по ролям (`продюсер/режиссёр/оператор/актёр`) из банка сотрудников, где показываются только кандидаты без активного контракта со студией (`studioId = null`);
  - настройка плана сцен.
- Формирование списка сцен для продакшна в MVP:
  - базовые сцены генерируются по структуре актов (минимальный структурный набор);
  - дополнительные сцены добавляются только теми тегами, у которых есть scene-template (каждый такой тег добавляет ровно `1` сцену-шаблон);
  - теги без scene-template не добавляют сцен;
  - для каждой сцены фиксируются минимум: `sceneId`, `act`, `sourceTags`, `allowedLocationTypes`, `locationType`.
  - правило выбора площадки:
    - если у сцены `allowedLocationTypes = [outdoor]`, игрок не может выбрать `pavilion`;
    - если у сцены `allowedLocationTypes = [pavilion]`, игрок не может выбрать `outdoor`;
    - если у сцены `allowedLocationTypes = [outdoor, pavilion]`, игрок может выбрать любой из двух вариантов.
- Упрощения MVP (осознанно отключено):
  - комбинации тегов не используются для генерации дополнительных сцен и модификаторов;
  - отдельная система нагрузки актеров по сценам не используется;
  - актер, назначенный в проект, считается занятым только на этапе `Production` и недоступен для других проектов в этом этапе.
  - актер может быть заранее назначен в несколько проектов на этапе `Pre-Production`, но проект не может перейти из `Pre-Production` в `Production`, пока требуемые актеры заняты в другом проекте на этапе `Production`.
- Обязательные слоты для каста:
  - минимум `1` протагонист;
  - слот антагониста обязателен только если в required-каркасе выбран `Антагонист`.
- Дополнительные слоты (например второй план) могут добавляться отдельными тегами.
- Для части тегов могут задаваться ограничения по полу роли; слот с таким ограничением может быть заполнен только актером соответствующего пола.
- Для этапа `Post-Production` у проекта должны быть назначены:
  - `монтажёр`;
  - `композитор`.
- В постпродакшн-отделе доступен найм и увольнение монтажёров/композиторов через отдельный список сотрудников отдела.
- Ограничение занятости постпродакшн-специалистов:
  - один монтажёр не может быть назначен одновременно в два проекта на этапе `Post-Production`;
  - один композитор не может быть назначен одновременно в два проекта на этапе `Post-Production`.
- При увольнении монтажёра/композитора его назначения снимаются с проектов.
- Если эти роли не назначены к моменту перехода из `Production`, проект все равно переходит в `Post-Production`, но:
  - получает warning-состояние в UI;
  - прогресс этапа `Post-Production` не движется до назначения обеих ролей.
- В момент события завершения этапа `Production` игроку в модальном окне сразу предлагается быстрый выбор монтажёра и композитора для нового этапа.

### 4.5 От чего зависит длительность этапов
- Сценарий: число тегов + опыт сценариста.
- Препродакшен: объем реквизита и декораций по сценарию/тегам.
- Продакшен: число сцен, локации, способ съемки (натура/павильон).
- Ограничения сцен:
  - часть сцен только на натуре;
  - часть сцен только в павильоне.
  - часть сцен допускает оба варианта (`натура` или `павильон`) и выбирается игроком в pre-production.
- Постпродакшен: проявка пленки, запись звука, запись музыки.
- Релиз/маркетинг: вручную настраивается игроком.

### 4.6 Заморозка/перезапуск/отмена
- На текущем этапе заморозка и перезапуск проекта не поддерживаются.
- Проект можно только отменить до релиза.

## 5) Сценарные теги и написание сценария
- Подробная спецификация механик создания сценария (типы тегов, связи между тегами, валидация, формулы `КП/ХЦ`, длительность написания, генерация сцен, хранение каталога) вынесена в отдельный документ:
  - `docs/scriptwriting-tag-mechanics.md`.
- `docs/scriptwriting-tag-mechanics.md` является источником истины для сценарных тегов и правил написания сценария.
- В этом документе сохраняются только ссылки и интеграционные требования, влияющие на остальные системы.

## 6) Кадры, контракты и развитие сотрудников
### 6.1 Роли в MVP
- Управленческие роли:
  - менеджер (единый пул для всех отделов).
- Основные роли производственной цепочки:
  - сценарист;
  - режиссер;
  - продюсер(ы);
  - оператор;
  - звуковик (уточнить термин/детализацию);
  - актер(ы);
  - композитор;
  - монтажер.

### 6.2 Параметры сотрудника
- Обязательные:
  - уровень `0.0-10.0`;
  - возраст;
  - дата рождения (`birthDate`) как скрытый служебный параметр для автоматического пересчета возраста по игровой дате;
  - ставка оплаты (зависит от типа занятости/контракта);
  - набор черт/особенностей сотрудника (глобальная система черт);
  - пол (`male`/`female`) как атрибут сотрудника для механик кастинга и UI.
- Не вводим как отдельные параметры:
  - надежность (может быть выражена через черты сотрудника);
  - известность.
- Источник данных персонала (MVP, реализовано):
  - единый JSON-банк сотрудников: `src/domain/data/employee-market.json`;
  - в банк включаются как свободные кандидаты рынка, так и сотрудники, уже занятые в студиях;
  - сотрудник с заполненным `studioId` считается занятым и недоступным для найма другими студиями.

### 6.3 Типы контрактов
- `SalaryContract` (долгосрочный):
  - для менеджеров отделов и штатных специалистов (в т.ч. сценаристы, монтажеры, композиторы);
  - срок контракта: фиксированный период (например `1/2/3/4/5` лет);
  - зарплата фиксируется на весь срок контракта;
  - для MVP списание зарплаты моделируется ежедневно и не зависит от того, занят сотрудник в конкретной задаче или простаивает.
- `StageContract` (этапный):
  - для персонала, нанимаемого под конкретный этап проекта;
  - действует только в рамках выбранного этапа;
  - оплата списывается в начале каждого месяца на время действия этапного контракта.
- `StarContract` (контракт знаменитости):
  - для известных режиссеров, актеров, продюсеров, операторов;
  - при подписании выплачивается единоразовая сумма (upfront);
  - формат договора: либо на фиксированный срок, либо на количество проектов.

### 6.4 Досрочное расторжение
- Досрочное расторжение допускается.
- Штраф зависит от типа контракта.
- Вариант: конкретные условия штрафа фиксируются при заключении договора.

### 6.5 Занятость по проектам
- Возможность параллельной работы зависит от роли.
- Ограничения параллельной занятости (MVP):
  - продюсер: не более одного проекта одновременно на этапах `Pre-Production`/`Production`/`Post-Production`/`Release`;
  - режиссер: не более одного проекта одновременно на этапах `Pre-Production`/`Production`/`Post-Production`;
  - оператор: не более одного проекта одновременно на этапах `Pre-Production`/`Production`/`Post-Production`;
  - актер: не более одного проекта одновременно на этапе `Production`;
  - монтажер/композитор: не более одного проекта одновременно на этапе `Post-Production`;
  - сценарист: не более одного сценария одновременно в статусе `in_progress`.
- Есть роли, не закрепленные за конкретным проектом (менеджмент отделов).
- Опираться на реалистичный принцип функционирования киностудии без избыточной детализации.
- Если у отдела не назначен менеджер, отдел считается остановленным:
  - профильные действия отдела недоступны;
  - прогресс связанных этапов не двигается до назначения менеджера.

### 6.6 Усталость и выгорание
- Минимум рассматривается усталость.
- Детальная механика отложена на следующую итерацию.

### 6.7 Рост уровня
- Механика зависит от роли.
- Для постоянного персонала: стаж + результаты прохождения релевантных этапов (успешные/неуспешные).
- Для MVP базовый старт сотрудников: уровень `0.0`.
- Глобальная система черт сотрудников (MVP, старт):
  - черты сотрудника могут влиять сразу на несколько механик;
  - у черт есть полярность (`positive`/`negative`) для UI-подсветки;
  - у черт есть уровень силы: `bronze` / `silver` / `gold`;
  - примеры для сценаристов:
    - `gifted` (одаренный, positive):
      - `bronze`: `x1.15` к XP;
      - `silver`: `x1.35` к XP;
      - `gold`: `x1.60` к XP;
    - `slow_learner` (медленное обучение, negative):
      - `bronze`: `x0.90` к XP;
      - `silver`: `x0.70` к XP;
      - `gold`: `x0.55` к XP;
    - `visionary` (визионер, positive):
      - `bronze`: `+0.10` к эффективному уровню сценариста в формуле качества;
      - `silver`: `+0.25`;
      - `gold`: `+0.45`.
- Для сценаристов (MVP, реализовано):
  - опыт (`XP`) начисляется за завершение сценария, если сценарист был назначен на сценарий в статусе `in_progress`;
  - базовая награда: `40 XP` за каждый завершенный сценарий;
  - черты сценариста модифицируют XP в зависимости от уровня черты (`bronze/silver/gold`);
  - Level-up cost: `10 × (round(current level × 10) + 1)` XP per 0.1 step (updated 2026-09-12);
  - при заполнении шкалы сценарист получает `+0.1` к уровню, а излишек XP переносится в следующую шкалу;
  - максимальный уровень сценариста: `10.0`.
  - Требование MVP по распределению черт:
    - минимум один сценарист с `gifted`;
    - минимум один сценарист с `slow_learner`.
- Для менеджеров отделов (MVP, реализовано):
  - менеджер получает XP при завершении профильных этапов;
  - XP менеджера ниже, чем у основного исполнителя этапа;
  - менеджер, назначенный в сценарный отдел, получает XP при завершении написания сценария;
  - менеджер, назначенный в производственный отдел, получает XP при завершении соответствующего этапа проекта.
  - в будущем специализация менеджеров по отделам планируется через систему черт, а не через отдельные базовые роли.

### 6.8 Агенты и менеджеры
- Идея признана полезной.
- Детальная проработка отложена.

### 6.9 Конфликты в команде
- Основной источник конфликтов:
  - теги сценария;
  - конфликт тегов характеров участников.

### 6.10 Удержание ключевых сотрудников
- При окончании контракта игроку предлагается перезаключение (если сотрудник готов продолжать).
- Игрок может менять условия и бонусы до достижения согласия.
- Базовая модель: "запрос сотрудника vs предложение студии" (механика весов).

### 6.11 Идея на будущее: конфигурируемая система черт
- Рассмотреть переход к data-driven модели черт сотрудников.
- Для каждой черты хранить настраиваемый набор влияний на игровые параметры (не только XP/качество).
- Для каждого влияния хранить силу эффекта (коэффициент/процент/плоский бонус) и условия применения.
- Поддержать настраиваемый шанс появления черты у сотрудников (в т.ч. отдельно по ролям, например, для сценаристов).
- Поддержать раскрытие/активацию части черт со временем (по эпохе, опыту, событиям, достижениям).
- Цель: упростить быстрое добавление новых черт без правок кода (в том числе для моддинга/контент-мейкеров).
- Статус: `идея`, не входит в текущий MVP.

## 7) Маркетинг, прокат и формула выручки
### 7.1 Каналы маркетинга
- В MVP доступны каналы:
  - пресса;
  - радио;
  - трейлеры;
  - афиши;
  - TV и другие последующие каналы.
- Каналы открываются по историческим периодам.

### 7.2 Когда можно начинать маркетинг
- Базовый простой вариант: запуск маркетинга после постпродакшена.
- Рассматриваемый вариант: разрешить ограниченный маркетинг уже после препродакшена.

### 7.3 Планирование маркетинга
- Нужен календарь маркетинга по дням/неделям.
- Бюджет задается по каждому каналу.

### 7.3.1 Планирование проката (MVP, реализовано)
> CONFLICT: текущая реализация MVP использует модель `сеансов` (по неделям), а не модель `количества кинотеатров`.
- Перед фактическим началом проката для проекта на этапе `Release` игрок обязан настроить план проката:
  - период `startDate..endDate`;
  - количество сеансов для каждой недели периода.
- UI первичной настройки проката разделен на 2 последовательных шага:
  - шаг 1: выбор периода релиза;
  - шаг 2: настройка сеансов по неделям выбранного периода.
- На шаге настройки сеансов доступны 2 режима распределения:
  - `manual`: игрок задает сеансы по каждой неделе отдельно;
  - `linear`: игрок задает только 1-ю и последнюю неделю выбранного периода, промежуточные недели рассчитываются линейно.
- Если план проката не задан, проект в `Release` не генерирует сборы.
- Период проката можно продлевать:
  - добавляются 4 дополнительные недели;
  - для каждой новой недели задается количество сеансов.
- Для продления проката UI сразу открывается на шаге настройки сеансов.
- В режиме продления игрок видит статистику прошедших недель текущего релиза:
  - число задействованных сеансов по неделям;
  - заполняемость сеансов по неделям (как оперативная метрика для решения о продлении).
  - доход проекта за неделю проката;
  - затраты на сеансы за неделю.
  - под таблицей недель показываются агрегированные итоги: `затраты`, `доход`, `прибыль`.
- Экономика сеансов в прокате:
  - текущая ставка MVP в прототипе: `SessionCost = 50` за 1 сеанс;
  - при первичной настройке/продлении проката предсписания нет;
  - затраты на сеансы списываются по неделям в день старта соответствующей недели проката:
    - `WeekSessionCost = SessionCountWeek * SessionCost`;
  - в день старта недели `WeekSessionCost` одновременно добавляется в расходы проекта и вычитается из баланса студии.
- Для каждой недели действует ограниченный пул сеансов:
  - часть пула может быть заранее занята рынком;
  - игрок может выбрать только доступный остаток свободных сеансов;
  - в `linear`-режиме это ограничение применяется к каждой расчетной неделе (значение не может превысить недельную доступность);
  - недоступная часть емкости визуально отмечается в UI планирования.
- Текущие лимиты MVP:
  - суммарно доступно `7000` сеансов в неделю;
  - на момент планирования/продления для игрока доступно `50%` емкости (`3500` сеансов/нед.).
- Доход проекта в день в период проката рассчитывается от сеансов:
  - `ProjectWeekCapacity = SessionCountWeek * SessionCapacity`.
  - `MarketWeekCapacity = TotalWeeklySessionCapacity * SessionCapacity`.
  - `InterestedViewersWeek = MarketWeekCapacity * InitialInterestShare * QualityNorm * InterestFactorWeek`.
  - `InterestFactorWeek = max(0, 1 - WeekIndex * WeeklyDemandDecay)`.
  - `WeeklyDemandDecay` зависит от качества фильма: чем выше `QualityNorm`, тем медленнее спад интереса.
  - `ActualViewersWeek = min(ProjectWeekCapacity, round(InterestedViewersWeek))`.
  - `WeekIncome = ActualViewersWeek * TicketPrice`.
  - `DailyIncome = round(WeekIncome / 7)`.
  - `TotalWeeklySessionCapacity = 7000`, `SessionCapacity = 100`, `TicketPrice = 5`, `InitialInterestShare = 0.5`.

### 7.4 Окна монетизации по эпохам
- На ранних периодах: только кинотеатральный прокат.
- На более поздних периодах открываются дополнительные окна:
  - физические носители;
  - TV;
  - стриминг.
- Каждое окно привязано к историческому периоду появления.

### 7.5 Настройка проката
- Игрок задает старт проката.
- Игрок заранее бронирует кинотеатры по неделям и по сетям/типам кинотеатров.
- Количество заявок на бронирование не ограничено, но каждая заявка:
  - занимает ограниченный пул доступных кинотеатров на неделю;
  - имеет фиксированную аренду за 1 кинотеатр в неделю;
  - имеет процент кинотеатра с проданного билета.
- Игрок задает количество кинотеатров по неделям в разрезе выбранных сетей.
- У проката есть окончание периода с возможностью продления.

### 7.6 Изменение плана после старта релиза
- После старта релиза менять план нельзя, кроме продления проката.

### 7.7 Формула недельных сборов
- Требуется отдельная детальная проработка формул.
- Зафиксированы ключевые факторы влияния:
  - контекст тегов и их свежесть;
  - итоговое качество проекта;
  - удачность маркетинга;
  - проекты конкурентов;
  - календарные даты/сезонные поводы (например, мелодрамы ко Дню святого Валентина).

### 7.8 Сарафан и динамика после релиза
- Сарафан нужен.
- Начальные рецензии влияют на дальнейшую динамику проката.
- Учитывается средняя оценка зрителей, посмотревших фильм в релизный день.

### 7.9 Доля кинотеатров и чистый доход студии
- Модель дохода для MVP: `аренда + процент кинотеатра с билета`.
- Доход студии по сети за неделю:
  - `NetRevenueNetworkWeek = Viewers * TicketPrice * (1 - TheaterTicketShare) - TheaterCount * TheaterRentPerWeek`.
- Порог безубыточности по зрителям для сети:
  - `BreakEvenViewers = (TheaterCount * TheaterRentPerWeek) / (TicketPrice * (1 - TheaterTicketShare))`.
- Сети кинотеатров отличаются условиями:
  - низкая аренда + высокий процент;
  - высокая аренда + низкий процент;
  - смешанные условия.
- Сети могут вводить условия допуска фильма (например минимальный порог качества проекта).
- Если фильм не проходит условия сети, бронь этой сети недоступна.

### 7.10 Domestic vs international
- Масштаб проката зависит от эпохи.
- На ранних этапах фокус на США.
- Позже добавляется мировой прокат (на основе исторического контекста периода).

### 7.11 Дополнительные источники дохода
- Для MVP дополнительные окна монетизации не добавляются.
- MVP-фокус: ранний кинематограф (`1920-1940`), без TV, носителей и стриминга.
- В дальнейшем дополнительные окна планируются.

### 7.12 Причины провала релиза
- Основной критерий успеха/провала: конечная прибыльность проекта.
  - доход > затраты: релиз успешен;
  - доход < затраты: релиз провален.
- На этапах производства и релиза нужно подсвечивать риск-факторы (например, заезженные теги).
- Набор явных причин для UI-объяснений будет уточняться по ходу разработки.

## 8) Рынок, конкуренты и внешние события
### 8.1 Количество конкурентов
- Количество конкурирующих студий задается динамически через стартовые настройки.

### 8.2 Глубина симуляции конкурентов
- Конкуренты работают по той же модели, что и игрок.
- Общие для всех:
  - рынок труда;
  - аудитория;
  - календарь проката.

### 8.3 Перехват персонала
- Для MVP перехват персонала конкурентами не вводится.
- Возможность должна быть заложена в архитектуру на будущее.

### 8.4 Борьба за кинотеатры и сеансы
- Ограничение кинотеатров и сеансов вводится.
- При планировании релиза учитываются уже зарезервированные сеансы.
- Перекупка зарезервированных слотов не допускается.
- Для собственных кинотеатров:
  - бронирование возможно с начала любой недели;
  - исключение: уже зарезервированные сеансы собственными проектами.

### 8.5 Частота и вероятности событий
- Проверка вероятности событий выполняется ежедневно.
- Шанс события зависит от контекста и факторов участников.
- Вероятности должны быть аккуратно отбалансированы на уровне конкретных событий.
- Пример ограничения: для актера с фактором риска (алкоголизм) при длинной съемке шанс события в день должен быть существенно ниже 1%.

### 8.6 Типы внешних событий
- Для MVP фиксируем 10 событий:
  - 2 глобальных;
  - 4 на сочетание тегов сценария и тегов характера участников;
  - 4 на сочетание тегов характера участников.
- Шансы ниже указаны как стартовые для балансировки и проверяются ежедневно при выполнении условий.
- Глобальные:
  - `G1 Экономическая просадка`: шанс `0.05%/день`; эффект на 30 дней: `BaseDemand -10%`.
  - `G2 Локальный всплеск интереса к кино`: шанс `0.04%/день`; эффект на 14 дней: `BaseDemand +12%`.
- Сценарные теги + теги характера:
  - `ST1 Опасный трюк`: условия: теги сценария `экшен/каскадерская сцена` + у актера тег `рискованный`; шанс `0.35%/день`; эффект: `Pause 7-21 дней` или дорогая замена сцены.
  - `ST2 Жесткая моральная тема`: условия: теги `религия/политика/трагедия` + у режиссера тег `принципиальный`; шанс `0.25%/день`; эффект: конфликт с продюсером, `Slowdown +3-8 дней`.
  - `ST3 Романтическая линия и импровизация`: условия: теги `романтика` + у актера тег `импровизатор`; шанс `0.30%/день`; эффект: либо `Quality +0.2`, либо перерасход `+2-5 дней`.
  - `ST4 Мрачный финал и перфекционист`: условия: тег финала `трагический` + у режиссера тег `перфекционист`; шанс `0.28%/день`; эффект: пересъемка финала (`+4-10 дней`, `+бюджет`).
- Сочетание тегов характера:
  - `CT1 Актер-эго vs режиссер-авторитарный`: шанс `0.40%/день`; эффект: `Slowdown +2-6 дней`, риск падения качества при жестком решении.
  - `CT2 Продюсер-экономный vs режиссер-перфекционист`: шанс `0.33%/день`; эффект: выбор игрока между урезанием бюджета (риск качества) и продлением сроков.
  - `CT3 Командный игрок vs конфликтный`: шанс `0.22%/день`; эффект: шанс мирного урегулирования без задержки или `Slowdown +1-3 дня`.
  - `CT4 Ненадежный участник`: условия: в связке есть тег `ненадежный`; шанс `0.30%/день`; эффект: пропуск смены (`Pause 1-2 дня`) и допзатраты.
- Дополнительно:
  - для разработки нужен отдельный редактор событий (dev-раздел), где настраиваются условия, шансы, варианты решений и эффекты;
  - в будущем редактор должен поддержать моддинг (пользовательские события без изменения кода).

### 8.7 Масштаб событий
- События бывают:
  - глобальные (в т.ч. исторические);
  - студийные;
  - проектные (привязанные к конкретному фильму в производстве).

### 8.8 Исторические вехи
- Исторические события по годам нужны.
- Уровень историчности: условно-реалистичный.
- Исторические вехи задаются как глобальные модификаторы систем:
  - спрос/посещаемость кинотеатров;
  - интерес к жанрам;
  - доступность ресурсов и стоимость производства.
- Примеры ориентиров для эпохи MVP:
  - сухой закон;
  - Великая депрессия;
  - предвоенный и военный контекст.

### 8.9 Спрос на жанры
- Отдельный спрос по жанрам формируется через:
  - перенасыщенность рынка проектами жанра в конкретной неделе проката;
  - общую популярность жанра в зависимости от периода.

### 8.10 Представление рыночной информации игроку
- Формат отображения: гибридный.
- В интерфейсе одновременно используются:
  - числовые индексы/метрики;
  - текстовые новости и аналитические сводки.

### 8.11 Цензура и регуляторы (1920-1940)
- Для MVP механика не вводится.
- Возможность должна быть заложена на будущее.

### 8.12 Минимальный набор рыночных механик для прототипа
- Для MVP фиксируем следующие механики:
  - ограниченный пул кинотеатров по неделям;
  - предварительное бронирование сеансов без перекупки уже занятых слотов;
  - финансовая модель сети: фиксированная аренда за кинотеатр в неделю + процент от билета;
  - убыточность сеанса/сети при низкой посещаемости (с учетом аренды и процента);
  - разные профили сетей (дешевая аренда/высокий процент и наоборот);
  - условия допуска фильма в сеть (минимальное качество и/или иные критерии сети).
- Изменение плана после старта релиза:
  - базово нельзя менять состав сетей и объем брони в уже начатой неделе;
  - допускается продление проката на новые недели.

## 9) HUD/UX при активной паузе
- Подробная спецификация UI/HUD ведется в `docs/ui-design.md`.

### 9.1 Постоянные метрики в HUD
- Обязательные:
  - денежный баланс;
  - репутация;
  - влияние (если механика будет включена);
  - текущая дата;
  - текущая скорость времени.

### 9.2 Основные экраны MVP
- Требует отдельного обсуждения компонентов MVP.

### 9.3 Центр событий
- Нужен единый inbox-центр событий.

### 9.4 События с автопаузой
- Полный перечень будет определяться по мере наполнения базы событий.

### 9.5 Частые действия и скорость принятия решений
- Большая часть событий должна предлагать выбор из `2-5` вариантов.
- Вариант доступен к выбору только при выполнении условий решения.

### 9.6 Шаблоны/пресеты
- Идея полезная, но в MVP не входит.

### 9.7 Базовая схема интерфейса
- `Header`: общая информация.
- Левая панель: отделы студии + пункт `Сотрудники` + редакторские пункты (`Каталог тегов`, `Банк сотрудников`).
- Нижняя/верхняя лента: `timeline`, где:
  - проекты фильма показываются только начиная с `препродакшена`;
  - сценарии в написании показываются отдельными элементами сценарного отдела.
- Центральная область: контент выбранного отдела, категории сотрудников или выбранного редакторского экрана.
- Дополнительные действия: popup-окна (пример: найм нового сотрудника).

### 9.8 Режим планирования на паузе
- Выделенный режим очереди действий не используется.
- Решения применяются в контексте текущего дня, на котором активна пауза.

### 9.9 Объяснимость изменений
- Нужна фиксация причин изменений показателей (риск, качество, сборы и т.д.).

### 9.10 Анти-рутина поздней игры
- Решение отложено.

## 10) Баланс, сложность, режимы кампании
### 10.1 Режимы игры в MVP
- В MVP: `Sandbox` с гибкой настройкой стартовых параметров.

### 10.2 Пресеты сложности
- Для MVP пресеты сложности не вводятся.

### 10.3 Настройка старта игроком
- В MVP можно настраивать практически любые стартовые параметры.
- Цель: упростить тестирование и балансировку.
- В будущем диапазон/список настраиваемых параметров может быть ограничен.
- В том числе настраивается начальный набор зданий студии.

### 10.4 Целевой темп выпуска фильмов
- Жесткого лимита нет.
- Баланс должен естественно ограничивать темп:
  - слишком много релизов приводит к провалам из-за нехватки аудитории;
  - слишком мало релизов ведет к истощению из-за ежедневных расходов.

### 10.5 Мягкое выравнивание
- Для MVP не вводится.
- Возможен пересмотр после базовой балансировки.

### 10.6 Ключевые факторы успеха
- Успех проекта зависит от множества переменных на всех этапах производства.
- Приоритет MVP:
  - в первую очередь менеджмент студии (персонал, строения, отделы, финансовая устойчивость);
  - во вторую очередь рыночная конкуренция и гонка с AI-студиями.

### 10.7 Условие банкротства
- Банкротство наступает при уходе баланса в глубокий минус.
- Порог настраивается на старте.
- Дополнительные досрочные условия поражения не вводятся.

### 10.8 Антикризисные механики
- На любом этапе доступны:
  - кредит;
  - продажа активов.
- Требуется отдельное определение перечня активов, доступных к продаже.

### 10.9 Метрики для отладки баланса
- Нужен отдельный popup с детализированной финансовой отчетностью.
- Для dev-режима предусмотреть показ скрытых факторов, влияющих на доход.

### 10.10 Минимальный играбельный срез
- Решение отложено.

## 11) Чеклист приоритетов (MVP / Post-MVP)
### 11.1 MVP (обязательно к первому играбельному)
- Блок 9.2: список экранов MVP и финальная навигация.
- Блок 10.10: точная граница первого играбельного среза.
- Финальная калибровка формулы дохода релиза с учетом модели `аренда + % кинотеатра`.
- Реализация базового набора внешних событий для ежедневного цикла (стартовые 10 шаблонов уже зафиксированы в 8.6).

### 11.2 Post-MVP (после стабилизации core loop)
- Блок 8.6: расширенная таксономия внешних событий.
- Блок 9.10: анти-рутина поздней игры.
- Блок 10.6: детальная декомпозиция ключевых управленческих решений.
- Блоки 5.12 и 5.13: скрытые теги и юридические права.
- Продвинутые окна монетизации (TV, носители, стриминг) и международное масштабирование.

## 12) Черновые формулы симуляции (v0.3)
### 12.1 Качество сценария
- Шкала качества: `0.0-10.0`.
- Формула потенциала по тегам:
  - `ScriptPotential = clamp(BaseTagScore + SynergyBonus - TagOverloadPenalty, 0, 10)`.
- Итог с учетом назначенного сценариста:
  - `ScriptQuality = clamp(ScriptPotential + WriterAdjustment, 0, 10)`.
- Где:
  - `BaseTagScore`: базовый вклад выбранного набора тегов (без учета конкретного сценариста);
  - `SynergyBonus`: агрегат из раздела `5.4` (парная синергия по признакам тегов + бонус/штраф согласованности), нормализованный в диапазон `-2.0..+2.0`;
  - `TagOverloadPenalty`: штраф за сложность выше комфортного лимита сценариста.
  - `WriterAdjustment`: поправка от разницы `WriterLevel` и `ScriptPotential` (может быть положительной или отрицательной).
  - `WriterLevel`: уровень назначенного сценариста `0.0-10.0`.
- Рекомендуемая черновая форма поправки:
  - `WriterAdjustment = clamp((WriterLevel - ScriptPotential) * 0.35, -2.0, +1.5)`.
  - Это дает более сильный штраф при слабом сценаристе и ограниченный бонус при сильном, чтобы теги оставались главным драйвером качества.
- Комфортный лимит:
  - `ComfortTags = 3 + floor(WriterLevel)`;
  - если `SelectedTags > ComfortTags`, штраф:
  - `TagOverloadPenalty = (SelectedTags - ComfortTags) * 0.25`.

### 12.1.1 Формула качества сценария V2 (реализовано)
- Формула перенесена в `docs/scriptwriting-tag-mechanics.md` (раздел `5.2`).

### 12.1.2 Время написания сценария V2 (реализовано)
- Формула перенесена в `docs/scriptwriting-tag-mechanics.md` (раздел `6`).

### 12.2 Стартовые оценки проекта
- `ProjectBoxOfficeStart = ScriptBoxOfficePotential`.
- `ProjectArtisticStart = ScriptArtisticValue`.
- Дальнейшая динамика по этапам:
  - `ProjectBoxOffice(t+1) = clamp(ProjectBoxOffice(t) + StageDeltaCommercial + EventDelta, 0, 10)`;
  - `ProjectArtistic(t+1) = clamp(ProjectArtistic(t) + StageDeltaArt + EventDelta, 0, 10)`.
- Оба дельта-параметра зависят от уровня команды этапа и сложности сцен.

### 12.3 Длительность этапов
- Все длительности считаются в днях.
- Базовая формула:
  - `StageDays = BaseDays * ComplexityFactor / TeamEfficiency`.
- Где:
  - `BaseDays`: базовая длительность этапа;
  - `ComplexityFactor`: от тегов, числа сцен, доли натуры/павильона/VFX;
  - `TeamEfficiency`: агрегат уровня релевантного персонала (минимум `0.5`, максимум `2.0`).

### 12.4 Ежедневные затраты проекта
- `DailyCost = StaffCostDaily + LocationCostDaily + EquipmentCostDaily + OverheadDaily`.
- Уточнение по задержкам и остановкам:
  - `FinalStageDays = PlannedStageDays + SlowdownDays + PauseDays`.
  - `StageCostFinal = FinalStageDays * DailyCost + MitigationCosts`.
  - `DelayCost = (SlowdownDays + PauseDays) * DailyCost`.
- На MVP: `DelayMultiplier = 1.0` и отдельно не применяется.

### 12.5 Недельные сборы проката
- Недельная выручка (box office):
  - `WeekGross = BaseDemand * QualityFactor * MarketingFactor * FreshnessFactor * CompetitionFactor * SeasonFactor * WordOfMouthFactor`.
- В версии с двойной оценкой:
  - `QualityFactor` считается от `ProjectBoxOffice`;
  - `WordOfMouthFactor` дополнительно усиливается от `ProjectArtistic` через канал `CriticsScoreNorm`.
- Рекомендуемые границы множителей для MVP:
  - `QualityFactor`: `0.6..1.4`;
  - `MarketingFactor`: `0.7..1.5`;
  - `FreshnessFactor` (заезженность): `0.7..1.2`;
  - `CompetitionFactor`: `0.5..1.1`;
  - `SeasonFactor`: `0.8..1.3`;
  - `WordOfMouthFactor`: `0.6..1.4`.
- Стартовые расчетные функции (v0.3):
  - `QualityFactor = clamp(0.60 + 0.08 * ProjectQuality, 0.60, 1.40)`.
  - `MarketingFactor = clamp(0.70 + 0.80 * MarketingEfficiency, 0.70, 1.50)`.
  - `FreshnessFactor = clamp(1.15 - 0.06 * GenreSaturationIndex - 0.04 * TagStalenessIndex, 0.70, 1.20)`.
  - `CompetitionFactor = clamp(1.05 - 0.12 * StrongReleaseCount - 0.04 * MediumReleaseCount, 0.50, 1.10)`.
  - `SeasonFactor = SeasonMap(Genre, WeekOfYear)` в диапазоне `0.80..1.30`.
  - `WordOfMouthFactor = clamp(0.85 + 0.10 * CriticsScoreNorm + 0.20 * AudienceScoreNorm, 0.60, 1.40)`.
- Где:
  - `ProjectBoxOffice`: кассовый потенциал проекта `0.0-10.0`;
  - `ProjectArtistic`: художественная ценность проекта `0.0-10.0`;
  - `MarketingEfficiency`: эффективность маркетинга `0.0-1.0` (эффект от бюджета и выбранных каналов);
  - `GenreSaturationIndex`: насыщенность релизов жанра в окне `-2/+2` недели, нормализована `0.0-3.0`;
  - `TagStalenessIndex`: заезженность ядра тегов `0.0-3.0`;
  - `StrongReleaseCount`: число сильных релизов конкурентов в неделе (качество `>= 7.5`);
  - `MediumReleaseCount`: число средних релизов конкурентов в неделе (качество `5.5-7.4`);
  - `CriticsScoreNorm`: нормализованная оценка критиков `-1.0..+1.0`;
  - `AudienceScoreNorm`: нормализованная оценка зрителей `-1.0..+1.0`.
- Неделя проката и спад интереса:
  - `WeekGrossFinal = WeekGross * WeekDecay`.
  - `WeekDecay = clamp(1.00 - (WeekIndex - 1) * 0.12 + MomentumBonus, 0.25, 1.00)`.
  - `MomentumBonus = clamp((AudienceScoreNorm + CriticsScoreNorm) * 0.05, -0.08, 0.08)`.
- Рекомендуемые стартовые `BaseDemand` (на 1 кинотеатр в неделю, условные единицы):
  - драма: `1.00`;
  - комедия: `1.10`;
  - боевик: `1.20`;
  - sci-fi: `1.15`.

### 12.6 Формула прогрессии сценариста (MVP)
- `WriterXP += round(40 * WriterXPMultiplier)`, когда закрепленный сценарист завершает сценарий.
- `WriterXPMultiplier`:
  - определяется набором черт и их уровнями (`bronze/silver/gold`);
  - стартовые значения:
    - `gifted`: `1.15 / 1.35 / 1.60`;
    - `slow_learner`: `0.90 / 0.70 / 0.55`;
  - если модифицирующих черт нет: `1.00`.
- Бонус качества от черт сценариста:
  - `WriterLevelEffective = WriterLevel + WriterTraitQualityBonus`;
  - `WriterTraitQualityBonus` для `visionary`: `0.10 / 0.25 / 0.45` по уровням `bronze/silver/gold`;
  - `ScriptQuality = clamp(ScriptPotential + f(WriterLevelEffective, ScriptPotential), 0, 10)`.
- Повышение уровня:
  - While `WriterLevel < 10.0` and `WriterXP >= 10 × (round(WriterLevel × 10) + 1)`:
  - Subtract that step’s XP cost before increasing the level; recalculate the cost for the next step.
  - `WriterLevel += 0.1`.
- Если достигнут `WriterLevel = 10.0`, дальнейший XP не накапливается.
- Финальная недельная касса:
  - `WeekBoxOffice = TheaterCount * TicketPriceEra * BaseDemandGenre * WeekGrossFinal`.

### 12.6 Доход студии от проката
- Выручка и чистый доход считаются по каждой сети отдельно.
- Формулы:
  - `GrossNetworkWeek = ViewersNetworkWeek * TicketPriceEra`.
  - `StudioTicketRevenueNetworkWeek = GrossNetworkWeek * (1 - TheaterTicketShareNetwork)`.
  - `NetworkRentCostWeek = TheaterCountNetworkWeek * TheaterRentPerWeekNetwork`.
  - `StudioNetRevenueNetworkWeek = StudioTicketRevenueNetworkWeek - NetworkRentCostWeek`.
  - `StudioWeekRevenue = Sum(StudioNetRevenueNetworkWeek)`.
- Итог проекта:
  - `ProjectProfit = Sum(StudioWeekRevenue) - TotalProductionAndMarketingCost`.
- Порог безубыточности по сети:
  - `BreakEvenViewersNetworkWeek = NetworkRentCostWeek / (TicketPriceEra * (1 - TheaterTicketShareNetwork))`.
- Стартовые типы условий сети для MVP:
  - `BudgetChain`: низкая аренда, высокий процент, низкий порог качества входа.
  - `PremiumChain`: высокая аренда, низкий процент, повышенный порог качества входа.
  - `StandardChain`: средние условия и средний порог качества.

### 12.7 Условия финансовой устойчивости
- Ежедневный баланс:
  - `Cash(t+1) = Cash(t) + DailyIncome - DailyExpenses`.
- Банкротство:
  - `Cash < BankruptcyThreshold`, где `BankruptcyThreshold` задается на старте.

### 12.8 Строительство и состояние зданий

> **Status clarification (2026-09-12):** the condition, deterioration, repair and monthly-upkeep ideas below remain historical proposals. The user explicitly deferred building wear and a maintenance department. Current upkeep remains daily and unchanged. The later suspended-upkeep alternative is exploratory, not an active rule; see [maintenance and manager ideas](building-maintenance-and-manager-effects.md).

- Для каждого здания задаются базовые параметры:
  - `BaseBuildCost`;
  - `BaseBuildDays`;
  - `BaseBuildQuality`.
- Подрядчик задается коэффициентами:
  - `ContractorPriceMult`;
  - `ContractorSpeedMult`;
  - `ContractorQualityMult`.
- Итоговые параметры строительства:
  - `BuildCost = BaseBuildCost * ContractorPriceMult`.
  - `BuildDays = BaseBuildDays / ContractorSpeedMult`.
  - `BuildQualityStart = clamp(BaseBuildQuality * ContractorQualityMult, 0, 100)`.
- Целевой принцип баланса:
  - более дорогой подрядчик дает выше `ContractorSpeedMult` и/или `ContractorQualityMult`;
  - более дешевый подрядчик дает ниже скорость и/или качество.
- Деградация качества здания:
  - `BuildingQuality(t+1) = max(0, BuildingQuality(t) - DegradationPerDay)`.
- Обслуживание здания:
  - `MaintenanceDaily = BaseMaintenance * (1 + MaintenancePenaltySlope * (1 - BuildingQuality/100))`.
  - чем ниже качество здания, тем выше ежедневное обслуживание.
- Списание обслуживания:
  - начисление может вестись ежедневно как расчетная величина;
  - фактическое списание денег происходит в начале каждого игрового месяца (`MonthlyMaintenanceCharge`).

## 13) Таблица параметров балансировки (BALANCE_V0_3)
### 13.1 Глобальные коэффициенты
| Параметр | Значение | Комментарий |
|---|---:|---|
| `quality_factor_base` | `0.60` | Базовый сдвиг качества |
| `quality_factor_per_point` | `0.08` | Вклад 1 пункта качества |
| `marketing_factor_base` | `0.70` | База маркетинга |
| `marketing_factor_scale` | `0.80` | Масштаб эффективности маркетинга |
| `freshness_base` | `1.15` | База свежести до штрафов |
| `freshness_saturation_penalty` | `0.06` | Штраф насыщения жанра |
| `freshness_staleness_penalty` | `0.04` | Штраф заезженности тегов |
| `competition_base` | `1.05` | База конкуренции |
| `competition_strong_penalty` | `0.12` | Штраф за 1 сильный релиз |
| `competition_medium_penalty` | `0.04` | Штраф за 1 средний релиз |
| `wom_base` | `0.85` | База сарафана |
| `wom_critics_weight` | `0.10` | Вес критиков |
| `wom_audience_weight` | `0.20` | Вес зрителей |
| `week_decay_step` | `0.12` | Недельный спад после 1-й недели |
| `week_decay_min` | `0.25` | Нижняя граница спада |
| `momentum_scale` | `0.05` | Вклад оценок в импульс |
| `momentum_min` | `-0.08` | Мин. импульс |
| `momentum_max` | `0.08` | Макс. импульс |

### 13.2 Ограничения множителей
| Множитель | Min | Max |
|---|---:|---:|
| `quality_factor` | `0.60` | `1.40` |
| `marketing_factor` | `0.70` | `1.50` |
| `freshness_factor` | `0.70` | `1.20` |
| `competition_factor` | `0.50` | `1.10` |
| `season_factor` | `0.80` | `1.30` |
| `word_of_mouth_factor` | `0.60` | `1.40` |

### 13.3 Сезонная карта (MVP, старт)
| Период | Жанр | Коэф. |
|---|---|---:|
| Февраль, неделя Дня святого Валентина | драма | `1.20` |
| Летние недели (июнь-август) | комедия | `1.15` |
| Летние недели (июнь-август) | боевик | `1.20` |
| Осенние недели (сентябрь-октябрь) | драма | `1.05` |
| Остальные периоды | любой | `1.00` |

### 13.4 Рекомендуемый формат конфига
```json
{
  "version": "BALANCE_V0_3",
  "factors": {
    "quality_factor_base": 0.6,
    "quality_factor_per_point": 0.08,
    "marketing_factor_base": 0.7,
    "marketing_factor_scale": 0.8,
    "freshness_base": 1.15,
    "freshness_saturation_penalty": 0.06,
    "freshness_staleness_penalty": 0.04,
    "competition_base": 1.05,
    "competition_strong_penalty": 0.12,
    "competition_medium_penalty": 0.04,
    "wom_base": 0.85,
    "wom_critics_weight": 0.1,
    "wom_audience_weight": 0.2,
    "week_decay_step": 0.12,
    "week_decay_min": 0.25,
    "momentum_scale": 0.05,
    "momentum_min": -0.08,
    "momentum_max": 0.08
  },
  "network_profiles": {
    "BudgetChain": { "rent_per_theater_week": 7000, "ticket_share": 0.60, "min_quality": 4.5 },
    "StandardChain": { "rent_per_theater_week": 10000, "ticket_share": 0.50, "min_quality": 5.5 },
    "PremiumChain": { "rent_per_theater_week": 14000, "ticket_share": 0.35, "min_quality": 7.0 }
  }
}
```

### 13.5 Профили сетей кинотеатров (MVP, старт)
| Профиль | `rent_per_theater_week` | `ticket_share` | `min_quality` |
|---|---:|---:|---:|
| `BudgetChain` | `7000` | `0.60` | `4.5` |
| `StandardChain` | `10000` | `0.50` | `5.5` |
| `PremiumChain` | `14000` | `0.35` | `7.0` |

- Эти значения стартовые и подлежат калибровке симуляциями.

### 13.6 Профили подрядчиков строительства (MVP, старт)
| Профиль | `price_mult` | `speed_mult` | `quality_mult` |
|---|---:|---:|---:|
| `CheapContractor` | `0.85` | `0.80` | `0.85` |
| `StandardContractor` | `1.00` | `1.00` | `1.00` |
| `PremiumContractor` | `1.20` | `1.25` | `1.15` |

### 13.7 Деградация и обслуживание зданий (MVP, старт)
| Параметр | Значение | Комментарий |
|---|---:|---|
| `degradation_per_day` | `0.02` | Падение качества здания в день |
| `maintenance_penalty_slope` | `1.20` | Рост обслуживания при падении качества |

## 14) Vertical Slice MVP (минимальный играбельный срез)
### 14.1 Цель среза
- Дать полностью замкнутый цикл от создания сценария до финансового результата релиза.

### 14.2 Состав vertical slice
- Временной период: `1920-1940`.
- Режим: только `Sandbox`.
- Одна студия игрока + `N` AI-студий (N настраивается на старте).
- Этапы проекта: сценарий -> препродакшен -> продакшен -> постпродакшен -> прокат.
- Маркетинг: базовый набор каналов эпохи и недельный план.
- Прокат: план кинотеатров на 8 недель + опция продления.
- Доход: только кинотеатральный (без TV/стриминга/носителей).
- Дефолтный стартовый seed прототипа:
  - 1 сценарий в статусе `in_progress`;
  - 1 проект на старте `Pre-Production` и 1 проект на старте `Production`;
  - между этими 2 проектами не пересекаются `producer/director/operator/cast`, чтобы исключить стартовые блокировки занятости.

### 14.3 Минимальный набор систем
- Теги сценария с синергией и заезженностью.
- Контракты ключевого персонала (минимум: сценарист, режиссер, актеры).
- Строительство базовых зданий отделов через выбор подрядчика (цена/срок/качество).
- Ежедневный симуляционный шаг с автопаузой по критическим событиям.
- Inbox событий с выбором `2-5` решений.
- Базовый рынок: ограниченные слоты кинотеатров + конкурирующие релизы.
- Финансовый отчет (popup) + debug-отображение скрытых факторов.

### 14.4 Критерий "играбельно"
- Игрок может пройти минимум 1 полный цикл фильма (от идеи до завершения проката).
- По итогам цикла система корректно показывает:
  - затраты по этапам;
  - недельные сборы;
  - прибыль/убыток проекта;
  - влияние на баланс студии.

## 15) Следующие решения (короткий backlog)
### 15.1 Нужны в ближайшей итерации
- Утвердить экранную структуру MVP (раздел 9.2).
- Проверить на 50-100 симуляциях:
  - модель аренды + процента по сетям;
  - безубыточность по зрителям для разных типов сетей.
- Подготовить черновой дизайн dev-редактора событий:
  - набор полей условий;
  - набор полей эффектов;
  - формат хранения шаблонов событий.

### 15.2 Можно отложить
- [Future economy and studio specialization ideas](future-economy-ideas.md): external contracts, screenplay supply/demand, unsold-script analysis, specialist businesses and relationships (2026-09-15; exploratory, not implemented).
- Агенты/менеджеры персонала.
- Скрытые и юридические теги.
- Анти-рутина поздней игры и макроавтоматизация рутины.

## 16) Строительство зданий студии
### 16.1 Роль системы
- Здания усиливают профиль отделов студии и влияют на эффективность производственных этапов.
- Система строительства входит в управленческий контур MVP и связана с риском банкротства через CAPEX и обслуживание.

### 16.2 Типы зданий (MVP)
- Полный набор зданий MVP:
  - штаб-квартира;
  - отдел обеспечения;
  - сценарный отдел;
  - отдел препродакшна;
  - отдел продакшна;
  - отдел постпродакшна;
  - отдел проката;
  - отдел технологий;
  - отдел маркетинга;
  - кастинг-офис;
  - художественная мастерская.
- В будущем могут быть добавлены новые типы зданий.
- Начальный набор зданий задается в стартовых настройках.
- Стартовый набор по умолчанию для MVP:
  - штаб-квартира;
  - отдел обеспечения;
  - сценарный отдел;
  - отдел препродакшна;
  - отдел продакшна;
  - отдел постпродакшна;
  - отдел проката.

### 16.3 Выбор подрядчика
- При запуске строительства игрок выбирает одного из доступных подрядчиков.
- Ключевые параметры подрядчика:
  - цена строительства;
  - срок строительства;
  - итоговое качество здания.
- Балансный принцип:
  - выше цена -> быстрее срок и/или выше качество;
  - ниже цена -> дольше срок и/или ниже качество.

### 16.4 Влияние зданий на производство
- Качество и уровень профильного здания влияют на:
  - скорость релевантного этапа;
  - риск некоторых негативных событий этапа;
  - базовые операционные издержки отдела.
- Пример:
  - слабый продакшн-отдел увеличивает длительность продакшн-этапа;
  - сильный постпродакшн-отдел снижает длительность постпродакшена.

### 16.5 Износ и обслуживание
- Качество здания снижается со временем.
- Чем ниже текущее качество, тем выше стоимость ежедневного обслуживания.
- Списание на обслуживание выполняется в начале каждого игрового месяца.
- Игрок управляет издержками через:
  - выбор более качественного подрядчика на старте;
  - последующий ремонт/обновление (детализация ремонтов в следующей итерации).


## Story card rarity (2026-09-10)

Story tags now carry optional `rarity: common | rare | epic | legendary`, separate from narrative type, modifier operations, complexity, writing time, quality and minimum age rating. The field covers protagonists, antagonists, settings, conflicts, themes, finales and tags presented as modifiers. Changing only rarity changes no gameplay calculation, cast requirement, scene template or modifier value. This field alone does not implement discovery, research, cooldowns or rewards.

The initial 61 visible cards have a curated distribution: 29 Common, 19 Rare, 10 Epic and 3 Legendary. Four internal market fallback tags remain Common. Rare examples include Detective, Disgraced and Redemption; Epic examples include Double cross, Ambiguous verdict and Loyalty versus truth. The three initial Legendary IDs are `sacrifice_for_city`, `crown_without_joy` and `secret_society`. These authored example grades are editable, not a formula derived from complexity or predicted quality.

The seed catalog stores explicit values. A one-time migration fills absent grades in the shared library and every saved campaign from the matching seed card, defaulting unknown/custom legacy cards to Common. It preserves existing grades, other tag properties, scene templates and campaign progress. New editor-created cards default to Common unless changed. The normal catalog, campaign save, import/export and JSON editor paths retain grades. Missing values in legacy catalog JSON receive the same defaults; invalid values are rejected. Editing a card's complexity or type does not recalculate its rarity.

UI details and the superseded type-frame convention are recorded in [UI design](ui-design.md#story-tag-catalog-cards-2026-09-10). Collection and research mechanics remain governed by their existing design documents.


## Starting scenarios (2026-09-11)

New campaigns offer two prepared starts, using independent snapshots and the saved new-campaign card library:

- **Developer scenario** preserves the original seed: January 1, 1920, $1,240,000, reputation 41, influence 17, existing departments, four sound stages, employed personnel and projects in development.
- **Empty sandbox** starts on January 1, 1920, paused, with $10,000,000, reputation 0 and influence 0. The player owns no buildings, employs nobody and has no active/archived projects, completion events or writing/preparation drafts. Former player employees become available market candidates; competitors and card definitions remain in the world. Unbuilt departments incur zero upkeep; there is no starting payroll or project operating cost.

Department definitions remain available as six records for compatibility, with `built: false` distinguishing absent facilities. Legacy saves without this field retain their existing buildings. Sandbox has zero sound stages. `startScenario` persists with the campaign so reset uses its original kind of start. Creating a campaign preserves existing campaigns; switching, importing and exporting continue through the existing workspace persistence.

Scope clarification: the user explicitly limited this delivery to preparing the starts. Construction and hiring workflows are not implemented or redesigned here, and end-to-end playtesting is deferred to the user. The construction catalog remains a non-purchasable preview; this does not approve costs, durations or a new construction mechanic. See [scenario selection UI](ui-design.md#new-game-scenario-selection-2026-09-11).


## Unique buildings and sound stage complex (2026-09-11)

**Rule revision:** this supersedes the earlier repeatable sound-stage building proposal. Every building type is unique per studio, including the sound stage complex. The construction catalog lists every unowned definition, including the five core departments, with no scenario, date, research or reputation gate for now. Research and era requirements remain future possibilities, not active eligibility rules. Sandbox still starts with no owned buildings, zero shooting stages and $10 million; catalog visibility must never grant ownership. Existing prepared scenarios retain their starting buildings.

The complex is one owned building containing multiple shooting stages. All buildings displays one complex card; individual stages remain available inside it for scene assignments and forecast inspection. Existing saves already store stage capacity and shared quality on the aggregate pavilion record, so consolidation does not change their capacity, quality, reservations or ownership. Auxiliary definitions remain previews without operating ownership records.

The intended future construction flow creates the complex with one shooting stage, then expands capacity and upgrades quality inside the complex. Construction, capacity purchases and upgrade actions are not implemented in this slice; no costs or durations are invented. See [building UI](ui-design.md#unique-building-catalog-and-stage-complex-2026-09-11).

### TODO — construction and complex development

- Implement acquisition for every catalog definition with an ownership check and one instance per type.
- Decide construction prices, durations and upkeep, including the first stage included with the complex.
- Decide capacity expansion costs and limits, and whether level upgrades apply to individual stages or the entire complex; current quality remains shared.
- Add era or research gates only after their rules and a viable starter path are approved.


## Visual encyclopedia and progression reference (2026-09-11)

A read-only encyclopedia documents every current building definition independently of campaign ownership and reuses game illustrations. It serves both player discovery and visual design review. The construction preview and encyclopedia now share names, descriptions and ownership rules, avoiding separate copies of the building catalog. Current unlock conditions remain unrestricted by date or research; the encyclopedia does not grant ownership or change simulation rules.

Research topics, different specialist research facilities, dated availability and cross-building unlock chains are future design work. The Technologies section explicitly marks this scope as in design rather than asserting unapproved dependencies. When those mechanics are introduced, their definitions must also feed the encyclopedia so players can see prerequisites, the researching facility and unlock results. Related-building links in the current reference are workflow relationships, not gates. See [encyclopedia UI](ui-design.md#studio-encyclopedia-2026-09-11).

TODO: define actual technology entries, their illustrations, facility associations and prerequisite relationships before publishing a technology tree. Retain a clear distinction between implemented rules and design proposals, and validate dependencies against the eventual unlock engine.


### Sandbox reload correction (2026-09-11)

Sandbox ownership survives save/load. Missing `built` flags caused by the older server are restored as false for sandbox campaigns; explicit ownership and all other progress remain unchanged. Developer/legacy missing flags still mean owned. This corrects persistence rather than changing the empty-start or unique-building rules. See [save compatibility and repair](hosty-app-data-design.md#sandbox-ownership-recovery-and-save-contract-2026-09-11).


## Working prototype construction (2026-09-11)

**Scope revision:** the user's request to actually build from the empty sandbox supersedes the earlier preview-only construction scope. Every unowned catalog building can now be constructed once, instantly and for free during prototyping, in any scenario. There are no research/date gates. Purchase prices and construction durations remain future balancing decisions; this is an explicit temporary rule, not final economy design.

Core construction sets only that department's ownership flag and restores its existing seed daily upkeep. It grants no employees or manager. Constructing the unique sound stage complex creates one shooting stage with the complex's current shared quality. Repeated construction is a no-op and never resets capacity or quality. Auxiliary buildings have a saved unique ownership list and appear in All buildings; their specialist research, production and support effects are still unimplemented. Auxiliary upkeep is currently zero. Expansion/level-up controls are outside this delivery.

Construction saves through the active campaign's revision-checked workspace. Owned buildings disappear from the catalog, survive reload and appear in the encyclopedia as owned. See [construction UI](ui-design.md#working-construction-controls-2026-09-11).


## Construction duration (2026-09-11)

**Rule revision:** new construction takes seven simulation days instead of completing instantly. The seven-day value is a provisional per-building catalog setting for all eleven current types; construction remains free during prototyping. Existing completed buildings remain completed.

Starting a building reserves its unique type and creates a saved construction order with total/remaining days. Each completed simulation day reduces the remaining count once; pause, hidden-tab suspension and reload do not advance construction. At zero, the department becomes built and its existing upkeep begins on subsequent operating days. The stage complex gains its first shooting stage only at completion. Auxiliary ownership is granted only at completion. Different buildings may be constructed concurrently. Duplicate owned or pending orders are rejected as no-ops.

Pending core departments appear on the HUD but cannot be entered. Sidebar navigation is disabled, and direct routes show construction status instead of department controls. All buildings includes pending cards for core and auxiliary types. See [UI](ui-design.md#construction-countdown-and-bounded-hud-cards-2026-09-11). Prices, differentiated durations, cancellation and expansion/upgrade timing remain future balancing work.


## Future presentation and playtester distribution (2026-09-11)

The user intends this web proof of concept to be usable as a full-screen game in a bounded rectangular window and eventually practical to package for external feedback. Mobile applications and desktop/Steam distribution are possible later destinations. Future UI design should minimize global page scrolling and keep necessary overflow inside dedicated panels; see the [presentation direction and scope](ui-design.md#long-term-presentation-direction-a-full-screen-game-2026-09-11).

This extends the long-term platform direction while leaving the current desktop-only implementation scope intact. It does not request packaging, mobile adaptation, an engine decision or an immediate React/HTML replacement. Rendering technology remains open, and no gameplay mechanic changes are implied.

### Building managers and stopped operations (2026-09-11)

Every operating building requires a manager. For the six existing department records, operation requires completed construction, ownership and an assigned manager. Writing commissions, screenplay purchases, preparation launch and daily stage progress share this check. Assignment to an unbuilt or unfinished building is rejected; advance hiring into the studio reserve is allowed (see Manager employment below). Construction itself continues without a manager; department upkeep and contracted payroll remain payable while stopped.

The sound stage complex follows the same rule. Its location cards cannot be assigned while it is stopped. With the current aggregate shooting simulation, a production containing pavilion scenes pauses until the complex is operational; outdoor-only productions can continue if their production department is managed. This is a building-level gate, not individual scene dispatch or a new reservation scheduler. Distribution without a manager produces no ticket income; existing booked sessions still incur their scheduled rent, and calendar dates continue to pass.

All existing department pages expose the same stopped-state banner and hiring entry point. See [UI design](ui-design.md#shared-department-stopped-banner-2026-09-11).

TODO for future support buildings: props, research, recording, music and wellbeing currently have ownership/catalog entries but no operating screens or specialist simulation. When implementing each one, add its manager assignment, use the same operation gate, and show the same warning on its page. Ownership must never imply an automatically hired manager. Their specialist functions remain unimplemented in this slice.

### Manager employment, reserve and reassignment (2026-09-11)

This replaces the previous hire-directly-into-a-vacancy / dismiss-to-replace manager workflow. Employment belongs to the studio; department assignment is optional. Managers can be hired through the team labor market before any building is constructed. An employed manager with no department is in reserve, remains visible in the studio team and receives the same daily salary as an assigned manager. Reserve status is preserved in campaign saves and when rebuilding personnel from the employee catalog.

A completed building can select an employed manager or hire and assign a market candidate in one action. Replacing the current manager returns that employee to reserve. Moving a manager from another department clears the source assignment; one manager cannot run two departments. The source department stops until another manager is assigned. Unassigning preserves employment, salary, experience and contract data. Dismissal is a separate action in the employee inspector, available for both assigned and reserve managers; it returns the person to the labor market and ends their payroll inclusion.

Construction still blocks assignment, not studio employment. Hiring has no new up-front charge in this prototype; existing daily payroll applies. No save schema change is required: the studio manager list holds all employed managers, the department manager ID holds assignments, and employee ownership remains `player` with a nullable department ID. See [manager selection UI](ui-design.md#manager-hiring-and-assignment-cards-2026-09-11).

### Manager card contextual actions (2026-09-11)

Writing/preparation manager cards now reveal their context actions on a reversible card face. Change, unassign and dismiss reuse the existing employment rules above; dismissal is also directly accessible here and clears the department assignment. This adds no new hiring cost, payroll rule or confirmation flow. See [card reverse UI pattern](ui-design.md#card-reverse-as-contextual-actions-2026-09-11) for the reusable presentation direction.

### Manager contract deadline tracking (2026-09-11)

Manager employment now saves an optional `contractEndsOn` date on the manager and employee records. A new hire receives their existing authored one-to-five-year term starting on the current studio date. Calendar anniversaries include leap years; a February 29 anniversary in a non-leap year falls on February 28. Days remaining are the nonnegative calendar-day difference between expiry and the current studio date.

Reserve time counts toward the term. Assignment, replacement and transfer preserve the deadline; rehiring after dismissal starts a new term. Starting a new scenario initializes fresh manager terms from that scenario's date, ignoring campaign-specific deadlines in reusable employee content.

Compatibility decision: old saves recorded only a contract length, so historical expiry cannot be reconstructed. On first load/import, managers missing a deadline receive their full recorded term from that campaign's saved current date. An existing deadline in either the manager or employee record is preserved, synchronized and saved. The migration is idempotent and does not change wages, assignments or funds.

This slice tracks and displays expiry only. Existing employment/payroll behavior continues at expiry; automatic departure, renewal decisions and penalties are not implemented. TODO: define the renewal/expiry decision flow before enforcing expiring employment. See [manager card UI](ui-design.md#manager-experience-and-contract-details-inside-the-card-2026-09-11).


## Scenario setup direction (2026-09-11)

Sandbox is one kind of starting scenario alongside prepared scenarios. A later custom sandbox setup may let the player choose card/content packs, starting period, capital and initially owned buildings. These are recorded design intentions, not active settings; exact constraints and pack compatibility remain TODO.

**Revision to the earlier explicit-library-publishing workflow:** the player-facing **Use these cards for new campaigns** button is retired. New-game setup selects an existing scenario; it does not copy the current studio's cards into future starts. Existing saved library data is preserved, and current scenario creation continues using that library internally until scenario-specific content configuration is implemented. No implicit publishing or save migration is introduced by this navigation change. See [New game and saved-games navigation](ui-design.md#new-game-scenario-selection-2026-09-11).

## Continuous screenplay writing (2026-09-12)

The writing department now has one persistent automatic writer slot in addition to manual creation. It creates ordinary paid screenplays using the existing writer-level random story generator, waits for the player's standard completion decision, then starts the next. Removing the writer cancels unfinished work without refund or XP. Operational requirements, salary/upkeep and completion rewards are unchanged. See [continuous writing rules](scriptwriting-tag-mechanics.md#continuous-writing-slot-2026-09-12) and [desk presentation](ui-design.md#continuous-writing-desk-2026-09-12).

The suggested automatic-only starting progression conflicts with today's available manual creation and is deferred. Research-based slot expansion and a manual-writing unlock require a separate progression decision.

### Revision: employee tasks replace the automatic slot (2026-09-12)

The single-slot restriction above is superseded. Continuous writing is now toggled per available screenwriter, allowing multiple independent writers. Automatic and manual scripts share the same desk representation; origin is persisted for future reuse by competitor-studio systems. The existing generation, costs, completion decisions, and cancellation rules are retained. See [revised employee-task mechanics](scriptwriting-tag-mechanics.md#continuous-writing-as-an-employee-task-2026-09-12) and [card actions](ui-design.md#continuous-writing-on-employee-cards-2026-09-12). Competitor AI itself remains future scope.

### Screenplay completion accounting (2026-09-12)

The completion report now compares the exact sale quote with commission, writer payroll, allocated manager/upkeep and the existing daily project running cost. New commissions track these through completion; older saves show an explicitly incomplete estimate. This attributes existing deductions and does not change prices or deduct money again. The accounting definition and exclusions are in [completion cost rules](scriptwriting-tag-mechanics.md#completion-cost-report-2026-09-12); presentation is in [the completion financial summary](ui-design.md#screenplay-completion-financial-summary-2026-09-12). Monthly/yearly studio-ledger reporting and economy rebalance remain future work.


## Transparent screenplay costs (2026-09-12)

**Approved conflict resolution:** writing now uses salary and department-upkeep attribution, superseding the upfront commission/tag surcharge and generic daily project fee. New scripts start without a balance deduction, and the generic $1,200 daily fee is removed from every project stage. Already paid historical charges remain. Forecasts show a full-utilization minimum, while completion reports show actual daily attributed costs. See [salary-based writing costs](scriptwriting-tag-mechanics.md#salary-based-writing-costs-2026-09-12) and [the UI rules](ui-design.md#salary-based-writing-estimates-2026-09-12). Research-based tag capacity and experience-sensitive automatic workload remain deferred ideas; current limits and quality/generation formulas are unchanged.


## Prototype card collection (2026-09-12)

A unified browsing page groups story cards, personnel and building plans; see [collection UI](ui-design.md#unified-card-collection-2026-09-12). **Scope distinction:** all current catalog cards are unlocked for browsing while the discovery/drop system remains unimplemented. This does not hire personnel, build facilities, grant new bonuses or change current story-card access rules. Future undiscovered cards will use greyed-out slots after discovery rules are defined. The existing personnel-discovery proposals remain future design work.

## One-time building construction prices (2026-09-12)

**Rule revision:** this supersedes the free prototype construction rule above. Starting a new building deducts its entire catalog price from studio funds immediately, in the same state update that queues construction. Insufficient funds reject the order without changing funds or the queue. Duplicate requests for owned or pending buildings do not charge again. Completion, reload and existing ownership never trigger another construction charge; existing pending orders are grandfathered in without retroactive payment.

Provisional game-dollar prices, centralized in `src/domain/buildings.ts`:

| Building | Construction price |
| --- | ---: |
| Writing department | $75,000 |
| Pre-production | $150,000 |
| Production | $300,000 |
| Post-production | $200,000 |
| Distribution | $100,000 |
| Sound stage complex | $500,000 |
| Prop workshop | $125,000 |
| Research laboratory | $250,000 |
| Recording studio | $175,000 |
| Music hall | $150,000 |
| Staff retreat | $100,000 |

These are initial balancing values: offices cost less than dedicated technical facilities and the multi-stage complex. Seven simulation days, uniqueness, no era/research gates, completion-time operating upkeep and existing staff requirements remain unchanged. Prices do not imply implemented specialist effects. No price editor or new recurring charge is introduced. See [UI design](ui-design.md#building-construction-prices-2026-09-12) for presentation.

## Default new-game scenario (2026-09-12)

**Rule revision:** Sandbox replaces Developer as the default for newly created campaigns when no scenario is explicitly selected. It is the first, preselected choice in New game; Developer remains an optional established-studio scenario. Starting funds, staffing, buildings and dates for both scenarios are unchanged. Existing campaigns and legacy save interpretation are not migrated to Sandbox. Studio-name suggestions are cosmetic, editable and do not create a campaign until Start game is pressed. See [UI design](ui-design.md#new-studio-name-suggestions-and-sandbox-default-2026-09-12).

## Personnel salary rebalance (2026-09-12)

**Rule revision:** the old individually authored prototype salaries are replaced by a provisional level-based baseline for every profession, including managers. Daily pay is `25 + 5 × level²`, with level clamped to 0–10 and the result rounded to the nearest $5. There is no profession, rarity, gender or trait multiplier. Example daily rates: level 0 $25; level 1 $30; level 3 $70; level 5 $150; level 7 $270; level 9 $430; level 10 $525. This makes beginners inexpensive while stronger specialists cost progressively more.

The bundled employee catalog uses these rates. A one-time, versioned rebalance updates legacy library entries and employees in all saved/imported campaigns, including hired staff, assigned managers and reserve managers. For employed staff the campaign's current personnel level determines the replacement rate; market/library entries use their recorded level. Their linked card/payroll views are synchronized. Balances, historical project spending, completion reports, XP, assignments and contract dates are preserved. New rates affect future daily payroll and future writing-cost attribution only.

This is an explicit one-time adjustment of current salaries, not automatic pay inflation: the existing fixed-pay contract rule remains in effect. Subsequent level gains, reloads, reassignment or idle time do not change a salary again. The employee editor can still author explicit salaries; versioned entries keep such later edits. Renegotiation and future salary-demand growth remain outside this change. UI presentation is described in [UI design](ui-design.md#level-based-personnel-salaries-2026-09-12); screenplay attribution continues to follow [salary-based writing costs](scriptwriting-tag-mechanics.md#salary-based-writing-costs-2026-09-12).

## Immediate manager rehire (2026-09-12)

Dismissal makes a manager available for hire immediately on the same simulation date; there is no daily refresh or rehiring cooldown. Manager assignment and hiring resolve candidates from current employee employment records, including after loading a save whose cached manager-market list is stale. Assigned and reserve managers use the same rule. Unassignment alone still leaves a manager employed in reserve. Rehiring preserves salary, level and experience, starts the normal new contract and does not advance time or create an extra fee.

## Building levels and timed upgrades (2026-09-12)

**Rule revision:** replaces uniform seven-day construction, unrestricted screenwriter hiring, and inherited quality for a newly built stage complex. New buildings finish at level 1. Writing, pre-production and the stage complex have three playable levels; other building types currently have level 1 only, pending defined upgrade effects.

| Building | Level | Capacity | One-time payment | Construction / upgrade days |
| --- | --- | --- | ---: | ---: |
| Writing department | 1 | 2 writers | $75,000 | 14 |
| Writing department | 2 | 5 writers | $150,000 | 7 |
| Writing department | 3 | 10 writers | $300,000 | 14 |
| Pre-production | 1 | 2 producers | $150,000 | 14 |
| Pre-production | 2 | 5 producers | $300,000 | 7 |
| Pre-production | 3 | 10 producers | $600,000 | 14 |
| Sound stage complex | 1 | 1 stage, quality 1 | $500,000 | 28 |
| Sound stage complex | 2 | 3 stages, quality 2 | $1,000,000 | 14 |
| Sound stage complex | 3 | 5 stages, quality 3 | $2,000,000 | 28 |

Payments for levels 2 and 3 are incremental upgrade prices, not cumulative totals. All other new buildings take 14 days at their existing catalog price. These are provisional balancing values. Stages are included automatically with the complex level; there is no separate stage purchase. Shared stage quality equals the new complex level.

A completed owned building can start one next-level upgrade at a time. The payment and saved order are atomic; insufficient funds change neither, and duplicate requests never charge twice. Upgrades advance once per simulation day, including without an assigned manager. Pause and reload do not consume days. The building remains operational under its existing manager requirements and retains old capacity/quality until completion. Existing stage assignments are preserved. Upgrades add no recurring fee and do not alter current upkeep or salary contracts.

The hiring command enforces the writing department's capacity, including if a previously opened hiring dialog has become stale. Dismissal frees a place immediately. Managers do not count toward the writer limit. Building level does not change story-card limits or unlock research.

Legacy owned buildings acquire levels sufficient for their existing staff and stage capacity/quality without payment. Ordinary four-stage complexes become level 3 with five stages; custom older capacity above the new maximum is preserved rather than deleting stages or staff. Persisted levels remain fixed thereafter. Existing construction orders retain their originally saved duration and do not incur retroactive charges. Sandbox remains empty; prepared starts retain their buildings at compatible levels.

### TODO — later building progression

Define upgrade effects and level counts for other departments/support buildings, tune prices and durations, and connect any future research gates. These are not active upgrade offers yet. See [upgrade UI](ui-design.md#building-levels-and-upgrade-controls-2026-09-12) and [writer capacity](scriptwriting-tag-mechanics.md#department-level-and-writer-capacity-2026-09-12).

## Deferred maintenance and manager-efficiency ideas (2026-09-12)

No runtime change is requested. Record possible manager-level effects on speed, quality, XP and upkeep, plus named personnel traits such as an additional upkeep discount. The example discount is not a balancing commitment. A maintenance department with non-card technicians and routine wear were considered and then set aside because normal upkeep already represents maintenance services.

The final exploratory alternative is voluntary suspension of a building's upkeep during cash pressure: condition might then decline and affect performance rather than raise the unpaid maintenance bill. Rates, recovery, output effects and eligibility remain undecided. This is distinct from the older condition-cost formula in section 12.8; do not implement both by inference. See [the full note, code baseline, examples and TODOs](building-maintenance-and-manager-effects.md). Current building levels, salaries, upkeep, writing calculations and saves remain unchanged.

## Staffing buildings during construction (2026-09-12)

**Rule revision:** supersedes the closed construction routes and the prohibition on assigning managers to unfinished buildings. Once a construction order exists, its department screen can be opened and staffed. Unowned departments without an order remain unavailable for assignment. Staff hiring and operational readiness are separate checks.

All six implemented departments permit manager hiring/assignment during construction, including transfer from an existing studio assignment or reserve. The writing department permits two screenwriters, its level-1 capacity. Managers do not occupy writer places. Contracts and daily salaries start when people are hired, including before opening; building upkeep still begins only after completion. Hiring does not speed up construction or enable production.

New writing, continuous-writing activation, screenplay purchases, preparation starts and other departmental operations remain blocked until construction finishes and the normal manager requirements are met. Staffing and assignments survive save/reload and completion, with no second hiring payment or reset. Completion grants level 1 and then enables normal operations; upgrading remains unavailable during initial construction. Pending auxiliary facilities open their encyclopedia entry because their staffing screens and specialist functions do not exist yet.

See [construction staffing UI](ui-design.md#construction-access-and-advance-staffing-2026-09-12) and [writing rules](scriptwriting-tag-mechanics.md#staffing-before-the-writing-department-opens-2026-09-12). Building condition and maintenance proposals remain deferred.

## Employee selection entry points (2026-09-12)

Personnel assignment and recruitment share the [unified employee picker](ui-design.md#unified-employee-assignment-and-recruitment-2026-09-12). Assignment defaults to employed people of the required profession, or directly to recruitment when none are employed. The player can recruit and assign a market candidate from a vacant manager, screenplay, preparation crew/cast or post-production role without leaving the current workflow. Explicit recruitment hires into the appropriate department or studio reserve. Existing role compatibility, unique casting, busy-person, writer capacity, construction and payroll rules continue to apply; choosing or inspecting a portrait is not a hiring transaction.

Preparation recruitment now starts employment explicitly when **Hire and assign** is confirmed, rather than silently selecting a free agent from the mixed casting deck. Salary starts at recruitment, and the employee remains employed if that draft is cleared or abandoned. Existing saved free-agent selections remain readable and retain their prior launch validation; this change does not migrate or erase old draft teams.


## Pre-production producer capacity (2026-09-12)

**Rule revision:** replaces unlimited producer recruitment and the previously level-1-only pre-production building. Levels 1, 2 and 3 support 2, 5 and 10 employed producers. Every player-employed producer counts, including idle producers and those assigned to planning or later film stages; managers, directors, camera operators and actors do not consume producer places. The shared hiring command checks the current campaign and canonical employee records at transaction time across the department strip, personnel roster and film-team picker. Existing producers can still be assigned at capacity.

Construction reserves two places immediately, permits advance hiring without a manager, and retains the existing immediate salary rule. No work starts until the existing operational requirements are met. Construction costs $150,000 over 14 days; subsequent upgrades cost $300,000 over 7 days and $600,000 over 14 days. Payment is one-time, upgrades preserve ongoing work, and increased capacity becomes available only on completion. Existing payroll, upkeep and film timing are unchanged.

Existing saved producer employment is retained even above the new capacity: no dismissals, retroactive charges or free automatic level changes occur. Further hires are blocked until capacity is available. This exception preserves old campaigns without silently altering their films. New recruitment continues to use the employee catalog; raising capacity does not generate additional people. See [the producer staff strip](ui-design.md#pre-production-producer-staff-strip-2026-09-12).

## Resume after screenplay completion (2026-09-12)

Screenplay completion temporarily pauses the clock while its result dialog is open. Closing it, keeping the screenplay in the archive, selling it or starting preparation restores the speed active immediately before completion (1×, 2× or 3×). Multiple screenplay results from one day must all be dismissed before time resumes. This supersedes the former behavior of leaving the game paused after acknowledging a screenplay.

An explicit pause cancels automatic resumption; completing a screenplay through manual day advancement while already paused does not start time. Other stage/release decisions retain their existing blocking behavior. Pending automatic resumption is session-local: campaign reload/switch/reset clears it, preserving the existing rule that saves reopen paused. See [UI behavior](ui-design.md).


## Linear XP cost per personnel level step (2026-09-12)

**Approved conflict resolution:** replaces the fixed 100 XP per 0.1 step and approves a rising XP curve from the earlier exploratory progression notes. Level remains capped at 10.0. The cost is linear in the destination level: `cost = destination level × 100`, so 0.0→0.1 costs 10 XP, 0.1→0.2 costs 20, 0.9→1.0 costs 100, 1.0→1.1 costs 110 and 9.9→10.0 costs 1,000. These are individual step costs, not cumulative thresholds. Reaching 1.0 from zero costs 550 XP; reaching 10.0 costs 50,500 XP.

All personnel use this threshold scale. Existing award sources remain unchanged: screenwriters earn 40 XP per completed screenplay before trait multipliers; writing managers earn 14 XP per screenplay and other department managers earn 9 XP per completed project stage. This does not add new reward sources for other professions. Each award may cross multiple steps, subtracting each successive cost and carrying the remainder. Level 10 discards further XP.

Legacy library cards and every saved/imported campaign preserve current level and fractional XP-bar completion, rounded to the nearest point below the next threshold. For example, level 4.5 at 50/100 becomes level 4.5 at 230/460. Migration is idempotent and synchronizes employed personnel and card views. Balances, salaries, assignments and historical completion reports are preserved. New completion reports record the rising curve so their replay uses the threshold for each intermediate level; legacy reports retain their original constant-cost replay. See [screenplay mechanics](scriptwriting-tag-mechanics.md) and [UI rules](ui-design.md).


## Writing duration rebalance and calculation reference (2026-09-13)

**Supersedes the previous writing-time coefficients:** new screenplay work takes at least twice as long for the same tags and writer. Total complexity remains additive; each card beyond three adds 8% to the time multiplier. Earned writer level reduces the time multiplier from 1.60 at level 0 to 0.75 at level 10. The exact formula, rounding, examples and reassignment behavior are recorded in [writing mechanics §7](scriptwriting-tag-mechanics.md#7-writing-duration-rebalanced-2026-09-13).

Manual and automatic writing use the same helper. Existing saved deadlines are retained until a writer is reassigned; no save migration or contract change is needed. Longer jobs accumulate more daily payroll and overhead and complete less frequently; salary rates, per-job XP and screenplay sale prices are unchanged. The [calculation reference](calculation-formulas.md) indexes implemented formulas and separates them from older design proposals. The production department's matching board layout is documented in [UI design](ui-design.md#production-department-board-2026-09-13).

## Automatic continuation responsiveness (2026-09-13)

Completion decisions now settle before next-story search: the sale credits funds, the report closes and the eligible previous speed resumes immediately. Continuous writing's next draft search yields to browser input/paint in short batches while preserving the existing search/scoring algorithm. Its reserved writer is not available for another assignment. Stale results are discarded and operational requirements are rechecked before commissioning. See [writing mechanics](scriptwriting-tag-mechanics.md#responsive-automatic-continuation-2026-09-13) and [UI behavior](ui-design.md#responsive-screenplay-completion-actions-2026-09-13).

## Personnel catalog addition (2026-09-13)

Felix Rowan (`dp_05`) joins the bundled labor market as a male cinematographer (`operator`), born 1889-01-01, initial level 4.6, rare, zero experience and $130/day. He starts unemployed and unassigned, using the existing cinematographer hiring/crew rules. The bundled catalog now contains 39 employees. A targeted additive migration introduces a missing `dp_05` record into saved campaign catalogs and the published library on load/import; existing records, customizations, employment, progress and finances remain authoritative. No new save fields are introduced. Peter Vane remains the same screenwriter; only his artwork changes, as recorded in [the portrait guide](design/personnel-portraits.md#peter-vane-and-felix-rowan-2026-09-13).


## Studio-wide employment contracts (2026-09-13)

**Requested conflict resolution:** contracts now cover every profession. This supersedes the manager-only fixed catalog terms, salary-preserving rehire rule, and previously deferred renegotiation in the personnel salary rebalance. Existing signed pay and deadlines remain grandfathered; a new hire or renewal uses the current level-based quote.

Every hiring surface offers a term of 1–5 calendar years, defaulting to one year. Selecting Hire on a candidate first opens an individual offer; no employment, assignment or payroll begins until the player confirms that offer. Canceling leaves the candidate and studio unchanged. The shared baseline remains `5 × round((25 + 5 × L²) / 5)`, with level clamped to 0–10. The agreed daily salary is `round(baseline × (1 + 0.05 × (years − 1)))` in whole dollars: 0%, 5%, 10%, 15%, or 20% above baseline. No rarity or trait premium applies. Catalog rates are not binding new-hire offers; future unique-card overrides remain a separate design option. The [calculation reference](calculation-formulas.md) records both formulas.

The contract ends on its calendar anniversary (February 29 falls back to February 28 in a non-leap year). Salary starts immediately, including reserve or construction time, stays fixed despite XP gains and reassignment, and is charged through existing payroll. Hiring and renewal have no separate signing fee. A renewal becomes available on the expiry date and uses the employee's current level and the selected term. It starts on the current simulation date, synchronizes the employee record and department/manager references, and cannot be submitted twice for an active agreement.

**Provisional expiry policy:** expiry requests a manual review in the studio roster. Until renewed, staff continue working at the old daily rate; there is no automatic pay increase, dismissal, interruption, or clock pause. The player can review the proposal or dismiss staff through the existing supported management actions. This grace period is deliberately unlimited for now; bargaining, departure deadlines and trait-based demands are future balancing decisions.

Migration grants previously undated non-manager staff a one-year term from the saved campaign date, once. Existing manager terms and all known deadlines are retained. Salaries, balances, assignments, XP, project deadlines and historical costs are preserved by the contract migration. The existing one-time salary-scale migration retains its earlier independent purpose for still-unversioned legacy data. Contract years and end dates reuse the already preserved personnel fields; no new save-contract version is needed. See [roster UI rules](ui-design.md#studio-roster-activity-and-contracts-2026-09-13).

### TODO: future contract balancing

- Should the renewal grace period eventually expire or trigger departure? Current implementation keeps the employee on the old rate indefinitely.
- Should unique collectible cards support an explicit base-pay override, and should traits affect future salary demands? Current hiring and renewal use level only.


### Prototype exploration: multiple employee traits (2026-09-14)

The [isolated personnel study](design/studio-futures.md#multiple-trait-examples) now uses authored trait arrays with provisional starting maximums of 1/2/3/4 for Common/Rare/Epic/Legendary. Counts may be zero or below the maximum. This supersedes the study's single-trait fixture representation, not the runtime catalog. Acquired conditions append rather than overwrite authored traits; whether a future lifetime capacity should apply remains open. No production simulation, salary formula or save migration is changed.


## Writing workstations — presentation experiment (2026-09-14)

The optional [desk layout study](ui-design.md#writing-office-desk-layout-study-2026-09-14) associates one manager with the office and one writer plus at most one manuscript with each work desk. It reuses the runtime's 2/5/10 capacity sequence for a free layout-level preview; this does not alter upgrade rules or employee levels. Assignments are local fixtures, and missing staff visibly pause a manuscript without discarding its progress. New-writing and revision choices demonstrate how future work could share the same desk surface.

TODO before live adoption: define revision eligibility, work handoff and reassignment rules, contract/roster integration and the relationship between collaborative writing and one-desk work cards. Sample revisions are a UI exploration, not implemented revision mechanics or changes to the current writing scheduler.

### Research team terminology clarification (2026-09-14)

An engineer's team is an abstract explanation of capacity, not an additional managed organization. The R&D UI lists engineers together and assigns a named engineer to each technology; it does not expose numbered teams. This clarifies the previous central R&D experiment without changing the one-engineer/one-concurrent-project rule. See the [employee strip and blueprint presentation](ui-design.md#rd-employee-strip-and-blueprint-projects-2026-09-14).

## Prototype employment and assignment distinction (2026-09-14)

In the standalone studio study, employment is separate from a building/department position. Unassign clears the position while preserving employment. Change assigns another employee and preserves the outgoing employee in the roster; transferring an already assigned colleague clears their old position. Dismiss ends prototype employment and clears all positions and direct Post-production task references, including positions hidden by a lower office-level preview. Dismissed fixtures are excluded from assignment candidates.

R&D work and its progress belong to the position: replacing an engineer updates the project's engineer without resetting progress, while a vacancy pauses it. Missing managers pause department research. Writing desk work similarly stays on its desk and waits for staff. Post-production work retains progress when its employee is removed and displays Waiting for staff. These are disposable prototype behaviors; this does not change live-game employment, contracts, dismissal costs or saves. The inspector-side action placement is documented in [UI design](ui-design.md#employee-inspector-side-actions-2026-09-14).

## Distribution specialists — studio study (2026-09-14)

The approved direction introduces a distinct Distribution specialist profession for theatrical release and publicity, alongside the department manager. This replaces the standalone study's producer-filled Distribution positions. Producers retain their preparation and film-organization responsibilities; the change does not remove them from film crews.

Four proposed attributes are Negotiation (booking terms), Release planning (rollout coordination), Audience insight (market fit), and Promotion (publicity execution). The first iteration combines release and promotion in one profession. Each illustrated cinema run has one responsible specialist, shown through the corresponding department assignment. Three fictional specialists and two already-released films demonstrate this in the study.

Scope: these are interactive design fixtures, not a runtime profession migration or new box-office calculation. Sample receipts and release percentages are authored values; percentages show elapsed release schedules. Existing rules for manager-dependent ticket income and scheduled cinema rent remain unchanged in the live game. See [the UI treatment](ui-design.md#distribution-specialists-and-cinema-ticket-projects-2026-09-14) and [portrait provenance](design/distributor-portraits.md).

### TODO: distribution simulation decisions

- Define specialist capacity, concurrent film assignments and the effect of a vacant specialist position on an ongoing run.
- Define attribute coefficients, progression and whether promotion eventually needs a separate profession.
- Plan runtime catalog/save migration when this profession is implemented in the main game.

## Administration building managers — study clarification (2026-09-14)

The standalone layout study replaces its single Administration assignment with separate Studio office and Staff support center manager positions. Warren Pike remains at the studio office; Selma Brooks, previously a reserve fixture in the unbuilt Recording studio, moves to staff support. The recording studio starts with an empty manager position when constructed. A newly constructed Legal office also has a vacant manager position. Standard transfer/unassign/dismiss semantics apply to all three administration slots, including hidden unbuilt positions.

These are prototype assignments only. No live-game management gates, support outcomes, contracts, payroll or save fields change. The existing paid-leave illustration and finance view remain department-wide below the personnel switcher. See [UI behavior](ui-design.md#administration-facility-switcher-2026-09-14).

## Staff amenities and facilities maintenance — future direction (2026-09-14)

**Approved direction change:** the dedicated maintenance function, deferred on 2026-09-12, is now retained as a future building within Administration. It does not replace Staff support center or create an eighth top-level department. This records the design discussion; runtime mechanics and the standalone study remain unchanged in this revision.

- Studio office continues general studio administration.
- Staff support center remains a distinct employee-service building. Possible future building improvements include a bar, restaurant and banquet hall. A banquet hall could host pre-release promotional events; these examples are candidate upgrades, not a finalized upgrade tree. Support and leave remain relevant responsibilities.
- Facilities maintenance handles upkeep of the physical studio: building service, repairs, painting and electrical work. Its manager also coordinates external construction contractors. Contractors continue to perform construction, including early construction before an internal maintenance office exists.

Contractor choice establishes the base price and duration. The maintenance manager can modify eligible construction price and/or duration: a cost-oriented manager can make an expensive fast contractor more affordable, while a scheduling-oriented manager can shorten the duration of a cheaper slow contractor. Individual manager bonuses should preserve meaningful contractor tradeoffs. Exact attributes, trait definitions, magnitudes and formulas are undecided; no existing manager attribute receives an implicit runtime modifier.

This direction does not revive the older automatic wear, condition-cost escalation, monthly upkeep or suspended-upkeep proposals. Existing daily upkeep remains the baseline pending a separate decision about which expenses internal maintenance covers. See [the revised maintenance note](building-maintenance-and-manager-effects.md#revised-direction-two-distinct-administration-services-2026-09-14) and [future UI scope](ui-design.md#future-administration-services-2026-09-14).

### TODO: service buildings and contractor coordination

- Define the Staff support center upgrade tree and distinguish employee amenities from promotional venue functions.
- Define how banquet-hall promotions relate to Distribution specialist responsibilities, budgets and scheduling.
- Define maintenance staffing and capacity without assuming collectible technician cards or a simulated wear system.
- Define construction price/duration bonus sources, stacking, caps, minimums and eligible projects (new buildings, upgrades, repairs).
- Decide whether bonuses are fixed when a contract is signed or change when the manager is replaced, and how to avoid retroactive charges or refunds.
- Define upkeep accounting so an internal service does not charge twice for services already included in daily upkeep.

## Administration mixed-task prototype (2026-09-14)

The user now authorizes a prototype representation of Facilities maintenance alongside Studio office and Staff support center. It starts built with a separate manager fixture, Charles Whitmore, using existing unused portrait artwork. A sample contractor-led Location bureau construction job demonstrates the manager's coordinating role. The job is fixed at 40%, with 12 days remaining and a $60,000 illustrative contract; it keeps the target building unavailable and blocks a duplicate immediate purchase. No manager cost/speed coefficients, construction scheduler or runtime save migration are implemented.

A second authored example shows the unassigned writer Marta Ilyin on recovery leave (10 days until a follow-up review), instead of implying an actively writing Grace is already away. The shared prototype staff picker prevents assigning Marta during the open recovery case; the case remains open when the review date arrives, without assuming recovery. Dismissed employees' case cards are no longer displayed. Existing paid-leave review controls are reused, and no clinical treatment mechanics are introduced.

**Scope clarification:** Staff support remains an employee-service/amenity building. A dedicated rehabilitation center is being considered separately, not approved as a finalized building or staffing model. For now the example uses external care and an administrative case file. TODO: decide facility ownership, eligible support cases, assignment return and review resolution before implementing a rehabilitation system. Existing live-game rules remain unchanged. See [the task-card presentation](ui-design.md#administration-construction-and-recovery-examples-2026-09-14).

## One manager per department and building-local staff (2026-09-14)

**Approved conflict resolution:** each department has exactly one manager assignment, shared by all its buildings. This supersedes the earlier per-building manager assignments in the post-production and administration layout studies and the separate Facilities maintenance manager direction. Building selection never changes the manager or the department's project collection. Buildings may have specialist positions or no dedicated personnel; support buildings provide capabilities under the department manager's oversight.

Administration's manager coordinates contractor work through Facilities maintenance. Contractor price/speed bonuses remain a future design question, now associated with the department manager rather than a separate facility manager. Previously assigned facility managers remain employed and available for reassignment in the prototype.

All buildings currently support levels. The standalone study offers three levels with explicit, paid upgrades; writing capacity is 2/5/10, research capacity is 2/5/8, other staffed facilities add one position per level. Support-building upgrades change their displayed level without introducing unapproved economic multipliers. These level caps, sample upgrade costs, additional staffing examples and instant completion are prototype fixtures, not final balance or a live-game migration.

The construction catalog and its available count share eligibility rules: exclude owned and pending buildings, respect catalog year and required completed technology, and show unaffordable unlocked choices with their cost. The current study demonstrates a Camera workshop technology requirement using Camera stabilization; this is an illustrative dependency rather than a historical technology date. Current catalog buildings use a 1924 baseline release year. Existing pending Location bureau construction remains an authored work order, and duplicate purchase is blocked. Details are in [the unified building UI](ui-design.md#unified-department-buildings-and-persistent-manager-2026-09-14).

Future TODO: finalize building-specific level caps, costs, construction/upgrade duration, technology/year prerequisites and support-building effects. Port the approved assignment model into the live runtime in a separate implementation task; this change updates only the standalone design study.

## Specialist employment, project assignment and hiring (2026-09-14)

**Approved conflict resolution:** specialists no longer require assignment to a building personnel position before they can appear in a department. This supersedes the specialist-slot interpretation in the earlier building-local staffing prototype. Employment, profession, and project assignment are separate: hired specialists automatically belong to the relevant department/profession roster, remain visible when idle or unassigned, and keep their salary. The department roster stays visible across building selections, as does its project collection; building selection changes facility-specific actions. Managers retain their shared employed pool and explicit department assignment.

Built specialist facilities supply hiring capacity by profession. One Hire placeholder per relevant profession is shown when capacity exceeds the employed headcount, regardless of how many vacancies exist. An upgrade increases capacity but does not create employees or assign them to work. The local labor market contains candidates not currently employed; each candidate has an explicit Hire action with a one-time recruitment price and a displayed daily salary. Capacity, employment, role, and funds are rechecked when hiring. Project selection includes only hired people of the required profession. Busy specialists and employees on recovery leave remain visible but disabled; managers may be transferred. Unassignment preserves the project and progress and leaves the person in the roster; dismissal removes employment and clears assignments.

The standalone fixture starts with assigned specialists, the recovery case, and all reserve managers employed; the remaining authored portraits now demonstrate labor-market candidates. The Writing office starts at level 2 (five places) with Grace, Leon and Marta employed, leaving room to demonstrate hiring. Recruitment costs ten quoted daily salaries in this disposable example. These fixture values are not final balance and do not change runtime contracts, saves or payroll. See [UI design](ui-design.md#department-rosters-and-large-hiring-cards-2026-09-14).

TODO: finalize recruitment pricing and market refresh rules; define profession capacity for multi-role or shared facilities and rules for reductions below current headcount before runtime integration.

## Candidate inspection and contract offers (2026-09-14)

**Approved conflict resolution:** Hire no longer executes immediate recruitment or charges the previous ten-day recruitment fee. It opens a separate contract-offer step. Browsing and changing terms do not alter employment; only Confirm hire adds the candidate to the roster, after checking role, capacity, employment and valid duration again.

The study offers 1, 2 or 3 calendar years. Illustrative term discounts are 0%, 5% and 10% against the standard daily salary, rounded to cents. The offer shows the start/end dates, daily salary, full-term salary commitment and $0 due at signing. The full-term amount is explanatory and is not an immediate budget deduction. Accepted terms are stored separately from assignments, with the daily rate fixed for that contract and reused on the employee cards. Leap-day expiry clamps to the last day of February. This prototype does not simulate daily payroll deductions, expiry, renewals or contract termination penalties.

Candidate cards reuse the complete employee-detail card (attributes, rarity, level and traits) and turn in place for details. Hire remains outside the reversible card and shows no price. See [the contract-offer UI](ui-design.md#candidate-details-and-contract-offer-workspace-2026-09-14).

Future TODO: negotiate bonuses, benefits and counteroffers; finalize term discounts and wage balance, expiry/renewal behavior and termination conditions before runtime integration. These future negotiations are not represented as functioning controls yet.

## Weekly calendar planning boundary (2026-09-15)

The enlarged [weekly calendar](ui-design.md#large-weekly-studio-calendar--prototype-2026-09-15) represents current work and later film stages once preparation is underway. A future production scheduler should supply the known plan at preparation launch, including preparation, production and post-production intervals. Weekly rounding is presentation only and must not alter underlying work durations, milestone dates or reservations.

The standalone study currently has remaining-stage forecasts, not a complete reserved schedule. Its calendar retains those forecasts and illustrates later stages with explicit fixtures: after remaining preparation, 24 production days and 18 post-production days; after current production, 16 post-production days. These are uncommitted planning examples, not new live-game timing rules. Dates run from the current studio day and do not claim to reconstruct elapsed stage history. Staff-blocked work has no dated forecast, and uncommissioned film stages are not added to writing projects.

TODO before live implementation: source all future intervals from the actual preparation plan, reconcile shared-resource bookings and delays, define which forecasts survive staff changes, and update forecasts when dates move. No scheduler, payroll or project progression changes are implemented here.

### Daily calendar presentation revision (2026-09-15)

The [daily-scale revision](ui-design.md#daily-calendar-scale-and-sequential-film-lanes-2026-09-15) replaces the weekly visual rounding described above. Scheduled intervals now occupy exact day columns; consecutive stages share a row and only actual date overlaps require another lane. This changes presentation only: no project durations, planning fixtures, simulation dates or booking rules change.

### Retained studio-wide calendar boundary (2026-09-15)

**Approved conflict resolution:** replace the preceding remaining-work-only display and fixed horizon with retained full intervals for all studio processes. Research, construction and recovery periods join film work and screenplays. Remove an interval only when its underlying task reports completion, not when the displayed date passes its forecast end. Completing a recovery leave interval means that the period ended; it does not imply that the employee's condition is cured.

The study captures each task/stage's dates once, using authored historical starts for initial fixtures and the current studio day for newly created tasks. Subsequent remaining-day changes do not move the start or shrink the bar. Future film stages reuse their captured planning intervals upon transition. The visible range runs from the earliest unfinished start through the latest known finish, with horizontal scrolling. This is a presentation prototype, not persisted game history or an implemented production scheduler. Its time-preview control moves the date marker without advancing task completion. Previously scheduled staff-blocked work retains its bar; new work without a calculable forecast is listed as waiting for staff.

TODO before runtime integration: replace authored history with recorded actual stage starts; distinguish original plans from revised forecasts when delays or staffing change; define overdue/current-date behavior outside the last forecast; reconcile reservations and derive future stages from the actual preparation plan. Filters and separate dated cards for one-day studio events remain future UI ideas. See [the compact calendar design](ui-design.md#retained-studio-wide-calendar-and-compact-bars-2026-09-15).

### Administration detail-dialog removal — prototype (2026-09-15)

The [Administration table revision](ui-design.md#administration-work-stays-on-the-table--prototype-2026-09-15) removes duplicate recovery/construction inspectors and their entry buttons. The recovery dialog's Arrange paid leave and Advance 7 days demonstration handlers are removed with that obsolete surface; the existing sample leave remains visible on the table. This does not remove or alter the live game's leave mechanics. Future interactive care decisions should be designed contextually on the employee or project card rather than restoring a duplicate progress popup.
