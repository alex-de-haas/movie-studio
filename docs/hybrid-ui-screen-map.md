# Hybrid UI screen map

Date: 2026-09-09. Status: target screen structure with a first implementation delivered in 0.2.0.

The approved requirements are full preservation of current functionality, a hybrid 2D/HTML interface, a separate React editor, and Hosty app-data storage for catalogs and current game state. The layout below is the proposed mapping of those requirements. Independent campaigns were included in the first delivery; the remaining diagram describes the longer-term target.

Companion documents: [feature inventory and verification scenarios](hybrid-ui-feature-inventory.md), [Hosty app-data design](hosty-app-data-design.md), [UI baseline](ui-design.md).

The user subsequently rejected Solitaire styling and excluded mobile UI. The approved [Production Bureau direction](design/studio-bureau.md), now implemented for the production board, inspector and shared interface, supersedes the earlier visual sketches; screen responsibilities and feature mappings below remain the functional baseline.

## 1. Primary navigation

Use four primary destinations: **Studio**, **Employees**, **Projects**, and **Editor**. All six departments remain directly accessible inside Studio. The editor groups the existing tag and employee editors, including advanced tag JSON editing.

Suggested route families are `/game`, `/employees`, `/projects`, and `/editor`. Implemented routes are `/desk`, `/game/:departmentId`, `/employees`, `/projects`, `/editor/employees`, `/editor/tags` and `/editor/json`. The remaining layout below is the target, not a claim that every department is now Canvas. Department and editor-section selection should be addressable under these families. The game provider, simulation clock, persistence client and result queue must live above route content. A page transition must not recreate the campaign.

```mermaid
flowchart TB
    Shell["UI-00 · Shared app shell and game HUD"]
    Shell --> Studio["Studio · UI-01 desk"]
    Shell --> People["UI-10 · Employees"]
    Shell --> Projects["UI-11 · Projects and archive"]
    Shell --> Editor["Editor · React page"]
    Studio --> Writing["UI-02 · Script department"]
    Studio --> Preprod["UI-04 · Pre-production"]
    Studio --> Production["UI-06 · Production"]
    Studio --> Post["UI-07 · Post-production"]
    Studio --> Release["UI-08 · Release"]
    Studio --> Pavilion["UI-09 · Pavilion"]
    Writing --> Compose["UI-03 · Compose script"]
    Preprod --> Setup["UI-05 · Set up project"]
    Editor --> Tags["UI-17 · Tag catalog and form"]
    Editor --> Bank["UI-18 · Employee bank and form"]
    Tags --> Json["UI-19 · Advanced tag JSON"]
    Shell -.-> Campaigns["UI-21 · Campaign selector · optional"]
```

The Studio desk is a new overview of existing information, not an extra production stage or a building simulation. It may initially use the current active-project strip and department navigation while individual workspaces migrate.

Hosty may render the app name and primary page navigation. In that case hide only the duplicated app chrome; retain the game HUD, department navigation, editor tabs and contextual actions. Use ordinary user navigation for the content editor, not Hosty's administrator-only settings surface. Returning from another Hosty page or reopening the app must restore server-saved state rather than start a new game.

## 2. Screen and surface registry

**Hybrid** means a 2D surface with React controls/details. **HTML** includes React and SVG charts. A shared dialog or tab is not a separate full-screen page.

