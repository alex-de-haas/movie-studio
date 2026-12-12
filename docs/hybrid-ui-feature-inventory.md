# Hybrid UI feature inventory

Date: 2026-09-09. Status: source baseline retained; persistence, editor routes and the first Canvas desk delivered in 0.2.0.

This is the functional baseline for the Hosty / hybrid 2D migration. It covers the current working tree, including the existing uncommitted pre-production hiring changes. It must be refreshed if gameplay changes before migration starts. The scope is preservation of current capabilities, not implementation of every future feature in the game design.

Related documents: [screen map](hybrid-ui-screen-map.md), [Hosty app data](hosty-app-data-design.md), [UI design](ui-design.md), [game design](game-design.md), [scriptwriting rules](scriptwriting-tag-mechanics.md), and [V3 mathematics](scriptwriting-v3-spec.md).

During this audit the user confirmed Hosty app-data storage for both catalogs and current game state. This is required new functionality, captured as HS-01–HS-07 in the app-data document; multiple independent campaigns were subsequently included in the first delivery. The baseline statuses below deliberately describe the prototype before those additions.

## Reading the inventory

- **I — Implemented:** a user-facing path and supporting code were found. This is a source-audit finding, not a claim that the entire flow was browser-tested.
- **P — Partial:** a visible capability exists, with the limitation explicitly recorded.
- **C — Code only:** code/data exists, but no current user-facing entry point was found.
- **D — Design only:** documented or proposed functionality without a corresponding implemented flow.
- Screen IDs `UI-00` through `UI-20` refer to the screen map. They identify destinations, not necessarily standalone pages. `UI-21` is the optional new campaign selector.
- Each inventory row defines a migration acceptance scenario. Those scenarios are **pending** until the new interface is implemented and checked. Existing unit-test coverage is summarized separately.

## 1. Global controls and navigation

Sources: [APP], [STORE], [SIDEBAR], [SUMMARY], [DIALOG].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| GL-01 | I | Direct access to Script, Pre-production, Production, Post-production, Release, and Pavilion; selected department indication. | UI-00, UI-01–UI-09 | Reach all six departments without advancing time or changing projects. |
| GL-02 | I | Employees, Projects, Tag catalog, Employee bank navigation; employee/project counts and department work counts. | UI-00, UI-10, UI-11, UI-17, UI-18 | Reconcile counts with data and reach both editor sections from gameplay. |
| GL-03 | I | Expanded/compact navigation, icon tooltips, and Ctrl/Cmd+B toggle; sidebar component also supports a mobile sheet. | UI-00 | All destinations remain reachable in compact and supported desktop layouts; retain toggle keyboard access. Mobile is excluded by the revised brief. |
| GL-04 | I | Date, progress toward next day, balance, reputation, influence, and metric explanations. Influence is displayed but does not change in the active daily simulation. | UI-00 | Compare displayed values to the same state; metrics remain visible on pause. |
| GL-05 | I | Start paused; pause/resume remembers previous speed; decrease/increase through 0/1/2/3; 2 s / 1 s / 0.5 s per game day. | UI-00 | Advance equal simulated days at each speed; pause causes no progression. |
| GL-06 | I | Space, +/= and numeric +, - and numeric - control time; text-input/textarea/select/contenteditable targets are excluded. | UI-00, all forms | Typing in every editor and form does not trigger time commands. |
| GL-07 | I | Global active-project summaries: stage, progress, attention, spending, release revenue/profit; click navigates to the department. Ready/purchased scripts are excluded from this strip. | UI-00, UI-01 | Match inclusion and displayed data; retain direct department navigation. |
| GL-08 | I | Script/post/release attention markers for missing assignments/plans or relevant blockers. | UI-00, UI-02, UI-07, UI-08 | Create each warning state and resolve it; indicators and reason details stay consistent. |
| GL-09 | P | Reset restores seeded store state and previous speed. It does not reset all App-local state or catalog overrides. | UI-00 | Keep a reset action; explicitly define its scope before migration, see GAP-04. |
| GL-10 | I | Scrollable, viewport-limited dialogs; close/cancel, empty lists, missing-entity messages, focus handling, and distinct blocking release decisions. | UI-12–UI-20 | Reach footer actions on short screens and close a nested picker back to its parent. |

