# Gameplay configuration and balancing

Status: approved architectural direction; not implemented. Recorded 2026-09-16.

## Purpose and scope

Keep tunable gameplay rules and numerical balance parameters in dedicated, versioned game data rather than scattered conditions and constants in simulation or UI code. Start with role participation, stage requirements and employee occupancy. The exact role/stage matrix remains provisional and easy to revise; the current discussion is a starting configuration, not a permanent engine invariant.

Prefer separate JSON files by domain, consistent with the existing authored catalogs in `src/domain/data`. Proposed filenames include `film-staffing-rules.json` and domain-specific balance files for production, employment, buildings and markets. These names and the final schema are suggestions, not existing runtime files. Do not create a disconnected configuration that the game does not consume, or undertake a whole-game migration as part of this design capture. Introduce the shared configuration as each mechanic is implemented or revised.

## Separate staffing decisions

For each role and stage, model these independently:

- **Participation:** whether the role can perform work during the stage, distinct from merely being selected for a later stage.
- **Requirement:** whether an eligible assignment is required to start the stage or a particular task. Support defined capability/era/film conditions where needed; avoid a rule that accidentally requires every future profession for an early silent film.
- **Occupancy:** whether active participation exclusively occupies the employee, and the scope of that exclusivity. Participation does not automatically imply an exclusive lock.
- **Advance planning:** whether the role may be selected before its work begins. A plan is not active work or a reservation.
- **Between-stage waiting:** an explicit policy for retaining or releasing relevant workers while the project waits. Its balance/default is still undecided.

For example, actors currently proposed to work during preparation and shooting should be expressible through the same data model as a future experiment where preparation does not exclusively occupy them. An editor planned during preparation remains free until the relevant configured work begins. Required cast counts continue to come from the screenplay; do not duplicate them as a fixed headcount in a role configuration.

All consumers must use the same validated domain rules: start/transition checks, assignment eligibility, actual occupation, availability labels, planning warnings, forecasts and participant-based XP. UI must not keep a separate hardcoded role/stage table. Actual participation records, rather than the current configuration alone, determine who contributed to completed work.

## Scenario overrides and activity-specific occupancy (2026-09-16)

**Confirmed extension:** campaign scenarios may override supported gameplay parameters, including staffing requirements and occupancy windows. Here “scenario” means a campaign/rules scenario, not a film screenplay. An authored scenario could keep actors occupied throughout the configured film-production stages instead of using the baseline participation matrix. Exact affected stages must be explicit data, not inferred from the ambiguous phrase “whole production”. The concrete examples remain optional scenario designs, not universal default rules.

Recommended resolution: validated base configuration plus a scenario's explicit overrides produces one effective campaign ruleset. Unspecified fields inherit the base; explicit false or zero values must not be mistaken for missing values. Keep rule provenance so a future inspector or balancing tool can explain which scenario changed a value. Resolve overrides centrally before simulation/UI consumers use them; do not distribute scenario-ID conditions throughout gameplay code. Validate the effective ruleset as well as the override document.

Scenario overrides alone are insufficient for all occupancy: a particular activity may occupy selected people for only part of a stage. The user proposes actor participation in promotional appearances, audience meetings or a press tour during Distribution. Model such a task with its own participants, planned/actual interval and configured occupancy rule. A film's entire cast is not automatically blocked for the full cinema run merely because some actors attend a promotional task. Conversely, a scenario may explicitly require a broader continuous commitment.

Activity commitments apply within the effective campaign rules; they must not silently remove a broader configured lock. Actual overlapping work uses the shared availability/conflict checks, and a future planned promotional appearance is distinguishable from current work. When dates change or a person is unavailable, expose the conflict and route to the agreed wait/reassignment decision; do not silently double-book or move another task. The task's actual participants, not every person credited on the film, drive its contributions and any configured rewards.

**Clarification to the provisional role matrix:** “actors are released after shooting” describes their baseline film-stage assignment only. It must not prevent a later promotional commitment or a scenario from defining different participation. This is a future extension, not an implemented Distribution feature or a change to current saves.

TODO before implementation:

- Define allowed override fields, keyed rule identities, explicit removal semantics and replacement/merge behavior for collections. If difficulty presets or multiple rule packs later add layers, specify precedence and report incompatible overrides rather than silently using load order.
- Decide whether promotional tasks are optional, which participants they need, their costs, benefits and duration, and what to do if a task is interrupted. No new numerical balance is approved here.
- Define handling of overlapping commitments for the same film, interaction with cross-film exclusivity, rescheduling and waiting. Reuse shared task/occupancy rules instead of introducing a separate publicity scheduler.
- Preserve the scenario identity/version and effective configuration identity or snapshot with a campaign. Choose the exact save strategy before implementation so later scenario edits do not silently alter an existing campaign or historical work.

## Numerical balance

As systems are revised, extract tunable durations/rates, costs, upkeep, salary and contract coefficients, XP curves, capacities, quality modifiers, probabilities, bounds and thresholds into domain-specific data. Keep units and valid ranges explicit: days versus daily rates, money units, percentages versus fractions, and rounding/clamping semantics.

Keep algorithms, transaction integrity and invariants in typed code. Configuration supplies documented coefficients, tables and explicitly supported rule choices; it is not executable JavaScript or an unrestricted formula language. Named condition types may be interpreted by code when a mechanic needs conditional rules. Do not promise that any arbitrary mechanic can be expressed by changing a number.

Load and validate configuration through a shared typed boundary. Check schema version, role/stage references, supported rule choices, numeric ranges and cross-field consistency. Report invalid data clearly instead of silently changing the balance. Default data and configuration variations need meaningful domain tests for eligibility, occupancy, transitions and economics.

## Reproducible tuning and saved games

Balance changes must have identifiable versions or profiles so playtests can be compared using the same starting scenario and random seed. Existing salaries/contracts, awarded XP, completed-stage spending and historical results must not be silently rewritten when configuration changes.

TODO before runtime integration: decide whether a campaign pins a configuration version or a snapshot, when changes apply to an existing campaign, how active tasks and saved plans migrate, and whether development-only hot reload is useful. No live reload or save migration is approved by this document.

## Possible future balancing workspace

A separate developer/admin interface could edit parameters, select profiles and compare playthrough or simulation outcomes such as cash runway, film throughput, idle time, delays and profitability. This is an optional future tool, not a requested screen or current implementation. It should reuse the same schema and simulation rules rather than create a second balancing engine.

See [film team planning](game-design.md#film-team-planning-discussion-2026-09-16), the [implemented calculation reference](calculation-formulas.md) and [screenwriting mechanics](scriptwriting-tag-mechanics.md). The calculation reference describes current behavior; this document describes how future tuning should be organized.
