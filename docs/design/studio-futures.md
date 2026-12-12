# Six departments and authored personnel: interactive studies

Date: 2026-09-14. Status: isolated HTML prototypes. No live campaign, runtime catalog, save contract or gameplay migration changes.

Open [Studio departments](studio-departments.html) or [Personnel attributes](personnel-attributes.html). Serve this directory over HTTP; both pages use JavaScript modules. For example, from the repository root: `python3 -m http.server 20714 --bind 127.0.0.1 --directory docs/design`, then visit `http://127.0.0.1:20714/studio-departments.html`.

## Design plan

Keep the existing studio's illustrated collectible-card language. Palette: command-bar navy #18363e, work-surface green #305851, paper #e9e5d3, muted sage #b1c1b9 and selection gold #dab96f. Rarity uses slate, blue, violet and gold frames. Georgia carries studio/film headings; Avenir Next with system fallbacks handles controls, captions and values. Existing local artwork provides identity; no external fonts, image requests or new generated portraits are required.

The studio uses a fixed left sidebar for its seven departments. The selected department's building controls, staff and projects occupy the workspace to its right, with local scrolling inside the bounded game viewport. The previous top-navigation comparison and its HUD toggle were removed on 2026-09-15 after the sidebar was selected as the permanent study layout.

Navigation cards show up to two active project names with progress percentages and thin tracks, rather than building counts. The department heading identifies the film stage; hovering a project reveals its full name and current work status. Additional work is summarized as “+N more”; opening the department shows the full workspace. Active publicity appears in Distribution while the film remains in Post-production, and Administration shows active support work. In-progress research appears alongside the department’s film work. Empty departments have short task-specific empty states. Building counts remain inside each department’s Buildings control. The department sidebar scrolls locally when its entries exceed the available height.

The document body never scrolls. The workspace, gallery, reverse details and dialogs have bounded local scrolling. The top HUD and six department controls remain available. Fullscreen uses the native browser API (button or F; Escape exits through the browser). Native buttons, selects, range controls, visible focus and dialog Escape support keyboard use. A TV-shaped viewport is a design target, not an implemented gamepad, console or remote-control input stack.

## Department ownership model

The following is the requested prototype direction, not a live migration:

| Department | Example internal facilities | Primary responsibility |
| --- | --- | --- |
| Writing | Writing office, story library, writers' room | Original stories and narrative development; optional if the studio buys scripts |
| Pre-production | Planning office, location bureau, props workshop | Cast, location and resource preparation |
| Production | Production office, sound stage complex, camera workshop | Shooting and production equipment |
| Post-production | Editing room, scoring hall, recording studio | Assembly, music, sound and image finishing |
| Distribution | Booking office, publicity bureau, print exchange | Audience campaigns, bookings and release |
| Administration | Studio office, legal office, staff support center | Finance, personnel support, maintenance and studio-wide services |

The original study used one manager per department. The Post-production revision supersedes this: its Editing room, Recording studio and Scoring hall each own a manager and specialist team. Their workspaces are nested within the same department screen; they never add permanent department navigation entries. Other departments retain the original shared-manager layout for now. The exact long-term ownership of labs, casting/extras and cross-studio services remains open.

A department is not identical to a sequential film stage. Production owns indoor stages, but Pre-production uses their location options. Distribution can advertise The Last Light while its main stage is Post-production. Administration serves every stage without becoming a sixth film-production step.

Current runtime conflicts: existing sound stages have their own manager/navigation/operation gate; current building definitions are studio-level records rather than children of six departments; Administration is not a runtime department; the film timeline is mostly sequential. Those structures are intentionally untouched. A future migration must preserve buildings, managers, contracts and work in progress, and explicitly resolve displaced sound-stage management.

## Working interactions