## 2. Scriptwriting

Sources: [APP] (`submitWriteScript`, `generateScriptByWriter`, `marketItems`), [SCRIPT], [TAGS], [STORE].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| SW-01 | I | Script department tabs: work in progress, writers, ready scripts, and read-only tag catalog with access to JSON editing. | UI-02; editor shortcut to UI-17/UI-19 | Reach each existing function, even when its editing destination moves. |
| SW-02 | I | Separate creation page; editable title; Noir/Drama/Western genre; generated title; create/cancel. | UI-03 | Manual and generated titles work; cancellation creates no project. |
| SW-03 | I | Core selectors: protagonist, antagonist, key conflict, setting, finale. Title/protagonist/setting/finale and at least one opposition source are required. | UI-03, UI-20 | Valid antagonist-free story succeeds with conflict; missing opposition/finale/title is rejected. |
| SW-04 | I | Optional protagonist/antagonist modifiers filtered by modifier targets; clearing a role clears its modifier. Modifiers are included in acts I/II respectively. | UI-03, UI-20 | Add, replace, and clear each modifier; preserve its actual contribution and target filtering. |
| SW-05 | I | Optional THEME/CONFLICT tags in each of three acts; add, replace, remove; deduplication within an act; empty acts allowed. | UI-03, UI-20 | Exercise every action and empty-act creation. Dragging must not introduce new mandatory tags or ordering rules. |
| SW-06 | I | Genre/type-based tag suggestions; labels, descriptions, influence areas, actor requirements/ranges and location icons; empty results; clear antagonist/conflict/modifier. | UI-20 | Match candidates and metadata to the current selectors, including no-match cases. |
| SW-07 | I | Auto-compose by genre and selected writer, or highest-level fallback; generates core/act tags and a title if blank. Level-dependent tag budget belongs to auto-generation, not a proven manual-editor cap. | UI-03 | Compare generated validity and tag budget under controlled randomness; retain manual edits afterward. |
| SW-08 | I | Select a writer for auto-compose and preassignment; free selected writer is assigned on creation; a busy writer is not double-booked. | UI-03 | Create with free/busy/no explicit writer; preserve resulting assignment. |
| SW-09 | I | Automatic age rating from tag restrictions; quality and duration forecasts; cast and scene totals. | UI-03 | Same draft/catalog/writer inputs give the same estimates and requirements. |
| SW-10 | I | Six narrative dimensions with genre target and delta; story quality/profile, conflict/scene/dialogue/visual metrics, glossary tooltips and warnings. | UI-03 HTML inspector | Every currently displayed diagnostic remains available; do not discard details to fit a card. |
| SW-11 | I | In-progress script cards show progress, writer slot, cost and details access. Assign, replace or unassign writer; no progress without writer or department manager. | UI-02, UI-12, UI-20 | Unassign, wait, reassign; test exclusive writer use and recalculation of duration/quality. |
| SW-12 | I | Ready/purchased shelf: quality, cost, genre/rating, details; action menu to sell or start pre-production. | UI-02, UI-05, UI-12 | Sell credits the existing formula and removes that script; launch keeps its project identity/cost history. |
| SW-13 | I | Script market with fixed offers; filters for genre, age rating, maximum price and tag substring; title/tags/price and buy action. | UI-02 → UI-20 | Combine filters, purchase and verify balance plus purchased script; no claim of a dynamic market. |
| SW-14 | I | Completion records author and frees writer; queued result shows final quality and XP changes; keep on shelf, sell, or start pre-production. | UI-16 → UI-02/UI-05 | Complete multiple scripts, process each result once and verify all three branches. |

## 3. Employees and managers

