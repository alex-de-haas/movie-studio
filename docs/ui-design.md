# UI/HUD Design Document (Draft)

## Long-term presentation direction: a full-screen game (2026-09-11)

Treat Movie Studio as a game occupying a bounded rectangular viewport, not as a long scrolling website. A horizontal game window is the working design direction; no exact aspect ratio, minimum resolution or device matrix is approved yet. The current web application is a proof of concept that should remain practical to package and distribute to external playtesters. Possible future destinations include a mobile application and a desktop/Steam release. These are intended options, not committed delivery platforms.

Use this direction when preparing future screens:

- Compose the HUD, workspace and main actions within the available window, including its height. Avoid making essential controls depend on scrolling the whole page.
- Prefer local scrolling for card collections, inspectors, lists and long articles. Scrolling is allowed where it serves the content; a blanket ban on scrollbars is not intended.
- Keep navigation and the current workflow's primary actions reachable. Use steps, tabs, panels and progressive disclosure when a screen would otherwise become a long page.
- Preserve readable text and usable cards across the eventual supported window shapes instead of merely shrinking the complete desktop layout. Future touch interaction must not depend exclusively on hover.
- Reuse the game's assets and visual language so packaged builds feel like the same game, rather than a website inside a wrapper.

**Scope clarification:** this is guidance for subsequent design decisions, not authorization to refactor every current screen, add mobile layouts, change the existing 1200px desktop minimum or package a release now. The earlier desktop-only implementation scope remains in effect for this iteration; it is not a permanent exclusion of mobile distribution.

**Technology remains open:** React/HTML is the current prototype implementation, not a mandated final renderer. The user questions whether it will remain appropriate as the game develops; no replacement engine, Canvas migration, native wrapper or distribution stack has been selected. Retain the existing principle that simulation, campaign state and persistence are separate from rendering. Future packaging should support convenient distribution for feedback, but neither a framework rewrite nor an engine investigation is requested now.

TODO for a future packaging/design brief: agree supported devices and orientations, viewport/aspect-ratio range, touch/controller expectations, and the first tester distribution target. Resolve packaging and runtime dependencies at that point rather than treating these possibilities as current implementation requirements.


## Story tag catalog cards (2026-09-10)

The tag editor at `/editor/tags` now presents the entire existing campaign catalog as illustrated cards following the saved full-art story study. Each face has a narrative-type symbol and name at the top, an illustration spanning the card width, a lower caption with the tag name and description, a three-pip complexity scale with its numeric value, and scene-location/minimum-age requirements. Long captions are shortened only on the face; inspection shows the full stored text. Existing seven illustrations are reused by narrative type for tags without bespoke art, including newly authored cards. No portrait generation or artwork schema changes are included.

The earlier type-colored frame rule is superseded by the user's approved independent tag rarity field. Frames now follow the same Common slate, Rare blue, Epic violet and Legendary gold palette as personnel cards. Narrative type remains visible in the heading and symbol. Modifier operations still identify a card as a Modifier for presentation and filtering, while its stored tag type remains unchanged. Complexity is read through the existing domain helper, including type defaults, rather than inferred from the artwork or frame.