| ID | Screen or surface | Rendering | Content and entry/exit behavior | Inventory coverage |
| --- | --- | --- | --- | --- |
| UI-00 | Shared HUD/navigation | HTML | Date/day progress, money → expense sheet, reputation/influence, pause/speed/reset, counts and attention; navigation remains usable in supported desktop windows. Proposed save status belongs here. | GL-01–GL-10, DT-03 |
| UI-01 | Studio desk | Hybrid | Existing active projects as folders/cards; six department destinations; active-strip click keeps its department-navigation function. No new game rules. | GL-01, GL-07, GL-08 |
| UI-02 | Script department | Hybrid | Work-in-progress and ready shelves, writer view, write/buy/hire actions, manager/upkeep. Retain read-only catalog access and link to the full editor. | SW-01, SW-11–SW-14, HR-03/04/06 |
| UI-03 | Compose script | Hybrid | Core and modifier slots, three act areas; HTML title/genre/writer controls and forecast inspector. Create or cancel back to script department. | SW-02–SW-10 |
| UI-04 | Pre-production | Hybrid | Project list, launch-ready-script selection, four-role hiring entry, manager/upkeep. | PR-01, HR-05/06 |
| UI-05 | Set up project | Hybrid | Crew/cast card slots and source-tag labels; HTML scene-location list, validation and start/cancel. Entry from ready shelf, department picker or script result. | PR-02–PR-06 |
| UI-06 | Production | Hybrid | Project cards, progress, remaining time, spending, blockers and details; manager/upkeep. No new manual shooting action. | PR-07, HR-06 |
| UI-07 | Post-production | Hybrid | Project/staff tabs, editor/composer slots, hire/fire actions, manager/upkeep; HTML candidate and result dialogs. | PR-08/09, HR-03/04/06 |
| UI-08 | Release | Hybrid | Release cards with status/period/session count, configure/results, finance and warnings; manager/upkeep. Planning remains an HTML workflow. | RL-01, HR-06 |
| UI-09 | Pavilion | Hybrid | Project and scene inspection, seeded load/quality/hourly-cost display, manager/upkeep/staff. Scheduling remains a recorded gap. | PV-01–PV-04, HR-06 |
| UI-10 | Employees | HTML | Eight role tabs, card metadata and project assignments; existing dismissal actions. Resolve ownership/list inconsistencies without losing access to candidates. | HR-01/02/04/07 |
| UI-11 | Projects and archive | HTML | All active and archived summary cards, finance/quality/progress and counts. Archived dossier access is a separate possible enhancement. | PC-01 |
| UI-12 | Project dossier | HTML sheet/dialog | Stage and time, tags, writer/crew/cast, finance by stage, release period and blocking reasons. Close returns to caller. | PC-02, FN-02 |
| UI-13 | Studio expenses | HTML sheet/dialog | Department upkeep/payroll, project operations and total/day. Open from balance on any game page. | FN-01 |
| UI-14 | Release planner | HTML dialog/workspace | Period then sessions; manual/linear allocation, availability, charts, extension history; next/back/save/cancel. | RL-03–RL-05, RL-08/09 |
| UI-15 | Release results | HTML dialog/workspace | Read-only weekly statistics, period, totals and graphs; reused inside finished-release decision. | RL-07/08 |
| UI-16 | Event/result layer | HTML dialogs | Stage results, script completion choices, post-team shortcut, defer/configure release, mandatory extend/archive decision. Maintain queue and pause semantics. | SW-14, PR-09, RL-02/09, EV-01/02 |
| UI-17 | Editor: tags | HTML page section | Catalog cards and complete basic tag form; save/cancel and persisted status. Link to advanced JSON. | TG-01–TG-06, DT-01/02 |
| UI-18 | Editor: employees | HTML page section | Entire employee bank, create/edit form and retained metadata. Save to Hosty data; do not pretend existing trait/portrait controls exist. | EB-01–EB-05 |
| UI-19 | Editor: advanced tag JSON | HTML page section/dialog | Full text editing, normalization feedback, apply, copy/paste and tag-default reset. Scene-template editing remains through tag form unless separately extended. | TG-07/08, DT-01 |
| UI-20 | Shared pickers and market | HTML dialogs | Tag/modifier selection; writer/crew/cast/post assignment; manager/writer/post/crew hiring; script purchase and ready-script selection. Preserve role-specific filters, clear/unassign actions and empty states. | SW-03–SW-08, SW-11/13, HR-03/05/06, PR-01–PR-04/08/09 |
| UI-21 | Campaign selector | HTML, optional | Proposed list of independent saves with name/date/last saved and create/resume/switch. These controls are new scope; first version may simply resume one campaign. | HS-04 in app-data design |

GL-04/05, HR-07, PR-07 and RL-06 also depend on the shared simulation rather than any individual screen. DT-04 is an extraction concern; DT-05 is now covered by the new Hosty data requirements, not by an existing screen.

