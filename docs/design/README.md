# MovieStudio design examples

The connected app now uses an [illustrated personnel set](personnel-portraits.md) in its preparation side deck and complete employee gallery. The expanded library contains 19 distinct portraits and exact prompts; 16 faces are assigned across the 38 current employees, with three older faces retained as references.

Reusable visual studies, original illustrations, generation prompts and review screenshots are stored together in this directory. They do not depend on temporary files or the image-generation cache. Keep relative paths intact when copying a study.

The user approved the personnel visual direction and liked the story-card examples, requesting that all examples be preserved for likely reuse. This is visual feedback, not approval of new rarity, acquisition or gameplay rules.

## New fullscreen studies (2026-09-14)

- [Six-department studio](studio-departments.html): compare side/top navigation, build capability-unlocking facilities, inspect finances/calendar, try simple research and staff support.
- [Personnel attributes and trait cards](personnel-attributes.html): compare 50 fictional fixtures across professions/rarities, preview level growth and inspect card reverses.
- [Scope, formulas and design notes](studio-futures.md). These pages are independent of the live game and use their own compact footer navigation.

## Interactive studies

All seven studies now share a complete, consistently styled navigation menu. Open any HTML page below to reach every other study. The [shared navigation notes](shared-study-navigation.md) describe the preserved local controls and artwork-mode propagation. Keep [study-navigation.js](study-navigation.js) beside the HTML files when copying examples. Earlier screenshots retain their original menus; new comparison screenshots are linked in the navigation notes.

Latest refinement: rarity is shown only through plain frames. The demo uses Common, Rare, Epic and Legendary as working names; Star is reserved for an earned campaign popularity status. Earlier screenshots preserve the superseded rarity-emblem experiments.

Both card studies now include a [full-width artwork comparison](full-art-card-study.md). Use **Full artwork** / **Printed frame** to compare treatments without resetting selection or placement. **Show artwork only** temporarily removes front-face captions and scrims. The original illustrations, drawing paths and baseline screenshots are preserved; full artwork is now the user-approved direction. The printed treatment remains available for comparison, as requested.

| Study | Open | Specification | Main preview |
| --- | --- | --- | --- |
| Studio card board: place plans, construct and develop departments | [HTML](studio-board.html) | [Design notes](studio-board.md) | [Studio board](studio-board-overview.png) |
| Screenplay workshop: premise, acts, modifier and completed draft | [HTML](screenplay-workshop.html) | [Design notes](screenplay-workshop.md) | [Working board](screenplay-workshop-board.png) |
| Studio grounds: buildings, upgrades and research | [HTML](studio-lot.html) | [Design notes](studio-lot.md) | [Campus](studio-lot-overview.png) |
| Buildings as full-art cards: alternative to the map | [HTML](building-card-study.html) | [Design notes](building-card-study.md) | [Facilities](building-card-study.png) |
| Production Bureau | [HTML](studio-bureau.html) | [Design notes](studio-bureau.md) | [Screenshot](studio-bureau.png) |
| Personnel cards: four grades, assignment, inspection and reverse | [HTML](collectible-card-study.html) | [Design notes](collectible-card-study.md) | [Collection](collectible-card-collection-1440.png) |
| Screenplay cards: four tags, effects and placement | [HTML](story-card-study.html) | [Design notes](story-card-study.md) | [Collection](story-card-study-1440.png) |

The screenplay workshop uses JavaScript modules and must be opened through the local HTTP server below at `http://127.0.0.1:4188/screenplay-workshop.html`. Its experimental scoring and template prose are isolated from campaign data.

Open either card HTML file directly in a desktop browser. Their shared stylesheet is [card-study.css](card-study.css); artwork is in [assets](assets/). No dependency installation or build is required. The HTML examples are isolated demonstrations; their actions do not change campaign saves.

Alternatively, from the repository root:

```sh
python3 -m http.server 4188 --bind 127.0.0.1 --directory docs/design
```

Then open `http://127.0.0.1:4188/collectible-card-study.html` or `http://127.0.0.1:4188/story-card-study.html`. An existing preview server may already occupy that port; direct file opening remains available.

## Original artwork

These are the original generated PNGs, not screenshot crops. All were created with the built-in image generation tool. Each exact prompt is retained alongside its image.