Sources: [APP] (`selectedEmployeeList`, `hirePreprodCandidate`, candidate selectors), [STORE], [EMPLOYEE], [MARKET], [BASE], [POST].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| HR-01 | P | Eight employee categories: writers, producers, directors, actors, operators, managers, composers, editors. Cards show current project assignments; crew pools also include uncontracted candidates (GAP-01). | UI-10 | Preserve accessible people/assignment information while resolving the misleading hired-only interpretation. |
| HR-02 | I | Employee-card variants: name, role, gender, level, age, daily rate, projects, studio, traits, XP, compact role slot, action menu. Different contexts expose different sections. | UI-02/UI-05/UI-07/UI-10/UI-16/UI-18/UI-20 | Compare each variant; long names, multiple projects and empty assignments remain readable. |
| HR-03 | I | Hire free writers and editors/composers by clicking a candidate card; exclude already hired IDs; empty-candidate messages. | UI-02/UI-07 → UI-20 | Candidate appears in department, can be assigned, and affects payroll. |
| HR-04 | I | Fire writers and post specialists from department/personnel views; clears relevant active assignment, stopping affected work. | UI-02/UI-07/UI-10 | Fire an assigned specialist, verify vacancy/blocker, then recover through hiring/assignment. |
| HR-05 | P | Pre-production hiring dialog with producer/director/operator/actor tabs; only `studioId = null` candidates; hire updates App-local ownership. Synchronization limits are in GAP-01. | UI-04 → UI-20 | Hire each role; candidate leaves the free list; preserve availability and resolve ownership consistency explicitly. |
| HR-06 | I | Each department shows manager and upkeep/day; dismiss manager, view vacancy/stopped warning, hire from shared manager market. Candidate details include rate and contract years. | UI-02/UI-04/UI-06–UI-09 → UI-20 | Fire/hire for all six departments; verify payroll and stage blocking where applicable. |
| HR-07 | I | Birthday-based age calculation, writer XP/level progression, trait XP modifiers and artistic-value bonus; completion cards show XP/level gains. Department managers also receive completion XP. | UI-10, UI-16 | Exercise birthday, level boundary and gifted/slow-learner/visionary cases against existing rules. |

## 4. Project setup and production

Sources: [APP] (`openLaunch`, `launchValidationError`), [PREPROD], [DEPTPROJECTS], [STORE], [TAGS].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| PR-01 | I | Pre-production project list and launch action; ready-script picker with details and explicit selection; no-script state. | UI-04 → UI-20 → UI-05 | Enter setup from department, ready shelf and completion result. |
| PR-02 | I | Separate setup page with producer/director/operator slots, assign/replace/clear dialogs and candidate traits/rates. | UI-05, UI-20 | Fill and clear every slot; cancel without launching. |
| PR-03 | I | Exclude producers busy in preprod/prod/post/release, and directors/operators busy in preprod/prod/post; reject conflicting launch. | UI-05, UI-20 | Try the same specialist on overlapping projects and retry after the applicable stage ends. |
| PR-04 | I | Actor slots generated from script tags with source tag, role and required gender; select/replace/clear; require complete, unique, gender-compatible assignments in UI. | UI-05, UI-20 | Missing, repeated or wrong-gender casting cannot be submitted; preserve validation when moving it out of React (GAP-03). |
| PR-05 | I | Generated base and tag scenes; choose outdoor/pavilion only from each scene's allowed set; lock single-option selectors. | UI-05 HTML scene list | Compare scene identities/counts and allowed choices; reject invalid/empty plans. |
| PR-06 | I | Launch transforms the same script-stage project into pre-production, retains script/purchase cost and stores team/scene plan. | UI-05 → UI-04 | Match ID, accumulated spending, script metadata and assignments before/after launch. |
| PR-07 | I | Daily stage progression, blocker details, remaining-time displays and stage quality/spending changes. Actors busy in another production block the preprod-to-prod gate. | UI-04/UI-06/UI-12/UI-16 | Follow preprod → prod → post; blocked projects wait while existing daily costs continue. |
| PR-08 | I | Post-production tabs for projects and staff; independent editor/composer assignment or replacement through cards; missing-team warnings; exclusive post-stage use. | UI-07, UI-20 | One missing role blocks progress; both free specialists resume it; reject double booking. |
| PR-09 | I | Production-to-post completion result provides immediate editor/composer assignment using nested pickers. | UI-16, UI-20 | Return from picker to the same result; keep queued events and remaining assignment intact. |

## 5. Release and financial reporting

