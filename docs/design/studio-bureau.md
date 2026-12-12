# Visual direction: Production Bureau

Date: 2026-09-09. Status: approved by the user and implemented in the runtime.

## Requirement change

The user explicitly rejected Solitaire as a visual reference and excluded mobile UI work. This supersedes the felt surface, playing-card styling, gold ornament and narrow-screen acceptance requirements in the initial migration proposal. The runtime now replaces the felt surface with this approved direction.

Desktop is the target. Compose for a 1440 × 900 workspace and support desktop windows from approximately 1200 pixels wide, with more working space on larger displays. Keep mouse, keyboard and visible focus behavior. Existing mobile code may remain, but it is not a design constraint or acceptance target for this iteration.

## Collectible-card refinement

The user subsequently clarified that this is also a collectible-card game. Production Bureau remains the management shell and overview; its restrained dossier treatment does not limit the artwork or grade-specific frames of collectible cards. Personnel collection, inspection and assignment should receive richer illustrated 2D presentation. The historical Solitaire comparison concerns card interactions only. See [collectible cards and content packs](../collectible-cards-and-content-packs.md) and [UI design](../ui-design.md#03-collectible-card-presentation-2026-09-09). These card/pack changes are design proposals and are not implemented by the existing board.

## Direction

The player operates a film studio's production office. The defining visual object is a production board: films move through writing, preparation, shooting, editing and exhibition. Staff appear as personnel dossiers; script tags as editorial annotations. A restrained early-cinema influence comes through condensed title lettering, filing tabs and document hierarchy. Avoid decorative reels, projector effects, film-strip borders and a simulated physical desk.

This should feel like a management game with readable cause and effect. It must support comparing several films, seeing who is assigned and understanding why progress has stopped. The right inspector is the main place for acting on a selected project. The main workspace retains its context while the player inspects it.

## Visual tokens

| Role | Color | Use |
| --- | --- | --- |
| Ink blue | `#243D52` | Navigation and primary actions |
| Ledger gray | `#E6E8E4` | Workspace and table divisions |
| Paper white | `#FBFBF7` | Working documents and inspector |
| Graphite | `#293139` | Body text and numbers |
| Production teal | `#387D85` | Active work and selected timeline segment |
| Decision red | `#A64E56` | Blocking decisions with explicit text/icon |

Progress is shown by length and text, not color alone. Red means a decision or blocker, not a routine secondary button. Reserve deep-blue surfaces for navigation; most work happens on light surfaces. Do not place a second dark application theme around a differently styled Canvas.

Use condensed sans-serif for film names and section titles, humanist sans-serif for controls and prose, and tabular figures for dates and finance. The review mockup uses system Avenir Next Condensed/Arial Narrow and Avenir Next/Segoe UI fallbacks; the runtime uses the same local system stacks with Cyrillic-capable fallbacks and no external font request. Bundled typefaces remain an optional later asset decision. Avoid display serif on every project card. Keep readable body text at 14–16 px and operational labels at least 12 px.

## Screen composition

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ Campaign + save state            Date / pause / speed       Cash / reputation│
├──────────────┬───────────────────────────────────────┬────────────────────────┤
│ Studio       │ Production plan                       │ Selected film          │
│ People       │                                       │ Current stage          │
│ Projects     │ Film             Five-stage progress  │ Assigned team          │
│ Editor       │ Night on Harbor  [writing .........]  │ Cost and blockers      │
│              │ Paper Lantern    [preparation......]  │ Stage action           │
│ Departments  │ Rustline Oath    [shooting.........]  │                        │
│              ├───────────────────────────────────────┤                        │
│              │ Decisions requiring attention         │                        │
└──────────────┴───────────────────────────────────────┴────────────────────────┘
```

The production board gives each film a horizontal row across the five stages. It is a stage/progress view, not a dated Gantt forecast: the prototype does not provide reliable planned dates for every stage. This avoids inventing schedule data. Project selection updates the inspector without navigating away. Department navigation opens its existing management tools.

A project row carries its title, stage and progress. The inspector shows the complete title, current spending, team, warnings and existing stage actions. Remove the duplicate compact project strip from the overview once this board provides its information and actions; retain it only where it helps department work. Empty stages are part of the production sequence, not empty card slots.

Personnel cards use a dossier format with a clear name/role, age, level, daily rate and assignment. Portraits are optional and must not invent employee assets. Tags use compact labeled tokens grouped by story function; counts, restrictions and numerical effects remain visible in their editor.

Canvas and HTML share the same palette, typography, spacing and selection rules. Canvas is useful for the production board and transitions. HTML remains appropriate for staff/catalog editing, tables, forms, financial charts, keyboard focus and project inspection. Presentation does not change assignment rules, finances, state persistence or campaign isolation.

## Review and implementation

The companion [desktop mockup](studio-bureau.html) uses the prototype's film names and opening finances. It is a standalone visual artifact, not a connected game. Selecting a row updates its illustrative inspector. Its banner makes that boundary visible. No changes in the mockup write app data.

The shared shell, Canvas stage board, HTML inspector, personnel cards, departments and editors now share the chosen tokens. The inspector supports live project selection, Overview/Team/Finances tabs with arrow-key navigation, full details and department actions. The board scales across supported desktop widths and keeps long row text bounded; the inspector retains the full project title. Retain every inventory action during that conversion. Do not spend this iteration on mobile breakpoints, portrait composition or touch-specific interactions.