## 3. Interaction flow

```mermaid
flowchart LR
    Compose["Compose script"] --> Writing["Writing with assigned writer"]
    Writing --> Result["Completion result"]
    Result --> Shelf["Ready shelf"]
    Result --> Sell["Sell script"]
    Result --> Setup["Project setup"]
    Buy["Buy script"] --> Shelf
    Shelf --> Sell
    Shelf --> Setup
    Setup --> Preprod["Pre-production"]
    Preprod --> Production["Production"]
    Production --> Assign["Post result and team assignment"]
    Assign --> Post["Post-production"]
    Post --> Prompt["Configure release or defer"]
    Prompt --> Plan["Period and weekly sessions"]
    Plan --> Release["Release and reports"]
    Release --> Decision["Finished-release decision"]
    Decision --> Extend["Four-week extension"]
    Extend --> Release
    Decision --> Archive["Project archive"]
```

Arrows show available progression, not unconditional advancement. Manager availability, writer assignment, crew exclusivity, the actor production gate, required post specialists and release planning continue to control progression. The 2D renderer cannot bypass those checks.

Supporting returns:

- Any relevant card → dossier → original department/shelf, preserving selection and scroll context where practical.
- Any assignment slot → role-specific picker → same slot. A picker opened from a result returns to that result, not to the department root.
- Script department → editor → script department. Saved catalog changes use the shared data path; any unsaved game draft remains intact during in-app navigation.
- Release setup step 2 → back to period preserves edits; cancel leaves the existing plan unchanged. Canceling an extension leaves the finished-release decision unresolved.
- Editor save applies fields and reports server acknowledgement. Closing a form without saving does not mutate catalog data. Defaults reset remains a separate explicit action.

## 4. Layout sketches

These are structural sketches, not final artwork. They identify what must stay available when the visual style changes.

### Studio / department workspace

```text
+-----------------------------------------------------------------------+
| Date + day progress | Pause / speed | Balance | Reputation | Influence |
| Active campaign and save status (new Hosty persistence UI)              |
+--------------------+--------------------------------------------------+
| Departments        | Active project strip / folders                    |
| Script             +--------------------------------------------------+
| Pre-production     | Selected department                              |
| Production         | Manager + upkeep + contextual actions            |
| Post-production    |                                                  |
| Release            | 2D cards, progress, slots and attention markers   |
| Pavilion           |                                                  |
|                    | Detailed information opens in an HTML sheet      |
+--------------------+--------------------------------------------------+
```

Primary Studio/Employees/Projects/Editor navigation is either provided by Hosty or drawn by the standalone app. This sketch shows contextual department navigation, which remains inside the game.

### Script composition

```text
+-----------------------------------------------------------------------+
| Title [text] [Generate title] | Genre | Writer | [Auto-compose]         |
+---------------------------------------------+-------------------------+
| Core: protagonist / opposition / setting    | Forecast inspector      |
| Finale + role modifier slots                | Rating / quality / days |
|                                             | Actors / scenes         |
| Act I          Act II          Act III      | Narrative dimensions    |
| [tag] [+]      [tag] [+]        [tag] [+]     | Genre targets / deltas  |
|                                             | Profile / explanations  |
| Click a card to choose, replace or remove    | Warnings                |
+---------------------------------------------+-------------------------+
| Validation messages                                [Cancel] [Create]  |
+-----------------------------------------------------------------------+
```

Dragging is optional convenience. Click/tap selection remains sufficient. The inspector can collapse on a small viewport, but none of its existing fields disappear. An HTML form owns text entry; the Canvas surface never becomes the only way to read validation.

### Editor

```text
+-----------------------------------------------------------------------+
| Editor | Employees | Script tags | Advanced tag JSON                   |
| Hosty save status and catalog revision                                 |
+----------------------------------+------------------------------------+
| Catalog cards                    | Selected record form               |
|                                  | All existing editable fields       |
| [Add employee / Add tag]         |                                    |
|                                  | [Cancel] [Save]                    |
+----------------------------------+------------------------------------+
| Catalog changes versus active campaign: explicit scope indication     |
+-----------------------------------------------------------------------+
```

