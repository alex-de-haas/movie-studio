# Studio card board

Date: 2026-09-09. Status: standalone desktop interaction study.

## Open direction: cards on a studio map

The user suggested that the building-card field should retain some sense of a map, while explicitly remaining unsure of the best form. This reopens spatial presentation as an option; it does not approve the earlier isometric style, replace this board or establish positional mechanics.

Recommended next comparison: a softly illustrated studio plan with full-art facility cards placed in recognizable areas, such as production, creative work and staff life. Entrances, paths, greenery and open space could give the studio a sense of place while the cards retain their artwork, construction controls and readable status. Areas are suggested visual organization, not mandatory building restrictions.

Start by evaluating spatial readability. Adjacency bonuses, service radii, travel time, land purchase and staff pathfinding are separate gameplay decisions and must not be inferred from drawn paths. This also leaves the wellbeing proposal's preference for manageable staff assignments intact. If position later has mechanical meaning, show it explicitly and document effects before implementation.

TODO: compare a card layout on an illustrated plan with the existing tabletop and map; decide whether placement is free or uses positions, whether areas are decorative or functional, and how expansion should appear. No demo changes are made by this note.

## Design plan and scope

The user requested an overall studio view with a field of building cards and places to add facilities. This study complements the preserved [facility gallery](building-card-study.html) and [map](studio-lot.html).

Palette: bureau ink `#243d52`, desk green `#355b58`, paper `#f6f5ef`, muted divider `#cbd5ce`, neutral card frame `#87979f`, warm construction accent `#c7aa76`. Avenir-family text handles controls and Georgia handles names. Full-art facility interiors remain the focus, reusing the four original paintings without new crops or rarity assumptions.

Layout: common study navigation, studio heading with budget/calendar, then a three-column card board alongside a selected-facility inspector. Two rows offer operating departments and empty card positions. A compact research panel sits below. The left-aligned inspector handles the selected department or the proposed addition. A plan picker uses large illustrated choices. The board is a working studio composition rather than a catalog: unbuilt plans enter it only after selection.

Review against the brief: use the approved realistic full-art grammar, a quiet tabletop and outlined empty card positions; no isometric terrain, schematic building drawings or new unrelated visual language. Preserve the existing comparison pages and shared navigation. HTML controls and illustrations are appropriate here; no decorative canvas is required.

**Scope differences recorded before implementation:** six display positions are illustrative layout capacity, not an approved building limit or purchased land. This sample supports one instance of each of four illustrated facility definitions, initially writing and a sound stage. Only workshop and laboratory remain to build; the full department catalog is still planned. Locations on this board have no adjacency bonuses. Existing illustrative prices, contractors, level-2 upgrades, upkeep and research are reused; no campaign/Hosty data or production formulas change.

## Interaction

Select an empty position, pick an available plan, review contractor/cost/duration, then confirm construction. Selecting a plan alone spends nothing. Cancel or change the proposal before confirming. A confirmed card remains on the board through construction, showing remaining days and progress; it becomes operational after calendar advancement. Existing departments can be upgraded and remain operational during the sample upgrade. Inspecting another position discards only an unconfirmed proposal.

Two completed departments, laboratory and workshop, enable the existing Forced perspective research example. Research unlocks a proposed production technique in this preview only. Empty positions explain when all illustrated plans are used. Reset restores the two starter departments and budget. F toggles fullscreen; Esc closes the plan picker. Calendar progression is explicit through Advance one week; the test advanceTime hook does not advance the economy.

## TODO

The user subsequently confirmed a [research tree and staff-wellbeing facilities](../research-and-staff-wellbeing.md). Future plans unlocked there can enter this board's construction flow. This study's existing four-card roster and single research example remain unchanged.

- Decide studio capacity, duplicate buildings, staffing and the final board organization before campaign integration.
- Extend artwork and supported plans to the broader department catalog.
- Integrate real department navigation, production effects, complete economics and per-campaign persistence separately.

## Verification and reuse

Open [studio-board.html](studio-board.html) through the local design server. All seven studies link to it through the shared navigation. Source files are [HTML](studio-board.html), [CSS](studio-board.css) and [interaction code](studio-board.js); artwork remains in the existing building assets. The board reuses building-card-model.js and studio-lot-model.js without changing their rules.

Saved views: [starting studio](studio-board-overview.png), [plan picker](studio-board-plans.png), [construction](studio-board-construction.png), [developed departments](studio-board-developed.png).

The supplied develop-web-game client passed opening and plan-picker runs with screenshots and text state inspected. The browser flow in scripts/verify-studio-board.mjs passed plan selection/cancel/change, keyboard modal operation, no-charge proposals, contractor quotes, concurrent construction, operating/monthly upkeep, level-2 upgrades, research, exhausted plans, reset and 1200/1440/1920 layouts. Five shared model tests and all 51 app tests passed. The app build passed with existing Browserslist, Tailwind ambiguity and bundle-size warnings. No campaign persistence or actual production bonuses are implemented by this study.
