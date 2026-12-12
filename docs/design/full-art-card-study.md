# Full-width card artwork comparison

Status: full-art direction approved by the user, 2026-09-09. No runtime or gameplay changes.

## Design plan

- Preserve the approved Production Bureau surroundings and existing illustrations. The card face is the only strong visual change.
- Palette: bureau ink `#243d52`, paper `#fbfbf7`, slate `#17252e`, warm white `#fffaf0`, silver `#dce5e7`; keep the existing role and grade accents.
- Type: existing Avenir Next Condensed for names, Avenir Next for supporting data. Keep text left aligned and retain live HTML text over Canvas artwork.
- Layout: `[set / role] → [uninterrupted full-width artwork] → [name and supporting data over a bottom scrim]`. Keep the original card dimensions for a fair comparison and to preserve assignment/inspection contexts.
- Preserve native image proportions and the whole source width. The 2:3 source renders at 260 × 390 in the 260 × 420/426 face; a short dark continuation below it holds the last line. No stretched image or new square crop.
- Offer Full artwork / Printed frame controls and an artwork-only toggle. Keep selection, assignment, reverse and story placement intact when changing treatments. The original drawing paths and reference screenshots remain available.

Review against the brief: the user selected full artwork and subsequently requested frame-only rarity identification. Keep the painting open and use plain slate, blue, violet and gold frames in the demo. Remove rarity plaques, seals, engraving and halos. Narrative-role symbols on story cards are separate and remain. Printed frame remains a layout comparison, now using the same rarity vocabulary.

## Files and use

Both [personnel](collectible-card-study.html) and [story cards](story-card-study.html) load shared [treatment styles](card-art-treatment.css) and [Canvas/controls helpers](card-art-treatment.js). Full artwork is the initial comparison view. The treatment choice follows navigation between the two studies through a URL parameter; it does not touch campaign or Hosty storage. Artwork-only mode is a temporary inspection aid and resets on navigation.

The original images and prompts in `assets/` are unchanged. Existing Printed frame screenshots document the baseline. Rarity names are available in comparison labels, accessible button names and details, while the face uses only a frame. Rarity remains independent of employee statistics and earned popularity. Story roles remain separate from collectible rarity.

Desktop review only, matching the project scope. See [UI design](../ui-design.md) for the product-facing proposal.

## Review and verification

Visually inspected personnel fronts, the enlarged legendary face, the unchanged reverse, story faces and artwork-only mode in the in-app browser. Checked the original printed treatment, story placement surviving a treatment switch, personnel assignment surviving switches, grade selection and reverse state surviving switches. The new face reveals the original lower composition instead of the earlier square image window. Some lower artwork is intentionally under the readable text scrim; artwork-only mode exposes it for review.

Shared and inline JavaScript syntax checks passed. The application build passed with existing Tailwind/Browserslist/bundle warnings, and all 51 existing tests passed. These standalone HTML studies are outside the application build, so browser interaction checks are the relevant visual verification. No mobile adaptation or gameplay changes were made.

## Approved rarity simplification

The user requested rarity identification through frames only. The demo uses Common (slate), Rare (blue), Epic (violet) and Legendary (gold) as working names and colors; the exact taxonomy remains open. Star is removed from rarity labels. A star/popular performer is instead a possible earned campaign status, available regardless of collectible rarity. Bronze/silver/gold trait strength remains a separate existing system.

Earlier plaque, emblem, engraved-corner and halo experiments are superseded. Both interactive layouts now use plain rarity frames; prior screenshots retain historical versions. No popularity simulation has been added. See [personnel development](../personnel-campaign-development.md) for the status direction.

## Wider rarity frames (2026-09-09)

At the user’s request, personnel full-art frame strokes are doubled from 3 to 6 logical pixels and kept inside the canvas. Printed personnel frame bands use a 10 rather than 5 pixel inset, including the reverse. The workshop uses 4 rather than 2 CSS pixel rarity borders. Colors, artwork and external card dimensions are preserved. Story-study role outlines are unchanged; narrative role is not rarity.

Updated review: [wider full-art rarity frames](rarity-frames-wide.png).

## Optional hover particle experiment (2026-09-10)

The user requested a prototype-only trial of rarity-colored particles on hover. This is a proposed interactive addition to the approved frame-only baseline, with a comparison switch. It is not enabled in the game runtime. See [hover study](card-hover-particles.md).