The right form may be a dialog initially to reuse existing code. Employee and tag cards should share visual vocabulary with the game; their edit controls remain HTML. Search, portrait uploads and trait editing are possible future additions, not prerequisites for retaining current behavior.

## 5. Rules shared by both renderers

1. **One command path.** UI events and card gestures invoke the same validated commands. Both renderers subscribe to the same campaign state and catalog revision.
2. **One simulation clock.** It outlives page components; frame rate does not determine game-day progression. Preserve pause/speed controls while resolving the documented decision-lock gap.
3. **One result queue.** Do not replay an acknowledged event after a page switch or lose an unacknowledged decision during save/load. Persist the queue with the campaign.
4. **Information remains reachable.** Detailed fields may move into an inspector or sheet, but their values, explanations and actions stay available. Resolve the existing quality-visibility inconsistency explicitly.
5. **Predictable input.** Role/card selection must support click/tap. Keyboard focus and screen-readable text belong to HTML; Canvas should expose corresponding accessible controls where it carries an action.
6. **Desktop layout.** Mobile adaptation is excluded by the revised user requirement. Target a 1440 × 900 workspace, support desktop windows from approximately 1200 px, and use additional width for production context and the inspector. Keep time/save status and keyboard navigation reachable. See [Production Bureau](design/studio-bureau.md).
7. **Navigation is not a new time rule.** Merely opening an editor currently does not pause the game. Do not introduce automatic editor pause or background catch-up silently. Campaign switching, if added, must save the outgoing campaign before activating another.
8. **Durable acknowledgement.** The client must distinguish pending, saved and failed writes. Leaving a view, restarting Hosty or reconnecting must not silently reset a campaign or replace catalogs with seeds.

## 6. Migration order and completion boundaries

| Batch | Work | Gate before replacing current screens |
| --- | --- | --- |
| 1 | Shared campaign/catalog state, commands, clock and Hosty data persistence; keep existing React screens. | Resolve GAP-01–GAP-05 as applicable; verify catalog round trips, save/load, decision lock and existing 44 tests. |
| 2 | Separate React editor with employee/tag/JSON sections. | All EB/TG rows plus storage tests pass; editing and navigation do not reset gameplay. |
| 3 | 2D script department and composition; retain HTML inspectors/pickers. | All SW rows plus writer/manager cases pass; sale, market and auto-compose remain available. |
| 4 | 2D project setup, production, post and pavilion inspection. | All PR/PV rows covered; missing-team and actor-gate scenarios behave equivalently. Pavilion scheduling remains a separate decision. |
| 5 | Release workspace plus retained HTML planner/results; people/projects/dossiers and complete navigation. | All RL/FN/PC/GL rows covered; end-to-end release, extension/archive, editor return and Hosty restore tested. |
| Optional | Multiple-campaign UI. | Session isolation, catalog-version policy and concurrent-save checks from app-data design pass. |

The Hosty storage requirement makes data extraction the first implementation batch. The earlier suggestion to start with a graphical scriptwriting demo is now a visual experiment only; it cannot establish migration readiness.

## 7. Explicit conflicts and remaining decisions

- **Navigation conflict:** the UI baseline specifies separate tag/employee sidebar entries. Proposed replacement: one primary Editor destination with both sections plus advanced JSON. Keep contextual shortcuts; no existing function is removed.
- **Storage change:** browser-only catalog persistence is replaced by authoritative Hosty app data. Preserve existing browser overrides through an explicit migration path; see app-data design.
- **Incomplete baseline behavior:** inventory GAP-01–GAP-11 remain visible issues. This screen map does not claim they are fixed.
- **TODO:** choose final renderer/art direction; finalize catalog changes versus active-campaign updates; decide whether multiple campaigns ship initially; verify Hosty identity/catalog-edit audience before implementation. Portrait assets and additional editor fields need a separate requirement if desired.

The screen map and feature mapping are the deliverables of this task. UI implementation, storage implementation and migration acceptance execution remain future work.
