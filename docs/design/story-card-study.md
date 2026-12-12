# Screenplay story-card study

Update 2026-09-09: the interactive page now opens a reversible [full-width artwork alternative](full-art-card-study.md), with softer caption overlays and more of each original composition visible. Select **Printed frame** for the original treatment described below. The user has selected full artwork as the preferred direction. No story-card mechanics changed.

Date: 2026-09-09. Status: full-art personnel and story-card direction approved; printed treatment retained as a baseline. No runtime or balance changes.

## Confirmed direction and design plan

Screenplay tags are a second family of playable cards alongside personnel. They include the existing protagonist, antagonist, setting, theme, conflict and finale categories. Modifier is a display role for tags with modifier operations, not a new seventh storage type. For example, Disgraced is stored as THEME and targets Detective.

Keep the approved painted cinema artwork and print-frame language. Personnel emphasize identity, level and salary; story cards emphasize narrative role, complexity, target/placement and actual restrictions. The category band identifies the card's function through both words and an icon. Do not present category colors as rarity. No rarity has been assigned to these examples.

Tokens: Bureau ink `#243D52`, paper `#FBFBF7`, ledger `#E6E8E4`, theme violet `#736080`, conflict red `#A64E56`, finale teal `#387D85`. Use the same Avenir/condensed title font stacks as personnel. Align information left, equal card sizes, contextual explanation below.

```text
People / Project assignment / Inspection / Story cards
Four illustrated story cards with category and complexity
Selected card: source effect and placement | compact story-core preview
```

Brief review: use a cinematic story moment rather than another employee portrait where the tag represents an abstract idea. Retain neutral frames for all four examples; category marks carry semantics, not grade. Avoid assigning a bonus score to arbitrary combinations or inventing final script quality. Desktop widths 1200/1440/1920; no mobile work.

## Source-backed examples

| Tag ID | Display name | Existing type | Complexity | Existing behavior shown |
| --- | --- | --- | --- | --- |
| `detective` | Detective | PROTAGONIST | 2, explicit | Required protagonist; base drama 0.55, emotion 0.45, suspense 0.70 |
| `disgraced_modifier` | Disgraced | THEME, modifier display | 1, explicit | Targets `tag:detective`: drama +0.25, emotion +0.20, suspense +0.10 |
| `blackmail` | Blackmail | CONFLICT | 2, type fallback | Minimum PG-13; can supply core opposition or an optional act conflict; scene template Act II, pavilion |
| `ambiguous_verdict` | Ambiguous verdict | FINALE | 3, type fallback | Required finale, excluded from optional-act slots; scene template Act III, pavilion |

Sources: `src/domain/data/script-tag-catalog.json`, `src/domain/data/script-tag-scene-templates.json`, `getTagWriteComplexity` and act fallback rules in `src/domain/scriptTags.ts`.

The preview offers only one placement per example: protagonist, optional Act II modifier, core conflict and finale respectively. This is a bounded illustration, not the complete placement validator or screenplay editor. In the game, themes can use optional slots in any act, and conflicts can use optional act slots. The required setting remains visibly missing: these four cards alone do not make a valid story core. No write/start button, quality forecast, acquisition, card consumption or save mutation is included.

The modifier's raw additions are existing `modifierOps`, not a new pairwise synergy mechanic or direct screenplay quality bonus. The study shows those operations as source information and does not calculate final quality. Cast requirements and generated scenes remain separate from the narrative image: pictured people are not additional cast. No universal “+1 scene” badge is used.

## Artwork and artifact

Open [interactive story-card study](story-card-study.html), also linked from the [personnel study](collectible-card-study.html). Select cards to read their effects and place/remove them in a local preview. Reload clears local choices; keyboard activation and reduced motion are supported.

Four illustrations were generated with the built-in image tool and copied into the repository:

- [Detective](assets/story-detective.png), [exact prompt](assets/story-detective.prompt.txt).
- [Disgraced](assets/story-disgraced.png), [exact prompt](assets/story-disgraced.prompt.txt).
- [Blackmail](assets/story-blackmail.png), [exact prompt](assets/story-blackmail.prompt.txt).
- [Ambiguous verdict](assets/story-ambiguous_verdict.png), [exact prompt](assets/story-ambiguous_verdict.prompt.txt).

English display names are translations for this standalone design artifact; catalog identifiers and Russian runtime labels are unchanged. Art is proposed and does not define new gameplay data.

## TODO

- Review the story-card visuals, especially type identification and readability at reduced size.
- Decide whether story cards have collectible rarity, ownership or packs shared with personnel; none is implied by the existing tag `power`, category or complexity fields.
- Map all advanced tag fields, modifiers, age/cast restrictions, scene-location choices, act placement, duplicate handling and writer limits into the eventual runtime card inspector/editor.
- Keep tag definitions, scene templates and campaign selections in Hosty app data with the existing snapshot boundary. Decide definition/ownership migrations before adding collection rules.

Related: [script mechanics](../scriptwriting-tag-mechanics.md), [UI design](../ui-design.md), [card and pack direction](../collectible-cards-and-content-packs.md).

## Verification

- `node /private/tmp/verify-story-card-study.mjs`: passed at 1200/1440/1920 pixels, keyboard selection, place/remove, required setting notice, reload isolation, links between studies and reduced motion; no page errors or horizontal overflow. Inspected [collection screenshot](story-card-study-1440.png) and [placement screenshot](story-card-placement.png).
- `node /private/tmp/verify-collectible-card-study.mjs`: passed after extracting the shared stylesheet and adding navigation, including personnel grade/inspection/assignment behavior.
- `npm test`: 51/51 passed. `npm run build`: passed with existing Browserslist, Tailwind utility and bundle-size warnings. Documentation links and `git diff --check` passed.
- Mobile and a full runtime gameplay replay were skipped because this changes a desktop-only standalone artifact and documentation, not the runtime.
