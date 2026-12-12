# Collectible personnel card study

Update 2026-09-09: the interactive page now opens a reversible [full-width artwork alternative](full-art-card-study.md). Select **Printed frame** for the original treatment described below. The user has selected full artwork as the preferred direction. The user subsequently selected frame-only rarity. The current demo uses Common, Rare, Epic and Legendary; Star is reserved for earned popularity. Earlier emblem/plaque descriptions below document the historical study, not the current rarity treatment.

Date: 2026-09-09. Status: personnel visual direction approved by the user; standalone study, not connected to game state.

## Brief and design plan

Make a personnel card feel like a collectible cinema edition while retaining the Production Bureau management shell. Use Grace Holloway (`w_01`) from the existing catalog: screenwriter, level 5.9, daily salary $450, experience 0/100, Gifted trait at silver strength (1.35× experience). All four visual grades use exactly these same values. Grade names are placeholders and do not introduce balance rules or four separate owned people.

The card is the expressive object. The surrounding workspace is quiet and left aligned. Use painted artwork, a beveled print frame, a distinct grade emblem and a small edition imprint. Keep role and name legible at collection size. Keep action buttons outside the illustration, and keep trait strength distinct from collectible grade.

| Token | Value | Role |
| --- | --- | --- |
| Bureau ink | `#243D52` | Navigation and primary actions |
| Paper | `#FBFBF7` | Content and controls |
| Ledger | `#E6E8E4` | Workspace |
| Petrol | `#387D85` | Notable grade and selection |
| Violet | `#736080` | Star grade |
| Brass | `#A17A36` | Legend frame |

Typography: Avenir Next / Segoe UI for prose and controls; Avenir Next Condensed / Arial Narrow for card titles and screen titles. Use tabular figures for salary and level. All fonts are local system fallbacks.

```text
Collection:  context navigation / title / four equal cards / selected grade actions
Assignment:  candidate card / manuscript project + writer slot / assignment summary
Inspection:  enlarged card / grade choices + attributes + edition / front or reverse
```

Brief review: retain the previously approved paper-and-ink shell, but remove dossier-like rows from the main collection surface. Avoid fantasy gems, suits, decorative film strips and automatic sparkle loops. Grade differences come from frame geometry, emblems and controlled metallic highlights, rather than a color swap alone. Desktop only, with 1200, 1440 and 1920 pixel review widths.

## Artifact and interactions

Open [interactive study](collectible-card-study.html). The three context buttons change the view. Selecting a grade changes the selected frame across all contexts. Collection offers inspection and project assignment. The assignment view supports an explicit assignment and removal with local feedback. The inspection view supports front/reverse and detailed information. All controls support keyboard focus and activation; reduced motion is respected.

The Canvas layer renders artwork, frame, ornament and emblems. HTML provides readable text, focusable hit targets and controls. This tests the hybrid rendering boundary without adding a rendering dependency or changing the runtime. State lives in memory only; reload resets the demonstration. The fictional project brief and edition label are presentation fixtures. Assignments do not apply gameplay commands or write Hosty app data.

## Artwork provenance

Portrait: [Grace Holloway](assets/grace-holloway.png), generated with the built-in image generation tool for this study. The subject is fictional; appearance is a new art proposal. The same original artwork is used in every grade. [Exact generation prompt](assets/grace-holloway.prompt.txt). This artwork is copied into the repository and needs no remote asset service.

## TODO

- Personnel visual language approved; final grade names and mechanics remain open.
- Define the future grade/definition/ownership/instance schema before runtime integration.
- Map full personnel actions and every inventory requirement before replacing existing personnel screens.
- Define acquisition, duplicate and pack rules separately; this study does not implement them.

Related: [UI design](../ui-design.md), [card and pack direction](../collectible-cards-and-content-packs.md), [Production Bureau](studio-bureau.md).

## Verification

- Browser review passed at 1200, 1440 and 1920 pixels: four grades, keyboard selection, context changes, front/reverse inspection, local assignment/removal, reload isolation and reduced motion. No page errors or horizontal overflow.
- Inspected full screenshots of collection, assignment, inspection and reverse. Corrected crowded reverse content and the disabled assignment button's contrast.
- `node /private/tmp/verify-collectible-card-study.mjs` passed using the installed local Playwright browser. Chromium required permission to launch outside the filesystem sandbox.
- `npm test`: 51 tests passed. The first sandboxed run hit `listen EPERM` in the HTTP persistence test; the permitted rerun passed all tests.
- `npm run build`: passed with existing Browserslist, Tailwind utility and bundle-size warnings. No game source or persistence schema changed in this study.
- Mobile and a full gameplay browser replay were not checked: this is a desktop-only, isolated design artifact.

Review images: [collection](collectible-card-collection-1440.png), [assignment](collectible-card-assignment.png), [inspection](collectible-card-inspection.png), [reverse](collectible-card-reverse.png).

## Related story-card extension

The user confirmed screenplay tags as another card family. The [story-card study](story-card-study.html) is linked from the personnel preview navigation and documents four source-backed examples in [its specification](story-card-study.md). The pages share card-study.css to retain the approved shell and typography.
