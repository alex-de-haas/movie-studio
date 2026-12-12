# Scene location cards and shooting forecasts

Status: card assignment, saved shooting order and provisional conflict checks implemented. Scene-by-scene simulation, event-driven rescheduling and personnel calendars remain future work.

## Decisions and conflicts (2026-09-10)

The user requested a card-game preparation flow: place available sound-stage or outdoor cards into screenplay scene slots, see their sequence and estimated shooting dates, and reject stages forecast to be occupied by another film. The follow-up considered reserving a stage for an entire film, then returned to the potential depth of scene scheduling provided that calendars make commitments visible. The current direction retains the scene forecast; whole-film stage locking is an alternative, not an additional implemented rule.

**Conflict with the earlier preparation scope:** saved drafts previously had no effect on other films' location choices. They now contribute provisional stage commitments to planning validation. They still do not hire or reserve personnel, debit money or advance production. Leaving a draft preserves its commitments; removing its location cards releases those provisional choices.

**Correction to earlier documentation:** the runtime has aggregate pavilion counts and a displayed busy indicator, but no authoritative individual-stage reservation calendar or scene scheduler. Earlier claims that shooting-stage capacity was enforced were inaccurate. This delivery adds forecast checks to preparation, not that missing production dispatcher. Simulation progress and existing personnel availability rules continue unchanged.

**Inventory limit:** each of the current complex's `stagesTotal` stages gets its own stable planning identity and card. All share `qualityLevel`. Independent levels, construction instances, workshops and scouting resources are not yet runtime inventory and are not fabricated in the deck.

## Current rules

- New and refreshed preparation plans start with empty location slots. Every slot must have a compatible card before Start.
- Stage cards use IDs `<pavilionId>:stage:<number>`; `outdoor` is a reusable location type that consumes no pavilion capacity. Reuse across sequential scenes is allowed.
- The screenplay determines allowed location types. Card assignment cannot override an outdoor-only or stage-only requirement.
- Scene order is the preparation array order. Moving a scene changes its forecast interval, not its screenplay act, source tags, cast requirements or story evaluation.
- Forecasts use the existing simulation rates: 0.04 preparation progress/day (25 days from zero), then 0.03 shooting progress/day (34 days from zero). Preparation already completed is deducted; production progress clips away completed scene intervals. Dates are inclusive UTC calendar days, beginning on the next unplayed day after preparation.
- Divide the shooting duration approximately equally into integer scene intervals. If an unusually large plan exceeds 34 scenes, give each at least one forecast day; this does not lengthen the actual aggregate simulation. Scene complexity, cast presence and outdoor weather do not yet alter these estimates.
- Forecasts assume uninterrupted work. Current date and stage progress recalculate them; blocked departments, pending decisions or future events can make them slip. They are not promised completion dates.
- Other active preparation/shooting projects and ready/purchased screenplays with saved preparation drafts contribute pavilion intervals. Postproduction, release, unfinished writing and empty slots do not.
- Overlapping inclusive dates on the same named stage block assignment. The reason names the film and conflicting interval and marks a draft or legacy estimate. Both clicks and drops validate; Start revalidates the complete saved plan so a later conflict cannot be bypassed.
- Reordering retains cards and exposes new conflicts for correction rather than silently changing assignments. Removing a card restores an empty slot. Refresh regenerates the screenplay's scene list, resets order and clears assignments; crew/cast choices remain.

## Old saves

`SceneLocationPlan.locationCardId` is additive and optional in schema 1. Undefined preserves an older type-only plan, null means an explicitly empty slot, and a string selects a card. Old plans remain usable without forced reassignment. Their pavilion use receives a labeled, derived first-fit forecast; no invented stage ID is written back into the old save. Explicit assignments take precedence over these estimates. If old aggregate plans exceed available stages, conservatively mark every stage as occupied for that interval.

The derived legacy allocation can change with competing plans and is not a booking guarantee. Stage identities currently derive from the complex count, so removed indices become invalid choices. A future real building inventory will need stable instance identities and a migration policy. Save scene choices and order through existing campaign persistence, export and retry behavior; do not save a second, potentially stale reservation ledger.

## Resource calendars and delays: next design step

The user proposed selecting an actor or stage card to inspect where and when it is occupied. Recommended UI: a resource inspector with dated horizontal film/scene bars, links back to the film, free windows, and separate planned versus actual intervals. A studio-wide schedule would align these same rows for comparison. Scene numbers alone must not replace film names, dates or explanations of conflicts.

Before parallel actor bookings can use the gaps, define the cast present in each scene. Current cast slots describe the film, not per-scene attendance. Merely having scene estimates must not unlock simultaneous actor assignments or weaken existing profession/stage constraints.

For future event delays, retain the original plan alongside actual progress. Explain the delayed scene, affected downstream scenes and conflicting reservations. Offer a preview of reassignment, rescheduling or waiting and commit the chosen schedule consistently; do not silently displace another film. Extending one scene may shift subsequent scenes, but that policy is not implemented or final yet.

## TODO / open decisions

- Authoritative bookings: when a draft becomes binding, booking priority, release/cancel actions and temporary holds.
- Scene-duration rules, real scene progress, delays, buffers, blocked-resource waits and prevention of impossible concurrent shooting.
- Whether whole-film stage reservation should remain an optional simpler mode. Do not combine it with scene forecasts without clear semantics.
- Actor attendance by scene, transit/rehearsal/rest windows, contractual availability and compatible overlapping assignments.
- Original-plan versus latest-forecast history; player confirmation and atomic conflict resolution after an event.
- Individual constructed stage identities, quality levels and migration from aggregate capacity.
- Outdoor scouting department, discovered location cards, availability windows, travel and weather. Outdoor currently needs no such department.

See [UI](ui-design.md#scene-location-cards-and-calendars-2026-09-10), [screenplay mechanics](scriptwriting-tag-mechanics.md#shooting-order-and-location-cards-2026-09-10) and [campaign data](hosty-app-data-design.md#saved-scene-location-choices-2026-09-10).