- Choose any of six departments; switch side/top navigation without resetting the study.
- Open budget, reputation, sample employees or the film calendar from the HUD.
- Open a film and jump to its department or calendar; open Distribution for publicity while editing continues.
- Build a sound stage in Production, then return to Pre-production to choose the newly available indoor option. The chosen location appears in Paper Lantern's detail.
- Build the location bureau to change the outdoor choice from quality 1 to quality 3.
- Buy a screenplay from Writing's market example; it enters Pre-production without simulating screenplay authorship.
- Commission a department research topic and choose an engineer. Advance the example in seven-day increments. The engineer's first two base attributes affect progress. A completed color-film topic enables the Color choice in a preparation film's detail; maintenance research changes the illustrative upkeep budget.
- Start publicity while The Last Light remains in editing; see the overlap in the calendar.
- Arrange paid leave for Grace through Administration; advance to a review. The scripted example recommends more support and retains the condition rather than guaranteeing recovery.

Research deliberately uses one topic and one progress bar, with departmental topics. The preceding four-phase research recommendation is not required. Theory, experiments and prototypes may be content within a technology if useful later, not a compulsory universal player workflow.

Boundaries: construction completes instantly; the daily operating budget and calendar are illustrative. Only explicit construction, research, publicity and screenplay purchases debit the local balance. Advance buttons progress their named example rather than running the whole studio. Some building capabilities are descriptive candidates without operational simulations. No persistence or production API is used; reload resets the page, and navigation between the two studies starts the destination's own state.

## Personnel and traits

The fixture contains 50 fictional employees across ten profession profiles: the eight current professions, sound and research engineering. Each profession has exactly one authored Legendary, one Epic and one Rare example, with all remaining examples Common. Existing names and art are copied into a separate fixture; supplemental fictional sound/engineer/editor/composer names fill missing comparison slots. Some illustrations are reused for these placeholders. No claim is made that the samples depict historical people.

Rarity is an explicit author choice. Attributes are authored to suit that choice; no average-to-rarity conversion runs. Existing rarity metadata in the live employee bank is unchanged. Future positioning: roughly a hundred fictional base characters could form the starter collection, while rarer curated cards would predominantly represent real film people with researched individual features. That future set, historical biographies and new portrait generation are not part of this prototype.

Use profession, rarity and name filters. Each large face carries four developed abilities, level, the illustrative daily offer and a row of illustrated trait icons over a full-card portrait with translucent shading, matching the application's illustrated cards. Each attribute value is the only help target: hovering the number underlines it and shows the attribute name and explanation. Keyboard focus and click also provide access. Labels stay plain, without information icons or underlines. Help does not turn the card; Escape dismisses it. Click to reverse in place; View details opens a larger descriptive card that flips to explain base plus development. Clicking the reverse again (or pressing Enter/Space when focused) returns to the portrait, without a separate return button. Contextual action buttons remain independent of turning. No hiring or dismissal lives on the enlarged inspection. Small contextual cards remain a compact summary.

