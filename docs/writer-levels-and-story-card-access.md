# Personnel progression and writer story-card access

Date: 2026-09-11. Status: exploratory proposal transcribed from a voice note. Documentation only; no progression, card collection, reward or wellbeing mechanic is implemented by this note.

Related: [game design](game-design.md), [personnel development](personnel-campaign-development.md), [story mechanics](scriptwriting-tag-mechanics.md), [trait/event interactions](personnel-trait-story-interactions.md), [staff wellbeing](research-and-staff-wellbeing.md), [content packs](collectible-cards-and-content-packs.md).

## Scope and cap clarification (2026-09-11)

The user clarified that potentially unlimited development concerns **every employee profession**, not just screenwriters. The story-card acquisition choice remains a screenwriter-specific example; no equivalent rewards for other professions are defined.

Unlimited levels are an option to explore, not an approved requirement. The user also considers retaining a level-10 cap because 0.1 increments already provide fine progression. Both a capped scale and uncapped progression remain candidates for later comparison. Record ideas as alternatives, then select mechanics through design and experiments; do not interpret each brainstorming note as a request to implement it or replace an earlier rule.

## Approved curve update (2026-09-12)

A linear XP cost per 0.1 level step is now approved and implemented, retaining the existing 10.0 cap. See [the definitive rule](game-design.md#linear-xp-cost-per-personnel-level-step-2026-09-12). Uncapped progression, card rewards, plateaus and wellbeing remain exploratory. The historical proposals below do not override that rule.

## Proposed progression

The user proposes a practically uncapped character level, with progressively more experience required to gain higher levels. The later clarification applies this candidate to all employee professions, while leaving the level cap undecided. No XP curve, maximum integer, progression step or reward cadence is chosen.

Writer level gains could provide a choice between two ways of acquiring a usable story card:

| Choice | Proposed outcome |
| --- | --- |
| Discover something new | A chance-based route to a story tag the player has not yet discovered |
| Use the existing collection | Select a desired tag from the player's globally discovered pool for use in the current campaign |

This distinguishes global discovery from current-campaign access. The second choice makes collection progress useful without automatically granting every known tag at campaign start. The recording does not settle whether the first choice guarantees some new card and randomly selects its identity, or can fail to grant a card; do not invent a failure rate, duplicate compensation or guaranteed rarity.

Selection is limited to tags appropriate to the current era. The user suspects that all card types might eventually have authored time periods, but this broader rule is still tentative. Do not silently import personnel appearance windows into current story-tag data or assume that an already granted tag expires when a period ends.

It remains open whether a granted tag belongs to the writer, the department or the whole studio, whether multiple writers share access, and how long current-campaign access lasts. Reusability, consumption, starting vocabulary and interaction with research/quest rewards still need decisions. No change to current tag limits or screenplay evaluation follows automatically from removing a level cap.

## Effective ability, plateaus and temporary conditions

Practically unlimited progression would not necessarily mean that effective creative output increases forever. The user floated personal modifiers representing burnout, exhaustion or a creative plateau. Such modifiers could affect continued development or performance; whether they are hidden or visible is explicitly undecided.

Temporary negative conditions could reduce output quality. Leave or a paid retreat/resort stay were suggested as possible ways to address a condition. These are fictional gameplay possibilities, not guaranteed recovery rules. The recording leaves the duration, costs, player choices, success conditions and whether particular plateaus can be reversed unspecified. A high accumulated level, current performance and an active condition should not be treated as the same value.

This fits the existing proposal for campaign-local personnel effects and staff-wellbeing facilities. Do not add a universal burnout timer, obligatory building, level reset or permanent diagnosis from these examples. Base behaviors should expose the authored extension points described in [the incident-variant note](personnel-trait-story-interactions.md#base-incidents-and-authored-variants-voice-notes-2026-09-11).

## Explicit conflicts with current implementation

**Level and XP conflict:** `src/store/useStudioStore.ts` currently has `maxStaffLevel = 10`, a default threshold of 100 XP and increments of 0.1 for writer progression. Its progression loop does not implement an increasing level-dependent XP curve. Selecting uncapped progression with an increasing XP curve would require changing this model; it is not a cosmetic removal of the displayed maximum. Retaining the existing cap remains an explicitly acceptable candidate, so this is a conditional implementation conflict, not a decision to remove the cap.

**Evaluation and generation dependency:** current writer-quality calculations clamp writer level to 0–10. Auto-generation in `src/domain/scriptTags.ts` also clamps level to 0–10 and derives a bounded card count/candidate depth. A nearly unlimited progression level would need an explicit mapping to effective writing ability, generation budgets and quality. Unbounded card counts or guaranteed box-office results are not proposed.

**Collection/access gap:** the current campaign tag catalog is not a level-up reward ledger or a separate global-discovery/current-campaign-entitlement model. Existing campaign/library snapshots and catalog publication do not implement the proposed choice. Story-card period validation and general burnout/recovery effects also require dedicated model and engine work.

The earlier [open acquisition discussion](scriptwriting-tag-mechanics.md#screenplay-card-discovery-open-design-2026-09-09) remains relevant. This note supplies a concrete candidate for it, rather than declaring all acquisition, research or cross-campaign decisions settled. No save migration or balance change is made now.

## TODO before implementation

- Compare capped and uncapped progression for all employee professions; choose the level unit, XP curve and meaningful reward milestones; distinguish a displayed level gain from a reward grant.
- Define new-card selection, success/failure semantics, rarity weights, eligibility and behavior when no undiscovered eligible cards remain.
- Define ownership and lifetime of campaign access, starting story-core coverage, sharing between writers, dismissal/rehire behavior, and interaction with research and quests.
- Define tag periods, eligibility for both choices, and what happens to grants or pending choices when the era changes.
- Design persistent reward identities and exactly-once choice resolution; reload, repeated level thresholds, campaign restart and multi-level gains must not accidentally duplicate rewards.
- Separate accumulated level from effective ability, quality limits and generation budgets; plan validation and migration of existing 0–10 data.
- Define creative plateaus and temporary conditions, acquisition/recovery, visibility, leave/retreat options and their effects on ongoing assignments.
- Select a bounded prototype only after these decisions; no implementation is requested by this idea-recording step.