Sources: [APP] (`openConfigureReleaseDialog`, `openExtendReleaseDialog`, `buildReleaseWeeksStats`, `renderReleaseResultsReadOnly`), [RELEASE], [DEPTPROJECTS], [STORE].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| RL-01 | I | Release cards: missing-plan warning, configure/results action, period, countdown, current weekly sessions, costs/revenue/profit and details. | UI-08, UI-12 | Check unplanned, future, active and finished release states; future actual revenue is zero. |
| RL-02 | I | One-time-per-mount start-release prompt after post: configure now or defer. | UI-16 → UI-14 | Defer leaves project accessible for later configuration; avoid simultaneous prompts. |
| RL-03 | I | Two-step planning: select period on a 16-week calendar with two range handles; show other scheduled projects and current selection. | UI-14 | Start/end range and displayed bands remain synchronized, including overlapping dates. |
| RL-04 | I | Weekly session allocation: manual sliders or linear first/last interpolation; intermediate linear values read-only; clamp to simulated market availability. | UI-14 | Test one/multiple weeks and low-availability weeks; interpolation stays within limits. |
| RL-05 | I | Back/next/cancel/save flow; no upfront session-rent debit when saving a plan or extension. | UI-14 | Back preserves edits, cancel leaves plan unchanged, save updates the intended project only. |
| RL-06 | I | Daily release income with quality-dependent demand decay; weekly session rent; accumulated project expense/revenue and reputation updates. | UI-00/UI-08/UI-12/UI-15 | Compare daily ledger to baseline; charge weekly rent once, with no income outside the release period. |
| RL-07 | I | Read-only weekly results: dates, sessions, costs, income, occupancy, past/current/future state; totals and expandable statistics/charts. | UI-15 | Future occupancy/income remain undisclosed; keep plan costs distinct from realized income. |
| RL-08 | I | Planning/extension charts: session allocation, actual attendance overlay in extension, weekly income/costs, automatic chart scaling and collapsible graphs. | UI-14/UI-15 | Values follow sliders; distinguish planned, current-week estimates and accrued project totals (GAP-09). |
| RL-09 | I | End-of-release auto-pause and non-dismissible decision: finish/archive or extend by four weeks. Extension goes directly to allocation and retains past statistics. | UI-16 → UI-14/UI-11 | Test both branches; cancel extension returns to unresolved decision; preserve finished film in archive. |
| FN-01 | I | Balance opens studio expense table: upkeep and personnel per department, project operations, total/day. | UI-13 | Compare table with charged categories for the same day; retain zero/empty cases. |
| FN-02 | I | Project dossier finance breakdown: script cost, completed stages, current stage, total expense, factual release revenue and total-project profit. | UI-12 | Reconcile stage rows with project totals before release and during release. |

## 6. Project catalog, pavilion and events

Sources: [APP] (`projectsCatalog`, `pavilionScenes`, `currentStageCompletionEvent`), [PAVILION], [SEED], [STORE].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| PC-01 | I | Global project catalog includes active and archived films, archive/stage icon, quality/progress and finance summaries. Catalog cards currently have no details click handler. | UI-11 | Finish release and retain its summary; archived projects leave active work/expense calculations. |
| PC-02 | I | Active-project dossier accessible from department/script cards: stage/time, quality, genre/rating, script tag descriptions, finance, writer/crew/cast, missing-person fallbacks and blocker reasons. | UI-12 | Open from every existing entry; all information remains reachable without being fitted onto the 2D card. |
| PV-01 | I | Pavilion list of production projects using pavilion scenes, with project details access. | UI-09, UI-12 | Include only the matching production projects in this list. |
| PV-02 | P | Pavilion summary has seeded slot count, load %, quality and hourly cost; overload text/progress bar. No live capacity scheduling or delay calculation was found. | UI-09 | Retain displayed data and label the limitation; do not imply a working scheduler. |
| PV-03 | I | Pavilion scene rows show project/scene IDs and quality metrics; source aggregates pavilion scenes across timeline stages, unlike PV-01. Generic staff list is also rendered. | UI-09 | Retain the scene information; resolve any intended stage filtering separately. |
| PV-04 | P | Visible “Assign stages” action has no matching branch in `handleDepartmentAction`. | UI-09 | Keep this gap on the migration checklist; do not mark a new working scheduling flow as already supported. |
| EV-01 | I | Queued script/stage completion results, automatic pause, event date/message, stage transition, budget delta, quality changes, XP changes and explicit no-XP state. | UI-16 | Complete several items on one day and acknowledge each once; maintain result order. |
| EV-02 | P | Stage results can be dismissed; finished-release decision blocks Escape/outside click. Time setters/shortcuts themselves do not enforce a pending-decision lock (GAP-02). | UI-00/UI-16 | Specify and enforce the documented lock consistently before replacing time controls. |

