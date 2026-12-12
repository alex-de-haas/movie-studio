# Building maintenance and manager effects

Date: 2026-09-12, updated 2026-09-14. Status: future design direction, documentation only. The latest revision below retains Facilities maintenance as an Administration building with contractor-coordination manager effects. Earlier wear and upkeep alternatives remain deferred; no runtime implementation is made by this note.

Related: [building progression and current rules](game-design.md#building-levels-and-timed-upgrades-2026-09-12), [personnel modifiers](personnel-trait-story-interactions.md), [personnel development](personnel-campaign-development.md), [writing mechanics](scriptwriting-tag-mechanics.md).

## Earlier scope of the discussion (2026-09-12)

Keep current gameplay unchanged. Daily building upkeep already represents paying for ordinary maintenance; finding an external contractor can explain that expense without a separately managed service department. The user questioned whether another building and another staffing layer would add a useful decision or merely duplicate an existing expense. A dedicated maintenance department and routine building deterioration are therefore deferred, not queued implementation requirements.

The final alternative is also only an idea: allow a financially distressed studio to suspend upkeep for selected buildings, saving money while accepting deteriorating operating conditions. No debt threshold, automatic switch or control is specified. Paying normal upkeep would be the baseline; whether it stabilizes condition or also repairs prior damage needs a separate decision.

## Ideas considered earlier, retained for comparison

- New construction could begin at 100% condition, distinct from building level and stage quality.
- An earlier proposal raised recurring cost as condition fell: 50% remaining condition could mean twice the upkeep, with loss of operation below roughly 25% remaining condition. These are illustrative values, not approved rules; the spoken wear/condition terminology needs explicit normalization before any implementation.
- A maintenance department could have a collectible manager and a numerical workforce of technicians without individual employee cards. Building level and manager level could influence repair throughput.
- Two possible service models were continuous preventive coverage or technicians rotating between buildings. The example of 5 percentage points lost per month and one technician repairing those points in half a month was an illustration of workload, not a selected rate or scheduling algorithm. Coverage, priorities, travel, self-maintenance and worker costs were not resolved.
- The user subsequently set aside this department and ordinary deterioration because current upkeep already pays for maintenance. None of these examples defines a new building plan, job, payroll item or repair charge.

## Alternative: voluntarily suspended upkeep

Possible decision: stop paying upkeep on an individual building to relieve cash pressure. Only then might its condition deteriorate. In this version, condition would affect operating results rather than inflate the maintenance bill that the player has stopped paying. Possible effects include longer screenplay writing times and lower resulting quality, or analogous effects appropriate to another department.

Do not interpret “a multiplier on results” as an approved universal formula: time, quality, capacity and other outputs have different units and may need different bounded effects. No slowdown, quality penalty, failure threshold or interaction with upgrades has been selected. This version competes with the earlier cost-inflation version; they must not be silently combined. Restoration after upkeep resumes and the treatment of work already in progress remain open.

## Manager level and individual modifiers

Keep baseline manager-level effects separate from named personnel traits. Candidate level effects are a modest improvement to departmental speed, output quality, experience gained or operating efficiency. For writing, these could mean shorter writing time, improved screenplay evaluations or a change in earned XP. Whether an XP bonus affects the manager, the writer or both is undecided.

A skilled manager might partially reduce a building's upkeep. An additional named trait could strengthen this saving; **Efficient Steward** is a working English name for the example, not a registered trait. A further 20% reduction was an illustrative magnitude only. Other candidate traits include faster personal experience gain. These belong to the existing personnel-modifier design alongside performers' and other professions' traits, not a separate manager-only system.

Current implementation distinguishes these ideas from existing behavior:

- A completed department needs an assigned manager to operate (`src/domain/departmentOperations.ts`).
- Managers receive XP and can gain levels on completed work (`src/store/useStudioStore.ts`). Their level does not currently modify screenplay duration, quality, team XP or department upkeep.
- Manager salary is included in daily payroll and writing-cost attribution. Level-based baseline salary pricing exists, but it is not an efficiency bonus or an automatic contract-price change on every level-up.
- Existing personnel traits support XP multipliers and a writer-quality level bonus (`src/domain/employeeTraits.ts`). They do not establish an upkeep-discount primitive or a manager-to-team bonus. Extending behavior requires explicit formula, validation and integration work.

## Conflicts and design boundaries

The older GDD section 12.8 describes ongoing degradation, condition-dependent upkeep and monthly collection of upkeep. That is a historical design proposal, not the current runtime or the latest implementation request. Current runtime deducts operating upkeep daily. The present note explicitly defers wear and maintenance-management changes; the suspended-upkeep alternative must be designed before replacing any current charge calculation.

Building level, shared stage quality and possible future condition are separate concepts. A level-3 building is not inherently damaged, and an upgrade is not implicitly a repair. Existing level/capacity upgrades and saved campaigns remain unchanged.

## TODO — questions before a future implementation

- Is suspended upkeep a useful choice after economic balancing, and can the player use it at any balance or only under financial pressure?
- What precisely is covered by base upkeep, and how are savings and consequences communicated without hidden charges?
- Does normal upkeep prevent all degradation? How are already damaged buildings restored, at what cost and over what time?
- Define condition units, limits and rates; choose affected outputs per department and the timing of recalculation for active projects.
- Decide whether breakdowns belong in the simplified alternative at all; the earlier 25% figure is not carried over by default.
- Define manager-level effects, modest limits and which people's XP can be affected. Keep own progression separate from team bonuses.
- Define upkeep-discount stacking, order and floors for level plus traits; avoid free/negative upkeep or double-counting savings in project cost attribution.
- Specify what happens during upgrades, manager replacement, stopped departments and save migration only after selecting a model.

## Revised direction: two distinct administration services (2026-09-14)

The user retains Staff support center for employee services, potentially expanding through bar, restaurant and banquet-hall improvements. A banquet hall may also support pre-release promotional events. Facilities maintenance is a separate future Administration building covering building servicing, repair, painting and electrical maintenance. This supersedes the earlier decision to set aside a dedicated maintenance function, while leaving automatic deterioration and suspended upkeep undecided.

External contractors remain responsible for construction. The internal maintenance manager can contribute construction price and/or duration bonuses on top of the selected contractor's base offer. A manager could reduce the cost of a fast, expensive contractor or speed up a slow, cheaper one. These are complementary choices; numerical bonuses and their sources are not finalized. Routine upkeep and contractor coordination should not become duplicate charges or silently trigger the historical condition formulas above.

See [the current decisions and open implementation questions](game-design.md#staff-amenities-and-facilities-maintenance--future-direction-2026-09-14). This revision documents the intended building split and manager role; it does not modify code, saves, staff assignments, construction rates or the current study screen.

## Superseding assignment direction (2026-09-14)

The approved model now uses one Administration manager across Studio office, Staff support center, Legal office and Facilities maintenance. Maintenance remains a capability-bearing building, with no separate manager assignment. Future contractor price/time effects belong to the department manager. This supersedes earlier separate-maintenance-manager wording; exact modifiers remain undecided. See [the current game-design decision](game-design.md#one-manager-per-department-and-building-local-staff-2026-09-14).
