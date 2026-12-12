# Writing department card table

## Design direction

The department is a working table for manuscripts and their authors. Use the established ink `#243d52`, petrol `#355b58`, paper `#f7f7f0`, slate `#899aa0` and restrained brass `#c9ad6c`. Georgia names and manuscript titles pair with the existing Avenir interface text. The main layout is left aligned: a broad writing table beside a narrow, sticky hand of illustrated screenwriters.

The characteristic object is a manuscript with a separate author-card slot. It carries the title, story core, progress, remaining days and writing cost. This replaces the former repeated web summary panels; unrelated film-stage summaries and the duplicate department heading no longer precede the writing table. The global HUD remains available.

```text
Shared studio HUD and building cards
Manager card / identity / upkeep     Workshop / new / buy
Permanent writing table              Archive / Story cards header buttons
Manuscript + author slot             Available writer cards
Manuscript + author slot             Search / assignment status / hire
New manuscript place
```

The user explicitly requested that the archive and story catalog open as separate card popups, launched by ordinary header buttons rather than tabs. The manuscript table stays visible underneath, and no Writers tab is present. They do not replace the main table. The catalog popup includes search, type filters and a separate selected-card inspection column. The archive presents finished and purchased screenplays as manuscript cards with their original read, prepare and sell actions.

## Retained behavior

| Capability | Access |
| --- | --- |
| Create a screenplay with all existing rules, forecasts, act tags, role modifiers and automatic selection | New screenplay; full rule editor retained |
| Saved card composition | Open card workshop; existing campaign draft |
| Purchase a screenplay | Buy a screenplay; existing market dialog |
| Assign an author | Drag an available writer onto a manuscript slot, or select the slot and click/press Enter on a writer card |
| Replace or remove an author | Change / unassign; existing action and portrait picker |
| Hire and dismiss writers, inspect traits, age, experience and active work | Side hand, writer inspection popup and hiring dialog |
| Manage the department manager and see upkeep | Illustrated header card, experience and dismissal; vacant card opens hiring |
| Inspect in-progress screenplay details | Manuscript title or details action |
| Read, sell or prepare a completed/purchased screenplay | Screenplay archive popup |
| Inspect tags, cast/scenes, influence and modifier operations | Story card catalog popup |
| Edit/reset campaign tag JSON | Edit catalog JSON from catalog popup |

Author drops are checked against the current campaign staff and current in-progress projects. A writer already on another screenplay is refused with the conflicting title. Invalid/stale payloads do not alter assignments. The existing store action remains authoritative and retains its established duration recalculation and exclusivity rules. Reassignment persists through the existing campaign save mechanism; browsing cards does not change game data.

## Artwork and scope

Personnel cards use the existing fixed demo portraits. The header uses the current manager’s portrait; the writing-building illustration remains in the global building rail. Story cards use their exact existing illustration when present; other tags share a type reference from the approved story-art set. The catalog labels these as demo illustrations that can repeat. No rarity, ownership or discovery state is inferred from artwork.

This is a desktop HTML/card presentation revision. It does not change writing balance, create new game cards, implement collection unlocks or add AI generation. The full-rule creation screen and the saved `/workshop` composition remain separate existing flows, both reachable from the department; unifying them is future work.

## Reference captures

- [Department table](writing-department-runtime.png)
- [Screenplay archive popup](writing-archive-runtime.png)
- [Story card catalog popup](writing-catalog-runtime.png)

- [Selected story card inspector](writing-card-inspector-runtime.png)

## Compact table follow-up

Manuscript/author pairs use a smaller footprint (up to 480 px per pair, with a 128–140 px portrait) so two can sit beside one another at typical desktop widths. A lone manuscript or empty new-script place does not stretch across the entire table. Writer inspection replaces the removed full roster tab and retains its management information and dismissal control. Popup state is local to the department and resets on campaign changes; obsolete tab state has been removed.

Updated references: [permanent compact table](writing-department-compact-runtime.png) and [writer inspection](writing-writer-inspector-runtime.png). Earlier captures are retained as design history.

## Inline manager follow-up

The management popup is removed. The header holds a compact manager portrait, name, level and daily pay, with age, gender, contract, experience and department upkeep beside it. Dismissal exposes a vacant manager card that opens the existing hiring dialog. Department actions remain disabled while the manager is missing; hiring restores them. The existing dismiss-then-hire replacement flow and campaign persistence are unchanged. New and purchased screenplay actions are not duplicated.

Reference: [inline manager header](writing-department-manager-runtime.png). Earlier captures remain design history.

## Shared personnel inspection

The writing-only writer popup is replaced by the [shared personnel inspector](personnel-inspector.md), also used for actors, directors, composers, managers and other professions. View card is available beside each assignment card, even with an active manuscript target. Clicking the writing hand outside assignment mode also opens inspection; dragging never opens it. The manager header portrait opens the same inspector. Existing assignment, dismissal, project links and editor access are preserved.