## 7. Tag editor and advanced catalog access

Sources: [APP] (`openEditTagDialog`, `saveTagEditor`), [SCRIPT] (`applyTagCatalogEditor`, `resetTagCatalogEditor`), [TAGS].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| TG-01 | I | Standalone tag-card catalog: type, name, description, actor counts/ranges, location options, age restriction and influence areas; create/edit actions. | UI-17 | Every catalog record remains inspectable and editable. |
| TG-02 | I | Tag form: name, code, type (six enums), complexity 1/2/3, optional age rating, description. Code is locked when editing; new codes are normalized/generated and suffixed if duplicated. | UI-17 | Test create/update, blank name, code normalization and duplicate creation. |
| TG-03 | I | Type-dependent cast fields: protagonist/antagonist/supporting count or min/max range; allowed gender checkboxes; normalized bounds. | UI-17 | Test fixed/range modes and type changes; verify resulting cast requirements and slot genders. |
| TG-04 | I | Scene selector: none, outdoor, pavilion or either; updates the separate tag-scene-template catalog. | UI-17 | Create/update each mode and verify generated scene options; none removes that tag's template in memory. |
| TG-05 | I | Five influence toggles: conflict, scenes, dialogue, visual, story/structure; six impact sliders 0..1 in 0.05 steps. | UI-17 | Save and reopen fields; compare narrative/quality computations with the selected values. |
| TG-06 | P | Form editing retains existing `power` and `modifierOps`; other advanced fields are not fully round-tripped (GAP-05). | UI-17/UI-19 | A basic-field edit must not erase advanced behavior after shared-editor extraction. |
| TG-07 | I | Full JSON text editor: view/copy/paste, apply, close, malformed-JSON feedback, reset tag catalog to repository defaults. JSON supports richer fields than the form. | UI-19 | Edit advanced fields and use them in gameplay; reset tag data without silently resetting scene templates. |
| TG-08 | P | Normalization may drop invalid fields or replace an empty catalog with defaults; applying syntactically valid JSON is not strict schema rejection. | UI-19 | Document normalized results and reject/report data loss as specified; no false “strict validation” claim. |

## 8. Employee editor

Sources: [APP] (`employeeMarketCatalog`, `saveEmployeeEditor`), [MARKET].

| ID | Status | Current capability and behavior to retain | Destination | Migration check |
| --- | --- | --- | --- | --- |
| EB-01 | I | Employee bank displays all catalog records, studio/market affiliation and employee-card metadata; add/edit actions. | UI-18 | Include free and contracted people; editing does not silently change affiliation. |
| EB-02 | I | Form fields: code, name, role, gender, birth date, level 0..10 in 0.1 steps, nonnegative rounded daily rate. Roles include sound worker in addition to the eight personnel categories. | UI-18 | Round-trip every field and create every supported role; age remains derived from date of birth. |
| EB-03 | P | Blank name/role and date format are checked; duplicate creation code rejected. Editing displays a writable code field but retains the original ID. | UI-18 | Clarify ID immutability; do not promise date-calendar validation beyond the current format check. |
| EB-04 | I | Existing studio/department, traits, XP threshold/progress and manager contract fields are retained as applicable; traits/XP/contracts are not manually editable in this form. | UI-18 | Changing exposed fields preserves the retained fields and references. |
| EB-05 | P | Form save updates only App-local catalog; no employee-bank persistence or universal propagation to store-owned staff/managers. | UI-18, shared data | Resolve GAP-01 before calling editor/game integration complete. |

## 9. Persistence and dormant code

Sources: [APP], [STORE], [TAGS], [SIDEBAR], [LEGACY], [MACHINE].