The tag editor offers four labeled rarity buttons with keyboard support and a selected state ([editor reference](design/tag-rarity-editor.png)). New cards start at Common. The inspector names the grade, the frame tooltip exposes it, and the catalog includes a rarity filter alongside type and complexity. Editing rarity alone preserves the full existing tag mechanics and attached scene template, including older fields/defaults that the full form would otherwise normalize. The JSON editors retain valid grades and reject unknown ones. Missing grades in existing campaign/library catalogs are backfilled and saved once; explicit grades are preserved. See [initial distribution and persistence rules](game-design.md#story-card-rarity-2026-09-10).

The catalog adds search by name, description or code, type and complexity filters, visible result counts and a resettable empty state. Clicking a card opens a large card inspector with the full description, actual complexity, minimum rating, scene location, influence areas, cast counts/ranges/gender, attached scene, modifier operations and authored base impact parameters. A separate pencil button opens the existing tag editor directly; the inspector also offers Edit story card. Creating, cancelling and saving keep the existing validation and campaign persistence. The editor dialog scrolls within the viewport. No deletion action or gameplay mechanic is added.

The same full-art component is used in the writing department's existing catalog popup and connected workshop/film card views. Existing department filtering, card notes and placement actions are preserved. The original HTML study remains available for comparison. Runtime references: [catalog](design/tag-catalog-runtime.png) and [modifier inspection](design/tag-card-details-runtime.png).

## Personnel card presentation and hover particles (2026-09-10)

The approved HTML experiment now also appears on runtime full-art personnel cards: silver-gray particles for Common, blue for Rare, violet for Epic and gold for Legendary. Particles move outward from the frame on hover or keyboard focus; their density increases with rarity. The static frame remains the rarity indicator at rest. The saved [HTML study](design/card-hover-particles.md) retains its comparison toggle for further tuning.

All full-art personnel cards share the prototype's caption hierarchy: a condensed, emphasized name with the current age alongside it, profession underneath, then level and daily salary with larger numeric values. Age remains visible on compact cards and has a years-old accessible label. Full-size cards retain gender and trait names; empty trait space keeps the caption rows aligned across the bank. Trait strength is not printed as a rarity word.

One pointer-transparent canvas serves the bank, staffing hands, assigned cards, hiring and the shared inspector. It does not change click targets, assignment or inspection controls. Motion pauses during dragging, scrolling, hidden/blurred windows and the system's reduced-motion preference; the render loop stops after hover fades. Opening a dialog clears particles from the obscured card. This is presentation only; character data, salaries, progression and authored rarity do not change.

## Personnel card rarity (2026-09-10)

The runtime now uses the approved prototype frames: Common slate `#657581`, Rare blue `#357ca8`, Epic violet `#865ca5`, Legendary gold `#b28a37`. Full-art personnel cards keep their 4 px plain frame, with no new face badges or seals. The hover-only particle treatment is described above. Compact cards, assigned people, the bank, hiring, legacy personnel summaries and the shared inspector read the same campaign grade. Rarity is named in the inspector and the frame tooltip; trait names and effect strength remain separate.

The employee editor offers four labeled, color-framed buttons for Card rarity, with a selected state and keyboard operation. Editing or creating a person stores this field independently of their skill level; cancel leaves it unchanged. New cards start at Common unless the author chooses another grade. Missing fields in older campaigns and the library receive a one-time level-based default: below 4 Common, 4–below 7 Rare, 7–below 9 Epic, 9 and above Legendary. Previously assigned grades are preserved, including during import and future progression. See [persistence and gameplay scope](game-design.md#personnel-card-rarity-2026-09-10).

References: [colored bank frames](design/personnel-rarity-bank.png), [rarity editor](design/personnel-rarity-editor.png).

## Employee bank card actions (2026-09-10)

The employee bank replaces its ellipsis dropdown with two persistent, compact icon buttons on the portrait: pencil for editing and trash for deletion. These are siblings of the inspection button, with accessible names, tooltips and keyboard focus. The roster keeps inspection only. Deletion opens a card preview with Keep card and Delete card; protected cards explain the reference that prevents deletion. Cancel returns focus to the trash icon; successful removal returns it to the gallery heading and announces the result. Removal is saved in the current campaign, not the bundled starting catalog.

Full-art cards and the shared inspector show trait names without literal bronze/silver/gold suffixes. Existing tooltips and inspector descriptions still expose the actual effect. Stored tiers and gameplay formulas are unchanged. Trait definitions currently live in `src/domain/employeeTraits.ts`; starting assignments live in `src/domain/data/employee-market.json`, and campaign assignments are saved with employee records. The current employee form preserves existing traits but does not expose a trait editor. A dedicated trait editor is future work, not part of this revision.

Reference: [bank icon actions](design/employee-bank-actions-runtime.png).

## Screenplay creation wizard (2026-09-10)

The department's existing creation form is now a three-step, full-width workspace below the shared HUD. The wizard fills the remaining viewport using the measured HUD height. Its compact title and step strip stay at the top, and its edge-to-edge action bar stays flush with the bottom of the window. Only the working area and right-hand card deck scroll, independently; neither can cover the footer. Step changes reset both inner scroll positions and focus the new step heading. The derived age rating appears in the story sidebar on steps two and three, with the same live value calculated from the selected cards. It is absent from step one; navigating back preserves the composition and rating. This supersedes the earlier placement beside the initial story details. Closing the wizard restores normal page scrolling, and shared inspectors and pickers remain above the wizard. It removes the nested outer card frames and keeps the studio navigation visible. Step one provides title suggestion, genre and a screenwriter card slot beside a searchable hand of free department writers. Dragging or clicking a writer selects the actual future author; View card opens the common inspector without assignment. Selected and busy writers leave the available hand. Clearing returns the selected card; hiring remains accessible. Selected writers retain the shared card typography at every workspace width: level and salary scale with the card and stay within its frame. The large vacancy plus style applies only to an empty writer slot.

Step two presents five compact base slots in one row: protagonist, antagonist, setting, core conflict and finale. Empty slots use decorated teal card backs; selected slots use the shared illustrated StoryCard with rarity frames, complexity and location/rating cues. Compact faces omit the long synopsis; it remains available in the picker. Protagonist and antagonist retain optional modifier controls beneath their own slots, disabled until the corresponding character is selected; selected modifiers also use illustrated cards. Three act hands below hold additional cards and scroll horizontally within their own panels.

Clicking a slot or selected card opens the existing selector as a searchable card gallery. Clicking a candidate now turns it over in place; **Choose card** on its reverse applies the selection. The obsolete expandable Card details links are removed. The reverse holds the full description, type/rarity, cast requirements, scene location, minimum age and influence areas. Long content scrolls inside the card while the choose action stays fixed at the bottom. The face omits the synopsis and displays writing complexity, required cast count and scene-location pictograms, plus minimum age when defined. Tooltips and accessible text identify these indicators. Leaving the card with the pointer or keyboard focus returns it to its face; Escape returns it without closing the selector. Opening focuses the scrollable details region; hidden-face controls are excluded from tab order. Reduced-motion preferences disable the turn. This supersedes the immediate-selection/expandable-details behavior (2026-09-11). Existing genre/type filtering, modifier targeting, optional-category switching and clear/remove actions are retained. The modal keeps its heading, search and clearing actions outside the vertically scrolling gallery. The shared StorySelectionCard implements this reading-and-selection interaction for all tag categories in the picker. This replaces the earlier text-box composition layout (2026-09-11).

Step two retains all existing required-core, role-modifier, optional-act, removal and tag-picker operations. Auto-select tags uses the chosen author's level and the genre, replacing the current composition; it no longer silently picks another writer. Step three displays writer-adjusted potential/artistic estimates, author-specific duration, the commission cost, cast/scene requirements and the retained detailed diagnostics as a prototype forecast. Age rating remains derived from tags, not a separately editable target.

Previous/next and step buttons retain in-memory input and tag choices. Forward steps require title/available author and a complete story core; final creation retains the canonical narrative, manager and affordability validation. Inspecting, drafting, moving between steps and cancellation do not commission a film or charge funds. New-draft inputs remain local form state. Explicitly resumed legacy Writing Room drafts retain their existing persisted format and save edits while open; see the retired-screen compatibility note below. See [layout and captures](design/script-creation-wizard.md).


## Shared personnel inspector (2026-09-10)

All current personnel card surfaces use the same campaign-scoped inspector: a large full-art portrait beside profession description, current employment/department, age and birth date, salary, authored contract term, experience, traits and project links. Draft casting is labeled as a preparation draft, not a reservation. The dialog reads the current campaign record by ID; it does not invent a biography or a new availability rule. Missing records have an explicit empty state.

Roster and employee-bank cards open the inspector directly; the bank retains direct Edit in its card menu and Edit employee inside the inspector. The writing hand opens details on click when no assignment slot is selected. Assignment surfaces (writing, preparation, post-production and hiring) provide a separate View card button beside the primary card button. It never assigns or hires. Dragging suppresses the writing hand’s inspection click. Keyboard inspection, Escape and focus return are supported; closing details over a picker leaves the picker and selection intact. Manager header cards and legacy personnel summaries also open this inspector.

Context actions use existing store operations only: dismiss an employed manager, writer or post-production specialist; edit from the employee bank; follow a project or open personnel management. Other professions and external employees do not gain unsupported dismissal operations. No collection, salary, employment or save-schema rules change. The provider resets on campaign changes; inspection itself is not saved. This supersedes the writing-only and roster-only inspector layouts. See [personnel inspector design](design/personnel-inspector.md).

## Writing department card table (2026-09-10)

Follow-up revision: remove the tab strip entirely. The manuscript table is always the department's main view, with compact manuscript/author pairs. Archive and Story cards are ordinary icon-and-count buttons grouped with the header actions; each opens its existing popup. There is no separate Writers page: the side hand lists all studio writers, and clicking a card outside assignment mode opens the writer's portrait, traits, age, rate, experience, current assignment and dismissal action. Hiring stays in the side panel. Archive contents and their read/prepare/sell actions are unchanged; archived screenplays are not reclassified as unwritten drafts.


The writing department now opens on a manuscript table with full-art writer cards in a sticky side deck. Assign a writer by dragging, or by selecting a manuscript slot and then a writer card; the existing assignment action and busy-writer checks remain authoritative. Manuscripts retain story-core labels, writing cost, progress, remaining days, details and change/unassign controls. Writer management retains experience, traits, hiring and dismissal.

Per the user's follow-up, the screenplay archive and story-tag catalog are separate card popups, with counts on their launch buttons. The archive retains completed and purchased scripts, read/prepare/sell actions and quality/cost values. The catalog provides search, type filtering, full-art demonstration cards and a selected-card requirements/modifiers inspector; campaign JSON editing remains accessible. Shared type illustrations are explicitly demonstration fallbacks, not unique authored tag art or rarity indicators.

Manager/upkeep controls live directly in the department header: an illustrated manager card replaces the building emblem, with age, contract, experience, daily upkeep and dismissal alongside it. A vacant card opens the existing hiring dialog; dismissing and hiring retains the current replacement flow. The management popup and its duplicate actions are removed. New screenplay, purchase and the saved card workshop remain reachable. The full existing rule editor is retained; no writing rules, collection rules or saved schema change. Redundant heading and unrelated stage summaries are removed from this department's opening view. See [layout, behavior map and captures](design/writing-department.md).


## Distinct building illustrations (2026-09-10)

Every one of the 11 building types currently shown by the global shelf and plan browser has a distinct illustration. Preserve the approved writing, sound-stage, prop-workshop and laboratory art; add dedicated pre-production, production-office, editing, distribution/publicity, dialogue-recording, orchestral-music and staff-retreat images. Repeated instances of a sound stage share their type's image. Full-art cards retain their existing text overlays and frames.

This supersedes the shared reference-art substitutions in the first HUD/catalog delivery. The [artwork library and saved prompts](design/building-artwork.md) document the complete mapping. No building, construction, research or campaign-save rule changes.


## Shared studio dashboard and building shelf (2026-09-10)

Implemented across studio, film, department, personnel and editor routes. A sticky petrol header has three rows: compact campaign/save controls; a useful dashboard; and an illustrated building-card shelf. It replaces the previous permanently visible left navigation and page-local HUD. Preserve the established full-art cards, serif titles, neutral frames and restrained attention accents. The measured header height controls sticky content offsets. The revised shelf contains only the five production departments and All buildings. Its cards keep the original 126px height; the full row fits at desktop widths from 1200px. Extra buildings no longer increase the shelf length. This supersedes the original one-card-per-building top row.

Dashboard interactions:

- Date opens the shared Production plan at `/desk`; the small progress track retains progress within the current day. Decrease/resume-pause/increase reuse the existing shared clock and keyboard controls.
- Budget opens the existing expense breakdown. Reputation and influence open current campaign standings, with access to film results. No new score formulas are implied.
- Employees opens `/team`, an illustrated, searchable profession-filtered roster containing only player-employed records. Card inspection uses the shared personnel dialog with current projects and supported contextual operations. The same staff-management screen is available through `/employees`; the editable bank remains a separate function.
- An icon-only Films control opens the shared Production plan at `/desk` without a film count. The separate Decisions metric is removed; pending decisions remain in the production plan, department attention markers and existing authoritative decision dialogs.
- Studio menu opens the old management/project/editor links in a dialog, including reset. Campaign switching, save status, retry/recovery and import/export retain their existing behavior.

Building interactions:

- Five wider department cards follow the fixed order: writing, pre-production, production, post-production and distribution. Each has a full background illustration with its left third clear, a separate department link, up to three clickable film rows, and a full-list button. Writing jobs appear before ready manuscripts. Film names, current-stage percentages and status icons stay visible; long names expose their full text through the accessible label and tooltip. The list button shows the additional count when more than three projects exist and opens `/desk?stage=<department>` with the shared overview filtered to that stage. The overview retains links to each film and department. Empty departments show an explicit empty state. Counts exclude archived films and group by actual stage, so a saved preparation draft does not silently move a ready screenplay into pre-production. Active-department frames and attention markers remain.
- Writing percentages use remaining/total writing days; ready and purchased scripts say Ready for preparation. Other stages use their existing progress. Status text distinguishes missing managers/writers, blockers, pending decisions, global time pause, release scheduling and finished release periods. Rounded percentages alone do not mark an unfinished stage complete. These are presentation rules, not new simulation or progression logic.
- All buildings opens a full-art collection with one card per owned department and one sound stage complex card, showing its capacity and shared quality. Department cards open their work screens. The complex opens a compact list of its shooting stages; each row opens a forecast inspector with film, scene and estimated start/end dates. Legacy allocations and saved drafts remain labeled estimates. Closing the stage inspector returns to the complex; Back to all buildings returns to the owned collection.
- New building in the top shelf, immediately after All buildings, opens the existing card-based construction-plan browser, with a return link to the owned collection. Select a plan to see its purpose and unique-building status. All unowned definitions are offered without era or research gates; owned departments and the owned sound stage complex are omitted. Construction is explicitly unavailable in this slice. Workshop, laboratory, recording, music and wellbeing previews have distinct type illustrations; they are not new operating buildings.

TODO: approved prices and build durations; real owned building instances; current research eligibility; cancellation/upgrades; artwork for any future building types. Future acquisition must prevent duplicate owned or queued buildings. Shooting stage expansion belongs inside the unique complex. Era and research gates are future work; they do not filter the current catalog. Existing standalone design demos remain available unchanged. References: [production-stage HUD](design/production-pipeline-hud.png), [all buildings](design/all-buildings-runtime.png), [unified production plan](design/unified-production-plan.png), [construction-plan browser](design/building-catalog-runtime.png), [stage forecast inspector](design/stage-inspector-runtime.png).


## Scene location cards and calendars (2026-09-10)

Implemented on `/game/preprod`: the existing full-art personnel deck gains People and Locations modes. The Locations deck shows every current sound stage as a separate card plus an outdoor card, reusing approved photographic illustrations and neutral frames. Current stages share their complex's quality. Scene slots show source tags, location restrictions, estimated shooting days and inclusive date intervals. New plans start with empty card silhouettes. The shooting sequence uses a compact auto-filling grid of 160–190px-wide scene entries, smaller than cast cards. Empty and assigned location cards retain matching 2:3 proportions and never expand to fill a wide column. Scene titles, source restrictions, ordering controls, shooting days, dates and conflict messages remain visible beside each assignment; the side deck keeps its existing card size.

Click a scene then a compatible card, or drag a card directly into its slot. Keyboard buttons provide the same assignment and ordering actions. Numbered scenes can move earlier/later without changing screenplay acts. Remove card clears a slot; Refresh regenerates the entire scene plan and empties its slots. Existing type-only plans remain visible and usable until edited. These choices persist per film/campaign.

The side deck checks the selected scene's dates. Incompatible cards show their reason; overlapping stages name the other film and its dates, including draft/legacy-estimate labels. Drops revalidate against their actual destination. Reordering may expose conflicts inline, and Start stays blocked until invalid or empty assignments are resolved. The overall window explicitly assumes uninterrupted progress and is a forecast rather than a booking guarantee.

Future resource calendars: selecting an actor or stage card should open its film/scene commitments, free windows and planned/actual dates, with links back to projects. A shared timeline should explain the consequences of delayed scenes before accepting a revised schedule. These calendars, per-scene actor attendance and event-driven rescheduling are documented only. See [scope and decisions](scene-location-planning.md), [runtime plan reference](design/scene-location-plan-runtime.png) and [conflict example](design/scene-location-conflict-runtime.png).

## Personnel periods and career editions (2026-09-10)

Default card presentation uses an authored portrait of the person during the card's appearance period, alongside the person's current campaign age. A discovered card remains visible in the collection outside its appearance window; this must not imply current availability for hire. Exact offer-expiry behavior is still open.

Optional UI proposal if career editions are adopted: group collectible editions under a single person's collection page, with separate period, discovery status and baseline details; keep one employee card in the active roster with current skills, effects and contracts. Make edition baseline versus current campaign values explicit. A prepared age-image variant is not automatically a collectible edition or gameplay upgrade. Do not show a second hire action for an already employed person under another edition. These screens and rules are proposed only; see [scope and decisions](personnel-career-editions.md).


## Distinct fixed personnel faces (2026-09-10)

The user clarified that the goal is more different people, with occasional shared demo portraits, rather than age variants of one character. Portraits are now curated by employee ID for the current catalog, considering initial age, gender and profession where matching artwork exists. A birthday, name change, profession change or reload does not replace the face. This supersedes the initial ID/gender-only distribution and the interrupted proposal to switch faces at age thresholds; that proposal was not shipped.

The expanded set contains 19 fictional portraits: 16 assigned across the 38 existing employees, with at most three records sharing a face, plus three older portraits retained as unassigned art references. Older faces are not forced onto the younger current cast. New editor records retain a deterministic gender-compatible demo fallback; choosing individual artwork and occupational presets remains future editor work. These are approximate demo casting choices, not exact biometric age matching or canonical character identities.

For future artwork authoring, use an occupation-specific environment inside the common painted card style: manuscripts/typewriter for writers, a motion-picture camera for operators, rehearsal/blocking plans for directors, dressing rooms for actors, a production office for managers/producers, piano/music stands for composers and editing equipment for editors. The profession context must not add gameplay traits or modify the card's data. See [portrait inventory and prompts](design/personnel-portraits.md).

## Illustrated personnel deck and employee gallery (2026-09-10)

Preparation's available-person deck and enlarged picker exclude every person already assigned in the current film draft: producer, director, cinematographer and all cast slots. This also excludes the current occupant while replacing a slot. Clearing or replacing a selection returns that person to the candidate pool, subject to the existing profession, gender and search filters. Counts reflect only visible unassigned candidates. Assignments remain visible on the table and restore the same filtering after reload; no availability rules for other films or scheduling mechanics change.


User-approved revision: reusable demo portraits now replace the earlier text-only fallback in preparation and the employee bank. This supersedes the prior prohibition on borrowing a demo face for an employee without authored art. The six fictional portraits are explicitly demonstration artwork, assigned consistently by employee ID and gender; names, age, roles, traits, salary and level still come from the active database. No rarity is inferred from skill level. Authored individual artwork remains future editor work.

Use the established ink, petrol, paper and slate palette, Georgia card names, full-bleed 2:3 illustrations, a restrained slate frame and a dark caption fade. Preparation becomes a casting table: crew and story-required cast slots occupy the main field, while a sticky side deck holds available cards with profession filters and search. Drag a card onto a compatible slot, or select the slot and click a candidate. Invalid drops explain the profession, gender or duplicate-cast constraint without altering the saved draft. Existing hiring, management, scene planning, summary, clearing and launch validation remain available.

The employee bank opens with the entire current campaign catalog, including contracted and free employees. Search and role filters are optional and show visible/total counts. Every card retains editing, with the original create/edit forms and persistence. Six demo faces may repeat; they do not create or remove employee records. This is a desktop HTML/card presentation change, with no new gameplay rules or runtime AI dependency.

Artwork and exact generation prompts: [personnel portrait set](design/personnel-portraits.md).

## Saved preparation board (2026-09-10)

Design plan: retain ink-blue `#243d52`, petrol `#355b58`, teal `#387d85`, paper `#f7f7f0` and slate `#899aa0`. Georgia titles and existing sans-serif controls match the writing room. A left-aligned production brief leads to three crew-card slots and the screenplay-required cast slots; a separate scene strip carries real location choices. A right-hand summary shows chosen team daily rates, already-spent money, studio cash, free stages and actionable validation. People without authored portraits use deliberate text cards, never another employee's face.

Keep department management, hiring, trait details, clearing/replacing choices, role/gender restrictions, all scenes and existing project actions. A leave action retains the draft, returning to a film restores its own choices, and the active preparation reopens after reload. Campaigns keep independent active selections and per-project drafts. Save failures/conflicts block Start; unresolved choices remain editable/recoverable. Successful Start commits and removes the draft; returning to the film shows the assigned team and scenes. This is the first preparation-focused implementation slice; later production/release visual migration is separate. Reference: [saved preparation board](design/preparation-board-runtime.png).


## Optional artwork-era assistance (2026-09-10)

Proposed administrator Artwork controls can include a depicted year/period and an optional era-preset suggestion, with editable clothing/environment/equipment notes. Show whether the period was authored, suggested from card/pack data or is the early-cinema fallback; allow changing or disabling automatic supplementation. Preserve the common illustration style and existing preview/accept workflow. This is an optional idea, not a required editor step or a gameplay restriction. See [artwork authoring note](editor-ai-artwork.md#optional-period-aware-prompts-2026-09-10). No UI or artwork changes are implemented.

## Events and quest authoring (2026-09-10)

The administrator editor should support standalone choice events and quests with gameplay objectives, branches and bundled content, alongside personnel and story-tag editing. Proposed quest controls include the objective/condition graph, participant/project bindings, grant milestones, roster/contract terms, supplied screenplay composition, tag dependencies and an asset browser. Distinguish an NPC portrait from a usable personnel card. Reuse author-time AI artwork generation and preview the same full-art treatment as existing cards. See [quest scope and examples](narrative-event-chains.md#events-quests-and-bundled-content-2026-09-10).

Proposed player presentation: a choice event shows situation, options and understandable immediate commitments; an active quest also shows agreed objectives, linked film/people, progress and any authored deadline. Separate received content from promised completion rewards, and display the existing new-card notification for actual first discovery with quest provenance. Later consequences may be uncertain, but their disclosure policy and retrospective explanation remain open. Editor controls, quest journal and grant notifications are documentation only in this update.

## Connected studio workflow (2026-09-09)

**Historical slice; Studio Board and Writing Room were retired on 2026-09-11 in favor of the shared production plan and department wizard.** The first runtime connection added a full-art department board, an illustrated V3 writing desk with a campaign-saved draft, and a persistent film project page. Writing opens from the department card. Commissioning leads to the same canonical project that later enters preparation; team/scene selection and detailed management reuse existing screens. Retain the existing production desk, department screens and design studies. See [scope](connected-studio-first-slice.md). Artwork missing from a catalog definition uses a clear text card; supported tags must not disappear for lacking an illustration.

## Open spatial-card direction (2026-09-09)

The user suggested retaining a map-like sense of place for building cards, while leaving the form undecided. A proposed comparison uses full-art cards over a restrained illustrated studio plan, with recognizable areas and environmental context. This revisits spatial presentation without approving the earlier schematic isometric style. The tabletop, card gallery and map remain intact. See [proposal and TODOs](design/studio-board.md#open-direction-cards-on-a-studio-map). Paths and proximity would not imply gameplay effects unless separately specified.

## Research and wellbeing (2026-09-09)

The user confirmed a separate research tree unlocking additional facilities, including staff-wellbeing buildings. Proposed presentation: a dedicated Research screen with topic connections, selected-topic requirements/cost/time/reward and clear locked/available/in-progress/completed states. A completed building-plan unlock leads back to the studio board's construction picker; it does not show the facility as already built. The current one-technique strip is not the complete tree. See [mechanics and open decisions](research-and-staff-wellbeing.md).

Wellbeing facilities use the existing full-art building-card treatment. Details can show purpose, operating status, capacity, staffing and assigned rest/support once those rules are defined. Personnel details should explain relevant pressures and recovery commitments, including time unavailable for production. Event choices explain required facilities or unavailable capacity. These are documented UI proposals; no new screen, navigation item or wellbeing controls are implemented in this update.

## Studio card board (2026-09-09)

The [overall studio study](design/studio-board.html) arranges full-art building cards and empty card positions on a tabletop beside a selected-facility inspector. Empty positions open a plan picker; a selected plan previews its card before paid confirmation. Construction progress, operating levels and expansion remain readable on the board. Budget, upkeep, calendar and the lab/workshop research example stay visible in the overall screen. Original gallery/map pages remain in the shared menu. See [scope and design](design/studio-board.md); display positions do not establish a permanent building cap or geography.

## Shared demo navigation (2026-09-09)

All six standalone design studies now use one shared MovieStudio identity strip and navigation row, with consistent labels/order and current-page styling. Destinations are Production bureau, Personnel cards, Story cards, Writing room, Facility cards and Studio grounds. Within-study controls and the individual visual compositions remain intact. Full artwork / Printed frame selection carries through menu transitions, including intermediate pages. Demo gameplay state retains its existing reset behavior; no campaign navigation or persistence is changed. See [presentation and verification](design/shared-study-navigation.md).

## Narrative event chains (2026-09-09)

The proposed [branching stories](narrative-event-chains.md) use the event inbox to open an illustrated episode with its title, involved personnel, situation and available choices. Use full-art imagery with readable text treatment consistent with the card studies; long descriptions and decision controls can sit beside the illustration. Card presentation does not imply collectible event ownership or rarity. This is a documented UI proposal, not a new demo.

Show immediate costs and requirements, explain unavailable choices and provide an authored fallback when none qualify. Urgent decisions retain the existing automatic pause policy; continuation timing, deadlines and nonurgent behavior still require decisions. A story journal shows encountered episodes, decisions and consequences, without exposing unseen branches. Reload must restore the same pending choice, and repeated clicks must not apply it twice.

The separate administrator HTML/React editor gains a chain graph and a node inspector for participants, triggers, text, choices, effects, continuations and artwork. Offer test-context traversal and validation before publishing. Per-node Generate artwork and Upload actions use the shared style, participant references and candidate/accepted-image workflow. These authoring controls remain distinct from the player's choices and journal.

## Buildings as cards (2026-09-09)

The user prefers exploring a card-based building interface because the isometric campus's schematic rendering does not match the realistic painted personnel/story cards. This is a direction to compare, not final approval to discard the map. The [new comparison](design/building-card-study.html) uses full-art interiors for writing, production, props and optical research. All four cards use the same neutral 4px frame; current level and planned/under-construction/operational status are separate text. No building rarity is inferred.

Select a facility card to inspect benefits, cost, lead time, contractor or an upgrade. Filters show all facilities, operating departments or unbuilt plans. Calendar, budget and upkeep remain visible; a research strip links the completed laboratory and workshop. No land/plot selection is shown. The original campus remains available through Map comparison. See [scope, assets and remaining decisions](design/building-card-study.md).

## Studio grounds study (2026-09-09)

The [desktop campus prototype](design/studio-lot.html) presents selectable isometric buildings on a planted studio lot. A single Canvas draws the campus, sound stages, bungalow, workshop, laboratory, service roads and gate. Accessible HTML property buttons mirror map selection. A property inspector shows current/next capability, a scrollable building catalog, contractor, price, lead time and upkeep. An unbuilt selection previews a translucent building footprint; ordered construction replaces it with a site and remaining days.

A planning-budget strip and explicit Advance one week control make construction/upgrade progress reviewable. Upkeep accrues by operational day and is charged every thirty preview days. Research requires both an operational laboratory and prop workshop, then reveals a proposed production-technique card with a discovery notification. Reset restores the initial campus. Publicity, recording, scoring, casting and service facilities are available in the illustrative catalog. Some facilities are already built and can be upgraded. F toggles fullscreen; mobile is out of scope.

[Design notes and boundaries](design/studio-lot.md) distinguish this visual experiment from the complete campaign building system. Hiring, production effects, AI, collection persistence and Hosty integration are not connected. Workforce and department screens must remain reachable when this map is integrated; the map is not their replacement.

## Wider rarity frames (2026-09-09)

The user requested slightly stronger rarity borders, up to twice the previous width. Personnel full-art frames now use 6 instead of 3 logical pixels with the stroke inset to avoid clipping. The printed personnel frame band uses a 10 instead of 5 pixel inset; workshop rarity borders use 4 instead of 2 CSS pixels. Card dimensions, grade colors and interactions are retained. The story-card study’s narrative-role outline stays unchanged because it does not indicate rarity.

## Interactive writing room (2026-09-09)

The [workshop](design/screenplay-workshop.html) is a desktop HTML interaction study, next to the existing card studies. Its board shows four full-art core cards, a modifier attachment directly below the protagonist and three act lanes. Each act holds up to two optional beats. The illustrated library and a keyboard-accessible card dialog support inspection, placement, moving and removal. Rarity uses only a plain colored border; role labels are independent. Removing a protagonist returns its modifier to the library.

The writing brief shows a selected writer, experimental time/fee estimates and qualitative notes. The title is editable presentation, without free-form plot instructions. Commissioning freezes the draft during a 4.5-second accelerated preview; completion opens a manuscript with a clearly labeled template synopsis and a numerical craft breakdown. The player can return to the desk, revise and write again. Esc closes dialogs; F toggles fullscreen outside text/select inputs. Reset restores the initial premise, and reload starts fresh.

[Design notes](design/screenplay-workshop.md) record palette, type, layout, declared conflicts and scope. This is a separate prototype, not the final 2D rendering implementation, a Hosty editor or an AI-generated screenplay service. The preceding documentation-only statements below describe earlier proposals; their campaign integrations remain unimplemented.

## Generated film titles and posters (2026-09-09)

The user proposed title suggestions and at least one poster based on the generated screenplay, with actors selected later. See [film identity](scriptwriting-evaluation-and-ai.md#film-titles-and-posters-2026-09-09). The withdrawn custom plot-description field is excluded.

Recommended presentation: allow a manual title or a story-grounded suggestion; show the screenplay and accepted poster together in project details and retain them in the film archive. Typeset the current title/credits over the generated illustration; uncast projects have no invented cast credits. One poster is the initial scope, variants optional later. Pending/failed generation uses a neutral fallback and a clear retry state while the project remains usable. Renaming updates typography; a rewritten story requires poster-version handling. Poster aesthetics do not themselves improve game scores. Exact timing and controls remain open; no UI or demo changes are implemented here.

## Screenplay evaluation and reading proposal (2026-09-09)

Under discussion: the user proposed withholding final numeric screenplay results until writing completes, and possibly generating readable scripts with AI. See [evaluation alternatives](scriptwriting-evaluation-and-ai.md). Current immediate forecasts are unchanged.

Recommended flow: assembly shows premise, constraints, cost/time and qualitative structural guidance; completion reveals scores with specific reasons. A Read screenplay action can open the retained synopsis, act outline and generated scenes. Separate the engine's evaluation from any AI editorial commentary. Expose writing progress and prose-generation progress as distinct states; if optional generation is unavailable, explain that the completed mechanical result remains usable and allow retrying text generation. Exact hints, expertise-dependent feedback, text length and result visibility require a design decision. No reader or generation UI has been implemented.

## Personnel baseline and campaign state (2026-09-09)

The user confirmed a reusable personnel baseline with campaign-specific development and acquired effects; see [personnel development](personnel-campaign-development.md). Proposed presentation: the collection describes initial card properties; a campaign's roster/assignment face shows current level, compensation and relevant effects. Details distinguish initial traits from acquired ones and explain changes through history, duration or recovery conditions. Grade stays separate from current level and condition.

Personnel events can use the existing event inbox and decision presentation. Show the affected person, relevant context and meaningful consequences of each choice. An event-card treatment is optional and unresolved; it does not imply a collectible event inventory. This is documentation only; the interactive art studies and runtime screens are unchanged.

## Full-width artwork comparison (2026-09-09)

The user requested an alternative example with artwork spanning the card width and readable text over subtle shading. Both [personnel](design/collectible-card-study.html) and [story](design/story-card-study.html) studies now offer Full artwork and Printed frame modes, plus a temporary artwork-only view. The proposal uses a plain rarity border and independent story-role symbols, full-width proportional imagery and live text over a bottom scrim. Existing selection, assignment, reverse and placement interactions remain available. Artwork files and gameplay semantics are unchanged. The user has now explicitly selected full artwork as the preferred direction. Keep the comparison switch in the demo. The user subsequently selected frame-only rarity: remove rarity plaques, emblems, engraving and halos. Working demo tiers are Common/slate, Rare/blue, Epic/violet and Legendary/gold; exact tier names/colors remain open. Rarity names remain accessible in details and comparison labels. Star is a separate earned campaign status, not a rarity. Story-role colors do not imply rarity. See [design plan](design/full-art-card-study.md).

## Modifier attachment interaction proposal (2026-09-09)

Review proposal only; no UI implementation or change to the currently approved display-role semantics. See the [screenplay review](scriptwriting-balance-review.md#proposed-modifier-card-model).

Select a story card, view compatible modifier cards, and attach one to that placement. Show the attachment beside its target, with the resulting benefits, requirements and writing cost/complexity. Explain incompatible targets rather than silently ignoring operations. A collection filter can expose modifiers without adding a separate mandatory acquisition screen. These interactions depend on approving attachment-instance semantics first.

## Audience fatigue feedback proposal (2026-09-09)

The user proposed that repeatedly used narrative devices become cliches, reducing audience response and possibly critical reception. The [fatigue design proposal](scriptwriting-balance-review.md#audience-fatigue-and-cliches) keeps exact rules open.

Show screenplay craft separately from an estimated freshness/risk indicator. Explain which recognizable devices repeat recent releases, which audience is affected, and whether the pattern is currently recovering. Distinguish recognizable genre conventions from heavily repeated twists. Before release, show an estimate rather than a guaranteed revenue loss or a promise of critical failure. A hard disabled-card countdown is not assumed; rare cards remain visible and usable under the proposed soft-fatigue approach.

## 0) Статус документа
- Версия: `0.2`
- Дата фиксации: `2026-02-20`
- Статус: рабочий черновик
- Связанный документ: `docs/game-design.md`

### 0.1 Hybrid 2D migration requirements (2026-09-09)

Status: first hybrid delivery implemented in version 0.2.0; broader visual conversion remains in progress.

The `/desk` route now implements the approved Production Bureau direction: horizontal film rows across five production stages and a persistent project inspector with Overview, Team and Finances tabs. Canvas draws stage tracks and selection; HTML provides text, keyboard-accessible row controls and the inspector. Full project details and department actions remain reachable. The overview no longer duplicates the compact project strip; department pages retain it. Shared light-paper/ink-blue tokens apply to the HUD, sidebar, employees, all six departments, editors and portal dialogs. Editor routes are `/editor/employees`, `/editor/tags` and `/editor/json`; departments remain `/game/:departmentId`. See [runtime operation](hosty-runtime.md).


- Preserve every currently available feature when adapting the prototype for Hosty. Visual redesign must not remove actions, editable fields, information, validation, or configuration capabilities.
- Use an original film-studio management visual identity. Solitaire is explicitly excluded as a visual reference. Keep a hybrid 2D and HTML/React interface wherever each presentation method supports the interaction. Removing React is not a requirement.
- Target desktop only for this iteration. Mobile layouts, touch-specific work and portrait breakpoints are out of scope; preserve keyboard access and usable desktop window sizes.
- Keep an independently navigable HTML/React editor page with sections for employee cards and script tags. Preserve the existing employee bank and tag editors, including their current configuration fields and related catalog tools.
- HTML/React may also remain in gameplay screens, including forms, dialogs, searchable lists, financial tables, charts, and detailed project views. Match their visual treatment to the 2D surface.
- Both presentation layers must use the same game state, commands, validation, and catalog data. Editing employee or tag definitions must affect the data used by the game, without maintaining separate copies for each renderer.
- Separate simulation timing and gameplay state from React component lifecycle and rendering. Preserve existing time controls, automatic pauses, blocking decisions, and stage progression.
- If drag-and-drop is introduced, keep click/tap alternatives and preserve the same assignment rules and validation feedback.
- Store employee definitions, script tags, their scene templates and current campaign state in Hosty's persistent application data. Browser storage is not the authoritative target. Multiple independent campaigns/save slots are an optional extension to anticipate in the data model.

Layout conflict to resolve before implementation: section 3 specifies a single sidebar with separate employee-bank and tag-catalog entries. A dedicated editor page may group those destinations under editor sections; a 2D game surface may also change department navigation. This permits a presentation change only. All existing destinations and operations must remain reachable. The detailed layout below remains the baseline until a replacement is specified and verified.

Migration acceptance:

- Before replacing screens, inventory all current user flows, actions, fields, information displays, editor operations, and persistence behavior. Map each item to its destination in the hybrid UI and a verification scenario; the inventory must cover the actual prototype as well as these documents.
- Migrate incrementally. Keep the working implementation of each flow available until its replacement provides equivalent functionality.
- Verify complete flows across scriptwriting, staffing, pre-production, production, post-production, release, finances, time controls, events, and all existing editors. Include invalid actions, blocked stages, and editing catalogs followed by using the changed data in gameplay.
- Run the existing automated tests and build, and verify the migrated interactions in the browser and Hosty. A visual demonstration alone does not establish feature parity.

Planning deliverables (2026-09-09):

- [Feature inventory](hybrid-ui-feature-inventory.md): current functionality, source evidence, target screens, migration checks, dormant code and implementation gaps.
- [Screen map](hybrid-ui-screen-map.md): primary navigation, 2D/HTML boundaries, editor sections, interaction flows and layout sketches. This proposes the replacement structure; the current UI remains implemented as described below.
- [Hosty app data and campaign saves](hosty-app-data-design.md): implemented durable catalogs/state, save/conflict behavior and independent campaigns.

Remaining work: execute the inventory’s outstanding full-game migration checks. The approved visual direction is now implemented; broader game-design features are separate work. Canvas, per-user app data, campaign ownership and save/load behavior are already implemented.

### 0.2 Revised visual direction: Production Bureau (2026-09-09)

Requirement conflict resolved by the user: the earlier Solitaire-inspired surface and mobile acceptance target are superseded. The approved and implemented direction uses a studio production board, personnel dossiers and a persistent project inspector, with paper-white work surfaces and ink-blue navigation. See the [visual specification](design/studio-bureau.md) and [interactive desktop mockup](design/studio-bureau.html). The mockup remains the original review artifact. The running application now uses this direction. Selection and inspector tabs are transient presentation state; they do not change gameplay or persisted campaign data.

### 0.3 Collectible-card presentation (2026-09-09)

The user clarified that the game is also a collectible-card game. The earlier Solitaire analogy describes the card interaction, while its visual style remains excluded. Preserve the prototype's functionality, not its schematic HTML layouts. The approved Production Bureau palette can frame the experience, but personnel collection, inspection and assignment need expressive illustrated cards with grade-specific frame/emblem treatment, meaningful art, clear state and action feedback. Card grade, personnel level and bronze/silver/gold trait strength must remain visually distinct.

Use 2D composition and responsive-to-action animation where they improve card selection, inspection and placement. Keep comparable numerical information available through details and retain existing assignment validation and keyboard/click alternatives. The production plan is the management overview, not the only central visual object. Content editing and dense financial tools remain suitable for HTML. Desktop scope is unchanged.

The [collectible-card design note](collectible-cards-and-content-packs.md) records the card anatomy, proposed content packs and open mechanics. A standalone [interactive card study](design/collectible-card-study.html) now shows Grace Holloway in four candidate grades, collection, project assignment and front/reverse inspection. See the [study specification and artwork provenance](design/collectible-card-study.md). Canvas renders portraits and frames; HTML carries text and controls. All variants retain the same source level, salary and trait. This is a review artifact with in-memory demonstration state; runtime collection screens, grade mechanics and pack interactions remain unimplemented.

### 0.4 Screenplay tags as cards (2026-09-09)

The user explicitly confirmed that screenplay tags are cards alongside personnel and approved the illustrated personnel visual language. The [interactive story-card study](design/story-card-study.html) now shows Detective, Disgraced, Blackmail and Ambiguous verdict. See [the specification](design/story-card-study.md) for source values and artwork provenance.

Use a shared print-frame/art language, with role/category words and symbols for story cards. Their face emphasizes narrative role, writing complexity and relevant restrictions; details expose targets, modifier operations, scene templates and placement rules. These category accents are not rarity tiers. Modifier remains a display role for an existing THEME/other tag with operations, not a new tag type. Detailed catalog editing remains HTML/React.

Keep protagonist/setting/finale and opposition in the story core; keep optional THEME/CONFLICT cards in act areas. A scene template's act is separate from the placement of its parent card. Preserve all current constraints, forecasts, automatic assembly and editor fields during eventual runtime integration. The visual sample intentionally omits final quality calculations and a start-writing action, and marks its missing setting. It does not write game saves.

### 0.5 Administrator editors and generated artwork (2026-09-09)

Confirmed future requirement: all personnel/card editors (directors, actors, screenwriters and other personnel), screenplay-tag editors and advanced JSON tools are administrator-only. Use Hosty's `host.admin` role as the initial mapping. Ordinary players retain gameplay use of available cards. This changes the prior editor access assumption: the current runtime does not yet enforce a separate administrator gate for content authoring.

The administrator editor should offer an Artwork section shared by both card families: upload or generate, subject description, versioned style profile, candidate preview in the actual frame, crop/focal controls, and explicit selection into the card draft. Saving the card remains separate. Frames, rarity, labels and numbers are rendered by the game, not generated into the illustration.

Use the existing Hosty AI Gateway and add image-generation support there when needed. The administrator-only authoring decision fits its current operator role restriction. Provider capability, result transport and the authenticated editor handoff still need implementation. See [AI artwork design and remaining work](editor-ai-artwork.md) and [reusable art-style instructions](design/card-art-style.md).

The user explicitly requested documentation only at this stage. No role restrictions, image-generation controls or Gateway changes have been implemented. Future authorization must cover backend catalog/asset operations as well as navigation, without blocking normal campaign saves.

### 0.6 Player collection and known contacts (2026-09-09)

Add a planned player-facing Collection tab, separate from administrator content editors. The user wants to browse cards encountered during play, especially actors, directors and screenwriters. Installing a pack must not display its complete contents as already discovered.

Show historical discovery separately from availability in the selected campaign. Proposed filters: role, pack, era and grade. Proposed states include Discovered, Before career window, Available to approach, Employed, After career window and Pack not enabled. First-encounter and employment/film-credit history are optional presentation ideas, not mechanical bonuses.

The user approved the known-contact view: previously discovered personnel have a guaranteed hiring opportunity within an eligible period in later compatible campaigns, alongside random market discoveries. Preserve hiring actions and costs; do not grant free staff. Decide undiscovered-card spoilers and screenplay-card discovery separately. See [collection design](personnel-discovery-and-collection.md). No runtime screens or permissions changed.

### 0.7 New-card discovery notification (2026-09-09)

The user requested a dedicated notification when a personnel card first appears on the market and becomes discovered. Hiring or opening the market page is not required. Repeated offers and later-campaign appearances of known contacts are not new discoveries.

Proposed presentation: an illustrated notification reading “New card discovered”, with the card name, role, grade when defined, and an Open collection action that selects the card. Use a short reveal within the approved card style and honor reduced motion. Prefer a non-blocking in-game notification; automatic pausing and OS/Hosty push notifications are not requested. Group multiple discoveries when a market refresh reveals several cards.

Persist discovery and notification identity consistently, and keep unread discoveries accessible after the transient notification closes. Reload/retry must not award the same discovery or queue a fresh notification again; an existing unread item may remain until read. Do not announce a confirmed unlock before its save succeeds. Visual timing, grouping and unread handling are implementation proposals, while the discovery notification itself is approved. No runtime behavior changed.

## 1) Назначение
- Документ фиксирует структуру и поведение интерфейса (UI/HUD) для MVP.
- Геймплейные правила и формулы описываются в `docs/game-design.md`.

## 2) HUD (MVP)
### 2.1 Постоянные метрики
- Денежный баланс.
- Репутация.
- Влияние (если механика включена в конфигурации).
- Текущая дата.
- Текущая скорость времени.

### 2.2 Поведение HUD при паузе
- На паузе все метрики должны оставаться видимыми.
- Изменение скорости времени недоступно, пока открыт блокирующий выбор события.
- При автопаузе из-за завершения этапа показывается блокирующее модальное окно результата этапа.

## 3) Основная компоновка экранов (MVP)
- `Header`: глобальные метрики, дата, контроль времени.
- Левая панель: единый список пунктов меню (отделы, `Сотрудники`, `Проекты`, `Каталог тегов`, `Банк сотрудников`) без текстовых заголовков секций.
- У пункта `Сотрудники` в секции `Студия` показывается badge с общим количеством сотрудников.
- `Timeline` (верхняя или нижняя лента): активные проекты на всех этапах, включая `script`.
- Центральная область: контент выбранного раздела.
- Модальные окна: точечные действия (пример: найм сотрудника).
- Для всех модальных окон высота ограничивается viewport (`max-height`), при переполнении контента включается вертикальный скролл внутри окна.
- Диалог `Расходы студии` показывает единую таблицу:
  - строки по отделам + операционные расходы проектов + итог;
  - колонки `Обслуживание` и `Содержание персонала` в шапке отображаются иконками (`Wrench`, `Users`) вместо текстовых подписей.
- На страницах отделов в верхнем блоке KPI параметр `Эффективность` не отображается; показывается карточка менеджера и `Обслуживание/день`.
- Для интерфейсов выбора сущностей (сотрудники, теги, слоты ролей) приоритетный паттерн: карточки-селекторы + отдельный диалог выбора, а не dropdown.
- В диалогах выбора сценариста, монтажёра и композитора назначение выполняется кликом по карточке кандидата целиком (без отдельной кнопки `Назначить` внутри карточки).
- Используется единый компонент карточки сотрудника с настраиваемой детализацией (включение/выключение секций):
  - секция 1 (основная): имя, роль, пол, уровень;
  - секция 2 (метрики): возраст, зарплата, при необходимости прогресс XP;
  - секция 3: `Проекты: ...`;
  - секция 4: `Студия: ...`;
  - секция 5: `Модификаторы` (черты сотрудника).
- Для слотов уже выбранных сотрудников в проектных формах включается только секция 1:
  - слот сценариста в сценарии `in_progress`;
  - слот монтажёра в карточке проекта этапа `Post`;
  - слот оператора в форме запуска проекта `Pre-Production`.
- Для диалогов назначения сотрудников (`Сценарист`, `Монтажёр`, `Композитор`) используется единая карточка сотрудника с включенными секциями:
  - секция 1 (основная);
  - секция 2 (возраст и зарплата);
  - секция 5 (`Модификаторы`, если у сотрудника есть черты).
- Семантика бордера карточек-селекторов:
  - обязательное поле: сплошной бордер;
  - необязательное поле: прерывистый бордер.
- Для страницы запуска проекта (`Pre-Production`) выбор продюсера, режиссера, оператора и актеров выполняется не через dropdown:
  - в форме показываются пустые карточки-слоты;
  - клик по карточке открывает отдельный диалог выбора сотрудников для соответствующей роли;
  - в диалоге сотрудники отображаются через единый компонент карточки сотрудника;
  - в диалоге карточка кандидата показывает основную информацию, возраст, дневную ставку и секцию `Модификаторы` (если есть черты);
  - в диалоге карточки сотрудников показываются сеткой в несколько колонок (адаптивно по ширине), а не по одной в строке;
  - после выбора в слоте роли показывается компактная стандартная карточка сотрудника только с основной секцией (имя, роль, пол, уровень);
  - для актерских слотов список кандидатов фильтруется по требованиям пола роли и текущим назначениям.
  - для ролей `Продюсер`, `Режиссёр`, `Оператор` список кандидатов исключает уже занятых сотрудников по правилам занятости этапов.
- Для раздела `Pre-Production` (когда страница запуска проекта закрыта):
  - рядом с action-кнопкой отдела `Запустить проект` есть кнопка `Нанять`;
  - кнопка открывает отдельный диалог найма;
  - в диалоге сверху доступны табы: `Продюсер`, `Режиссёр`, `Оператор`, `Актёр`;
  - в каждом табе показываются кандидаты соответствующей роли только из `Банка сотрудников` без активного контракта со студией (`studioId = null`);
  - в описании диалога явно указано, что отображаются только свободные кандидаты;
  - найм выполняется кликом по карточке кандидата.
- Во всех карточках сотрудников и менеджеров отображается возраст.
- В карточке менеджера отдела рейтинг (`★ + уровень`) фиксируется в верхнем правом углу и не смещается от длины текста роли.
- Визуальный паттерн карточки сотрудника унифицирован для:
  - менеджера отдела;
  - сотрудников отделов;
  - списка `Сотрудники`;
  - экрана `Банк сотрудников`.
- Действия по сотруднику открываются через action-меню (`...`) в правом верхнем углу карточки.
- Для менеджеров используется единое название роли `Менеджер` (без привязки названия к конкретному отделу).
- На странице категории сотрудников `Менеджеры` во второй строке карточки показывается `Менеджер (Название отдела)` для текущего назначения.
- На странице категорий сотрудников (`Сценаристы`, `Продюсеры`, `Режиссёры`, `Актёры`, `Операторы`, `Композиторы`, `Монтажёр`) должность показывается без скобок, а занятость выводится отдельной нижней строкой `Проекты: ...`.
- Выбор категории сотрудников выполняется не через отдельные пункты в сайдбаре, а через табы внутри экрана `Сотрудники`.
- `birthDate` не отображается в UI и используется только внутренней логикой для обновления возраста в день рождения.
- Для вкладки сценаристов:
  - сценаристы в `Сценарном отделе` отображаются через единый компонент карточки сотрудника с включенной секцией `Модификаторы`;
  - карточка сценариста показывает уровень и прогресс опыта (`XP current / XP to next`);
  - при отображении изменений XP после завершения этапа не показывается отрицательная дельта и "откат" полосы;
  - вместо `XP было -> стало` показывается компактная подпись прироста уровня (`+0.1 ур.`) и полученного опыта в скобках (`(+N XP)`);
  - зеленая дельта XP сохраняется: при левел-апе она добивает полосу до 100% текущего уровня.
  - карточка сценариста показывает возраст.
  - в заголовке вкладки есть кнопка `Нанять нового сценариста`;
  - кнопка открывает диалог со списком доступных для найма сценаристов (карточки кандидатов);
  - найм выполняется кликом по карточке кандидата.
  - увольнение сценариста выполняется через action-меню карточки (`...` -> `Уволить`).
  - полоса прогресса отражает заполнение шкалы до следующего уровня.
  - карточка сценариста показывает черты сотрудника:
    - `Одаренный` (ускоренная прокачка XP);
    - `Медленное обучение` (замедленная прокачка XP);
    - `Визионер` (бонус к качеству сценария).
  - уровень силы черты отображается без текста, только цветовой иконкой.
  - рядом с названием черты отображается круглая цветовая иконка уровня:
    - бронза: янтарный круг;
    - серебро: светло-серый круг;
    - золото: желтый круг.
  - черты подсвечиваются по полярности:
    - positive: зеленые оттенки;
    - negative: красные оттенки;
    - neutral: нейтральные оттенки.
  - интенсивность оттенка усиливается от `Бронзы` к `Золоту`.
  - бейджи содержат tooltip с кратким описанием эффекта и числовыми значениями:
    - для XP-черты: процент ускорения/замедления обучения;
    - для черт качества: шанс улучшения качества и величина бонуса.
  - карточка сценария в работе показывает иконку сценарного отдела перед названием;
  - карточки сценариев в работе отображаются в один столбец (на всю ширину секции), в компактном горизонтальном формате;
  - выбор/замена сценариста выполняется через карточку-слот роли `Сценарист` (пустой слот `EMPTY` или карточка назначенного сотрудника), без отдельной нижней кнопки;
  - визуальный паттерн карточки сценария в работе унифицирован с карточками проектов этапов (структура, акценты warning, слот назначения).
  - `дней до завершения` для сценария в работе выводится во второй строке справа в формате `иконка + значение`;
  - слот `Сценарист` располагается ниже финансовой строки сценария и не растягивается на всю ширину карточки.
  - в карточке сценария в работе не отображаются badge жанра и возрастного рейтинга.
- Для формы создания сценария:
> CONFLICT: ранее тег `Финал` выбирался в секции optional-тегов `III акта`, а валидация требовала минимум по 1 тегу в каждом акте. Текущая версия: `Финал` вынесен в отдельную обязательную карточку required-каркаса, а пустые акты допустимы.
> CONFLICT: ранее при пустом `Антагонисте` требовался конфликтный тег именно в `II/III` акте. Текущая версия: используется отдельная required-карточка `Ключевой конфликт` (источник оппозиции: `Антагонист` или `Ключевой конфликт`).
  - рядом с полем названия доступны две кнопки: `Название` (генерация названия) и `Автоподбор тегов`;
  - в форме есть поле `Сценарист для автоподбора`:
    - можно выбрать конкретного сценариста из отдела;
    - есть режим `Автовыбор (лучший по уровню)`;
    - если выбран конкретный сценарист, после запуска сценария он автоматически ставится в слот `Сценарист` (если свободен);
  - ручной селектор рейтинга отсутствует;
  - рядом с жанром показывается поле `Рейтинг (из тегов)` с вычисленным значением;
  - рейтинг сценария вычисляется автоматически от выбранных тегов (`max(minAgeRating)` по тегам);
  - обязательные теги каркаса: `Протагонист`, `Сеттинг`, `Финал` и источник оппозиции (`Антагонист` или `Ключевой конфликт`);
  - тег `Антагонист` в блоке базовых тегов опционален;
  - в блоке базовых тегов есть отдельная карточка `Ключевой конфликт`;
  - в блоке базовых тегов есть отдельная карточка `Финал`;
  - под карточкой `Протагонист` отображается отдельная необязательная карточка-селектор `Модификатор протагониста`;
  - под карточкой `Антагонист` отображается отдельная необязательная карточка-селектор `Модификатор антагониста`;
  - для `Протагониста` и `Антагониста` карточка базового тега и карточка модификатора визуально объединены в общий контейнер (один внешний бордер);
  - в объединённом контейнере `Протагонист`/`Антагонист` заголовок роли показывается отдельной строкой сверху (в стиле заголовков актов);
  - карточка выбора базового тега внутри такого контейнера имеет сплошной бордер и в пустом состоянии показывает CTA `+ Добавить ...`;
  - карточка выбора модификатора внутри такого контейнера имеет прерывистый бордер и в пустом состоянии показывает CTA `+ Добавить модификатор`;
  - карточка модификатора антагониста неактивна, пока не выбран базовый тег антагониста;
  - выбранные модификаторы добавляются в расчет сценария как дополнительные теги (в `I` акт для протагониста и в `II` акт для антагониста);
  - блок опциональных тегов разделен на секции `I акт`, `II акт`, `III акт`;
  - пользователь добавляет и редактирует опциональные теги внутри конкретного акта;
  - в optional-секциях доступны категории `Тема` и `Конфликт`;
  - форма блокирует создание сценария, если:
    - не заполнен required-каркас (`Протагонист`, `Сеттинг`, `Финал`);
    - отсутствует источник оппозиции (`Антагонист` и `Ключевой конфликт` одновременно пустые).
  - под прогнозом показываются две оценки сценария: `КП` (кассовый потенциал) и `ХЦ` (художественная ценность), плюс срок;
  - под прогнозом отображается отдельный блок параметров качества сценария:
  - `КП/ХЦ` из текущей формулы V3 (без pairwise-синергии тегов);
  - текущий вектор метрик по выбранным тегам: `drama`, `suspense`, `humor`, `pace`, `emotion`, `surprise`;
  - для каждой метрики показывается предпочтительное значение для выбранного жанра и отклонение `Δ = текущее - жанровое`;
  - под прогнозом показывается сводка требований для съемок текущего черновика: суммарное число актеров и общее число сцен;
  - блок `MVP-профиль истории` отображается под прогнозом;
  - блок отображает сводные метрики:
    - конфликт (внешний/внутренний);
    - диалоги (раскрытие характера/движение сюжета/подтекст);
    - визуал (действие/кинематографичность);
    - интегральный балл narrative-профиля.
  - если есть риски структуры, сцены, диалогов или визуала, в блоке показываются предупреждения.
  - для параметров `Конфликт`, `Диалоги`, `Визуал` показываются краткие пояснения, что означает каждый параметр.
  - для каждого подпараметра отображается значение и tooltip с двумя частями:
    - `Что это`: короткое смысловое определение подпараметра;
    - `Влияние`: как подпараметр влияет на интегральный narrative-балл и предупреждения.
  - состав подпараметров в UI:
    - `Конфликт`: `Внешний`, `Внутренний`;
    - `Диалоги`: `Раскрытие характера`, `Движение сюжета`, `Подтекст`;
    - `Визуал`: `Действие`, `Кинематографичность`.
  - tooltip открывается по иконке справки рядом с названием подпараметра.
- Для карточек тегов (выбранные теги, выбор тега, каталог тегов, детали сценария):
  - для тегов с `modifierOps` вместо типа `Тема` показывается подпись формата `Модификатор (...)`, где в скобках указана цель модификации (роль или конкретный тег);
  - в карточке тега badge возрастного рейтинга (`minAgeRating`) показывается в общей строке служебных badge (локация/актеры) в конце списка;
  - если `minAgeRating` у тега не задан, badge рейтинга не показывается;
  - показывается пометка `Влияние`, где перечислены домены, на которые тег влияет в MVP (`Конфликт`, `Сцены`, `Диалоги`, `Визуал`, `Сюжет/структура`).
  - количество сцен от тега отдельным числовым badge не показывается;
  - требования к сцене по площадке показываются badge только с иконками (без текстовых подписей `натура`/`павильон`):
  - `натура` (`иконка натуры`);
  - `павильон` (`иконка павильона`);
  - `натура/павильон` (`иконка натуры / иконка павильона`);
  - если тег не добавляет сцену, badge площадки не показывается;
  - требования к актерским слотам показываются иконками ролей вместо буквенных сокращений;
  - рядом с количеством слотов показывается ограничение по полу: `♂`, `♀` или `♂/♀`.
- Для вкладки `Каталог тегов`:
  - в заголовке вкладки доступна кнопка `Редактор JSON`;
  - кнопка открывает диалог с редактируемым JSON каталога тегов;
  - в диалоге доступны действия:
  - `Применить` (применяет JSON и сохраняет между сессиями),
  - `Сбросить к дефолту` (возврат к базовому JSON из репозитория),
  - `Закрыть`.
- Для пункта бокового меню `Каталог тегов`:
  - пункт открывает отдельный экран редактора тегов (вне сценарного отдела);
  - в боковом меню используется иконка `Tags`;
  - экран показывает карточки тегов в том же визуальном паттерне, что и вкладка `Каталог тегов` в сценарном отделе;
  - вверху экрана есть кнопка `Добавить тег`;
  - в каждой карточке есть кнопка `Редактировать тег`.
- Для пункта бокового меню `Банк сотрудников`:
  - пункт открывает отдельный экран с карточками единого рынка труда (включая уже занятых сотрудников студий);
  - вверху экрана есть кнопка `Добавить сотрудника`;
  - редактирование выполняется через action-меню карточки (`...` -> `Редактировать`);
  - карточка показывает минимум: имя, роль, поле `Студия: ...`, пол, уровень, возраст, дневную ставку и код сотрудника.
- Для пункта бокового меню `Проекты`:
> CONFLICT: ранее в проектных карточках допускался показ `доход/прибыль` до релиза (в т.ч. как `0` до старта проката). Текущая версия: до этапа `Release` эти поля скрываются.
> CONFLICT: ранее в проектной карточке отдельной строкой показывался текст текущего/последнего этапа. Текущая версия: текст этапа скрыт, в заголовке перед названием проекта показывается только иконка этапа.
> CONFLICT: ранее в проектной карточке в правом верхнем углу показывался badge статуса (`Активный`/`Архив`). Текущая версия: badge скрыт; для архивного проекта в заголовке вместо иконки этапа показывается архивная иконка.
> CONFLICT: ранее карточки проектов в верхнем таймлайне и на экране `Проекты` имели разные шаблоны. Текущая версия: используется единый универсальный шаблон карточки проекта.
  - пункт открывает отдельный экран со всеми проектами студии;
  - экран включает активные проекты (`timeline`) и архивированные после завершения проката;
  - для карточки проекта показываются: название (с иконкой текущего этапа перед названием; для архива — архивная иконка), КП/ХЦ и финансовые итоги;
  - внутренние отступы карточки проекта на экране `Проекты` уменьшены (включая боковые отступы, компактная версия);
  - в правом верхнем углу карточки выводятся метрики `КП/ХЦ` (в формате `иконка + значение`);
  - правый верхний блок `КП/ХЦ` уплотнен по отступам и размеру текста по тому же паттерну, что в карточках проектов таймлайна;
  - после `КП/ХЦ` показывается красная иконка внимания, если проект требует действий игрока (например, есть блокирующие причины, не укомплектован постпродакшн или не настроен план проката).
  - карточка проекта визуализирует прогресс этапа заливкой фона (как в карточках проектов таймлайна).
  - для этапов до `Release` на карточке показываются только `расходы`;
  - `доход` и `прибыль` на карточке проекта показываются только для этапа `Release`.
- Для диалога добавления/редактирования тега:
  - форма содержит поля:
  - `Название тега`;
  - `Тип тега`;
  - `Сложность` (`Малая/Стандарт/Сильная` = `writeComplexity 1/2/3`);
  - `Возрастной рейтинг` (`не задан`, `G`, `PG`, `PG-13`, `R`, `NC-17`);
  - в данных каталога выбранный тип сохраняется как `tagType` (enum: `PROTAGONIST`, `ANTAGONIST`, `SETTING`, `THEME`, `CONFLICT`, `FINALE`), в UI показываются русские подписи;
  - поле `impactVector` редактируется в форме через ползунки (`drama`, `suspense`, `humor`, `pace`, `emotion`, `surprise`);
  - каждый ползунок `impactVector` работает в диапазоне `0..1` с шагом `0.05`;
  - расширенные поля V2 `power` и `modifierOps` редактируются через `Редактор JSON`;
  - `Описание`;
  - требования к актерам (количество по ролям и ограничение пола);
  - `Влияние` (домены narrative-профиля);
  - `Сцена` (`не добавляет`, `натура`, `павильон`, `натура/павильон`);
  - выбор пола для актерской роли задается двумя чекбоксами с иконками `♂` и `♀`:
  - выбран только один чекбокс: ограничение на соответствующий пол;
  - выбраны оба чекбокса: роль доступна для обоих полов;
  - действие подтверждения одно для обоих режимов: кнопка `Сохранить`.
  - актерские поля зависят от `Типа тега`:
  - при `Протагонист` показывается только поле `Актеры: протагонисты`, значение по умолчанию `1`;
  - при `Антагонист` показывается только поле `Актеры: антагонисты`, значение по умолчанию `1`;
  - при остальных типах показывается только поле `Актеры: второй план`.
  - у поля количества актеров есть режим `Диапазон`:
  - в режиме `Диапазон` вместо одного числа показываются `min` и `max`;
  - диапазон сохраняется в JSON как `castRoleRange` для соответствующей роли.
- Для диалога добавления/редактирования сотрудника в `Банке сотрудников`:
  - форма содержит поля:
  - код сотрудника;
  - имя;
  - роль (выпадающий список фиксированных значений: `Сценарист`, `Продюсер`, `Режиссёр`, `Актёр`, `Композитор`, `Оператор`, `Монтажёр`, `Менеджер`, `Звуковик`);
  - пол;
  - дата рождения;
  - ставка в день;
  - уровень редактируется слайдером `0..10` с шагом `0.1`;
  - значение уровня по умолчанию для нового кандидата: `0.0`;
  - `XP` и `нагрузка` в форме не редактируются.
  - кнопка подтверждения единая для обоих режимов: `Сохранить`.
- Для диалогов деталей:
> CONFLICT: ранее существовал отдельный диалог `Детали сценария`. Текущая версия: используется только диалог `Детализация проекта`.
  - диалог проекта используется для всех стадий, включая `script`;
  - для проектов с данными сценария в диалоге проекта показывается отдельная секция `Сценарные теги`;
  - секция содержит список использованных required/optional тегов с типом и описанием.
- Для списков сценариев и карточек проектов:
> CONFLICT: ранее карточки проектов в работе отдела имели отдельный шаблон, отличный от карточек `Timeline/Проекты`. Текущая версия: используется тот же унифицированный шаблон карточки проекта.
> CONFLICT: ранее сценарии отображались отдельными карточками/строками, отличными от проектных карточек. Текущая версия: для этапа `script` используется тот же компонент `ProjectSummaryCard`.
  - карточки проектов в блоке `Проекты в работе отдела` отображаются в один столбец (на всю доступную ширину контейнера);
  - при этом карточка проекта делается более горизонтальной и компактной по высоте;
  - карточка проекта в списке отдела кликабельна целиком и открывает модальное окно детальной карточки проекта;
  - детальная карточка проекта показывает этап и прогресс, КП/ХЦ, финансы, состав команды, план сцен и блокирующие причины;
  - в шапке детальной карточки проекта `КП/ХЦ` показываются как пары `иконка + значение` без текстовых префиксов `КП:`/`ХЦ:`;
  - состав команды в детализации проекта отображается через единый компонент карточки сотрудника в компактном режиме (основная секция: роль, имя, пол, уровень), включая сценариста исходного сценария проекта;
  - в блоке финансов детализации проекта расходы по этапам показываются строками `название этапа слева / сумма справа`;
  - в поэтапных строках финансов перед названием этапа показывается иконка соответствующего отдела/этапа;
  - расходы текущего этапа показываются строкой с названием текущего этапа;
  - после поэтапных расходов в блоке финансов отображаются итоговые строки: `Суммарные расходы`, `Доход с проката`, `Прибыль проекта`;
  - строки `Доход с проката` и `Прибыль проекта` в детализации проекта показываются только для этапа `Release`;
  - итоговые строки в блоке финансов используют те же иконки, что и карточки проектов в отделах (`расход/доход/прибыль`);
  - этапы, которые проект ещё не завершил, в поэтапной финансовой разбивке не отображаются;
  - вместо одной оценки качества отображаются две метрики уровня: `КП` и `ХЦ`;
  - в карточке проекта `КП` трактуется как коммерческий драйвер, `ХЦ` как драйвер критических оценок и сарафана.
  - в карточках проектов и элементах таймлайна отображается название сценария, из которого создан проект (вместо технического `projectId`).
  - в карточках проектов "в работе отдела" метрики `КП` и `ХЦ` отображаются стандартными иконками (`Popcorn` и `Feather`) вместо текстовых подписей.
  - для карточек проектов "в работе отдела" и карточек таймлайна иконка текущего этапа отображается перед названием проекта;
  - отдельный stage-badge с текстом этапа в правом верхнем углу не используется.
  - в карточках проектов "в работе отдела" прогресс визуализируется заливкой фона карточки по проценту выполнения;
  - для проекта на этапе `Release` до фактической даты старта проката заливка прогресса не показывается (0%);
  - отдельная полоса `Progress` внизу карточки проекта не используется.
  - в элементах таймлайна и на экране `Проекты` прогресс также визуализируется заливкой фона карточки; отдельная нижняя полоса `Progress` не используется.
  - вместо строки `Прогресс %` в карточке проекта показывается `Дней до завершения` для текущего этапа отдела.
  - для этапов до `Release` значение `дней до завершения` показывается во второй строке карточки справа, в формате `иконка + значение`;
  - явный текст блокирующих причин в карточках проектов не выводится; внимание передается warning-стилем карточки и слотами назначения.
  - в карточке проекта суммарные расходы показываются в формате `иконка + значение` без текстовой подписи (накопленные траты проекта на текущий день, включая стартовую стоимость выбранного сценария).
  - в карточках проектов верхнего `Timeline` используется та же финансовая строка, что и на экране `Проекты`: `расходы` всегда, `доход/прибыль` только для этапа `Release`;
  - для карточки сценария в верхнем `Timeline` в финансовой строке показываются текущие расходы на сценарий (`writeCost`) в формате `иконка + значение`;
  - для проекта на этапе `Release` после старта проката дополнительно показываются:
  - финансовые метрики `расход/доход/прибыль` выводятся в одну строку в формате `иконка + значение` без текстовых подписи полей;
  - до фактической даты старта проката для проекта на этапе `Release` фактический доход проката отображается как `0` (прибыль считается от этого значения);
  - для этапов до `Release` в карточке проекта строки `доход` и `прибыль` скрыты;
  - для прибыли используется directional-иконка (`↑` при плюсе, `↓` при минусе).
  - если период проката завершен, игра автоматически ставится на паузу и открывается диалог решения:
  - предварительно показывается блок результатов проката (таблица по неделям + 2 графика);
  - далее доступны только 2 действия: `Закончить прокат` (убирает проект из активного таймлайна) или `Продлить прокат` (открывает окно продления);
  - закрыть это окно без выбора действия нельзя.
  - карточка проекта в работе отдела визуально унифицируется с карточкой сценария в работе:
  - одинаковая вертикальная структура (заголовок, мета-плашки, статусная строка, срок до завершения);
  - warning-состояния и слоты назначения ролей отображаются в том же паттерне акцентов, что и в карточке сценария.
  - для постпродакшна в карточке проекта используются карточки-слоты ролей вместо кнопок:
  - карточки-слоты назначения (монтажёр/композитор; аналогично другим слотам назначения) располагаются ниже финансовой строки `расход/доход/прибыль`;
  - блок карточек выбора сотрудников не растягивается на всю ширину карточки и отображается в 2 колонках;
  - слоты ролей в постпродакшне компонуются компактно по горизонтали, без увеличения общей высоты карточки проекта;
  - пустой слот отображается как `EMPTY` карточка для выбора монтажёра/композитора;
  - при назначении отображается карточка выбранного сотрудника (имя, роль, пол, рейтинг);
  - пустой слот и слот с назначенным сотрудником имеют одинаковую высоту, чтобы сетка не "прыгала" между состояниями;
  - клик по карточке открывает диалог выбора/замены соответствующей роли.
  - `КП/ХЦ` в карточке проекта выводятся второй строкой как пары `иконка + значение`, без badge-плашек.
  - для сценариев в статусе `in_progress` рейтинги `КП/ХЦ` не отображаются ни в карточке сценария, ни в таймлайне;
  - отображение `КП/ХЦ` для сценария появляется после завершения сценария (в `ready/purchased` представлениях).
- Для запуска проекта в `Pre-Production`:
  - кнопка действия отдела: `Запустить проект`;
  - по кнопке открывается popup выбора доступного сценария;
  - после выбора сценария открывается отдельная страница запуска проекта в `Pre-Production` (не модальное окно);
  - страница включает назначение команды, распределение актеров по слотам и план сцен;
  - план сцен в MVP формируется автоматически: структурные базовые сцены + сцены от выбранных тегов сценария;
  - для каждой сцены селект площадки показывает только допустимые варианты из `allowedLocationTypes`;
  - если для сцены доступен только один тип площадки, селект блокируется для редактирования;
  - назначение команды выполняется через карточки-слоты и role-specific диалоги выбора сотрудников;
  - подтверждение `Старт` выполняет запуск проекта в препродакшн.
  - в основном экране отдела `Pre-Production` секция `Сотрудники` не отображается (фокус на проектах и запуске проекта).
- Для модального окна результатов завершения этапа:
  - показывается заголовок события (какой сценарий/проект завершил этап);
  - для проекта отображается переход этапа (`из` -> `в`) без текстового префикса `Этап`;
  - в строке перехода перед названием каждого этапа показывается его профильная иконка;
  - для проекта показывается бюджетная дельта этапа в формате `было + потрачено = стало` (без префикса `Бюджет этапа`);
  - строка бюджетной дельты отображается увеличенным шрифтом относительно обычного текста модального окна;
  - бюджетная строка не использует индикаторы направления (`↑/↓`);
  - для события завершения этапа проекта показываются изменения оценок `КП` и `ХЦ` в формате `до -> после`;
  - для события завершения сценария показываются только финальные значения `КП/ХЦ` (без `до -> после` и без стрелок изменения);
  - подписи `КП/ХЦ` отображаются стандартными иконками (`Popcorn` и `Feather`) без текстовых заголовков;
  - значения `КП/ХЦ` в этом окне показываются в формате уровня `x.y` (как в остальных карточках);
  - для перехода этапа проекта иконка и значение `до -> после` отображаются в одну строку;
  - для перехода этапа проекта направление изменения метрик визуализируется стрелкой:
  - зеленая `↑` при росте;
  - красная `↓` при снижении;
  - строка `иконка + значение` (финал для сценария или `до -> после` для этапа проекта) отображается акцентным (слегка увеличенным) размером относительно обычного вспомогательного текста в модальном окне;
  - числовая дельта в скобках рядом со значением не отображается.
  - показываются карточки сотрудников (включая профильного менеджера отдела) через единый компонент карточки сотрудника, с включенной секцией XP, если изменения были;
  - при переходе проекта из `Production` в `Post-Production` в этом же окне показываются карточки-слоты ролей:
  - стилистика слотов соответствует экрану запуска проекта (`Pre-Production`): label роли + карточка-слот;
  - пустой слот показывает CTA `Выбрать монтажёра`/`Выбрать композитора` и открывает диалог выбора;
  - после назначения слот заменяется компактной карточкой выбранного сотрудника (основная секция).
  - в карточке сотрудника XP отображается прогресс-баром с двумя маркерами: `было` и `стало`;
  - строка изменения уровня показывается только если уровень действительно изменился;
  - если изменений XP нет, показывается явное текстовое сообщение об отсутствии изменений.
  - для события завершения сценария в футере показываются 3 кнопки:
  - `Положить на полку` — закрывает окно результата;
  - `Продать сценарий` — закрывает окно результата, продает сценарий и начисляет деньги по формуле продажи сценария;
  - `Начать препродакшн` — закрывает окно результата и сразу открывает экран запуска проекта в `Pre-Production` для этого сценария.
- Для перехода проекта из `Production` в `Post-Production`:
  - проект может перейти в `Post-Production` без назначенных `монтажёра` и `композитора`;
  - при отсутствии этих ролей карточка проекта в постпродакшне показывается в warning-состоянии (красная подсветка);
  - в карточке не показывается явный текст `Не назначены монтажёр и композитор`; внимание задается warning-стилем и блокирующей причиной;
  - иконки `КП/ХЦ` в карточке постпродакшна отображаются в правом верхнем углу (в линии заголовка);
  - прогресс этапа `Post-Production` не движется, пока обе роли не назначены;
  - монтажёр и композитор не могут одновременно участвовать в двух проектах на этапе `Post-Production`;
  - в диалоге выбора показываются только свободные кандидаты соответствующей роли (или уже назначенный в текущий проект сотрудник);
  - попытка назначения занятого специалиста блокируется на уровне игровой логики.
- Для страницы `Post-Production`:
  - контент разделен на табы `Проекты в работе` и `Сотрудники`;
  - таб `Сотрудники` показывает всех нанятых в студии монтажёров и композиторов;
  - в табе `Сотрудники` есть кнопка `Нанять сотрудника постпродакшна`;
  - кнопка открывает диалог со списком доступных монтажёров/композиторов;
  - в карточке сотрудника постпродакшна есть кнопка `Уволить`;
  - отдельная action-кнопка отдела `Управлять монтажом` не используется;
  - секция сотрудников не отображается в `Production` и `Pre-Production`.
- Для страницы `Production` отдельная action-кнопка отдела `Управлять съемками` не используется.
- Для страницы `Release`:
  - в карточке проекта отображается блок планирования проката: период и статус проката;
  - секция `Сотрудники` в отделе `Release` не отображается (фокус на управлении прокатом проектов);
  - отдельная action-кнопка отдела `Планировать релизы` не используется;
  - если прокат не настроен, карточка проекта подсвечивается warning-стилем (красный бордер/фон) без явного текстового предупреждения;
  - рейтинги `КП/ХЦ` в карточке `Release` отображаются в правом верхнем углу;
  - если прокат не настроен, показывается кнопка `Настроить прокат`;
  - после настройки показывается кнопка `Результаты проката` (read-only);
  - настройка/продление открывают диалог, где задаются:
    - первичная настройка (`Настроить прокат`) разделена на 2 шага (2 окна):
    - шаг 1: выбор периода проката через упрощенный календарь недель;
    - шаг 2: настройка количества сеансов по неделям выбранного периода;
    - на шаге выбора периода используется один общий диапазонный селектор (`две ручки на одном треке`) для `Старт` и `Завершение`;
    - выбранный диапазон недель (`Старт..Завершение`) подсвечивается целиком;
    - в календаре отображаются уже запланированные релизы (как горизонтальные полосы по неделям), включая текущий редактируемый проект отдельной полосой с названием проекта;
    - для продления (`Продлить прокат`) окно сразу открывается на шаге настройки сеансов;
    - на шаге сеансов есть режим распределения: `Ручной` или `Линейный`;
    - в режиме `Ручной` количество сеансов на каждую неделю задается отдельным слайдером;
    - в режиме `Линейный` редактируются только первая и последняя недели выбранного периода;
    - промежуточные недели в `Линейном` режиме рассчитываются автоматически линейной интерполяцией;
    - авторасчет всегда ограничивается доступностью по каждой неделе (выбранные/расчетные значения не могут превысить доступный пул);
    - часть слайдера, занятая бронированиями других студий, отображается как недоступная зона;
    - выбрать можно только свободные сеансы (недоступная часть помечается как занятая рынком);
    - при продлении: длительность продления фиксирована (4 недели), настраиваются только сеансы по каждой из 4 недель;
    - на шаге настройки сеансов показывается `Area Chart` сводки:
    - нижняя шкала: недели релиза;
    - верхняя шкала: количество выбранных сеансов;
    - график обновляется синхронно при изменении недельных слайдеров;
    - в режиме продления показывается статистика релиза по всем неделям текущего плана (прошедшие/текущая/будущие):
    - в первой колонке строки недели показываются в 2 строки: сверху `Неделя N`, снизу диапазон дат этой недели;
    - для будущих недель заполняемость не показывается (значение скрыто до фактического проката);
    - заполняемость рассчитывается от модели `желающие зрители / вместимость сеансов` и убывает по неделям с коэффициентом, зависящим от качества фильма;
    - для каждой недели показываются метрики `Доход` и `Затраты`;
    - для будущих недель доход скрывается до фактического проката, затраты отображаются как плановое значение;
    - блок `Статистика релиза по неделям` оформлен как аккордеон:
    - в свернутом состоянии виден только укрупненный блок итогов: `затраты`, `доход`, `прибыль`;
    - в раскрытом состоянии дополнительно показывается недельная детализация;
    - стоимость сеансов не списывается в момент подтверждения настройки/продления;
    - списание выполняется по неделям: в день старта недели проката снимается полная стоимость сеансов этой недели;
    - итоговые значения под таблицей отражают уже учтенные на текущую дату начисления проката;
    - в режиме продления используется наложение (`overlay`) двух `Area Chart`:
    - выбранные сеансы по всем неделям релиза (включая уже прошедшие и новые недели продления);
    - фактическая посещаемость сеансов по прошедшим и текущей неделе;
    - значение посещаемости на неделе считается как `выбранные сеансы * (% заполняемости недели / 100)`;
    - рядом с графиком сеансов показывается второй график финансов по неделям:
    - серия `Доход за неделю`;
    - серия `Затраты за неделю` (текущая версия: стоимость сеансов, с заделом на добавление маркетинга).
    - оба графика вынесены в отдельную секцию-аккордеон `Графики` с возможностью свернуть/развернуть.
    - для режима продления включается авто-масштаб по оси Y (с небольшим запасом над максимумом серий), чтобы график занимал рабочую высоту.
    - сколько сеансов было выбрано в каждую неделю;
    - заполняемость сеансов по неделям.
  - при переходе проекта в `Release` без плана проката показывается отдельное окно `Старт проката`:
    - окно предлагает сразу перейти к настройке проката или отложить решение;
    - отложенное окно можно закрыть без обязательного выбора.

## 4) Центр событий (Inbox)
- Единый список игровых событий и решений.
- События с автопаузой должны фокусировать внимание игрока и требовать явного выбора.
- Для типовых решений целевое количество опций: `2-5`.
- Для бокового меню отделов:
  - `Постпродакшн` показывает красный индикатор внимания, если есть проекты этапа `Post-Production`, требующие действий игрока (например, не назначены монтажёр/композитор или есть блокирующие причины).
  - `Прокат` показывает красный индикатор внимания, если есть проекты этапа `Release`, требующие действий игрока (например, прокат не настроен, завершен период проката или есть блокирующие причины).

## 5) Explainability UI
- Для ключевых изменений метрик показывается причина:
  - риск;
  - качество;
  - сборы;
  - расходы;
  - рыночные эффекты.

## 6) TODO
- Определить полный список экранов MVP и приоритет реализации.
- Зафиксировать навигационные паттерны (горячие клавиши, уровни вложенности).
- Согласовать формат отображения аналитики рынка (графики, индексы, текстовые сводки).

## Saved visual reference library

All reusable design studies, source illustrations, exact generation prompts and review screenshots are indexed in [docs/design/README.md](design/README.md). They are stored in the repository and can be opened without the temporary preview server.

## Annual personnel appearance probability (design update, 2026-09-09)

The administrator card editor should expose the author-defined appearance period and annual probability separately from grade. Show an explicit percent-per-game-year unit and a calculated full-window discovery estimate with its assumptions. The user's example, 0.1% each year over ten independent eligible years, gives approximately 0.9955%, not a guaranteed discovery. This example is not a mandatory setting for all legendary cards.

The labor market/known-contact presentation must make already-discovered characters available as soon as their period begins, including immediately when a new campaign starts inside that period. They bypass random discovery rolls and remain subject to normal hiring rules. Screen refreshes do not trigger new probability trials. Detailed within-year timing and partial-year handling remain open; see [discovery mechanics](personnel-discovery-and-collection.md#author-defined-annual-appearance-probability). No UI implementation changed.


## Shared collectible card presentation (2026-09-10)

Personnel and screenplay story cards use the same 2:3 frame proportions. The employee bank and tag catalog share a 200px minimum grid column, 300px maximum entry width and 22px horizontal / 28px vertical gaps, so equal desktop content widths produce identical card sizes and column counts. This supersedes the story catalog's former 210px minimum and 260:426 proportions. Compact assignment decks and large inspection views retain their contextual widths.

Both card families use one shared decorative canvas for Common, Rare, Epic and Legendary hover or keyboard-focus particles, including cards inside dialog portals. The effect follows the card's stored rarity and does not intercept input. Preserve idle cleanup, reduced-motion preferences, modal occlusion, scrolling and drag suppression. This extends the existing personnel effect without changing rarity or gameplay mechanics.

## Pre-production department board (2026-09-10)

The pre-production overview follows the writing department's layout and uses the same DepartmentBoardHeader: manager portrait on the left, department title, upkeep, contract and experience alongside it, dismissal beneath, and department actions on the right. The missing-manager card opens the existing hiring flow. The redundant generic heading and cross-department project strip are omitted on this overview; the global HUD and building navigation remain available.

The green working table shows saved screenplay preparation drafts and projects already in pre-production. Paper film cards retain quality values, spending, scene counts, progress, estimated remaining preparation days and blocking reasons, with personnel portraits and links to the shared inspector. Draft cards resume the existing casting/location board; active preparation cards open existing project details. Timing uses the current simulation rate and is explicitly an estimate; paused projects show their paused state.

The pre-production table uses the full available width, with no right-hand screenplay shelf, visible department title or duplicate header chooser. The manager remains in the upper staff strip. The **Plan a new film** tile opens the screenplay chooser, including when no finished screenplays are available. The chooser lists ready/purchased screenplays without preparation drafts and supports title search; existing plans remain on the table with Continue planning. Starting or resuming planning retains existing department/action guards and saved draft behavior; it does not charge or start preparation. Crew hiring, manager dismissal/hiring and project inspection remain available. Detailed casting, location planning and simulation mechanics are unchanged.


## Studio personnel management (2026-09-10)

`/team` and `/employees` now render one studio personnel board. The HUD employee count, navigation menu and the employed character inspector's Open personnel management action all reach this board. This supersedes the separate legacy personnel category list and the read-only roster gallery. The character inspector closes on navigation; related project/assignment overlays are dismissed so the destination is usable.

Use the established department typography, paper header and green card table. Show only records employed by the player, including managers and every profession. Header facts include total staff, summed daily rates and represented professions. Search, profession and department filters have a clear reset/empty state. Each full-art card opens the shared inspector, with department/contract information and project links below. Preparation draft links remain identified as drafts; film links do not imply that the person is currently unavailable. Existing supported dismissal actions stay in the inspector. No catalog edit or card deletion actions appear on this player-management screen.

Hire crew moves from the pre-production overview and preparation management section to the roster header. Its card-based dialog retains the existing producer/director/camera/actor hiring scope and ownership/role guards. Candidate inspection is separate from hiring. Other studios' employees and existing player employees cannot be hired. The dialog shows daily rates, supports profession/name filtering, and successful hiring adds the employee to the roster and removes the candidate from the market list. Writer, manager and post-specialist hiring remain available through their existing department flows. No new hiring fees, dismissal rights or assignment rules are introduced.


## Preparation wizard (2026-09-10)

The detailed film preparation screen uses the same fixed viewport shell as screenplay creation: the shared studio HUD remains above it, a compact film title and three-step strip stay visible, and the full-width action bar stays at the bottom. The table and contextual side deck scroll within the remaining height. The department overview and manager actions remain on the department board.

1. **Team & cast:** producer, director, cinematographer and screenplay-required actors, with the existing searchable personnel hand, drag/click assignment, inspection, clearing and enlarged picker.
2. **Plan the shoot:** compact location slots, scene ordering, tag restrictions, shooting days, estimated dates and current conflicts. The right-hand deck contains sound stages and outdoor cards.
3. **Review & start:** selected team portraits, daily rates, accumulated spending, studio cash and scene counts; the estimated shooting schedule and links to individual scene slots; direct links to missing people and the team/location steps. The canonical launch validation stays visible and controls Start preparation. This starts pre-production, not shooting. Rates remain a reference rather than an invented total budget quote.

All steps are accessible even with incomplete assignments. Next and Back only navigate; they do not start preparation, charge money or change the film's saved choices. Existing per-film/campaign preparation drafts remain authoritative and retain assignments when leaving, reopening or reloading. Reopening starts at the team step; step position is transient UI state. Changes of film or campaign reset the selected step and picker. Going to a step resets internal scrolling and focuses its heading; review links focus the specific role or location slot. Starting retains existing save, availability, department and financial guards. No simulation, booking or scheduling rules change.


## Compact dashboard and department framing (2026-09-10)

The command row uses a single line of icons and values instead of stacked caption/value pairs. Calendar/date, clock controls, balance, reputation, influence and employee count retain their actions. Films remains an icon-only link without a redundant count, and Decisions no longer has its own metric. Each control has an accessible name and a short tooltip available on hover and keyboard focus; pending decisions remain accessible through the calendar and department markers. The date retains its within-day progress track. The five-stage project shelf keeps its existing height.

Writing and pre-production department boards share a frameless outer shell with one page gutter. Their actual green playing surfaces, card frames, manager placement, statuses and actions remain intact. Decorative department subtitles are removed. Writing assignment instructions move to explicit help icons next to the table and writer-deck headings; selected-target feedback, availability, costs, progress and warnings remain visible. The writer search keeps an accessible label and visible placeholder without a duplicate caption. The new-screenplay slot retains its action title and plus without promotional copy. This is a bounded density pass, not a global removal of labels or gameplay explanations.

## Unified film details (2026-09-10)

`/film/:projectId` is the single project detail view for current and archived films. Writing-table manuscripts, screenplay archive actions, department project cards, the production plan, personnel project links, the project catalog and the HUD all open this page. The legacy project-detail dialog and its separate selection state are removed. Archive popups close before navigation.

The page preserves the former dialog's information:

- Film title, genre, age rating, box-office potential and artistic value.
- Current stage, progress, remaining time, and release start/end dates and number of planned weeks. Writing uses actual remaining writing days, shared with the HUD; other production stages show an estimate from the existing simulation rate. Ready/purchased screenplays show completion. Release revenue remains zero before a scheduled release begins.
- Required story cards, optional cards grouped by act, and an additional group for legacy flat tags or modifiers not assigned to an act. Every card opens its full description, with keyboard focus returned to the originating card on close.
- Screenplay expense, completed-stage expenses, current-stage spending and the total, plus release revenue and project profit. Accounting retains the former dialog's stage-cost calculation.
- Screenwriter, producer, director, cinematographer, editor, composer and cast. Illustrated personnel cards show identity, age, gender, level and daily rate and open the shared personnel inspector. Unassigned roles, purchased-script authorship and missing employee records have explicit fallbacks; legacy staff records remain readable.
- Blocking reasons, assigned/required cast counts, scene count and current free-stage capacity.

Existing next-step actions remain: manage writing, prepare a ready screenplay, or open the current department. Archived films remain inspectable without a preparation action. Unknown project IDs show the existing unavailable-project state within the active campaign. Browsing and card inspection do not reserve personnel, change assignments, charge money or modify saved project data. No gameplay or persistence schema changes are introduced. The existing desktop shell's 1200px minimum width remains in force.

### Full-image department overview cards (2026-09-10)

The five production-stage HUD cards now use each department's artwork across the entire card instead of a narrow illustration strip beside a solid fill. A continuous green-black gradient darkens the image beneath project names, statuses and progress tracks, with a subtle text shadow for readability. The existing card size, row height and text alignment remain; artwork, department titles, individual projects and View all retain their distinct actions and keyboard focus. Foreground project controls stay above the decorative image layer.

## Personnel modifier composition and contextual risk proposal (2026-09-10)

Future editor candidate, not implemented: compose named personnel modifiers using supported behavior primitives, and configure how authored role/scene context can interact with those traits and event rules. New engine behavior cannot be authored solely through this editor. Runtime presentation of risk during assignment, causal explanations on personnel cards and incident history still requires design; no exact-probability display or automatic warning UI is committed. See [the user idea, examples and TODOs](personnel-trait-story-interactions.md).

## Voice-note interface candidates (2026-09-11)

Future authoring could bind context-specific descriptions and illustrations to a supported incident category, with variants supplied by a story tag, personnel card or content pack. A future writer reward interface could distinguish Discover a new story card from Select a known card for this campaign, restricted to the current era. These are design candidates, not new controls. Hidden versus visible creative-plateau/temporary-condition information and leave/retreat actions remain undecided. See [incident variants](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11) and [writer progression](writer-levels-and-story-card-access.md).

### Three-project department cards (2026-09-11)

The production-stage HUD now shows up to three films per department at its existing height. Each film has a single title/percentage line and a 2px progress track spanning approximately two thirds of the card width. Separate Time paused, Blocked and Ready for preparation lines are removed from the shelf. Ready states use a check icon, attention states an alert icon, and scheduled/waiting states a clock; ordinary progress/global pause does not add a status icon. The whole film button exposes its full status and blocking reasons in a hover/keyboard-focus tooltip. The full department project list and film page retain detailed status text. Readiness still follows actual state rather than a percentage rounded to 100. Additional films remain accessible through View all or the +N more action.

### Department artwork and data thirds (2026-09-11)

Layout clarification: reserve the left third of every pipeline card for visible artwork, with no department title, film text or footer over it. Place the entire data block in the right two thirds, including department heading, up to three film rows and View all. Each progress track fills this data column; its percentage and status icon sit above the track's right end rather than beyond a shortened track. The gradient remains continuous but is lighter across the illustration-only third. Existing card height, navigation and status tooltips are unchanged.


## Unified Production plan (2026-09-11)

`/desk` is the single portfolio overview. It replaces the `/projects` summary grid, the Studio calendar film-list dialog and the department project-list dialogs. The top-right Films icon, date, navigation menu, standings results link and film-page Production plan action all lead here. Old `/projects` URLs redirect with replaceState, preserving query parameters; browser Back/Forward restores stage and archive filters. The shelf retains its approved simplified appearance and does not add quality metrics.

- Keep the five-stage table and adjacent selected-film inspector. Search titles, filter by current stage, and switch between In development and Archive. `?stage=script|preprod|prod|post|release` filters the active stage; `?view=archive` shows archived films. Counts and empty states reflect the selected collection and filters. Selecting a row stays on this page; Full project details opens the established `/film/:id` screen.
- Use the same state-based progress and statuses as the shelf, including remaining writing days, ready/purchased manuscripts, missing managers/writers, blocking reasons, pending decisions and release scheduling. Missing post-production personnel remains an attention condition. Highlight attention tracks in amber; show full explanations in the inspector and Needs attention list. Keep unmatched completion-event links so removing the calendar list cannot hide pending decisions.
- The inspector retains Overview, Team and Finances. Overview includes stage status/progress, expenditure, box-office potential, artistic value, estimated remaining days, genre and age rating. Finance uses the film page's shared stage-cost and factual-revenue derivation, including net result. Team includes writer/author and assigned crew/cast. These are existing campaign values, not new mechanics or forecast formulas.
- Archived films remain inspectable, including team, costs, revenue and net result. They do not offer a department-management action. Browsing, filtering and inspecting must not mutate campaign data. Actual production decisions and building/stage inspectors are separate operations and remain available.

Visual reference: [unified production plan](design/unified-production-plan.png). Verified at 1200, 1585 and 1920px; the application's existing minimum desktop width remains unchanged.


## Retired Studio Board and Writing Room (2026-09-11)

Removed the runtime Studio Board and Writing Room screens, their workflow tabs, the Studio Board menu entry and the department's Open card workshop button. The existing new navigation owns these functions: `/desk` is the Production plan; `/game/script` is the writing department and its three-step creation wizard. `/studio` redirects to `/desk`; `/workshop` redirects to `/game/script` using history replacement. These redirects do not initialize a new writing draft. Standalone HTML design studies are unaffected.

Film dossiers retain a simple Production plan link and the current department action. The missing-film fallback returns to Production plan. Film UI now lives in its own route component; shared navigation no longer depends on the retired screens.

For a saved, unsubmitted `ui.writingDesk`, the department offers **Resume saved screenplay**. Only an explicit click loads its title, genre, author, core tags and act tags into the current wizard; merely visiting the department does not overwrite its form. Edits to a resumed draft keep using its existing campaign persistence. Final creation passes the source draft ID to the canonical idempotent creation action, marking it submitted and removing the resume action after success. Leaving/reloading before submission preserves this legacy draft. New screenplay creation remains the ordinary department workflow. Submitted legacy drafts and their film projects remain intact; no new schema or game rules are introduced.


## New game scenario selection (2026-09-11)

The studio-name control in the save rail opens a compact **Saved games** dropdown anchored to that control. It lists independent saved studios by name, scenario and game date, marks the active studio, and allows switching by campaign ID. Inactive studios retain their separate delete action and confirmation; the active studio cannot be deleted. Arrow keys, Home/End and normal button activation work within the menu; Escape, outside click or focus leaving dismiss it. A final **+ New game** entry opens a centered modal instead of an inline panel. The separate New game rail button is removed.

The **New game** modal contains the existing Developer scenario and Empty sandbox choices, a compact studio-name input and **Start game**. It retains import/export and the conditional legacy browser-catalog import. Scenario cards and the name row remain separate. Creating a studio still uses the existing independent-campaign flow, closes the modal and opens Production plan. Cancel/close returns focus to the saved-games trigger. The modal uses bounded internal scrolling and does not push the department or wizard down the page.

**Revision (2026-09-11):** remove **Use these cards for new campaigns** from this player-facing flow. No automatic catalog publishing replaces it; existing saved libraries and campaign catalogs remain intact. Sandbox is a starting scenario, with future custom settings for card packs, period, capital and starting buildings recorded in the game design. Those settings are not implemented in this UI change.

The HUD includes a tooltip-labeled book icon immediately after the project clapperboard, linking to the existing `/encyclopedia` page.

The sandbox shelf omits unbuilt department cards and shows an empty-studio message plus All buildings. The owned-building collection is empty, including zero sound stages. Opening an unbuilt department through an old/menu link displays an absence message rather than a staffed department screen. Existing staff-management and construction-preview interfaces are retained for later user review. No automated playthrough was requested for this slice.


### Building catalog entry and ownership filtering (2026-09-11)

Moved New building from the All buildings dialog to a second compact shelf control immediately to its right, with a plus icon. It opens the catalog directly. The catalog now includes all five core department definitions and filters out each unique department only when its current campaign record has `built !== false`; missing records or explicit `built: false` leave the plan visible. Thus an empty sandbox offers Writing, Pre-production, Production, Post-production and Distribution. Existing saves without the optional ownership flag retain their built departments and omit those duplicates. The subsequent unique-complex revision also filters out the sound stage complex when owned; auxiliary preview plans remain visible. Opening the catalog selects its first currently available plan, with a fallback if the available list changes. Construction remains a preview; this change introduces no purchases or costs.


### Unique building catalog and stage complex (2026-09-11)

Sandbox ownership stays empty. The full catalog includes core departments, the unique sound stage complex and all auxiliary preview definitions. Visibility depends only on existing ownership; no scenario, era or research filtering applies. Selecting a plan does not construct it. The preview still explicitly identifies construction as unavailable.

All buildings presents a single complex card regardless of capacity. Opening it shows the stage count, current shared quality, a Manage complex link and compact stage rows with planned-use indicators. Individual stage forecasts and film links remain accessible from those rows. No duplicate full-art stage cards appear in the owned-building collection. A back link returns to that collection. Future expansion and quality controls belong to this complex view, pending the mechanics decisions in the [game design](game-design.md#unique-buildings-and-sound-stage-complex-2026-09-11).


## Studio encyclopedia (2026-09-11)

The read-only `/encyclopedia` page is accessible from Studio navigation in every campaign. Each construction-preview article also links directly to its encyclopedia entry. The page reuses the building artwork, dark teal card treatment, serif headings and muted studio palette. A searchable gallery with building-category filters sits beside an illustrated article; selection is reflected in the URL and supports browser back/forward and reload. All eleven current building definitions are shown regardless of campaign ownership.

Each building article shows its purpose, current period/research conditions, one-per-studio rule, current ownership and related illustrated buildings. Related entries describe workflow, not construction prerequisites. Active departments and planned auxiliary facilities have distinct labels. Construction remains explicitly marked as a preview. Catalog names, descriptions and ownership checks use the same building definitions as the HUD construction browser.

The Technologies section is an illustrated in-design introduction, not a fabricated technology tree. No approved campaign research topics or unlock dependencies exist yet. Future entries should display topic artwork, the specialist facility that conducts the research, prerequisites and resulting unlocks. No dates, prices, effects or hypothetical research dependencies are presented as active rules. The page is intended both as a player guide and a visual reference for reviewing progression design.

Verification scope: production build and source review only; browser/playthrough checks remain deferred under the user's standing preference.


## Campaign deletion and compact creation form (2026-09-11)

Inactive campaigns have a separate trash icon beside the switch button. The active campaign has a distinct current-state border and no delete action. Clicking the icon opens a confirmation naming the studio, scenario and game date; Cancel dismisses it, while Delete campaign removes that campaign and its saved progress. Controls are disabled while the operation is pending, and save failures remain visible. Duplicate campaign names do not affect targeting, which uses the campaign ID.

Scenario cards occupy their own row. A labeled Studio name input and Start game button sit below them; the input is 40px high and capped at 360px wide. This prevents the input and submit button from stretching to the scenario cards' height.


## Working construction controls (2026-09-11)

This supersedes the disabled construction-preview controls described above. The catalog has an enabled Build building action and explicitly labels prototype construction as instant and free. It flushes pending changes before building, saves ownership afterward, then opens All buildings with a named success message. Save errors remain visible; duplicate ownership is guarded in the state operation as well as filtered out of the catalog.

All eleven types can be built. Core departments lead to their management pages; the single complex card contains its shooting stages. Owned support buildings use their normal artwork and lead to their encyclopedia articles, with specialist functions marked as planned. The empty-studio message disappears when any building is owned, including a support building. The encyclopedia now states the working prototype construction rule.


## Construction countdown and bounded HUD cards (2026-09-11)

Production-stage HUD cards have a maximum width of 260px, so a single department does not stretch across the entire shelf. They retain a 160px minimum and share available width when several are present.

A new core building appears immediately as a disabled stage card with Under construction, remaining days and a progress track. It has no project list or active department link until complete. All buildings shows every pending type as a disabled illustrated card with remaining days; completed stages and support facilities keep their previous navigation. The sidebar disables a pending department, while direct URLs show an explanatory construction placeholder.

The catalog action is Start construction and shows the selected building's seven-game-day prototype duration. Owned and pending types are both excluded from the available plans. The encyclopedia shows duration and any current construction countdown. Existing built cards do not become construction sites retroactively.

## Shared department stopped banner (2026-09-11)

A completed, owned department without a manager shows one full-width operational alert immediately below the HUD building shelf, before the department header, manager slot and workspace. This applies to writing, preparation, production, post-production, distribution and the sound stage complex, including department wizards. Other routes, unbuilt departments and buildings under construction do not show a misleading missing-manager alert.

The banner uses a solid muted rust background, high-contrast warm text and an alert icon. It names the stopped department, explains the manager requirement and offers **Choose manager**, opening the shared assignment and hiring dialog for that department. It disappears after appointment. The shared HUD height measurement includes the banner so bounded workspaces account for its height. Remove duplicate warnings below department headers; the manager slot remains available as another hiring entry point.

Future building operating screens must reuse this presentation and manager requirement when their functionality is introduced; catalog/encyclopedia entries alone are not operating screens.

## Manager hiring and assignment cards (2026-09-11)

The studio team's **Hire crew** dialog includes a Managers profession and uses the same collectible personnel cards as other candidates. Hiring there adds a manager to the team in reserve, without requiring a completed building. The roster shows **Manager in reserve**, supports the existing Not assigned filter, and includes reserve salary in its payroll total.

The legacy portrait-placeholder manager dialog is replaced by **Choose a manager**, using the shared candidate-card grid. Its sources are **Your managers** and **Labor market**, with search, current assignment, daily rate and card inspection. A free owned manager has an Assign action. An assigned manager can be moved; the button identifies the source department and the note explicitly says that department will be left without a manager. Market candidates have a **Hire and assign** action. A replaced manager stays employed in reserve.

Department vacancies and stopped banners open this selector. Occupied department headers offer **Change manager** and **Unassign to reserve**. The selector also offers unassignment for the current manager. Dismissal remains a separate employee-inspector action, including for reserve managers. Team and department dialogs share personnel-card rendering and employment actions.

## Card reverse as contextual actions (2026-09-11)

**Personnel interaction superseded on 2026-09-16:** employee cards now open the [compact contextual inspector](#compact-personnel-inspection-with-bottom-actions-2026-09-16). The in-place action reverse below is historical for personnel; other collectible-card patterns remain unchanged.

Use the reverse of a collectible card for contextual actions where appropriate. Clicking the face turns the card in place without changing its footprint or shifting the surrounding layout. The reverse uses a decorated dark teal treatment and retains the card's rarity frame. Actions must be scoped to the selected person and current screen; this is a reusable interaction pattern, not a requirement to flip every gallery or selection card immediately.

The first implementation is the manager card in the shared writing/preparation department header. Its reverse contains **Change**, **Unassign**, **Dismiss** and **View details**. Change opens the existing manager selector. Unassignment preserves employment and salary while replacing the occupied slot with the vacancy. Dismissal ends employment, clears the assignment and returns the manager to the market. Inspection remains available from the reverse. Remove the duplicate Change/Unassign links beside the portrait.

The face uses a pointer cursor, without an ellipsis/menu cue. Native buttons support keyboard activation; opening the reverse focuses its first action. Moving the mouse outside the card or moving keyboard focus outside it returns to the portrait; Escape also returns to the portrait. There is no dedicated return icon. Moving between actions within the card does not close it, and automatic return must not steal focus from an opened dialog. Hidden faces are excluded from keyboard navigation and accessibility reading. Reduced-motion preferences disable the turn animation. Replacing a person resets the card to its face. Extend the shared PersonnelActionCard to other appropriate card contexts as those screens are revised; selection-only cards retain their existing interaction until explicitly redesigned.

## Manager experience and contract details inside the card (2026-09-11)

The writing/preparation manager header no longer repeats age, gender, contract term or a separate experience bar beside the card. Keep the role label **Department manager** unchanged. Age remains on the face; detailed identity information is available through inspection.

A small gold progress ring in the upper-left corner of the face shows experience toward the next level, without a visible percentage or XP number. A quiet track remains visible at zero progress; the ring fills clockwise and clamps to the current threshold. Exact XP is available in the tooltip and accessible progress semantics. The face remains free of a separate reverse/actions icon; its pointer cursor indicates interaction.

Replace the decorative reverse subtitle with **Contract · N days left**. The end date is available on hover. Remaining days follow the studio date, including reserve time. At zero the reverse says **Expired**; this display does not introduce automatic dismissal or renewal. The card keeps its dimensions and all four context actions. Other card contexts can opt into the shared XP-ring presentation when revised.

## Automatic card return (2026-09-11)

The in-place card reverse returns on mouse leave rather than through a corner arrow. Focus leaving the entire card also returns it; internal focus movement between actions keeps it open. Keyboard Escape is retained. If a dialog restores focus to a now-hidden action, redirect that focus to the face after automatic return. Keep the front pointer cursor and omit the misleading ellipsis cue. A one-time introduction to the standard character-card flip interaction is a future onboarding idea; no new onboarding overlay is introduced in this slice.

## Writing department header utilities (2026-09-11)

The writing department hides its visible page title, retaining the semantic heading for assistive technology. The selected HUD building already identifies the room. Place Screenplay archive, Story cards and Buy a screenplay in one row at the top immediately to the right of the manager card, with department upkeep below. Remove the duplicate New screenplay header button; the manuscript slot on the table remains the creation entry point. Preserve the existing archive/catalog dialogs, purchase behavior and missing-manager disabling. The upper-right area remains available for future design; do not move screenwriters into it yet. Other department headers retain their current layout.


## Illustrated genres and writer-card actions in screenplay setup (2026-09-11)

The first screenplay-creation step replaces the genre dropdown with three landscape illustrated buttons for Noir, Drama and Western. The existing genre values and selection behavior are retained. A gold frame/check mark identifies the selection; native radio semantics support keyboard navigation. Artwork uses the game's teal/amber period aesthetic, with the label rendered by the UI rather than baked into the image. See [assets and generation prompts](design/genre-selection-art.md).

Remove the nonessential “Writer selected” explanation. Validation and availability errors remain visible.

This revises the earlier click-to-select writer interaction in the wizard. Clicking a writer face now turns it over using PersonnelActionCard, returning automatically on pointer/focus departure. The selected author's reverse has exactly two actions: **Clear writer** and **View details**. Clearing only removes the draft selection, returning the employee to the hand; it does not dismiss them. The author summary on later wizard steps uses the same reverse and returns to step one when cleared. Free writers in the hand have **View details** and **Dismiss writer**, using the existing employment action. The standalone View card and Clear writer links are removed throughout this wizard.

Dragging a free writer onto the desk still selects them and replaces the current author. A drop works on an occupied slot as well as an empty slot. Drag completion suppresses an accidental card flip. **Shift+Enter** on a free writer's face provides the keyboard selection alternative without adding a third reverse action; the empty slot and face tooltip explain it. Clicking an empty slot focuses the first available writer. Hiring, availability validation and commissioning remain unchanged. No global conversion of unrelated personnel screens is implied by this wizard revision.


## Writing department screenwriter hand reverses (2026-09-11)

The department's Screenwriters sidebar now uses PersonnelActionCard, matching the screenplay wizard. Clicking a face reveals **View details** and **Dismiss writer**; the separate View card link beneath each sidebar card is removed. The reverse returns on pointer/focus departure and Escape, and the current Available/Writing status remains visible below the card. Dismissal uses the existing writer-employment operation, including its existing handling of assigned scripts.

Available writers remain draggable onto manuscript slots. Selecting a manuscript slot and pressing **Shift+Enter** on a writer card provides the keyboard assignment alternative; ordinary click always reveals the reverse. Existing assignment validation still rejects conflicts and stale targets. Sidebar help describes the revised interaction. Manuscript-slot controls and other personnel screens are unchanged.


## Hover reveal for reversible cards (2026-09-11)

**Interaction revision:** every existing PersonnelActionCard and StorySelectionCard now reveals its reverse immediately when a mouse enters, without an extra click. Leaving returns the face. This supersedes the click-first behavior described in earlier sections. Hover does not move keyboard focus away from inputs or other controls. Click/tap and keyboard activation remain fallbacks and move focus into the reverse; existing focus-leave/Escape handling and reduced-motion behavior remain.

Cards marked `data-card-reversible` are excluded from the shared decorative rarity particles, including during keyboard focus. Their rarity frames and flip animation remain. Non-reversible cards retain their presentation effects, including personnel/catalog displays and the large portrait in the personnel inspector. This change adds no reverse to those inspection surfaces.

Draggable writers can be picked up from either face's background or reverse heading. Reverse action buttons do not initiate dragging. The orientation remains stable during a drag, returns to the front when it ends, and pointer entry while a button is held does not trigger a new flip. Existing drop validation and Shift+Enter selection are retained.

## Click reveal and persistent inspection effects (2026-09-12)

**Interaction revision:** this supersedes the hover-reveal experiment above. PersonnelActionCard and StorySelectionCard turn only when clicked/tapped or activated from the keyboard. Mouse entry leaves the face visible, allowing writers to be dragged by their portrait. Pointer/focus departure and Escape still return the face. Reversible cards remain excluded from decorative hover particles.

The personnel detail popup keeps its large card's rarity particles active throughout inspection, without requiring pointer hover or keyboard focus on the portrait. Moving the pointer away or scrolling the popup does not stop the effect. Closing the popup removes its effect. Reduced-motion preferences, background-tab/window suspension and drag suspension remain respected. Ordinary gallery hover behavior is unchanged.

## Distinguish card clicks from writer drags (2026-09-12)

A personnel card reveals its reverse only after a completed primary click/tap with at most 6 px of pointer movement. Exceeding that distance, cancelling the pointer gesture or starting a native drag suppresses the gesture's click until the next pointer press; keyboard activation remains supported. Writer dragging starts from the face only and uses a separate portrait-only drag image, avoiding browser snapshots of the 3D reverse. This supersedes the earlier ability to drag either face. Reverse action buttons are not draggable.

## Manuscript writer reverse (2026-09-12)

The writer assigned to an in-progress manuscript uses the shared click-to-reveal personnel card. Its reverse contains View details and Change / unassign, opening the existing inspector and assignment dialog. Standalone action links below the portrait are removed. The whole assignment area remains a drop target for replacing the writer, with existing availability validation; empty slots retain click/keyboard selection. An occupied manuscript extends 24 px underneath the portrait edge, with extra inner padding keeping all manuscript text unobscured. The portrait and reverse keep the same footprint.

## Writing department staff strip and table controls (2026-09-12)

**Layout revision:** this supersedes the earlier utility buttons beside the manager and right-hand screenwriter sidebar. A compact upper staff strip contains the manager and upkeep on the left, and the screenwriters on the right. Writer portraits form a horizontal hand with local overflow; search, hiring and assignment feedback sit beside it. Card reverses, availability status and drag/keyboard assignment remain unchanged.

Screenplay archive, Story cards and Buy a screenplay move into the Stories taking shape table header. The manuscript table now uses the full department width. Existing dark teal surfaces, serif headings, paper stacks and rarity-framed portraits remain the visual vocabulary; the layout gives people a shared upper area and scripts a wider lower workspace without adding a new page-wide horizontal scroll.

## Writer hand hiring placeholder (2026-09-12)

The upper writer hand no longer shows a Screenwriters heading, search field or separate controls column. Every employed writer is shown. A portrait-sized, dashed empty slot with a plus and Hire writer label follows the cards and opens the existing hiring dialog; it remains visible when the hand is empty. The hand retains its accessible Screenwriters region label, local horizontal scrolling and assignment feedback below the row. This supersedes the search/control column in the preceding layout revision.

## Unframed writer hand (2026-09-12)

The upper writer hand sits directly on the department page background, without its former dark teal panel fill or outer border. Availability labels, assignment feedback and the empty hiring slot use darker ink for the light surface. Individual portrait frames, reverse faces and the manuscript table retain their existing treatments.

## Equal staff card sizes and inline writer activity (2026-09-12)

The upper staff strip uses one shared 120 px card width for the manager, screenwriters and hiring placeholder, with the same portrait aspect ratio. Each writer's face displays their current activity immediately beneath Screenwriter: Writing: [screenplay title] or Available. This replaces the separate status label below the card. Activity stays on one line with ellipsis, while a tooltip preserves the full text. The reusable personnel card accepts an optional activity line; other card placements remain unchanged.

## Screenplay creation on the shared writing desk (2026-09-12)

The creation flow keeps the same ScriptStaffStrip as the department board: manager, upkeep, all writer cards with activity and the empty hiring slot. Creating a draft replaces the lower manuscript table with a dark teal workspace. A narrow strip directly below the staff hand contains Title & writer, Story cards and Forecast, plus a close/back control. Local workspace scrolling and the bottom action bar remain bounded by the viewport.

The first step has an accessible title input and a dice-icon Generate a title button on one line, followed by horizontally scrollable illustrated genre choices. The selected author slot sits in the upper-right corner of the desk throughout the flow. Dropping a free writer replaces the author; clicking the empty slot opens a card picker of employed free writers. The upper hand still supports hiring, card reverses and Shift+Enter selection. Selecting an author does not reserve them before commissioning. Later steps retain a compact title/genre/rating summary by the author and the existing story/forecast mechanics.

Repeated introductory headings, writer-search/sidebar controls and instructional paragraphs are removed. Financial forecast caveats and blocking errors remain concise and visible. This supersedes the separate wizard header, right-side personnel hand and large introductory copy. Genre art, card rarity frames, personnel actions and tag selection are reused.

The screenplay title field explicitly uses dark blue ink (#243d52) and caret on ivory paper (#f1eddf), with an opaque muted placeholder (#61706a), independent of the surrounding desk's light text color.

## Vertical department navigation (2026-09-12)

**Navigation revision:** the production-department shelf moves from beneath the command row to a fixed 220 px left rail. The five primary department cards stack vertically with artwork, films, progress, construction state and selection preserved. Card height adapts between 94 and 126 px to accommodate five departments on typical desktop heights; overflow scrolls locally. All buildings and New building sit side by side after the department cards. Empty studios keep their construction entry point in the same rail.

The save/time/resource controls stay across the top. The existing measured top-rail height now excludes the fixed building shelf, releasing that vertical space to working screens. Normal content and fixed creation workspaces reserve the left rail width, including the screenplay wizard. Department-manager warnings remain above the content to the right. This supersedes the horizontal building-shelf direction; building availability and navigation destinations are unchanged.


## Single command row and saved games in the menu (2026-09-12)

This supersedes the separate save rail: the Movie Studio brand, campaign dropdown and save timestamp no longer occupy a permanent top row. The studio navigation dialog contains the active studio dropdown, saved-game switching/deletion, New game entry and save status. Existing new-game, import/export and recovery flows remain available.

An icon-only Save now control follows the encyclopedia in the date/resource command row. Its tooltip includes the save state and last saved time; an accessible status reports changes. Pending changes use gold, saving shows a spinner, and failures/conflicts use an alert icon. Save conflicts disable manual saving; recovery actions remain in a visible error banner. The measured chrome height continues to position the left department rail and fixed workspaces automatically.


## Department upkeep on its navigation card (2026-09-12)

Built departments show their current daily upkeep in the lower-right corner of the left navigation card, formatted as $240 / day. The project-list shortcut stays on the left of the same footer. The tooltip and accessible label identify the amount as department upkeep; the value comes from the same department KPI previously used by the heading. Construction cards retain their construction status instead.

The separate upkeep block below the manager is removed from shared department headings, including the writing board and screenplay creation workspace. The staff strip fits its card height without reserving the old empty space. This supersedes upkeep placement under the manager; employee salaries and expense calculations are unchanged.


## Live screenplay forecast in the side summary (2026-09-12)

The screenplay creation desk shows title, genre/rating, writing time, writing cost, box-office potential, artistic value and the selected writer in its right-side summary on every step. The four existing forecast values remain bound directly to the draft's current calculations, so tag, genre and writer changes update them immediately. Writing cost replaces the ambiguous Commission cost label; calculations and charging behavior are unchanged. A compact estimate note distinguishes the one-time writing charge from ongoing salaries/upkeep.

The story workspace scrolls independently of the summary, keeping the forecast available while composing tags or reading diagnostics. On short viewports the summary has its own local overflow, with metrics above the author card. The Forecast step retains detailed diagnostics without duplicating the four summary metrics. This supersedes forecast metrics appearing only on the final step.


## Completion awards and contextual experience (2026-09-12)

Screenplay completion uses the shared ivory/teal desk vocabulary: a paper-style screenplay summary with genre, rating and final scores, alongside portrait cards for each employee who earned experience. The staff award component is also reused in other stage-completion results. Cards flip on a completed click to expose View details; standalone View card links and experience bars are removed from these award lists.

Experience rings appear on card faces only while presenting earned experience in a completion result. Regular reversible personnel cards show the ring on their reverse beside the name; the department manager no longer has a permanent front ring. This explicitly supersedes the earlier always-visible manager XP indicator. Numeric experience remains available in the ring tooltip and accessible progress value.

Each award replays the recorded before/after experience and level: partial fill, a full ring before each 0.1 level increase, then the remaining experience. A Level up caption appears when the displayed level rises. Replays are visual only and never grant experience again. Reduced-motion users see final values immediately; animation frames/listeners are cleaned up on close. The final card state stays visible until dismissal.

Keep in archive, Sell screenplay and Start pre-production remain available as actions. Start pre-production is visibly disabled while the destination is absent, under construction or lacks a manager, with the specific requirement beneath it. The click rechecks the live prerequisite before dismissing the event. This reflects the existing completed-building/manager rules without changing simulation mechanics.


## Construction choices as reversible building cards (2026-09-12)

The construction catalog is a locally scrolling card gallery without a separate selection/details sidebar. Clicking a building card flips it in place to show its description, construction duration and prototype pricing note, followed by Encyclopedia and Start construction actions. Descriptions scroll within the reverse while both actions remain available. Mouse leave, focus leave or Escape returns the face; keyboard activation and reduced-motion presentation follow the existing reversible-card pattern. Escape on a flipped card does not close the catalog.

The build action targets that exact card and retains the existing save-before/save-after construction flow, uniqueness/availability filtering and disabled states during saving failures or construction submission. This supersedes the selected-building sidebar; construction costs, durations and mechanics are unchanged.

## Continuous writing desk (2026-09-12)

A single numbered **Continuous writing** slot sits beside manual manuscripts and **A new screenplay**. Its empty state accepts a screenwriter card drop or opens a card picker. Minimal copy explains random stories and payment per screenplay. The picker uses the shared click-to-flip personnel cards with Start writing and View details actions; only available employed writers appear.

An occupied slot shows the random screenplay's title, genre, age rating, days remaining, progress and commission cost beside its writer card. The reverse offers View details and Stop writing, explaining unfinished-script cancellation without a refund. Completed work uses the existing completion report; the slot waits for the decision before its next commission. A blocked slot shows its reason, next commission price and Retry writing. Reserved writers show their assignment in the upper staff hand, are not draggable elsewhere and are excluded from manual writer selection. Automatic projects are not duplicated as ordinary manuscripts on the same desk. The manual creation action remains available.

## Continuous writing on employee cards (2026-09-12)

This replaces the separate Continuous writing desk section and picker. A free writer's card reverse offers Start continuous writing, View details and Dismiss writer. The face keeps its existing one-line work status. As of the 2026-09-18 visual revision, personnel portraits do not show a repeat icon, including portraits attached to manuscripts; the screenplay itself carries this indicator. The reverse replaces Start with Stop continuous writing. Blocked writers show the reason on the reverse, with Retry writing and View details; dismissal is still available through personnel details. The card does not grow or add a separate control panel.

Automatic manuscripts use the identical paper, progress, story tags and overlapping writer-card layout as manual manuscripts. A small repeat icon identifies automatically generated screenplays, including in the archive. The assigned writer's reverse offers details and Stop continuous writing instead of manual reassignment. Stopping retains the established unfinished-script cancellation behavior. Several writers can run this mode independently; there are no visible empty automatic slots.

## Screenplay completion financial summary (2026-09-12)

The completion dialog's Sell screenplay button includes the exact current sale quote, using the same canonical quote function as the transaction. The paper beneath its quality ratings includes a compact breakdown: Writing commission, Writer salary, Project running costs, Department share, Total writing cost, and Profit/Loss if sold. Department share combines allocated manager salary and upkeep. Positive/negative results have text labels as well as color; split expenses retain cents when needed. Quality ratings use two columns to make room without introducing an expandable estimate panel.

A short note explains that other studio costs are excluded. Older saves are explicitly labeled Estimated writing cost / estimated sale result and explain the missing historical department shares. There is no studio ledger, date filter or price rebalance in this change. Existing completion decisions, character experience cards and pre-production gating remain intact.

On shorter viewports the completion body scrolls locally, while the dialog heading and decision buttons stay visible. Missing legacy writer pay is displayed as Unavailable and excluded from the explicitly partial estimate rather than shown as a known zero.


## Salary-based writing estimates (2026-09-12)

Supersedes earlier commission-cost copy. The live screenplay sidebar shows Writing cost / From $amount on every step, derived from current writer pay, forecast duration and manager/upkeep divided by all employed screenwriters. With no selected employed writer it shows a dash. A concise “Paid daily · no upfront charge” note explains the full-utilization assumption, idle colleagues, delays and changing personnel/rates in its tooltip. Forecast cost never disables Start writing.

Active manuscript papers show Spent so far from accumulated writing costs. Archive/detail summaries reuse the recorded total. The completion paper lists Writer salary, Manager share and Building upkeep share, followed by total cost and sale profit/loss. Historical commission/project fees appear only when nonzero, labeled Previous writing charge / Previous project charges. Old untracked salary/fee reconstructions remain explicitly estimated. The daily studio-expenses popup no longer contains a generic per-project fee row. No encyclopedia content changes are part of this revision.


## Unified card collection (2026-09-12)

The standalone `/collection` page replaces the writing department's Story card catalog modal. The HUD and studio menu provide Collection navigation. Story cards on the writing desk opens `/collection?category=story`; Employee collection on the studio roster opens `/collection?category=people`. Categories are Story cards, Employees and Buildings. Category URLs support direct loading and browser back/forward. Invalid categories fall back to story cards.

A compact header, category links, search, type chips and rarity chips stay above a locally scrolling card grid in the bounded game viewport. Counts distinguish filtered results from the full category. All playable campaign story cards and personnel records, plus all building definitions, are visible and unlocked in the current prototype, including unbuilt buildings and unhired personnel. Collection membership does not imply employment, construction ownership or availability for assignment. Browsing never mutates those states.

Story faces retain the meaningful icon metrics; clicking flips to full description, requirements, influences and modifier details without a choose action. Personnel reverses open the existing detailed inspector. Building reverses show their description and encyclopedia action, with no construction action in the collection. Editor sections remain separate authoring tools; the retired modal's JSON shortcut is removed, and JSON editing remains available in the main editor. Hiring, team management and construction retain their functional selectors.

Future undiscovered cards should occupy greyed-out collection slots. No fake locked cards, discovery flags, drops, unlock transactions or new campaign schema are introduced now: every current card is available. TODO when discovery is implemented: connect the greyed-out state and decide which title/artwork/details remain visible before discovery.


## Complete building sidebar (2026-09-12)

Supersedes the five-department rail plus All buildings popup. The left sidebar now lists every owned or under-construction building in definition order: production departments, sound stage complex and support facilities. A separate scroll region contains the cards; New building stays fixed above it and opens the existing construction catalog. No All buildings button or overview popup remains.

Department cards retain film progress, attention state and upkeep. The complex opens its existing stage inspector; support facilities link to their encyclopedia pages. Construction cards for every building type show progress and remaining days and remain disabled until completion. Empty studios retain the fixed New building action and an empty-list hint. Starting construction saves normally, closes the catalog and scrolls the new construction card into view, announcing its name and duration. Stage inspection and construction dialogs no longer offer Back to all buildings. Construction costs, duration and ownership rules are unchanged.

## Building construction prices (2026-09-12)

This supersedes free-construction wording in earlier catalog and encyclopedia sections. Building card fronts show the one-time catalog price. The reverse shows the price, seven-day duration and payment timing, with a `Build · $price` action. If studio funds are below the price, this action is disabled and reads `Insufficient funds`; encyclopedia access remains available. Prices also appear on the read-only Collection cards. The encyclopedia states each building's price, upfront payment and duration from the same catalog data. The domain operation independently rejects unaffordable orders and prevents repeat payment for owned or pending buildings.

## New studio name suggestions and Sandbox default (2026-09-12)

The New game dialog lists Sandbox first and selects it whenever the dialog opens. Developer scenario remains an explicit alternative. A dice icon immediately after the studio-name input suggests a name from a curated English pool. Each suggestion avoids the current input and existing campaign names (case-insensitively); if the pool is exhausted, a numbered variant is used. The player can edit the result freely. Generating a name never submits the form or creates a campaign, and the control is disabled while a campaign operation is in progress.

## Screenplay archive manuscript cards (2026-09-12)

Archived screenplay cards use the layered paper, serif title and small paperclip treatment of active desk manuscripts. Compact genre/rating and automatic/purchased origin sit above the title. The author is resolved from the campaign's employee library, including staff no longer employed; unknown authors are labeled rather than invented. Recorded writing duration appears only with complete cost history. Protagonist, conflict and setting tags provide a short story summary.

Box-office potential and artistic value use the shared Popcorn and Feather icons with scores out of ten, keyboard-accessible tooltips and full accessible labels. The finance area shows writing/purchase cost, the canonical sale quote and the difference if sold. Complete histories label the difference as profit/loss, explicitly excluding unrelated studio costs. Legacy incomplete records instead show Recorded costs and Difference (partial), with a visible explanation that missing historical expenses prevent a full profit estimate. No historical expenses are invented or recalculated for this view.

Read screenplay, Prepare this film and the priced Sell screenplay actions retain their existing handlers. The archive dialog retains its header while its manuscript gallery scrolls locally. Long titles wrap and author text truncates with its full name available on hover. This is a presentation change, not a change to scoring, sale prices, writing economics or preparation requirements.

## Level-based personnel salaries (2026-09-12)

Personnel faces/reverses, hiring cards, the team list, daily expense summary and writing forecasts continue using the same recorded daily salary. The one-time level-based rebalance synchronizes these views for existing campaigns; no additional salary surcharge or contract-renewal interface is added. The new employee editor defaults to $25/day for its level-0 initial state and still permits explicit authoring. Historical screenplay totals remain recorded costs rather than being recomputed at the new pay rate.

## Manager market refresh after dismissal (2026-09-12)

Choose a manager derives its Labor market cards and count from current employee records, matching the general team hiring dialog. A dismissed manager appears immediately, without closing/reloading the application or advancing the calendar. The cached UI market list cannot hide a free candidate or block Hire and assign. Your managers continues to show employed managers, including reserves.

## Individual personnel art (2026-09-12)

Clara Reed and Clara Voss now use distinct portraits in all personnel card views. Occupational scenery identifies Reed as a screenwriter (typewriter and manuscripts) and Voss as a producer (production schedule and budget ledger). Full-bleed portrait framing and existing caption overlays are unchanged. Assets and exact generation prompts are recorded in [the portrait catalog](design/personnel-portraits.md#individual-portraits-2026-09-12).

## Archived screenplay visibility in the building shelf (2026-09-12)

The writing-department card lists active screenplay work and completed screenplays with an unresolved completion decision. Ready or purchased screenplays kept in the archive are excluded from this card's project rows and count. Keeping a completion in the archive removes its shelf row immediately. The screenplay archive, production plan and film dossier remain available; no project is deleted or moved by this presentation filter. Other production stages retain their existing shelf behavior, including completed stages awaiting decisions. This supersedes the earlier shelf presentation of all ready screenplays at 100%.

## Unique employee catalog portraits (2026-09-12)

Supersedes permission to repeat demonstration faces in the bundled employee catalog. All 38 current employees have distinct portrait images across Collection, hiring, staff cards, inspectors and completion awards. Twenty additional illustrations provide role-specific workplaces for writers, managers, producers, directors, cinematographers, editors, a composer and an actor. Fixed ID assignments preserve each identity through birthdays and reloads; editor-created records retain the stable original fallback pool. See [the full portrait catalog and exact prompts](design/personnel-portraits.md#complete-unique-catalog-2026-09-12).

## Building levels and upgrade controls (2026-09-12)

Building plans identify new buildings as level 1 and show their current catalog duration. Owned sidebar cards include their level. Inside the writing department, a compact row below the staff hand shows current level, employed/capacity count and a priced next-level upgrade action. The stage complex exposes the same control with stage count and shared quality. Other department pages show their current level without speculative paid benefits.

The action shows incremental price, duration and the resulting capacity before purchase. Insufficient funds disable it; saved upgrades replace it with a target-level countdown and progress track. During construction work, current capacity remains visible and operations continue at the old level. Maximum level replaces the action when level 3 is reached. Save failures are displayed inline.

The hire-writer placeholder and candidate actions are disabled when capacity is full. Their explanation identifies the limit and, when applicable, the need for a building upgrade. The encyclopedia lists each implemented level's capacity, price and duration. This supersedes previous seven-day construction copy. See [rules and migration](game-design.md#building-levels-and-timed-upgrades-2026-09-12).

## Construction access and advance staffing (2026-09-12)

Construction sidebar cards retain remaining days and progress, but their artwork, heading and Set up department action now open the normal department screen. The main navigation also permits access. Auxiliary facilities link to their encyclopedia entry. Only departments with neither ownership nor a pending construction order retain the unavailable-page placeholder.

A construction banner states remaining days, advance staffing availability and immediate salary accrual. The manager selector permits hiring and assignment; the writing staff hand shows its level-1 count and permits up to two writers. Work actions remain disabled, including New screenplay, Buy a screenplay and Start continuous writing. Construction status replaces the upgrade offer; at completion the banner disappears and the normal level-1 controls appear, preserving staff. The existing missing-manager banner applies only after construction ends. See [rules](game-design.md#staffing-buildings-during-construction-2026-09-12).

## Click to return reversible cards (2026-09-12)

Every implemented reversible card now returns to its front when the user clicks non-interactive content or empty space on the reverse. This applies to buildings, story cards and personnel across collections, construction catalogs, selectors, department desks and completion reports because those screens reuse the same card components. Embedded buttons, links and form controls retain their own action, including clicks on icons inside buttons. Text selection does not trigger a return. Existing Escape, pointer-leave, focus-leave and personnel drag behavior remain available; no extra return button is introduced.

## Collection hover particles (2026-09-12)

The collection's story, personnel and building card fronts use the existing shared rarity-particle layer on hover or keyboard focus. Story and personnel colors/density follow their rarity; buildings use the common palette because no separate building rarity is defined. Particles stop on the reverse so descriptions/actions remain clear, then resume when the front returns under the pointer. Other reversible-card screens retain their prior effect policy. The canvas stays non-interactive, and reduced-motion, drag, visibility and dialog safeguards remain in effect.

## Candidate hiring actions on the card reverse (2026-09-12)

The shared personnel candidate gallery, including manager assignment and studio-team hiring, uses reversible personnel cards. Clicking the portrait opens its reverse with View details and the context-specific Hire, Hire and assign, Assign, Move from department or Currently assigned action. Salary/assignment notes move onto the reverse; no separate note or hire button remains beneath the portrait. Disabled eligibility states remain visible on the contextual action, while details remain available. Reverse typography uses the full gallery card size. Returning by content click, Escape or pointer/focus leave follows the shared card behavior; Escape first returns the card before closing the hiring dialog. Employment rules and salary timing are unchanged.

## Unified employee assignment and recruitment (2026-09-12)

All employee selection dialogs use `PersonnelPickerDialog`: department managers, screenwriters (new drafts and existing manuscripts), editors, composers, preparation crew and cast, and the studio roster's recruitment action. This supersedes the separate writer/post-production pickers and the manager selector's owned/market tabs.

- Assignment opens **Your studio**, filtered to the requested profession. Existing but busy or already assigned employees remain visible with unavailable actions. If the studio has no matching employees, it opens **Labor market** immediately.
- The studio gallery includes a plus card, **Hire another employee**. It replaces the gallery with the market inside the same dialog; it does not stack a second recruitment modal. A return link restores the studio gallery. Search resets when switching sources.
- Explicit hiring commands, including **Hire writer**, open only the labor market. They do not offer existing employees for selection. General crew recruitment retains profession filters; context-specific assignment fixes the profession automatically. Casting filters both sources by the screenplay role's required gender.
- Every candidate uses the same full-art reversible personnel card. Click the portrait to reveal **View details** and the contextual **Hire**, **Assign**, **Hire and assign**, or manager transfer action. Notes about salary, reserve status and eligibility are on the reverse. Clicking the front does not hire or assign. Buttons and text selection preserve the shared card-return behavior; Escape first returns a focused reversed card, then closes the picker on a subsequent press.
- Details open the shared personnel inspector without changing employment or assignment. Disabled actions preserve capacity, busy-person and role restrictions; errors stay visible in the picker.
- The dialog is bounded to the game viewport. The heading, search, capacity/status and optional current-assignment controls stay outside a locally scrolling gallery. Preparation slots open this same selector; the existing casting deck remains available for drag-and-drop shortcuts.

No salary formula, capacity, construction gate, portrait or simulation timing changes are introduced by this UI consolidation.

**Preparation compatibility:** the previous casting deck mixed employed people and free agents. New selections now use an owned-only deck and explicit market recruitment; this replaces the mixed-source shortcut. Existing saved preparation selections are retained. Free candidates already busy on an active film are not assignable from the market, just as busy employed crew are unavailable from the studio gallery. Hiring into a draft starts salary immediately and survives clearing or abandoning the draft; clearing an assignment does not dismiss the employee.

## Visible manager assignments in the employee picker (2026-09-12)

Owned managers remain visible when they manage another building, so the player can transfer them directly. Their card fronts now show **Managing · [building name]**, including the current building's manager. Unassigned employed managers show **Available · In reserve**. This status wraps within the card instead of hiding the building name behind an ellipsis. Market candidates do not show a studio assignment.

The reverse retains the explicit **Move from [building]** action and warning that the source building will lose its manager. The current manager's assignment action remains disabled. Transfers continue to clear the previous assignment atomically; this presentation change does not allow a manager to run two buildings or change employment rules.

## Building level in sidebar card footers (2026-09-12)

Every owned-building card in the sidebar displays **Level N** at the bottom left, with a quiet label and emphasized number matching the employee card's stat-row convention. Daily upkeep stays at the bottom right where applicable. Remove the redundant `L1` suffix from department headings and the duplicate level line in support-building summaries. Construction cards show the initial Level 1; upgrading buildings retain their current level until the upgrade completes.

Project counts/View all, setup and inspection links sit directly above the bottom stat row and remain clickable. Sidebar cards keep a 126px height so the three film previews, shortcut and stats fit at shorter window heights; the owned-building list scrolls locally. Building progression and upkeep calculations are unchanged.


## Pre-production screenplay chooser and market entry (2026-09-12)

This supersedes the earlier right-hand ready-screenplay shelf and duplicate header chooser. **Plan a new film** is the single overview entry for a new preparation draft. The bounded dialog keeps its heading, title search and **Buy a screenplay** action visible while the screenplay gallery scrolls locally. Empty-library and no-search-match states are distinct. Selection cards show genre/rating, title, protagonist and the standard quality icons; Plan this film enters the existing preparation workflow.

Buy a screenplay temporarily replaces the chooser with the existing screenplay market. Closing the market returns to the chooser with purchased stories immediately available; it does not navigate away from pre-production or automatically start a film. The existing operational writing-department requirement still controls purchase availability and has a visible explanation when unmet. No pricing, purchase, construction or preparation simulation rules change.


## Pre-production producer staff strip (2026-09-12)

The pre-production overview places employed producer portraits beside its manager, matching the writing department's compact staff hand. Portraits share the 120px card width; the hand scrolls horizontally while the manager remains fixed. Producer faces show Available, Planning: [film], Preparing: [film], or Film: [film] for later stages. The shared card reverse offers View details and, when assigned, View film. The full-width planning table and single Plan a new film entry remain below.

A plus card opens the shared market-only producer picker. It becomes disabled when the building has no free producer places, with the reason available on hover. A shared building control displays the current level, employed/capacity count and paid upgrade offer or remaining upgrade days. Capacities are 2/5/10; upgrade cost and timing follow the game-design table. During construction the control shows level 1 and its staffing count. Hiring from the general roster and from a film's producer picker displays the same capacity restriction; choosing an already employed producer remains available when recruitment is full. Existing employees above the limit remain visible.


## Department progression in the table header (2026-09-12)

The writing and pre-production overview tables place the shared building-level, capacity and upgrade control in their upper-left corner. This supersedes the separate progression row beneath the staff hand and the decorative Stories taking shape / Pictures taking shape headings. The writing assignment-help icon and its tooltip are removed from this header. Archive, collection, market and workload controls remain in the writing table header.

The control uses colors readable on the teal table and retains its existing price, duration, capacity benefit, insufficient-funds guard, pending upgrade countdown and maximum-level state. Under construction it displays level 1 and reserved staffing capacity in the same position. Each overview has only one progression control; the writing creation workspace keeps its existing separate control. This is a placement change; costs, durations, capacity and gameplay are unchanged.


## Pre-production film-team card reverses (2026-09-12)

Personnel previews beneath preparation drafts and active pre-production film cards use the shared PersonnelActionCard. Clicking the portrait flips it in place; View details on the reverse opens the existing personnel inspector. Standalone View card links beneath these portraits are removed. The shared reverse retains click-away, non-action reverse click and Escape behavior. Crew selection, preview count and the View all people link remain unchanged.


## Preparation assignment card reverses (2026-09-12)

Assigned producer, director, cinematographer and cast portraits in Team & cast now flip in place. Their reverse contains View details, Change [role] and Clear [role]; standalone links below occupied slots are removed. Change opens the shared role-filtered personnel picker. Clear removes only that saved film-draft assignment and leaves employment unchanged. Occupied slots remain valid drop targets, with the existing profession, actor-gender and duplicate-cast checks. Empty slots keep direct selection; an unavailable saved selection retains a clear action so it cannot become stuck.

The Review & start team previews also flip to View details instead of showing a separate View card link. The casting deck remains a selection/drag shortcut. Shared reverse click, Escape and focus behavior is unchanged; no preparation or employment rules change.


## Persistent staff hand above film preparation (2026-09-12)

Film preparation keeps the shared pre-production manager and employed producer hand above the saved film title and three preparation steps, matching the writing workspace. The same staff strip is reused on the overview and the preparation workspace, including producer activity, card reverses, manager actions and the capacity-limited producer hiring picker. It remains visible on Team & cast, Plan the shoot and Review & start; recruiting or changing the manager does not discard the current film draft.

The fixed preparation viewport has separate rows for staff, film title, step navigation, flexible content and footer. The workspace and casting/location sidebar continue to scroll locally, while the producer hand scrolls horizontally for larger teams. This supersedes the film header starting immediately below the global HUD. Staffing, assignment, saving and simulation rules remain unchanged.

## Screenplay result dialog and clock continuation (2026-09-12)

The Screenplay complete dialog pauses time only for reviewing its result. Close, Escape, outside dismissal, Keep in archive, Sell screenplay and Start pre-production all share the same dismissal behavior: restore the speed used before completion once no blocking results/decisions remain. Entering preparation does not impose a new pause. An explicit pause overrides continuation, and reloaded campaigns remain paused. This replaces the previous manual-resume requirement after a screenplay result; other stage decisions retain their existing policy.


## Personnel XP bars with rising step costs (2026-09-12)

Personnel XP rings and inspector bars show progress against the cost of the next 0.1 level step, derived from the employee’s level. Each new completion-report animation fills the current threshold, advances the level, then uses the increased threshold; multi-level awards retain their remainder. Old saved reports replay their original constant-cost values. This is the presentation of the [approved linear step cost](game-design.md#linear-xp-cost-per-personnel-level-step-2026-09-12), with no changes to award amounts or the level-10 cap.

## Save compatibility errors and retry (2026-09-12)

An outdated server/schema is distinct from a concurrent-write revision conflict. Both reject unsafe writes, but a structured compatibility error offers Retry saving after updating the server, alongside exporting unsaved changes. The client retains the pending write and its idempotency key, and simulation remains suspended until saving succeeds. Actual revision conflicts still require export/reconciliation before reload and cannot be retried over a newer revision. Save contract 5 covers linear XP completion reports; development updates must rebuild the interface and restart the persistent server together when the save schema changes.

## Sound stage department board (2026-09-12)

The `/game/pavilion` screen shares the writing/pre-production department shell. A compact manager card sits above the teal worktable, using the shared card reverse and employee chooser for change, reserve, dismissal and details. An empty manager slot opens the same chooser. Staffing remains available during construction; operational restrictions remain in force.

The table header contains the current level and shared timed-upgrade control at the left, with daily building upkeep at the right. Individual stages use the existing stage illustration, their shared quality and an operational/construction status. Construction previews the future level-1 stage without making it usable. The existing 1/3/5-stage upgrade rules are unchanged.

Each stage lists its planned scenes with film titles, scene names (or sequence numbers for older unnamed scenes), and inclusive forecast dates. Film titles open the existing project dossier. This uses the same reservations as pre-production, including labeled preparation drafts and estimated legacy allocations; it is not an actual shooting dispatcher. Empty stages explain where to assign scenes. The old global screenplay tiles, generic staffing/project blocks and inactive Assign stages action are removed from this screen.

The manager strip and table controls stay above a locally scrolling stage gallery inside the game viewport. No new worker role, salary rule, booking mechanic or save field is introduced.

### Direct access to the sound stage board (2026-09-13)

The sound stage complex shelf card opens `/game/pavilion` directly through the shared department navigation callback. Its artwork, title and Open complex action use the same destination. The former complex and nested stage inspector dialogs are removed; their forecasts are available on the department board. This supersedes the earlier shelf rule requiring a compact complex popup. Support facilities still open their encyclopedia entries, and construction cards retain their department setup navigation.

## Production department board (2026-09-13)

The production page now uses the same department staff strip and teal worktable as writing, pre-production and sound stages. The manager card uses the shared reverse actions and employee selector; the current building level sits at the upper left of the table, with daily upkeep at the right. Production retains its existing level availability; no new upgrade tiers or crew capacity rule is introduced.

Only films currently in production appear on this board. Paper-style project cards show status, estimated remaining shooting days, progress, standard quality icons, production spending, total spending and scene count. Their film team uses shared personnel action cards with View details on the reverse; the dossier exposes the full team. Both film titles and View film details open the project dossier. Open pre-production navigates to film planning, including when production is empty. The old unrelated global project tiles and generic manager/department blocks are removed.

The worktable's film list scrolls locally within the game viewport. Manager selection remains usable during construction and manager-related stoppages. Current production progression, blocking rules and stage transitions are unchanged.

## Responsive screenplay completion actions (2026-09-13)

Selling, archiving or leaving a completed automatic screenplay removes its report and restores the previous eligible clock speed before searching for the next story. The next automatic draft is generated cooperatively in short batches that yield to browser input and paint; the writer shows Preparing next story until it is commissioned. Duplicate resumes do not launch duplicate searches. Manual pause remains effective during generation.

## Film stage completion report (2026-09-13)

Non-writing stage results now share the screenplay completion dialog's ivory paper, teal desk and serif headings. The paper names the film and event date, with recorded spending for this stage, the amount before it and total project spending. These values come from the saved completion event. The report explicitly notes that studio payroll and building upkeep are not allocated to this stage; a recorded zero remains zero, and absent historical costs are shown as unavailable rather than reconstructed.

Beside the paper, box-office potential and artistic value use their standard Popcorn and Feather icons, labeled Before/After scores out of ten, and signed changes with improvement/decrease/no-change text. Changes agree with the displayed one-decimal scores. Employee experience appears underneath using existing reversible portrait award cards. No new cost attribution, quality formula, XP rule or persistence field is introduced.

Production-to-post-production results include editor and composer slots below the results. An empty slot opens the shared employee chooser, including the labor market even when there are no owned candidates. Assigned portraits expose Change and View details on their reverse. Nested selection and inspection preserve the completion report. Escape first turns an active reverse back; closing the result retains the existing stage-dismissal behavior. The header and Continue action stay visible while the report body scrolls locally on short viewports. This supersedes the generic bordered stage result and its unlabeled budget equation.

## Post-production department board (2026-09-13)

The post-production page now shares the writing, preparation and production department presentation: a manager portrait and horizontally scrolling editor/composer hand above a teal work table. The old page heading, all-stage project strip and separate Projects/Employees tabs are replaced by this single workspace. Each specialist shows availability or the active post-production film. Its reverse provides View details, View film for a single active assignment, and Dismiss employee; the Hire specialist slot opens the existing shared market chooser.

The table header keeps the building level/upgrade control at the left and daily upkeep at the right. Films appear as light manuscript cards with stage status, progress, estimated remaining days, standard rating icons, recorded current-stage/project spending, blocking reasons and film details. The editor and composer slots below each film use full portrait cards: click to reveal Change and View details. Empty slots open the shared role-filtered chooser, preserving its hiring path and busy-person assignment restrictions. Missing people are labeled Needs post-production team immediately, without waiting for a simulation tick.

The staff row and table header remain in the bounded viewport while films scroll locally. An empty department explains that films arrive after shooting and links to Production; hiring remains accessible above. Existing manager actions, construction/stoppage banners, specialist hiring/dismissal, project assignment and simulation rules are preserved. No new post-production capacities, levels, cost allocation or save fields are introduced.

## Distribution department board (2026-09-13)

Distribution now uses the same bounded department workspace as writing, preparation, production and post-production. A reversible manager portrait (or Assign manager vacancy) sits above the teal table. The table header shows the building level/upgrade control and daily upkeep. The generic page title, manager summary and cross-department film strip are removed from this screen.

Light film papers show current status, title, genre/rating, localized release dates, time to opening or closing, release progress, both standard rating icons, planned weeks and this week's screenings when the run is active. The historical `weeklyTheaters` field holds screening counts in the current MVP; the UI explicitly says Screenings to match the planner and the approved session-based economy. A future release shows zero progress and revenue. The financial block separates recorded box-office revenue, total project spending and the signed net result to date; a finished run uses Net result.

Plan release opens the existing period/session wizard when no plan exists. A planned film offers View release results, and all cards retain View film details. The empty state explains that films arrive after post-production and links to that department. Manager actions, release setup/results/extension dialogs, blocking decisions, construction/stoppage banners and simulation/save rules are preserved. Films scroll locally while the manager and level/upkeep header stay visible; no capacities, revenue formulas or new persistence fields are introduced.

The shared Assign manager vacancy label uses the same 12px font size as Hire writer (2026-09-13). Its rule overrides the department's inherited button font; the plus symbol retains its existing size.

## Aligned personnel hand and vacancies (2026-09-13)

Manager, writer, producer and post-production hiring slots share StaffVacancyCard: the same 2:3 footprint, transparent background, dashed border, 8px corners, 34px plus, 12px label, centered spacing and hover/disabled styles. This supersedes the separately styled manager vacancy and the earlier font-only correction. Existing role-specific labels, eligibility rules and chooser actions are retained.

The manager column and horizontally scrolling staff hand use matching 2px top, 5px horizontal and 7px bottom padding. Their cards share the staff-card width and align at both top and bottom, whether occupied or empty. At the desktop layout, a 28px visible gap separates the manager from the first staff card, versus the regular 14px gap between staff. Manager and staff names in this row use the same 18px type size. Scrolling remains local to the staff hand; the manager stays fixed.

## Writing and camera portraits (2026-09-13)

Peter Vane uses dedicated writing-desk artwork in every personnel surface. His former camera-studio image belongs to the new cinematographer Felix Rowan. Both use the existing personnel card and reverse interactions; see [assets and generation prompt](design/personnel-portraits.md#peter-vane-and-felix-rowan-2026-09-13).

## Universal enlarged card inspection (2026-09-13)

The user's revised requirement supersedes the dossier-style personnel dialog and the earlier rules placing dismissal, editing, personnel-management navigation and film links inside inspection. **View details** is now read-only card examination. Contextual operations stay on the originating department, roster, picker or editor card.

The shared `CardViewer` presents one large 2:3 card against a dark, softly blurred backdrop, without a surrounding paper popup. It fits the available viewport, up to 620 px wide, and shares the original illustration and rarity frame. Click the face to read the reverse; click the reverse or use Enter/Space to turn back. The card does not return automatically on pointer leave. A quiet turn control and an external close icon provide explicit keyboard targets. Escape and backdrop clicks close only the viewer and return focus to its opener. Long reverse content scrolls locally; scrolling or selecting text does not turn the card. Reduced-motion preferences disable rotation. Hidden sides are excluded from accessibility reading and keyboard navigation.

- Personnel fronts retain name, age, profession, gender, level, daily salary and trait names, with the shared XP ring and exact-XP tooltip. The reverse contains a named rarity, occupational description, the XP ring with current/next-step XP, birth date, employment, department, applicable contract details, trait explanations and current project descriptions. Salary, numeric level and age are not repeated on the reverse. There are no hire, dismiss, edit or navigation actions in the viewer.
- Story selection/collection reverses expose View details in addition to their existing contextual selection. The enlarged front retains the illustrated icon metrics; the reverse explains the story, cast ranges/gender requirements, modifiers and influences. Inspection never chooses the card.
- Building-plan reverses expose View details alongside their existing encyclopedia/construction actions. Enlarged fronts show the original plan art, identity, initial level and price; reverses explain purpose, construction duration, availability/research and uniqueness. Inspection never constructs or upgrades a building.

The studio employee roster now uses the same in-place action cards as departments. View details opens inspection; supported dismissal operations remain on the roster reverse for managers, department writers and post specialists. Editor pencil/delete controls remain outside inspection. These are presentation and action-placement changes only; employment rules, save fields and gameplay calculations are unchanged.

## Complete roster hiring professions (2026-09-13)

The shared Hire crew dialog on the studio personnel board includes Managers, Screenwriters, Producers, Directors, Camera, Actors, Composers and Editors. Switching profession filters the existing labor market and resets search/error state through the picker. All candidates keep the common reverse actions and read-only enlarged inspection.

Screenwriters join the writing department through its existing hiring action and display the current writer count/capacity and any restriction. Composers and editors join post-production through its existing specialist action; the department must exist or be under construction, matching access from the department page. Construction-time staffing remains allowed. Existing producer capacity and manager/crew employment rules are retained. Disabled hire actions explain the restriction; the click handler rechecks current availability and restrictions before hiring. Successful recruitment closes the picker, updates the roster and daily payroll, and announces the employee's arrival.


## Studio roster activity and contracts (2026-09-13)

The studio roster keeps large personnel cards, while department staff strips continue using compact contextual cards. The front contains identity, profession, level, salary and traits; an optional activity line directly beneath the profession states the current job. Managers name the department they manage; unassigned managers explicitly say “Not assigned · In reserve”. Other staff name their active film and stage or say “Available · No current assignment”, with a quiet amber tint for idle personnel. Historical authorship is not a current job. All below-card department, film and contract notes are removed.

Clicking reveals the existing in-place reverse: XP ring with exact progress, current activity, contract duration and end date, View details, Open department when applicable, Open film for an active assignment, and supported contextual dismissal. An expired contract adds Renew contract. A roster notice counts agreements due for renewal. View details continues to open the universal large flip card, with descriptive information only; management remains contextual.

Every market mode of the shared personnel picker shows one-year base salaries. The contextual Hire action opens a separate offer dialog for that employee; its 1–5-year selector defaults to one year and explains the additive 5% premium per extra year. The portrait salary, base rate, term premium, agreed daily rate, contract end date and confirmation label update together. Employment starts only after Confirm hire. Back, Escape or closing the offer returns to the candidate list without hiring and preserves its search and profession. Assignment of an already employed person never changes their contract. Renew contract opens a focused agreement dialog showing the old rate, current-level quote, selectable term, end date, and one explicit renewal action. This is a management dialog, not part of the read-only large card viewer. [Gameplay and grace-period policy](game-design.md#studio-wide-employment-contracts-2026-09-13).


## Compact manager action labels (2026-09-13)

The shared compact manager card uses **Change**, **Unassign**, **Dismiss**, and **View details** on its reverse. The card already identifies the employee, so action labels omit the repeated profession and fit on one line. All actions retain their existing behavior; unassignment still sends the manager to paid reserve.

The compact manager reverse shows the remaining days without a visible “Contract” prefix (retained for accessibility), with tighter internal spacing. All four single-line actions remain visible without scrolling at the standard 120 × 180 size.


## Individual hiring offer (2026-09-13)

The requested candidate-specific offer replaces the former contract selector above the entire market gallery. Keep the selected employee's large portrait with profession, level, XP and traits beside the term and salary breakdown. The body scrolls locally when needed; the confirmation footer remains reachable. Trait explanations appear in the offer. This transactional view is distinct from View details, which remains descriptive and action-free.

On confirmation, recheck market availability and contextual hiring eligibility, resolve current employee data, and pass the selected duration to the existing hire/assignment action. A withdrawn candidate or invalid assignment keeps the offer open with a clear error and no hire. A synchronous submission guard prevents duplicate activation. Canceling the offer restores focus to the invoking candidate action when it remains mounted; completing the hire retains each screen's existing destination behavior.


## Building shelf alignment and stopped departments (2026-09-13)

The building shelf starts immediately below the command bar, including any full-width save/recovery message. Workspace-only department stop and construction banners do not push the shelf down or create a blank strip above New building. The workspace retains its existing offset beneath those banners, and the shelf keeps local list scrolling.

Completed departments without operational staffing show only a compact terracotta alert icon beside the building name, matching the department stop banner palette. Its accessible label and tooltip identify stopped operations and explain that assigning a manager resumes work. This applies to sound-stage complexes too. Per the revised request (2026-09-14), the icon replaces the former status strip: no extra row, card height or border treatment is introduced. A selected building retains its gold selection frame. A stopped department does not also show the yellow attention dot; operational departments may still show yellow for pending reports and other attention conditions. Construction retains its distinct construction label and countdown. These are presentation changes only; operational rules remain unchanged.


## Six-department fullscreen studies (2026-09-14)

Two isolated pages compare a six-card side rail and a compact top row, with a persistent studio HUD and local scrolling. Internal buildings use capability/catalog dialogs, while department workspaces own the full screens. A separate collection compares authored rarity, base/developed attributes, large descriptive card reverses and trait cards. See the [interactive prototypes and specification](design/studio-futures.md). This delivery does not change live gameplay or saved campaigns.


### Personnel study: translucent faces and attribute help (2026-09-14)

The isolated [personnel study](design/personnel-attributes.html) uses full-card portraits with translucent dark shading beneath names, pay and abilities. Attribute labels include an information mark; hover, focus or click reveals a short explanation for each profession. Help is available on the enlarged reverse too, and does not trigger a flip. Escape dismisses help before closing the inspector.

Both gallery and inspection reverses return to the portrait on a repeated card click, or Enter/Space when the reverse has keyboard focus. There is no separate “Turn to portrait” button. Gallery actions such as View details and trait inspection keep their own behavior. This revision affects only the standalone studies.


### Department study: work summaries in navigation (2026-09-14)

The isolated [department study](design/studio-departments.html) defaults to side navigation to preserve workspace height. Both side and top department cards replace building counts with up to two active project names, stage progress percentages and thin progress tracks. The department name identifies the production stage. Full titles and work statuses are available in the project hover text. Extra items use a compact “+N more” summary; the whole card opens the department.

Distribution lists active publicity separately from the film’s production stage. Administration lists support work. Department research appears while in progress. Empty cards explicitly say there is no active work. Building counts stay in the department workspace. Top navigation has wider cards and local horizontal scrolling where six readable cards do not fit; the side shelf and workspace retain local overflow. No live-game UI or simulation is changed.


### Personnel study: illustrated trait rows (2026-09-14)

The isolated personnel study replaces text chips and full-width trait actions with 40px generated pictorial icons on both card sides, enlarged to 52px in inspection. Icons share their artwork with the trait collection and detail dialog. Hover/focus gives a short tooltip; click opens a separate trait dialog without flipping or losing the underlying employee card. View details stays a distinct reverse action. Multiple traits share one row; the empty example reserves the same alignment without displaying empty slots. See [prototype trait rules](design/studio-futures.md#multiple-trait-examples).


### Prototype roster proportions (2026-09-14)

The HUD team dialog uses the same card dimensions as the employee collection. The 620px enlarged height and 410px width limit are scoped exclusively to the individual inspector, rather than every card inside a dialog. The roster dialog can use up to 1240px of available width, giving four columns in the reviewed desktop viewport, with local gallery scrolling. Opening View details still uses the enlarged card.


### Prototype attribute help on values (2026-09-14)

Attribute tooltip targets move from labels to numeric values in the right column, on collection faces, roster faces and the enlarged inspector. Labels remain ordinary text, and information marks are removed. Only the hovered number is underlined. The tooltip includes the attribute name and description; focus and click remain available for keyboard and touch use. On the enlarged reverse, the resulting value is the help target, while the base-plus-growth calculation stays plain text. This supersedes the study's earlier label-based help interaction.


### Prototype traits on the face only (2026-09-14)

Employee trait icons now appear only on the portrait face, with their existing tooltip and detail interaction. Both the collection reverse and the enlarged inspector reverse omit the duplicate trait row. No replacement trait text is added. This supersedes the earlier two-sided icon treatment and leaves more room for reverse information and contextual actions.


## Nested Post-production workspaces (2026-09-14)

The standalone studio study keeps Post-production as one of six permanent department cards. Three compact selectors under its heading open Editing room, Recording studio and Scoring hall in place. A darker inset table contains the selected building heading, its own manager and specialist cards, then project work and links to the picture's other contributions. This supersedes the shared-manager layout for this prototype department only.

Editing and Scoring show populated teams; Recording initially shows an unbuilt state and a construction action. Once built, the same table shows its sample team and recording task. External service is a source label without a contractor picker. Film development stays implicit in Editing. Switching facilities preserves the surrounding HUD and department navigation; local workspace scrolling handles short windows. Both side and top navigation support the same nested view. Personnel cards reuse the existing enlarged inspector.


## Planned teams and era-dependent facilities (2026-09-14)

Future film-team UI should permit early selection of available downstream roles, including editor, composer and sound specialists, while distinguishing planned staff from people actively working on the film. An advance selection must not visually promise future availability. Availability conflicts and reservation behavior need a scheduling decision before implementation; the prototype does not add such controls yet.

The six-department navigation must accommodate eras from the 1920s through the 2020s and beyond. Post-production's internal facility selectors can grow with technology, for example to include a computer graphics / VFX studio with internal work or external service. The three current selectors and 1924 art direction are scenario examples. Later facility overflow belongs within the department, without adding permanent top-level cards or crowding the HUD. No new era selector, facility or staffing form is implemented in this documentation update.


## Compact departments and shared Post-production table (2026-09-14)

All six standalone department screens omit repeated department headings and descriptive subtitles. The selected navigation card supplies their visible identity; the main region keeps an accessible department label. Buildings and Research remain beside the working personnel controls. The prototype-only side/top navigation switch moves to a small HUD control.

Post-production building selectors now change only the personnel panel: each built facility has its manager and specialist cards; an unbuilt facility has a compact construction state. The panel keeps the same height across selections. Duplicate facility headings, descriptions, assignment notes and the separate final-assembly list are removed.

One shared film table stays below the personnel panel. A film appears once with labeled parallel progress bars and the person or external source for editing, sound and music. VFX is an optional future film-specific row, not a mandatory empty bar. Switching personnel preserves the film DOM and progress. Building Recording reveals its team without resetting or reassigning the existing external sound delivery. The fixed HUD and department navigation remain outside local workspace scrolling.

This supersedes the previous nested-table UI, while preserving separate managers per internal building. The early-era fixture is not a limit on future processes.


## Illustrated facility controls and light personnel strip (2026-09-14)

Post-production's facility selectors are independent narrow full-art buttons, using the existing Editing, Recording and Music building illustrations. A complete gold selection frame replaces the connected-tab treatment. No manager or specialist counts appear. Unbuilt facilities retain a small status label; a built facility without a manager uses a compact stopped icon and an accessible status rather than an expanded banner.

The personnel panel is a square-edged light strip spanning the complete workspace width. It retains the same height across facility selections, with a separate project table below. Employee card text keeps its light-on-dark artwork treatment. Buildings use a plus control and Research a flask control, both with accessible names and hover titles, aligned to the right opposite the facility cards. The building catalog uses the same facility-specific artwork. This presentation applies to the Post-production prototype in both side and top navigation layouts; the film table and simulation are unchanged.


## Built facilities, task estimates and portrait-only assignments (2026-09-14)

The Post-production personnel selector includes only constructed facilities. Unbuilt options remain discoverable in the plus/building catalog and join the selector after construction. Invalid selections fall back to the first built facility. This supersedes the previous unbuilt selector and inline construction state.

The light staff strip omits group headings (Building manager, Editors, etc.); roles remain on the cards. Its reduced height keeps the existing gap between manager and specialists without redundant labels.

Each film task retains its percentage and adds an independent remaining-days estimate. A film-level estimate is the maximum of its concurrent task estimates, not their sum; it appears as days until Post-production is ready without another progress bar. Example: Editing 9 days, Sound 4 days, Music 6 days gives 9 days overall.

A third personnel size is a 42×60px portrait-only assignment card with rarity border, no printed name or metrics. It sits alongside task progress; hover identifies the employee and click opens the existing enlarged inspector. External sound uses the recording-building artwork in the same footprint with a focus/hover explanation. Construction does not silently replace that external assignment.


### Facility toolbar navigation color (2026-09-14)

The Post-production facility toolbar uses the shared `--nav` dark blue background, matching the HUD palette. The light personnel strip and green film table retain their colors. This is a standalone prototype styling change.


### Task caption alignment (2026-09-14)

Post-production task rows place the employee name or External studio label on the left beneath the progress bar and remaining days on the right, aligned under the percentage. Tiny portraits and the overall film forecast remain unchanged.


### Full-art building catalog (2026-09-14)

The standalone department building catalog uses large portrait artwork cards instead of horizontal rows. Names, short capability descriptions and construction prices sit on a translucent dark gradient over the image. Clicking an available card immediately constructs it using the existing prototype behavior; constructed cards retain readable artwork and a checkmarked Built state and cannot be activated again. All department catalogs share the presentation, with facility-specific art for Post-production. The catalog scrolls locally within the bounded dialog. Long explanatory panels are omitted from this selection surface.


## Writing office desk layout study (2026-09-14)

Writing offers an opt-in Desk view alongside the unchanged List view. The workspace becomes a spatial office scheme: a manager desk oversees rows of writer desks. Each desk contains a compact full-art employee portrait and one manuscript card or an empty assignment area. Subtle desk rims and chair silhouettes identify physical workstations; manuscript progress and remaining days remain readable. Clicking portraits opens the existing card inspector. The manager and writer positions support assignment, replacement and unassignment through a local picker; vacant positions have a plus control. Writers cannot occupy two seats at once.

The office-level preview uses the current runtime capacity sequence (2, 5, 10 writer places at levels 1, 2, 3), independently of employee level. It changes the visible plan without charging for an upgrade. Higher-level seats retain their sample assignments when hidden by a lower-level preview. The expansion outline previews the next capacity. One fixture desk starts with Night on Harbor Street, another has an idle writer; empty seats appear at higher levels. Sample new-writing and revision assignments demonstrate one work card per desk. Removing staff keeps the manuscript and displays Waiting for staff.

The HUD and department navigation remain fixed; the floor scrolls locally. The original list and this exploratory floor have independent sample assignments, preserved when switching views. These interactions do not implement employment contracts, revision economics, time progression or campaign persistence.


## Central research department (2026-09-14)

R&D is the seventh illustrated navigation card in both side and top layouts, with up to two current technologies and their progress. This supersedes the six-card maximum and local Research buttons. Research controls now live in R&D. A light manager strip shows the manager and the counts of engineers, teams and active projects. Each engineer-led team pairs its portrait with one technology card, target department, capability unlock, percentage and remaining days. Empty engineer slots form no active team.

A capacity preview compares two and five engineer positions. Plus slots open the available engineer picker; occupied staff can be inspected or changed. Technologies opens the shared catalog, and each idle team can choose a project directly. Existing or completed technologies cannot be commissioned again. Advance 7 days advances all staffed active teams together. Manager/engineer vacancies visibly pause the affected work. The team board scrolls locally; HUD and department navigation remain bounded.

## R&D employee strip and blueprint projects (2026-09-14)

R&D uses the common light employee strip: manager first, followed by assigned engineers and available engineer-position slots. Team headings, count summaries and individual team containers are removed. The abstract team concept describes an engineer's work capacity, not a separate UI entity. Each engineer still handles one concurrent research project.

Current technologies appear as independent blueprint sheets with a blue drafting grid, quiet schematic linework, capability text, progress and remaining days. A 76×108px portrait card overlaps the upper-right edge with a slight rotation and paperclip treatment; it opens the existing employee inspector. Reserved heading space keeps it clear of the title. Missing engineers have an assign control in the same corner. Research projects scroll locally below the staff strip.

New research is available when a staffed engineer is free. The technology chooser names engineers instead of numbered teams. Capacity, costs, parallel advancement and completion rules remain unchanged. This supersedes the previous numbered-team board and paper-colored research cards.

## Employee inspector side actions (2026-09-14)

The standalone studio study now places employee actions in a vertical icon rail beneath the enlarged card's Close button. This explicitly supersedes the earlier prototype Change links below portraits and the reverse-action placement for these staffing actions; the live game's existing reverse pattern is unchanged. The rail remains visible beside either face, uses accessible action names and hover descriptions, and keeps Dismiss visually separated. Escape and Close dismiss the inspector.

Assigned employees expose Change, Unassign and Dismiss. Unassigned employees expose Dismiss only. Change opens a role-matched employee picker and retains the previous employee in the studio. Occupied candidates identify their current position; selecting one transfers that employee, leaving their previous position vacant. Vacancies use the same picker. R&D and Writing remove the links below their portraits. The shared inspector and employment registry also support other department and Post-production facility portraits.

The roster and HUD employee count now derive from the prototype employment registry (all 51 authored fixtures start employed), replacing the unrelated static 12-person example. Dismissed employees disappear from the roster, collection and assignment pickers. State remains local to the page and resets on reload.

## Post-production assignment portraits clipped to the sheet (2026-09-14)

In the standalone study, tiny assignment portraits overlap the left edge of the film sheet, aligned with the corresponding Editing, Sound and Music progress rows. Slight alternating rotations, shadows and horizontal paperclips reuse the attached-card language of R&D. External studio artwork receives the same treatment. The project grid reserves an outer gutter so portraits and keyboard focus are not clipped; progress, names, remaining days and employee inspection keep their existing behavior.

The attached Post-production portraits use a 50 × 72 px size (up from 42 × 60), overlap farther onto the sheet, and place the horizontal paperclip on their outer left edge. Task text has a matching inset so the larger portraits do not obscure names or progress.

## Unified Post-production surface comparison (2026-09-14)

The standalone Post-production workspace uses one muted sage-gray surface (`#a6b2aa`) for both the employee strip and film table. This replaces the pale employee band and dark green table with a continuous field; remove the band border while retaining the dark blue building toolbar and navigation. The gray is darker than the former employee strip, contrasting with cream project sheets and dark portraits. This is a Post-production color study; other departments retain their existing surfaces until reviewed.

## Film-strip Post-production project cards (2026-09-14)

The standalone Post-production project replaces the cream paper and offset second-sheet shadow with a single charcoal film-strip surface, narrow dark edge bands and repeated sprocket holes. Warm ivory type and pale gold progress tracks retain contrast. Employee portraits stay clipped to the left edge beside their task; their three-pixel borders use authored rarity colors, including on hover. Contractor artwork keeps a neutral border. This supersedes the earlier paper-sheet appearance only for Post-production; R&D retains blueprint cards.

## Alternating Post-production attachments (2026-09-14)

Post-production assignment portraits now alternate left/right/left by task row. The portrait-only cards use the same 76 × 108 px footprint as R&D attachments, with paperclips mirrored to the outer edge. Progress rows reserve equal 40 px insets on both sides so their tracks and captions stay aligned. The film table reserves outer gutters and inter-card space for both sides; alternating portraits can overlap adjacent rows vertically without covering their content. Rarity borders and inspection behavior remain unchanged.

The compact 64 px / 8 px spacing experiment was rejected as visually crowded. Restore the previous 88 px minimum row height, 16 px gap (11 px in the existing short-viewport rule), and 8 px task-group margins. Keep the alternating 76 × 108 px portraits.

## Post-production task vacancy cards (2026-09-14)

An unassigned internal Post-production task displays an attached dark teal vacancy card with a dashed border and centered plus, matching the R&D research vacancy. It retains the alternating position, size and outer paperclip. The placeholder is a keyboard-accessible button that opens the role-specific picker for the associated facility position; choosing an employee restores the task portrait and resumes the existing progress. External contractor cards remain illustrated service cards.

## Unified department project surfaces (2026-09-14)

The standalone `docs/design/studio-departments.html` study now extends the approved Post-production sage-gray work surface (`#a6b2aa`) to R&D, Writing and Pre-production. Personnel and project areas share one continuous background. A navy utility bar stays above a horizontal manager-first employee strip; projects scroll locally below it. Writing's optional Desk view remains available.

R&D project cards are single blueprints: remove the offset second blue sheet while retaining the drawing grid, inner drafting border, subtle shadow and clipped engineer portrait. Writing uses cream manuscript stacks with an assigned screenwriter portrait clipped at the upper-right corner. Pre-production uses the same paper-card layout with its producer. These attachments reuse the R&D 76×108 portrait size, paperclip and rarity border, and open the existing personnel inspector. Vacancies use the existing dashed plus-card assignment pattern.

Writing project cards read the same assignments as Desk view, including revisions, vacant positions and preserved progress. The initial preparation project reads its producer from the existing preparation staff position. This is a prototype presentation change, not a new campaign scheduling rule. Staff unassignment remains visible on both the employee strip and project attachment. Screenplay market, location selection and construction remain reachable through the utility bar, replacing the large explanatory capability cards on these two boards.

## Compact HUD and approaching-event ribbon (2026-09-14)

The standalone studio study now has a 44 px HUD containing the studio name and icon/value controls for budget, reputation, employees and the film calendar. Visible metric subtitles and the wordmark tagline are removed; accessible names and hover labels retain their meaning. The date moves into a 70 px ribbon immediately underneath, before either department-navigation layout.

The ribbon anchors today's date on the left and places future milestone icons to its right on a linear 30-day scale. Nearer events sit closer to the date. Icons distinguish screenplay completion, preparation, shooting, post-production and technology readiness. Hover shows a name and exact estimated date; activation opens details and an Open project action. Events on the same day share a counted marker. A local horizontal viewport preserves readable spacing when the ribbon is narrower. The shell stays bounded to the game viewport.

Forecasts reuse current sample task estimates, including writer and engineer assignments and the longest parallel post-production task. Waiting tasks with no reliable finish date are omitted. The initial examples show four film-stage milestones and two research milestones. Future scheduled awards and historical technology-availability dates can use the same presentation; this iteration does not invent award fixtures or equate research completion with historical discovery.

A small play/pause control previews days passing across the ribbon, with smooth movement toward the fixed date area and a Return to today action. The date is explicitly labeled Time preview while offset. Preview stops after 30 days, respects reduced-motion preferences, and does not change budgets, staffing, task progress or the studio clock. This remains a visual prototype; the existing research-only Advance 7 days control is not converted into a general simulation clock.

### Six-month ribbon revision (2026-09-14)

This supersedes the 30-day scale, scrolling viewport, grouped day markers and intermediate event dialog above. The ribbon now fits exactly six equal-width calendar-month spans into the available width, without horizontal scrolling. The window runs from the displayed date to the same day six months later; month-end dates clamp to the last valid day. Event positions interpolate within each month span so different month lengths and year boundaries remain accurate.

Markers are 22 px, with 16 px symbols. Nearby events retain their individual dates and direct targets, using compact vertical lanes to prevent overlap; lanes are recalculated when the window changes size. The current six-event sample uses two lanes at the review width. Hover and keyboard focus show the shared descriptive tooltip with project, milestone, estimated date and remaining days. Clicking immediately selects the relevant department and opens that project or research inspector, with no intermediary event window. Time preview and reset remain available, now across the six-month horizon; simulation state remains unchanged.

### Research timeline landing and future controller navigation (2026-09-14)

Activating a research milestone on the standalone timeline now selects R&D, reveals the corresponding blueprint in its local project board, and gives that card keyboard focus and a gold outline. It does not open the research inspector. Selecting another milestone moves the outline to that blueprint; only one timeline target is highlighted. The existing explicit research-title and employee-detail interactions remain available.

Future direction: gamepad navigation should use a coherent visible focus/selection treatment across departments, project cards and timeline events. TODO for that separate interaction pass: define directional movement between regions, confirm/back behavior and focus restoration. No gamepad bindings or controller integration are implemented in this revision.

### Shared layout for the remaining departments (2026-09-14)

Production, Distribution and Administration in the standalone studio study now use the same sage-gray surface, navy utility toolbar, manager-first horizontal staff strip and locally scrolling project/task board as Writing and Pre-production. All standard department workspaces therefore follow the shared light-surface composition; the optional Writing Desk view remains a separate layout comparison.

Production reuses the paper project card with its assigned director portrait at the upper-right, retaining progress, estimates, film inspection and staffing actions. Distribution retains its film/publicity cards and campaign action. Administration retains its staff-support and finance cards. Both use the common paper-card dimensions and typography. Their existing contents and actions are preserved; no new specialist assignments or simulation rules are introduced for administrative/publicity tasks. Construction is reached through the toolbar plus instead of a redundant row beneath the board; Production and Distribution expose the film calendar, and Administration exposes the employee roster.

## Distribution specialists and cinema-ticket projects (2026-09-14)

The standalone Distribution screen retains the shared sage-gray workspace and navy toolbar. Its staff strip shows the manager followed by three Distribution specialists, using newly generated 1920s booking-office portraits. Producer cards are no longer used for these positions. Full employee cards expose the four proposed profession attributes and existing change/unassign/dismiss actions.

Films currently in cinemas appear as warm ochre or muted rose admission tickets: a thin inset border, numbered booking reference, side notches and dashed perforation separate the main ticket from its lower stub. The main body shows the film, cinema count, admissions, box office, remaining run days and elapsed release schedule. The stub identifies the responsible specialist and retains Open film. A 76×108 rarity-framed portrait is clipped over the upper-right corner, matching research and screenplay attachments. An unassigned position uses the existing clickable dashed placeholder; assigning through it updates the staff strip and ticket together.

Two authored releases make the board reviewable. Early publicity for The Last Light remains available through the toolbar while that film is still in post-production. Release-end milestones appear on the shared six-month timeline and open their film in Distribution. All values remain illustrative and reset on reload; this does not introduce a box-office simulation. [Portrait files and generation prompts](design/distributor-portraits.md) are recorded separately.

## Administration facility switcher (2026-09-14)

The standalone Administration study now uses the same narrow photographic building buttons as Post-production. Studio office and Staff support center are initially built; the selected button has a gold frame and controls a manager-only staff strip. Building selection updates that strip in place, preserves keyboard focus on the chosen button, and leaves the support/finance task board unchanged. The shared light workspace and local board scrolling remain. Employees and construction stay available on the right.

Each building has an independent manager assignment with the shared inspect, change, unassign and dismiss actions. A vacant building shows the familiar plus-card and a stopped marker in its selector. The legal office appears after construction with an empty manager position. The support center has unique generated 1920s welfare-office artwork, reused in its selector and construction card; the studio office keeps its existing illustration. See [asset provenance](design/staff-support-center-art.md).

## Compact employee portrait shading (2026-09-14)

Compact employee cards in the standalone study now share the full card's translucent navy gradient across the portrait, fading from transparent above the face to dark translucent shading at the bottom. The text container itself is transparent, so artwork remains visible behind the name, role and salary without a solid-color lower block. Card geometry, rarity borders and interactions are preserved. This shared treatment also applies to compact cards in staff pickers and the optional desk layout; portrait-only attachments remain unchanged.

## New screenplay toolbar action (2026-09-14)

The standalone Writing list board displays only existing screenplay projects; it no longer renders an idle writer as a large New assignment button. A Write new screenplay button in the department toolbar opens a picker containing only assigned, idle writers within the active office capacity. Selecting a writer creates the existing sample new screenplay on that desk. The action disables when every assigned writer is busy, when no writer is assigned, or when the office has no manager. A title explains the unavailable state. Availability is checked again when opening and starting work.

The optional Desk view also exposes the toolbar action and retains its desk-specific writing/revision experiment. Both layouts share assignments and immediately reflect a newly occupied desk. This moves the prototype entry point without changing live screenplay mechanics.

## Future administration services (2026-09-14)

Future Administration navigation should retain Studio office and Staff support center and add Facilities maintenance as a separate building using the existing photographic facility-selector pattern. Staff support's current identity and illustration remain appropriate; they are not renamed to maintenance. Its possible bar, restaurant and banquet-hall improvements belong to a later building-upgrade design pass. Facilities maintenance needs a separate service-workshop identity and manager presentation when implemented.

The contractor-choice UI should eventually distinguish the contractor's base price and duration from the maintenance manager's adjustments and show the final offer before commitment. Specific controls and calculations depend on the open design decisions in [the game design document](game-design.md#staff-amenities-and-facilities-maintenance--future-direction-2026-09-14). No screen changes are included in this discussion-only revision.

## Administration construction and recovery examples (2026-09-14)

The standalone prototype now adds a built Facilities maintenance office with a dedicated generated workshop illustration and its own manager, Charles Whitmore. Staff support center is preserved as employee services with possible future hospitality amenities; it is not relabeled as rehabilitation. See [maintenance artwork and prompt](design/facilities-maintenance-art.md).

Administration's shared board replaces the generic support/finance explanation cards with two concrete examples. A construction work order shows the Location bureau in Pre-production, its description, 40% progress, 12 remaining days, current work phase and Hawthorne & Sons as contractor. A warm gridded stock background, striped header and architectural line drawing distinguish it from research blueprints. The maintenance manager portrait is attached at the upper-right with its rarity frame and opens the existing inspector. Its assignment follows the maintenance manager slot; vacancies use the standard plus placeholder.

The adjacent personnel folder shows Marta Ilyin on paid recovery leave for sustained exhaustion, with her portrait clipped at the upper-right, external care-provider arrangement, assignment availability and a review in 10 days. A review date is not a recovery percentage or promised outcome. Open case uses the existing leave-review illustration. The separate rehabilitation building's ownership, staffing and relationship to Staff support remain undecided; no rehabilitation building is added by this example.

The Administration navigation card summarizes the construction progress and the employee's review status. Switching administrative buildings changes only the manager strip. Budget remains accessible through the toolbar. Location bureau is marked Under construction in the preparation building catalog and cannot also be purchased immediately while this illustrative work order exists. These examples do not introduce a timed construction simulation or charge the sample contract again.

### Construction attachment depicts the building (2026-09-14)

The construction work order now carries the target building's image instead of its coordinating manager portrait. It uses the same artwork resolver as the building catalog. The existing Location bureau catalog artwork is 1024×1536, so the attachment keeps the portrait orientation and paperclip treatment. Activating it opens construction details. The manager remains in the facility staff strip and named in the work details. This supersedes the manager attachment described above; the recovery file's employee portrait is unchanged.

### Shared project progress and remaining-time navigation (2026-09-14)

The department study uses one progress layout on screenplay, preparation, production, parallel post-production, research, cinema ticket, construction, and recovery leave cards. The top row has the activity at left and percentage at right; a four-pixel bar separates it from contextual detail at left and remaining days at right. Paper, film and blueprint surfaces keep appropriate contrasting bar colors. The optional writing desk view uses the same component. Missing staff displays `Paused` instead of an unsupported completion estimate.

Department navigation retains its compact filled bars but shows remaining days instead of percentages. Writing entries use current desk assignments, research entries use their calculated duration, and post-production uses the longest parallel task. The recovery file has a matching progress entry. Its percentage represents elapsed time in the current leave period until the follow-up review (initially 4 of 14 days), not a medical recovery score. At 100%, the review is due; employment and leave remain in place. This replaces the earlier text-only review block without changing recovery rules.

### Larger project attachments (2026-09-14)

Attached employee and building portraits on all department project cards use a 114 × 162 px format, 1.5 times the previous 76 × 108 px size. This includes vacant assignment placeholders, research blueprints, screenplay and preparation/production sheets, cinema tickets, construction orders, recovery files, and alternating post-production portraits. Heading clearance and parallel-task horizontal insets accommodate the larger photographs; employee strips retain their existing size. Post-production keeps its established vertical row spacing.

### Post-production portrait balance (2026-09-14)

Post-production uses smaller 88 × 126 px attached portraits, between the original 76 × 108 and the larger 114 × 162 format retained by other departments. Alternating task rows have an 84 px minimum height, 12 px gap and 50 px symmetric horizontal insets. The task group has 20 px outer vertical margins to clear the film heading and footer without excessive height.

### Preparation facility toolbar (2026-09-14)

The pre-production toolbar shows photographic cards for built facilities and the pending Location bureau, using the same building art as the catalog and construction task. A white-and-yellow diagonal stripe across the pending card's top and an `Under construction` label distinguish it from usable facilities. Clicking it opens the existing construction details; built cards show their facility description. The pending bureau remains unavailable for location scouting and cannot be purchased again. Newly built preparation facilities appear automatically in the toolbar.

The preparation toolbar construction stripe now matches the work-order card exactly: muted ochre `#a77a3e` and sand `#dfcd9e`, with 10 px diagonal bands. This supersedes the brighter white/yellow toolbar treatment.

## Unified department buildings and persistent manager (2026-09-14)

All seven department screens share a building header. Built buildings show artwork, name and level and support selection; pending construction is grouped separately behind a divider, retains the muted construction stripe, and opens its work order without replacing the selected usable building. A persistent plus button opens the building catalog and shows the count of unlocked, unbuilt, non-pending choices, including zero. The catalog and counter use the same year/technology checks; affordability is checked separately at purchase.

The second header row contains selected-building actions, details and Upgrade (or disabled Max level). Every built building offers levels 1–3 in this study. Upgrade details quote the next level, cost and capacity change where applicable; acceptance deducts the quoted budget once and applies the level. Writing and R&D no longer expose free level preview selectors. Passive/support facilities also upgrade, but their future bonuses are deliberately unspecified.

The employee strip always begins with the department manager, separated by a subtle vertical rule from the selected building's specialists. A staffless building shows a short explanatory label. Switching buildings updates only the header and specialist strip, preserving the project board DOM, progress, attachments and local scroll position. The optional writing desk board uses this same outer header and manager strip.

Fixture staffing: Writing office has writers; Story library and Writers' room are support facilities. Planning office and Location bureau have producers, Props workshop is support. Production office has directors, Sound stage has actor positions, Camera workshop has cinematographer positions. Post-production switches between editors, composers and sound specialists, under Julian Frost. Booking and Publicity have distribution specialists; Print exchange is support. All administration buildings share Charles Whitmore and currently have no additional staff. Research office has engineers under Irene Vale. Building upgrades expose more vacant positions; they do not silently hire employees.

The old facility-specific manager slots are removed. Warren Pike, Selma Brooks and the former Scoring hall manager remain on the studio roster, unassigned. Unassigning the post-production manager pauses all three work tracks until a department manager is assigned; switching buildings never resumes a paused task. Construction details reference the administration manager. This supersedes prior screen notes assigning one manager per building.

## Project materials by production stage (2026-09-14)

The department study now distinguishes the first three stages by physical object, preserving its common progress layout and attached portrait sizes. Writing keeps the existing manuscript stack. Pre-production uses an olive-kraft folder with a projecting stage tab, a visible spine and an inset preparation sheet, with the producer's photograph attached. Production uses a charcoal shooting slate with an ivory diagonal clapper bar, a hinge detail, light text and the director's attached photograph. It has no sprocket holes, keeping it distinct from post-production's film strip. Percentages, remaining days, contextual details and the Open film action retain their shared positions and behavior.

## Paperclip variation and attachment tilt (2026-09-14)

All project-attached portraits, building images and vacant attachment placeholders receive a random initial tilt of 5–10 degrees clockwise or counterclockwise, plus a randomly selected muted brass, copper, silver, sage, mauve or blue paperclip. These choices are cached by project and attachment position for the page session, so rerenders, building navigation, employee replacement and progress updates do not reshuffle them. Reloading the disposable study creates a new arrangement.

The clip is a continuous double-loop wire silhouette with a subtle metallic highlight and shadow. Top attachments use a vertical clip; alternating post-production attachments retain outward-facing horizontal clips. Hover and keyboard-visible focus straighten the attached card to zero degrees relative to the project; leaving it restores its original tilt. Post-production retains its vertical centering during the transform. Motion respects reduced-motion preferences, and clip color is decorative rather than a rarity/status signal.

### Restored paperclip treatment (2026-09-14)

The heavier bridging-clip experiment was reverted after visual review. Top attachments again project 24 px above the project, with the earlier 23 × 43 px thin wire clip and subtle shadow. Post-production restores its outward-facing 19 × 37 px clips. Random initial tilt is reduced to 5–10 degrees in either direction; session-stable colors and zero-degree hover/focus straightening remain.

### Subtle layered paperclip refinement (2026-09-14)

Clips are enlarged by 20% from the restored thin treatment, without increasing the wire's relative weight or shadow. Separate rear and front wire layers let the photograph hide the external return loop while the inner loop remains visible on its face. Top project attachments move down only 6 px, from -24 to -18 px; post-production retains its established portrait positioning. Signed 5–10 degree tilt, random clip colors and hover/focus straightening are preserved.

## Light dialogs and building upgrade cards (2026-09-14)

Ordinary prototype dialogs, including staff selection, team galleries, building catalogs and detail panels, use the same light work-surface background as department desks, with dark text and light form fields. Photographic employee/building cards retain their own light caption text and rarity frames. Enlarged employee inspections retain their transparent wrapper over the dimmed backdrop.

Building upgrades now appear as a single full-art building card over that backdrop, without a surrounding panel. The card reuses the catalog artwork and shows the department, building name and description, current-to-next level, and specialist-capacity change where applicable. A full-width gold button below the card explicitly states the target level and quoted price; insufficient funds disable it and show a short explanation. Close and Escape remain available. The existing upgrade cost, capacity rules and immediate application are unchanged; this replaces the prior text-only upgrade dialog.

## Floating building purchase cards (2026-09-14)

The construction catalog now shares the transparent-over-backdrop treatment of building upgrades and employee inspections. It has no visible surrounding panel or heading; the accessible dialog title and close button remain. Only unlocked, unbuilt, non-pending buildings appear, matching the department header's available count. Each illustration is a non-interactive card with an explicit full-width Build button and price directly underneath. Insufficient funds disable that button; an empty catalog explains that no buildings are available. Built and pending facilities remain in the department toolbar. Long catalogs scroll locally, preserving the close control. This supersedes the prior mixed catalog of built, locked and available buildings and the whole-card purchase action.

## Writing department uses project cards only (2026-09-14)

Removed the optional Desk view/List view switch and the spatial desk renderer, including its desk furniture styling and legacy per-desk New assignment chooser. The writing department now always uses the unified project-card board. The existing Write new screenplay action, writer selection, assignment/progress data, staffing capacity, project details and timeline navigation remain available. This supersedes previous notes offering a separate writing floor-plan view.

## Single-row three-month event forecast (2026-09-14)

The studio timeline is now a compact, single row of individual milestone icons ordered by their existing due dates. Icon spacing is uniform rather than proportional to time; there are no month labels, ticks, connecting scale or stacked collision lanes. The forecast includes today through three calendar months ahead, with month-end clamping. Exact dates and remaining days stay in hover/keyboard tooltips, and clicking keeps the existing project/department navigation. The current-date block and non-simulating time preview remain; preview uses the same three-month horizon. No project dates or durations change. This supersedes the six-month, month-divided timeline.

## Compact timeline with spaced events and shared department symbols (2026-09-14)

The forecast ribbon is 44 px high and shows the date without the Today caption. Its subtle line has no month labels. All events remain in one horizontal row: the layout reserves a separate slot for each event, then distributes the remaining width according to time until its existing due date. Equal or close dates therefore stay adjacent without colliding, while longer intervals leave larger gaps. Preview animates positions toward the current date, removes past events and can reset without advancing the studio simulation. The horizon remains three calendar months. This supersedes uniform icon spacing.

A shared SVG symbol set supplies both timeline markers and icons before all seven department names, including an administration building symbol. Icons are decorative to assist recognition; existing text labels, tooltips and navigation remain accessible.

## Administration projects in the forecast (2026-09-14)

The timeline includes the active construction work order's completion estimate and the employed person's recovery-leave follow-up review. Both use the Administration symbol and the same remaining-day values as their project cards; a review is not presented as guaranteed recovery. They participate in the existing three-month filtering and chronological spacing. Clicking either opens Administration and focuses/outlines the corresponding project, without an extra dialog. Completed construction and leave for a person no longer employed are excluded.

## Matching vacant staff cards (2026-09-14)

Empty department-manager and building-specialist slots share the attached project vacancy treatment: a solid dark card, a pale dashed border, and a single centered light plus. Portrait caption gradients are excluded from vacancies. Assignment roles remain available in tooltips and accessible names, and clicking opens the existing staff chooser.

### Visible assignment roles (2026-09-14)

Personnel-strip vacancies now show “Assign” and the relevant role beneath the plus, centered in the same pale color. This applies to managers and all building specialists and supersedes the plus-only strip treatment; attached project placeholders retain their existing compact appearance.

## Labeled project vacancies and floating staff selection (2026-09-14)

Attached project vacancies now show Assign and the required role, including post-production specialists and research engineers. Hover and keyboard focus retain the solid dark card fill; the frame highlights and the existing tilt straightens. Personnel-selection dialogs display only the selectable portrait cards and a close control over the dimmed backdrop, with no panel fill or border. The heading and explanatory context remain available to assistive technology, and card captions retain availability or reassignment information. Long lists scroll inside the chooser. This also applies to the screenplay writer chooser; selection rules are unchanged.

## Department rosters and large hiring cards (2026-09-14)

The specialist strip shows all employed people in the department’s professions, independently of project assignment and selected building. Idle and recovering employees remain present. A single dark Hire [role] card appears when there is room to recruit, replacing the previous per-position Assign placeholders. Managers keep their explicit Assign vacancy and shared reassignment pool. This supersedes specialist-slot vacancy behavior above.

Project assignment and recruitment use portrait cards approximately twice the previous dimensions (280 × 410 px). Transparent overlays wrap cards into multiple centered rows and scroll locally while the close button stays reachable. Assignment shows employed candidates only, with unavailable/recovery/busy states clearly labeled and disabled. Recruitment shows labor-market candidates with an explicit priced Hire button beneath each portrait and the daily wage on the card. Hiring consumes capacity, adds the person to the strip and assignment selectors, and removes them from the market; it does not assign a project. Staffing rules and prototype fixture changes are recorded in the game-design document.

## Candidate details and contract-offer workspace (2026-09-14)

Recruitment candidates use the same complete front/detail-reverse renderer as employee inspection, including base/developed attributes, trait icons, rarity and level. Each card turns independently with pointer or keyboard input; trait details remain available. A separate unpriced Hire button beneath it opens the contract workspace without employing the candidate.

The contract offer is a light modal with candidate identity/art on the left and selectable 1/2/3-year terms on the right. The quote updates daily salary, term dates, total salary commitment and the amount due on signing. A clear Confirm hire action is separate from Back to candidates and Close. Selection/cancellation has no employment or budget side effect. The workspace can later accommodate negotiated extras without folding them into the candidate gallery; no speculative bonus controls are included now. Salary and contract fixture rules are documented in the game-design document.

## Prototype HUD aligned with the main application (2026-09-15)

The department and personnel studies now reuse the installed Lucide icon paths used by `StudioHud.tsx`: Wallet for funds, Star for reputation, Users for employees, Clapperboard for films, Layers for the collection and BookOpen for the encyclopedia. Stroke, size and muted foreground color are consistent; icon-only actions have accessible names and hover titles.

Collection and encyclopedia buttons open local, bounded reference dialogs and retain department selection and simulation state. Collection browsing includes the authored personnel catalog, building cards and traits, plus a link to the existing story-card study in another tab. It does not imply that all catalog personnel are hired or all buildings are owned. The encyclopedia lists the study's building descriptions, built/construction/availability states and example research topics. Both have a fixed heading/category row, local content scrolling and normal close/Escape behavior. These are prototype reference views, not new live-game collection or technology rules.

## Large weekly studio calendar — prototype (2026-09-15)

The calendar opens as a near-full-viewport light dialog with a fixed title/close control and locally scrolling schedule. Its 13 columns are actual Monday–Sunday weeks, starting with the week containing the current studio date. Each header prints its month and day range, including both months when a week crosses a boundary. The current week is highlighted; there are no project-name columns or boxed body cells.

Activities appear as continuous bars containing the project title and shared department icon, with a small stage label. Each bar fills every week that its date interval touches. End dates are exclusive for placement, so an activity ending at the start of Monday does not fill that next week. Hover, keyboard focus and accessible labels expose the exact occupied date range. Clicking a bar opens the corresponding screenplay or film. Related stages are grouped together on adjacent lanes, allowing rounded weeks to overlap visually without hiding either stage.

Current activities use remaining work from the existing project forecasts; paused work is listed as waiting for staff instead of receiving a false finish date. Preparation and production films also show authored future production/post-production estimates, marked Planned with a lighter dashed bar. A writing project does not automatically acquire a committed film-production schedule. Only active publicity appears, and may overlap editing. See [the scheduling boundary](game-design.md#weekly-calendar-planning-boundary-2026-09-15).

## Daily calendar scale and sequential film lanes (2026-09-15)

This supersedes the whole-week rounding and separate stage lanes in the preceding calendar study. The same 13-week horizon now has 91 equal day columns, with day numbers below month headings spanning exactly that month's visible dates. The current day is highlighted, and weekends are subtly shaded. Month groups handle partial months and year changes. The viewport and local scrolling remain bounded.

Bars start on their actual start day and stop before their exclusive end day. A preparation stage finishing on September 19 and production starting on September 20 therefore meet at one boundary without occupying the same date. Sequential preparation, production and post-production blocks share one film row, retaining each block's department icon, project name and stage label. Genuine concurrent activities, such as publicity alongside editing, use an additional lane within that film's group. Short labels wrap; complete names and date ranges remain accessible in the bar tooltip and accessible label. Underlying forecasts and authored future-duration fixtures remain unchanged.

## Retained studio-wide calendar and compact bars (2026-09-15)

**Approved revision:** this supersedes the fixed 13-week window, remaining-work-only bars and film-only scope above. The calendar includes screenplays, film stages, active publicity, research, construction and employee recovery leave. It starts at the earliest unfinished interval's original start and ends at the last known planned finish. Each day retains a fixed width; longer schedules scroll horizontally within the dialog. Officially completed intervals disappear, allowing the origin to advance. An unfinished interval stays visible in full even after its forecast end has passed.

An orange current-day cell and a vertical line behind the bars show time passing without resizing activities. Consecutive stages of a project remain on one row; simultaneous work uses another lane. Bars are 36 px high, separated by 10 px, with an 18 px department icon and a single-line project title. Stage names, exact occupied dates and Planned are available through hover/focus help and accessible labels. Solid and light dashed styles distinguish current and planned work. The date-range summary, separate current-date caption and explanatory footer are removed. The daily header remains sticky; vertical scrolling is available when the number of projects requires it, rather than expanding the page.

The prototype caches dates per task/stage. Existing fixtures have authored historical start dates; newly started tasks use the studio date. Time preview only moves the marker; it does not complete work. See [the scheduling boundary](game-design.md#retained-studio-wide-calendar-boundary-2026-09-15).

Future TODO: category filters; separate dated cards for one-day milestones such as awards, so they do not need illegibly narrow duration bars. These ideas are recorded, not implemented as controls.

## Fixed department sidebar — prototype (2026-09-15)

**Approved revision:** the left department sidebar is the only navigation layout in the standalone studio study. Remove the HUD's Top nav / Side nav comparison button, its layout state and switching handler, and all top-navigation-specific styles. This supersedes earlier side/top layout comparisons. The seven department cards retain their project summaries, selection and local scrolling; the HUD retains its resource, calendar, collection and encyclopedia controls.

## Department actions without global duplicates — prototype (2026-09-15)

**Approved revision:** retain the action row beneath building cards, but reserve its primary group for department capabilities. Remove duplicate Studio calendar actions from Production/Distribution and Budget/Employees actions from Administration; these remain globally accessible through the HUD/date. Department actions do not depend on which building card is selected: writing and the screenplay market remain available throughout Writing, location selection throughout Pre-production, publicity throughout Distribution when its bureau is built, and recovery/construction tools throughout Administration when the respective support/maintenance facilities are built. Building selection still determines Building details and Upgrade. Hide Upgrade when that building reaches its maximum level.

Additional buildings or technologies can later add department actions or contextual capabilities. No new gate is imposed on the screenplay market. Moving building descriptions and upgrade comparisons into a focused encyclopedia entry remains a future design option; the existing building-detail inspector is retained in this revision.

## Administration work stays on the table — prototype (2026-09-15)

**Approved revision:** remove Recovery file and View construction from the department toolbar, Open case and View works from the table cards, and both redundant work-detail dialogs. Recovery arrangements, availability, progress and salary retention remain on the recovery card; the construction card retains its building description, phase, progress and contractor. The attached employee portrait still opens employee details.

The attached building card and the small under-construction building tab open the building-description inspector, including its department and construction status, rather than a second construction progress report. The calendar and timeline navigate to and highlight the relevant Administration table card. Building encyclopedia deep links remain a future option; no placeholder link is added.

## Right-hand building cards and contextual inspection — prototype (2026-09-15)

**Approved revision:** replace the upper building tabs and their selected-building actions with a right-hand building column. The column starts below the compact department-action toolbar and spans the personnel/project area. Built buildings appear first, followed by construction cards; a gray dashed placeholder of the same size follows them, showing a plus and the number of currently buildable options. The column scrolls locally. Building cards are no longer selection tabs: inspecting one does not change staff, projects or department capabilities. Remove the selected-building state and switching handler.

Clicking a building opens a full-art card on a transparent dialog over the dimmed studio, matching employee inspection. The adjacent book icon opens the encyclopedia's Buildings section and focuses the corresponding entry. The upgrade icon appears only for a built, non-max-level facility and leads to the existing explicit confirmation below its upgrade card. Under-construction cards show their progress and remaining time, with no upgrade action. The construction attachment on the Administration table uses this same inspector, including the correct department reference.

Only department-specific actions remain in the narrow top toolbar. Departments without such actions have no empty toolbar height. The manager, all employed department specialists and projects stay in their existing table area. Building, staff and project overflow remain local to the bounded viewport. Purchase/upgrade costs, capacities and the prototype's immediate-build behavior are unchanged.


## Accepted prototype composition and completion results (2026-09-16)

The user accepts the standalone study's current visual style and overall composition as the baseline for future main-application work: department navigation on the left, a compact global HUD and event ribbon, a staff hand above the project table, and building cards on the right. Further detailed flows should evolve in the main application; this acceptance is not a request to migrate the entire prototype now.

When an activity actually completes, show its result in a separate result window, following the main application's existing completion flow. Reaching a forecast date is not itself proof of completion: blocked or delayed work must not produce a false result. The standalone time preview remains non-simulating; no result-window demo is added.

Remove the standalone **Choose a location** toolbar action and its sample picker. Location scouting is a facility capability; the player decides outdoor versus stage shooting within the film's preparation/scene plan. Existing screenplay creation and film preparation flows are the starting point for further design, not a request to rebuild those screens. The prototype's empty preparation toolbar collapses using the existing layout rule.

The [stage-based staffing discussion](game-design.md#film-team-planning-discussion-2026-09-16) separates confirmed direction from proposed availability, scheduling and replacement rules. Proposed future UI shows both current work and the film/stage for which a person is planned; selecting a future worker must not misleadingly label them as already busy on that film.


## Stage results, staffing and delays (2026-09-16)

**Approved future flow:** retain a result window at each actual film-stage completion. Even with a fully prepared and available team, the player reviews the outcome and explicitly chooses the stage-specific action, such as **Start shooting** or **Start post-production**. Final spatial placement of the report and personnel changes is not decided; do not add another standalone mockup for this discussion.

The report presents the film and completed/next stage, spending for the completed stage and the cumulative film total, expected critic/audience ratings before and after the stage, and experience/development changes for its actual participants. Label ratings as forecasts. Reopening the report does not repeat completion effects or rewards.

Preserve eligible advance assignments. Show required missing or unavailable next-stage roles in the same window with the employee selectors. Fully staffed films need no repeated assignment. Later-role planning is optional; required roles must be ready before their stage starts. An employed, busy specialist can be chosen for future work, with a nearby, nonintrusive warning such as “Expected to be available in 2 days; post-production will wait.” Unknown availability is explicit. This selection must not interrupt their existing work or imply a guaranteed release date.

Offer **Defer** as an alternative to filling roles and starting. After deferral, the film card clearly shows “Preparation complete · Waiting to start shooting” or “Shooting complete · Waiting for composer”, elapsed waiting time and a route back to the transition decision. Downstream forecasts shift visibly in the calendar while completed work retains its actual dates. Give relevant staffing conflicts a visible reason rather than repeatedly forcing warning dialogs. Cancelling the project is not required to leave the result window.

TODO before implementation: choose the report/personnel layout, confirm whether a deliberate wait automatically starts the next stage or asks again when ready, distinguish manual deferral from waiting for a named worker, and specify displayed waiting costs after the economic rule is agreed. Preserve accessible pause/decision handling without freezing unrelated projects after deferral. See [gameplay decisions and conflicts](game-design.md#film-team-planning-discussion-2026-09-16).


## Configuration-backed staffing presentation (2026-09-16)

Future staffing selectors, required slots, busy labels, stage-start guards and delay warnings must read the same domain configuration as the simulation. Do not duplicate fixed profession/stage assumptions in UI components. The discussed role matrix is a provisional default; participation, obligation and exclusive occupancy are separate rules. No player-facing settings or admin screen is requested. An optional future balancing workspace is recorded in [gameplay configuration](gameplay-configuration.md).


## Scenario rules and promotional commitments (2026-09-16)

Future availability displays and calendars use the effective campaign rules, including scenario overrides. Distinguish a planned promotional appearance from active occupation, show the specific participant/task and interval, and surface conflicts when dates change. Do not label every actor busy for an entire cinema run because one actor has a shorter promotional engagement. A baseline “free after shooting” label must account for any additional scenario or task commitments. No new UI is requested in this discussion; see [scenario and activity configuration](gameplay-configuration.md#scenario-overrides-and-activity-specific-occupancy-2026-09-16).

## Accepted studio layout in the main application (2026-09-16)

The main React application now uses the accepted department study as its presentation baseline:

- A compact global HUD holds the studio name, resources, employees, calendar, collection, encyclopedia and save actions. The date/time controls and upcoming activity icons occupy a separate narrow ribbon.
- Illustrated department cards remain on the left. The selected department shows its personnel hand above a locally scrolling work table. Manuscripts, preparation folders, shooting boards, editing strips and release tickets retain their existing game actions and data.
- Built facilities and construction orders appear in the right rail. A matching plus card opens available plans for that department. Building inspection exposes encyclopedia and supported upgrade actions. The sound-stage complex also links to its existing operational screen. Facilities no longer filter the department's personnel by selection.
- Only department-specific actions occupy the narrow toolbar. Creation and preparation retain their existing workflows, with local scrolling and persistent step controls inside the bounded desktop viewport.
- The live calendar uses daily columns, grouped months, compact icon/title bars and one row per film. It includes actual construction and upgrades. Active intervals retain their estimated beginning while mounted; completed stages disappear. Future production/finishing estimates follow sequentially, and release appears only with an actual booking plan. Tooltips expose status and dates; horizontal scrolling covers the full calculated range.

This is a presentation migration, not an implementation of the proposed configurable staffing, advance reservation, research or recovery simulation. Administration displays actual construction; R&D explicitly reports that its project/team mechanics are not yet available. No illustrative prototype activities are inserted into a real campaign.

Calendar limitation: the current save model has no historical start date for every stage. Initial beginnings are inferred from progress, then retained during the mounted campaign view. Reloading a stalled stage can therefore revise its inferred beginning. Planned dates are estimates subject to staffing, player decisions and delays; they do not reserve staff or alter simulation timing.

Existing collectible artwork, rarity borders, reversible personnel actions, hiring contracts, campaign saves and completion decisions remain connected to the current engine. The supported desktop layout is checked at 1200×800 and the larger working viewport; this change does not introduce mobile packaging.

### Department card hit area (2026-09-16)

The entire sidebar department card opens that department, including its illustration, status text and empty space. Its native heading button supplies keyboard activation and a card-wide focus indicator. Project, construction and additional-project buttons remain independent actions above the extended navigation hit area.


## Compact personnel inspection with bottom actions (2026-09-16)

Clicking a personnel portrait opens a centered compact viewer instead of turning the small card on the table. The enlarged portrait is at most 340 CSS pixels wide and scales down with viewport height to keep controls visible. The studio remains visible beneath the dimmed, blurred backdrop.

Clicking the enlarged card turns it to the same detailed reverse used by personnel inspection: role description, experience, employment and department, contract dates, traits and project assignments. Detailed content scrolls inside the reverse. Contextual actions sit below the portrait and remain available on either face; for an assigned manager these are Change, Unassign and Dismiss. The separate View details action is redundant and omitted. Actions continue to use their existing game handlers and eligibility rules; opening and turning cards has no gameplay effect.

This shared interaction applies to personnel hands, film attachments, rosters, collection entries and candidate galleries. Hiring/assignment candidates retain their existing contextual choice, with contracts shown through the existing flow. Selection-only controls and non-personnel collectible cards are not automatically changed by this revision.

Native buttons retain keyboard activation. Escape closes the viewer and restores focus to its originating portrait, including when returning to an underlying candidate picker. A contextual action closes inspection before opening the next selector/contract flow. Pointer movement and dragging do not open inspection accidentally; writer dragging and Shift+Enter assignment are retained. Moving the mouse away no longer turns or closes the card. Reduced-motion settings remain respected.

## Main application construction gallery (2026-09-16)

The construction picker now follows the accepted prototype: large portrait building cards float directly over the dimmed studio, without an opaque dialog panel or visible heading. Each card shows its name, starting level and construction duration. A full-width gold Build button displays the price underneath; a separate book icon beside the portrait opens that building's encyclopedia entry. Purchasing no longer requires turning a card over. This supersedes the construction catalog's in-place action reverse; collection building cards keep their existing inspection behavior.

Only the existing eligible unbuilt, non-pending choices for the selected department appear. The global catalog uses the same gallery for all available choices. Cards wrap and scroll locally within the viewport; the close control stays outside the scrolling list. Insufficient funds disable Build while retaining the visible price and an explanation. Existing persistence guards and construction transactions are unchanged. The accessible dialog title/description and empty/error messages remain available.

## Shared first-building department screen (2026-09-18)

Empty departments now use one neutral opening screen across Writing, Pre-production, Production, Post-production, Distribution, Sound stages, Administration and R&D. It occupies the full desk and shows the area name, purpose, next-step guidance and one designated first building with its existing artwork, duration, encyclopedia link and direct priced Build action. There is no folder treatment, building picker or right-side building rail in this state. The sidebar's Build department link opens this workspace instead of a construction dialog.

The first buildings are the respective department offices, the sound stage complex for Sound stages, the existing staff retreat for Administration and the laboratory for R&D. These support areas do not gain invented office definitions, manager slots or unimplemented services. Their opening guidance names the current limitations. The global building catalog remains available; existing studios with an auxiliary facility already built or pending retain their workspace.

Starting construction immediately replaces the opening screen with the existing workspace and building rail, with the first card marked Under construction. Production departments retain advance manager/staff assignment and completion-gated operations. The same predicate controls both desk width and rail visibility, including after reload. Costs, durations, Sandbox starting ownership and simulation requirements are unchanged; this supersedes the sparse unbuilt-department message and empty plus-only rail.

Administration and R&D keep distinct reactive route state even though they share the support workspace. The desk, opening building and selected sidebar card use the same active area, including direct entry and browser Back/Forward navigation.

Paperclips on attached personnel cards use bright ivory metal with a dark outer and inner outline and a small shadow so they remain legible over portrait artwork.

## Floating screenplay completion cards (2026-09-18)

The screenplay completion dialog uses the studio's dimmed backdrop without an opaque outer panel or an inner board. A cream paper stack on the left matches screenplay objects on the writing desk. It contains the completion label and date, title, genre/rating, quality scores and existing writing-cost breakdown. Employee portraits and their experience results sit to the right, with the existing animated experience rings and personnel inspection interaction.

Archive and priced Sell actions sit directly below the manuscript; Start pre-production follows on its own row with the existing availability explanation. These controls retain their current handlers and eligibility rules. A separate close control sits above the composition. Initial focus stays on the dialog; keyboard focus remains visible and the accessible title/description are preserved. Content scrolls locally only when required, with tighter paper spacing in short viewports to keep the normal report and actions visible at 1280×720.

This revision applies only to screenplay completion. Other production-stage reports keep their existing presentation. Costs, experience awards, sale prices, completion dismissal and stage-transition behavior are unchanged.