The level slider is an explicit comparison tool, not gameplay. Every fixture starts at 1.0; development uses `base × (1 + .04 × (level − 1))` through level 10. Rarity stays fixed. Values above 100 are developed ratings, not percentages. The reverse gives an illustrative 30-unit task duration from `rate = clamp(.75 + .005 × fourthAttribute, .8, 1.4)`, rounded up to days. This uniform rate is a visual comparison device, not a final formula for every profession (for example, a manager's fourth attribute is mentoring).

The offer illustration uses `(25 + 5 × level²) × abilityPremium`, rounded to $5, with `abilityPremium = clamp(1 + .005 × (meanBase − 40), 1, 1.25)`. It represents a new contract quote. In the eventual game, a level-up must not silently change an existing agreed wage. The equal-level salary scale remains a major balancing question.

Six illustrated trait cards show positive, mixed and negative examples: Open notebook, An old friend, One more take, After midnight, Running on empty and Alcohol dependence. Six original icons were generated with the built-in image tool: a notebook, handshake, retake clapperboard, moonlit lamp, spent candle and cord-bound bottle. The same artwork appears in employee icon rows and trait details; it is not borrowed Fallout art. Generation prompts and filenames are recorded in [the asset manifest](assets/trait-icons-prompts.json). Traits can recur and can start with the character or be acquired. The cards describe abilities, conditions and choices; they are not inventory items that can be freely equipped, sold or discarded.

The acquired-condition example attaches Running on empty to Grace. Mental health and dependence examples are fictional gameplay directions, not clinical models or personality judgments. Support leaves the person employed and does not imply guaranteed recovery after a countdown. Final event frequency, effects, consent choices, support costs and review outcomes remain design work.

## Verification

The delivery checks JavaScript syntax, fixture counts and asset paths, build/regression compatibility and real-browser flows. Browser checks cover fixed navigation, building-to-location unlocks, card filters and growth, reverses/inspection, traits, research/format selection, publicity/calendar and support review. Fullscreen-shaped and default desktop layouts receive visual checks. The prototypes are deliberately independent of the live campaign.


### Multiple trait examples

Employee fixtures now have authored `traits` arrays, including an empty example. Illustrative starting limits are Common 1, Rare 2, Epic 3 and Legendary 4; these are maximums, not required counts. Evelyn demonstrates four traits, Grace and Leon three, and Marta two. No slot counters are shown on the cards. These limits are prototype content guidance, not a live-game economy rule.

The 40px illustrated icons appear only on the employee card face (52px in enlarged inspection). Reverses omit the duplicated trait row. Hover or keyboard focus shows the name and a short explanation; clicking opens the full trait description. Icon clicks do not flip the employee. Closing trait details preserves the underlying employee inspector and its current side.

Acquired conditions are appended without replacing existing traits or duplicating an existing condition. The rarity-based starting limit does not silently prevent a condition from occurring. A future rule for lifetime trait capacity remains open; this prototype's Grace acquisition example reaches four total traits.


### Team roster sizing

The HUD roster uses collection-sized cards in a wider, locally scrolling dialog. Only the single-employee inspection receives enlarged dimensions. This prevents narrow grid cards from inheriting the inspector's tall portrait proportions.


## Post-production personnel groups and shared films (2026-09-14)

Three facility selectors switch only the personnel strip. Editing and Scoring have their own managers and two specialists; Recording starts with a compact unbuilt state. Building it debits $110,000 once and reveals a sample team. The fixed panel height keeps the common film table in place.

Every film in Post-production appears once on that table. The Last Light shows parallel Editing 70%, Sound 30% (external studio) and Music 45% tracks. Selection and construction do not change these film-owned values or reroute existing outside work. Optional future tasks, such as VFX, belong on the film when required. The prototype demonstrates presentation, not scheduling or contractor reassignment.

All six department pages omit redundant headings/subtitles. Buildings and Research sit with personnel; the study's side/top switch is in the HUD. This supersedes the previous separate facility work tables and final-assembly summary.

Working checks: switch personnel while the film remains stable, inspect staff, build Recording without changing external sound progress, and compare side/top navigation. Film development remains implicit in Editing.

## Advance planning and future eras (2026-09-14)

The 1924 setting illustrates one scenario in a game intended to span the 1920s through the 2020s and beyond. The three current Post-production workspaces are an initial example, not a permanent facility limit. A later computer graphics / VFX studio can occupy another internal workspace, with an external company as the alternative source of its service.

Film staff can be planned ahead of their work stage when the roles and capabilities are available. Choosing a composer before shooting finishes does not start composition or guarantee their future availability. Editing, music and sound work start in Post-production in the proposed game model. Reservation rules, scheduling conflicts and task-level blocking remain open design decisions, recorded in the game-design document. The current static teams and progress displays do not implement advance staffing, calendar reservations or future-era facilities.


### Facility selector presentation (2026-09-14)

Independent 170×64px illustrated facility buttons replace the attached tabs. Their artwork matches the building catalog, selection uses a complete gold frame, and redundant staff counts are omitted. The light personnel strip spans the workspace without rounded corners. Plus/build and flask/research controls sit at the right edge with accessible labels. A missing building manager has an icon-based stopped treatment; the current built fixtures are staffed. Film cards remain independent of personnel selection.


### Built-only navigation and assignment miniatures (2026-09-14)

Unbuilt facilities are now visible only in the + catalog; once constructed they join the facility row. Staff-group captions are removed and the strip is shorter. Earlier descriptions of an unbuilt facility selector are superseded.

The film card shows independently authored days remaining (9 editing, 4 sound, 6 music) and a 9-day overall estimate, computed as the longest concurrent task. Each task uses a 42×60px portrait-only assignment card, or a recording-studio image for external sound. Employee miniatures open the enlarged inspector; external artwork provides explanatory hover/focus help. Percentages, task sources and estimates persist across personnel selection and construction. There is no separate overall progress bar or new scheduler.


## Writing office desk comparison (2026-09-14)

Open Writing and choose Desk view. The manager occupies one workstation; each writer occupies a desk with a portrait and at most one screenplay card. Use New assignment for a sample draft or revision, the portrait inspector to replace or unassign staff, or a vacant portrait slot to assign someone. Click a portrait to inspect the person, or a manuscript to see its work summary.

Preview office levels 1–3 to compare 2, 5 and 10 writer places (the existing runtime capacities). The dashed expansion area previews the next level. This is a layout control, not a purchased upgrade. Hidden seats retain their assignments when previewing a smaller level. List view returns to the shared project board; both views read the same sample staffing and work assignments. No simulation clock or live-game data is changed.


## R&D: the seventh department (2026-09-14)

The latest revision supersedes earlier references to six permanent departments and department-local research. R&D centralizes all six sample technology topics. It has one manager and up to two or five engineer-led teams according to the office-level preview. Two teams start with previously commissioned research in progress. Use the level-two preview and assign three more engineers to try five simultaneous projects. Empty positions do not count as teams. Choose technologies per team or through the shared catalog; progress all active projects together with Advance 7 days. Completed technologies free their team and keep existing demo unlocks available.

Assignments, capacity changes and research progress are local to this standalone study. The seven-day control advances the displayed date and research work only; it is not a general film or payroll simulation.

Three dedicated fictional engineer portraits now replace reused artwork for Ada Finch, Arthur Bell and Celia Moss. [Asset files and generation prompts](engineer-portraits.md) document the built-in image generation. The other two common engineers retain existing prototype portraits.

### Blueprint research cards (2026-09-14)

R&D now groups its manager and engineers in one light staff strip. The board shows technologies on blue drafting sheets with attached engineer portraits; there are no separate numbered team containers. Available engineers are chosen by name when commissioning research. Click an attached portrait to inspect that engineer. The two/five position preview and parallel research behavior are unchanged.

### Employee context actions

Open an employee portrait to inspect the card. Icon buttons beneath Close provide Change, Unassign and Dismiss; hover or focus identifies each action. Change preserves the outgoing employee, while Unassign leaves a vacancy and Dismiss removes the employee from the studio roster. A replacement picker labels occupied colleagues before transfer. R&D progress stays with its position and resumes with the replacement engineer. The shared employment registry starts with all authored fixtures, updates the HUD and employee roster, and resets on reload. The inspector rail supersedes the prototype's below-card Change links.


### Unified project workspaces (2026-09-14)

R&D, Writing and Pre-production share Post-production's continuous sage-gray surface and manager-first staff layout. Navy utility controls remain above the people; locally scrolling projects appear below them. R&D blueprints have a single sheet with no offset backing. Writing and preparation use cream paper stacks with the responsible writer or producer clipped at the upper-right, using the same portrait size and rarity frames as R&D. Vacancies open the staff picker. Writing's Desk view and project board share assignments, task progress and sample revisions. Market, location and building actions are now in the utility bar instead of explanatory project-sized cards.

### Calendar ribbon (2026-09-14)

The compact icon/value HUD now sits above an upcoming-events ribbon. Today stays on the left; six initial milestone icons sit at their estimated offsets over the next 30 days. Hover or click an icon for its project, milestone and date, then open the project. Same-day events group with a count. The play control previews movement toward the date, pause freezes the preview, and the reset arrow returns to today. Preview affects only the ribbon. Film, writing and research state remain unchanged.

### Six-month calendar revision (2026-09-14)

The ribbon now fits six monthly spans without scrolling. Small individual milestone icons use separate lanes when dates are close, preserving direct click targets. Hover or keyboard focus shows the description and estimated date; clicking opens the project immediately in its department. This replaces the 30-day scale and extra event-detail step. Preview uses the six-month horizon, with calendar-aware month lengths and month-end clamping.

### Research timeline focus (2026-09-14)

Research markers now navigate to R&D and outline/focus the matching blueprint without opening a popup. Another marker moves the highlight to its own project. Future controller navigation is recorded in the UI design notes; this change adds no gamepad handling.

### Remaining department layout alignment (2026-09-14)

Production, Distribution and Administration now share the light work surface and toolbar/staff/board structure used by Writing and Pre-production. Production's paper film card carries its director portrait. Publicity, staff-support and finance tasks retain their existing actions on consistently sized paper cards. Building access moves to the toolbar plus; the redundant bottom capability row is removed.

### Distribution specialists and release tickets (2026-09-14)

Distribution now has its own profession with Negotiation, Release planning, Audience insight and Promotion attributes. Vivian Cross, Samuel Reed and Beatrice Shaw use [three generated portraits](distributor-portraits.md). The manager-first staff strip and employee actions remain shared with other departments.

Two fictional cinema runs demonstrate admission-ticket cards with numbered references, side notches, perforated stubs, receipts, remaining days and clipped specialist portraits. Unassignment reveals the familiar assignment placeholder. Early publicity for The Last Light is retained in the toolbar; cinema-run endings also appear on the timeline. This changes the interactive study only; receipts and progress are authored fixtures, without live-game catalog or financial changes.

### Administration facility switcher (2026-09-14)

Studio office and Staff support center use the photographic facility navigation from Post-production. Selecting one shows its own manager while preserving the task board. Staff support has a [new dedicated illustration](staff-support-center-art.md); construction reuses the same image. Managers can be replaced, unassigned or dismissed through existing employee actions. Only built facilities appear, including Legal office after construction.

### Maintenance, construction and recovery files (2026-09-14)

Facilities maintenance is now a third initially built Administration facility, with its own manager and [generated workshop art](facilities-maintenance-art.md). The desk shows a Location bureau construction work order (department, description, progress, phase, contractor and clipped manager) beside Marta Ilyin's recovery case folder (reason, leave status, next review and clipped employee). The same work summaries appear on Administration's navigation card. Budget moved to the toolbar.

The construction target cannot be bought again while the authored work order is visible. The recovery employee cannot be assigned while the case remains open. These are disposable study examples; construction figures are fixed, and no separate rehabilitation building or medical outcome simulation is introduced.

### Shared department building shell

The current study has one manager per department. Built facilities and pending construction share the common header; the plus button shows unlocked unbuilt choices. Selection changes specialists and local actions, preserving the department's projects. Every built facility has paid level upgrades with three illustrative levels. See [the current UI specification](../ui-design.md#unified-department-buildings-and-persistent-manager-2026-09-14) for staffing, eligibility and prototype limits.

## Single-row three-month event forecast (2026-09-14)

The studio timeline is now a compact, single row of individual milestone icons ordered by their existing due dates. Icon spacing is uniform rather than proportional to time; there are no month labels, ticks, connecting scale or stacked collision lanes. The forecast includes today through three calendar months ahead, with month-end clamping. Exact dates and remaining days stay in hover/keyboard tooltips, and clicking keeps the existing project/department navigation. The current-date block and non-simulating time preview remain; preview uses the same three-month horizon. No project dates or durations change. This supersedes the six-month, month-divided timeline.

## Compact timeline with spaced events and shared department symbols (2026-09-14)

The forecast ribbon is 44 px high and shows the date without the Today caption. Its subtle line has no month labels. All events remain in one horizontal row: the layout reserves a separate slot for each event, then distributes the remaining width according to time until its existing due date. Equal or close dates therefore stay adjacent without colliding, while longer intervals leave larger gaps. Preview animates positions toward the current date, removes past events and can reset without advancing the studio simulation. The horizon remains three calendar months. This supersedes uniform icon spacing.

A shared SVG symbol set supplies both timeline markers and icons before all seven department names, including an administration building symbol. Icons are decorative to assist recognition; existing text labels, tooltips and navigation remain accessible.


## Accepted visual baseline and location flow (2026-09-16)

The current left department rail, staff hand, project table and right building rail are accepted as the visual/composition baseline. Further detailed creation, preparation and completion flows should evolve in the main application. The standalone Choose a location button, sample dialog and handlers are removed; outdoor/stage decisions belong to film preparation and scouting is a building capability. The time preview still does not complete activities or show results. See [accepted UI direction](../ui-design.md#accepted-prototype-composition-and-completion-results-2026-09-16) and [future transition decisions](../ui-design.md#stage-results-staffing-and-delays-2026-09-16).