| ID | Status | Current capability or limitation | Destination | Migration check |
| --- | --- | --- | --- | --- |
| DT-01 | I | Tag overrides persist under `movie_studio_script_tag_catalog_v1`; load merges overrides over latest defaults. | UI-17/UI-19, data adapter | Reload overrides while retaining newly added default tags; preserve compatibility or provide migration. |
| DT-02 | I | Scene templates persist separately under `movie_studio_script_tag_scene_template_catalog_v1`; malformed JSON is ignored by parsing logic. | UI-17, data adapter | Reload both catalogs and compare resulting scene plans; test malformed stored payloads. |
| DT-03 | C | Sidebar writes `sidebar_state` cookie but current App does not restore it; themes/setTheme exist without a mounted switcher. | UI-00; decision required | Do not describe cookie restoration or theme selection as current UI; retain awareness of the documented theme requirement. |
| DT-04 | C | Legacy weekly simulation and XState machine are not imported into the active UI. `assignPostProductionTeam` exists alongside the single-member action; ready-script archive dialog exists but its department action is filtered out. | Core extraction; UI-02/UI-20 if exposed | Preserve reachable ready-shelf operations; do not accidentally wire the obsolete weekly simulation as the new clock. |
| DT-05 | D | No campaign save/load, employee-bank save, backend, Hosty manifest or runtime integration exists in this prototype. | Hosty/data work package | Treat as new work with an explicit format and acceptance criteria, not an already preserved capability. |

## 10. Gaps and document conflicts to resolve

These are audit findings, not changes implemented by this document. A limitation does not justify dropping its associated working capability. Correcting behavior must be deliberate, documented and verified.

| ID | Evidence and discrepancy | Migration treatment |
| --- | --- | --- |
| GAP-01 | `employeeMarketCatalog` is App-local; staff/manager lists are separate store copies seeded from JSON. Crew pools admit free and player-owned people; hiring crew only changes local ownership. Newly edited managers do not enter `ui.managerMarket`; existing staff edits are not universally propagated. Some derived memo dependencies omit changed crew pools. | Establish one authoritative catalog/personnel model before extracting screens. Specify propagation into an ongoing campaign; verify all roles, hire/fire, ownership and selectors. Do not present the current bank as fully synchronized. |
| GAP-02 | UI design requires speed to be unavailable during blocking decisions. `setTimeSpeed`, `togglePause`, +/- and `advanceDay` have no event-queue guard; keyboard handler is global. | Preserve auto-pause and implement one shared decision lock when migrating. Tests must include keyboard activation behind a modal and multiple queued events. |
| GAP-03 | Actor completeness/uniqueness/gender checks live in App/picker code. `launchProject` validates crew IDs, busy crew, script status and locations but does not repeat all actor validation. | Move equivalent checks into shared commands before adding Canvas input; avoid a second, weaker action path. |
| GAP-04 | Reset only replaces the store. Unsaved forms, local employee edits, prompt-tracking refs, day fraction and catalog overrides have other owners. No campaign persistence exists. | Specify campaign reset versus editor-default reset and route lifetime before migration. Do not change/delete stored catalogs implicitly. |
| GAP-05 | Tag form rebuilds records, retaining `power`/`modifierOps` but not all JSON fields such as `preferredActs`, `beatRole` or custom narrative signals. Tag JSON reset affects tags only. | Preserve fields the form does not own. Keep advanced JSON access and separate tag/template reset semantics; explicitly choose catalog versioning rules. |
| GAP-06 | Pavilion load/cost/quality are seeded display values; overload text promises delay, but no scheduling or pavilion delay update exists; `assign-stages` has no handler. | Carry forward the inspection screen. Scheduling, capacity effects and the button's intended action need a separate specification. |
| GAP-07 | Theme switcher is described in MVP/UI docs but only theme state/CSS remain. The archive-scripts modal is dormant, while the ready shelf is reachable. | Map actual entry points; retain documented requirements as gaps. Do not invent a working theme/settings page. |
| GAP-08 | In-progress quality is hidden on script/active-strip cards, but global project cards and the dossier display it. This differs from the UI document's broader concealment rule. | Record current information access; choose a consistent policy explicitly before changing visibility. |
| GAP-09 | Weekly result views calculate a full current-week amount, while project revenue accrues daily. Read-only totals and extension totals also treat future plan costs differently. Availability is a synthetic competitor function rather than a complete shared booking ledger. | Preserve all existing reports and distinguish forecasts, accrued values and plan costs. Do not promise actual market simulation or change economics as a visual refactor. |
| GAP-10 | Global project catalog includes archived summaries, but has no details action; dossier lookup searches active timeline only. | Keep archived summaries. Opening archived dossiers would be an explicit usability extension, not baseline functionality. |
| GAP-11 | Game-design/MVP docs include campaign setup/end conditions, bankruptcy, loans, construction/contractors, research, marketing/network contracts, AI competition, historical modifiers and generic events/Inbox beyond completion results. No matching active UI flow was found. | Keep these as design backlog. The hybrid migration must not silently expand into implementing them or claim they already exist. |