| Subject | Original image | Prompt |
| --- | --- | --- |
| Grace Holloway | [PNG](assets/grace-holloway.png) | [Text](assets/grace-holloway.prompt.txt) |
| Detective | [PNG](assets/story-detective.png) | [Text](assets/story-detective.prompt.txt) |
| Disgraced | [PNG](assets/story-disgraced.png) | [Text](assets/story-disgraced.prompt.txt) |
| Blackmail | [PNG](assets/story-blackmail.png) | [Text](assets/story-blackmail.prompt.txt) |
| Ambiguous verdict | [PNG](assets/story-ambiguous_verdict.png) | [Text](assets/story-ambiguous_verdict.prompt.txt) |
| Rainy city | [PNG](assets/workshop-rainy-city.png) | [Text](assets/workshop-rainy-city.prompt.txt) |
| Loyal friend | [PNG](assets/workshop-loyal-friend.png) | [Text](assets/workshop-loyal-friend.prompt.txt) |
| Double cross | [PNG](assets/workshop-double-cross.png) | [Text](assets/workshop-double-cross.prompt.txt) |
| Writing department | [PNG](assets/building-writing.png) | [Text](assets/building-writing.prompt.txt) |
| Sound stage | [PNG](assets/building-stage.png) | [Text](assets/building-stage.prompt.txt) |
| Prop workshop | [PNG](assets/building-workshop.png) | [Text](assets/building-workshop.prompt.txt) |
| Technology lab | [PNG](assets/building-lab.png) | [Text](assets/building-lab.prompt.txt) |

## Additional review screenshots

- Personnel collection: [1200 px](collectible-card-collection-1200.png), [1440 px](collectible-card-collection-1440.png), [1920 px](collectible-card-collection-1920.png).
- Personnel contexts: [project assignment](collectible-card-assignment.png), [inspection](collectible-card-inspection.png), [reverse](collectible-card-reverse.png).
- Story-card collection: [1200 px](story-card-study-1200.png), [1440 px](story-card-study-1440.png), [1920 px](story-card-study-1920.png).
- Story-card interaction: [placement](story-card-placement.png).

## Reuse boundaries

The card studies combine Canvas artwork/frames with HTML text and controls. They are reference implementations for presentation, not replacements for the runtime's validation, commands or Hosty persistence. Personnel variants retain identical statistics; story examples retain source tag effects and restrictions. Grade names, ownership, acquisition and content-pack mechanics remain open design decisions.

For runtime integration, follow [UI design](../ui-design.md), [card and content-pack direction](../collectible-cards-and-content-packs.md) and [scriptwriting mechanics](../scriptwriting-tag-mechanics.md). Preserve these review examples when developing a new iteration; create a separately named variant when comparing visual directions.

## Reusable generation instructions

[Card artwork style profile](card-art-style.md) contains shared prompt text and separate personnel/story-card instructions derived from these examples. The future [administrator editor generation workflow](../editor-ai-artwork.md) will use this versioned profile through Hosty's AI Gateway. This is documentation only; no generation integration is active yet.

Workshop review: [assembled board](screenplay-workshop-board.png), [modifier details](screenplay-workshop-modifier.png), [completed manuscript](screenplay-workshop-result.png).

Studio grounds uses JavaScript modules and the same local HTTP server: `http://127.0.0.1:4188/studio-lot.html`. Its original vector illustration is retained as editable drawing code in [studio-lot.js](studio-lot.js). Review views: [campus](studio-lot-overview.png), [construction](studio-lot-construction.png), [development and research](studio-lot-development.png).

Building-card comparison: `http://127.0.0.1:4188/building-card-study.html`. The user requested this alternative for stylistic consistency; the isometric map remains a separate saved study. [Construction view](building-card-construction.png), [developed departments](building-card-developed.png).

Runtime pre-production overview: [department board](preprod-department-runtime.png). Uses the shared writing-department manager header, paper film cards, personnel previews and a ready-screenplay shelf.

Runtime personnel management: [studio roster](studio-roster-runtime.png). Owned employees, profession/department filters, project links and the relocated crew-hiring action share the department card style.

Runtime preparation wizard: [team and cast](preparation-wizard-team.png), [shooting plan](preparation-wizard-scenes.png), [review and start](preparation-wizard-review.png). All three steps share the screenplay wizard chrome, preserve saved film assignments and keep final validation before preparation starts.

Runtime production overview: [five-stage HUD](production-pipeline-hud.png), [department project list](department-project-list-runtime.png), [all owned buildings](all-buildings-runtime.png). The top row retains its original height while exposing current-stage progress; individual stages and construction plans are reachable through the building collection. Earlier HUD captures remain available for comparison.

Compact interface revision: [icon-based command row](compact-command-hud.png), [frameless writing department](compact-writing-department.png). Hover/focus tooltips explain the command icons and writer assignment controls while actionable states remain on the table.

Unified project details: [film page](film-project-details-runtime.png), [full story-card description](film-story-description-runtime.png). Department manuscripts and all project-detail links now use the same page, including stage finances, complete crew and archived-film results.

Department artwork revision: [full-image HUD cards](full-image-department-hud.png). Department interiors extend beneath the existing project controls with a continuous shaded overlay, preserving the shelf dimensions.

Compact project rows: [three films per department](three-project-department-hud.png). Status icons and hover/focus explanations replace the extra text row; 2px tracks span about two thirds of a card.

Artwork/data alignment: [department cards in thirds](department-hud-data-thirds.png). The left third is clear artwork; all data sits in the right two thirds, with percentages and status icons aligned above the progress tracks.