Additional non-baseline ideas: portrait uploads, manual trait editing, catalog file import/export buttons, undo, free placement of buildings, card sorting/search everywhere, and a full settings screen were not found as current UI capabilities. Copy/paste through the existing JSON editor is a real capability and remains required. New art and card dragging are presentation proposals, not existing mechanics.

## 11. Verification baseline and migration gates

Executed against the audited working tree on 2026-09-09:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 44 tests in 2 files (33 store tests, 11 script-tag tests). |
| `npm run build` | Passed: TypeScript and Vite production build. Existing warnings: old Browserslist data, ambiguous Tailwind animation utilities, and a JS chunk above 500 kB. |
| Browser and Hosty walkthrough | Not executed for this documentation-only task. The inventory is based on source inspection and the existing automated suite; no Hosty integration exists yet. |

Existing automated coverage:

| Source | What it supports | What it does not establish |
| --- | --- | --- |
| [Store tests](../src/store/useStudioStore.test.ts) | Required script core, empty acts, writer preassignment/exclusivity, launch and carried costs, crew/actor blocking, post-team gating, time controls, managers/payroll, release rent timing, birthdays, sale price, writer XP/traits. | DOM interactions, navigation, editor field preservation, complete release/archival UI, or Hosty behavior. |
| [Tag tests](../src/domain/scriptTags.test.ts) | Base/tag scenes, allowed locations, generation validity/tag budgets/randomness, core helper, merging saved overrides with defaults. | Full manual composer, graphical drag input, all JSON normalization cases, or live editor/store synchronization. |

For each migration batch:

1. Mark the affected inventory IDs and their target screens before replacing UI.
2. Reuse equivalent game inputs; control random generation and ID/time sources when comparing results. Avoid treating pixel similarity as functional equivalence.
3. Run the row's acceptance scenario in both presentations. Include failed commands, empty lists, cancellation, nested dialogs and paused/running states.
4. Run existing tests/build plus focused checks for changed shared logic. Verify mouse and keyboard access for migrated actions, including a click alternative to dragging. Mobile/touch-specific verification is excluded by the revised brief.
5. Exercise editor → gameplay → editor without state loss, then test reload according to the explicitly chosen persistence contract.
6. Before removing the old presentation, complete one entire create/buy → staff → produce → post → release → extend/archive flow, plus script sale and both editor workflows in Hosty.

TODO for implementation: resolve the gap decisions, choose renderer/persistence details, and execute the pending acceptance scenarios against the new UI. The inventory and destination mapping are complete for this audit; feature parity itself has not yet been verified.

[APP]: ../src/app/App.tsx
[STORE]: ../src/store/useStudioStore.ts
[SCRIPT]: ../src/app/department-pages/ScriptDepartmentPage.tsx
[PREPROD]: ../src/app/department-pages/PreprodDepartmentPage.tsx
[POST]: ../src/app/department-pages/PostDepartmentPage.tsx
[RELEASE]: ../src/app/department-pages/ReleaseDepartmentPage.tsx
[PAVILION]: ../src/app/department-pages/PavilionDepartmentPage.tsx
[BASE]: ../src/app/department-pages/common/DepartmentBaseSection.tsx
[DEPTPROJECTS]: ../src/app/department-pages/common/DepartmentProjectsCard.tsx
[EMPLOYEE]: ../src/components/employee/EmployeeCard.tsx
[SUMMARY]: ../src/components/project/ProjectSummaryCard.tsx
[SIDEBAR]: ../src/components/ui/sidebar.tsx
[DIALOG]: ../src/components/ui/dialog.tsx
[MARKET]: ../src/domain/employeeMarket.ts
[TAGS]: ../src/domain/scriptTags.ts
[SEED]: ../src/domain/uiSeed.ts
[LEGACY]: ../src/domain/simulation.ts
[MACHINE]: ../src/domain/studioMachine.ts
