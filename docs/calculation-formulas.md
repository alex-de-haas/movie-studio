# Implemented calculation reference

This index points to the current code and its explanatory documentation. Historical sections of the design documents also contain proposals; they should not be treated as active merely because they include an equation. Update the relevant formula and this index together when changing these systems.

| Calculation | Active rule / documentation | Code |
| --- | --- | --- |
| Screenplay duration | `max(10, ceil(2 × (2 + C × (1.60 − 0.085 × L)) × (1 + 0.08 × max(0, N − 3))))`; definitions and worked examples in [writing mechanics §7](scriptwriting-tag-mechanics.md#7-writing-duration-rebalanced-2026-09-13) | [estimateScriptWriteDaysV2](../src/domain/scriptTags.ts) |
| Screenplay evaluation and tag rules | [Writing mechanics](scriptwriting-tag-mechanics.md); the evaluator, tag operations and writer forecast adjustment are separate from the duration calculation | [scriptTags.ts](../src/domain/scriptTags.ts), [applyWriterLevelToForecast](../src/store/useStudioStore.ts) |
| Screenplay sale quote | `$5,500 + round(210 × BoxOfficeForecast + 70 × ArtisticForecast)`, forecasts clamped to 0–100; historical projects fall back to stored 0–10 levels converted to 0–100 | [scriptEconomy.ts](../src/lib/scriptEconomy.ts) |
| Screenplay costs | Commission + attributed writer salary + manager salary share + upkeep share + legacy project operations, summed in cents; modern commissions start at zero. Costs are attribution of existing daily charges, not additional deductions | [scriptWritingCosts.ts](../src/domain/scriptWritingCosts.ts) |
| Baseline daily salary | `5 × round((25 + 5 × L²) / 5)`, L clamped to 0–10. Later level gains do not automatically renegotiate a saved salary | [personnelSalary.ts](../src/domain/personnelSalary.ts) |
| Personnel level steps | Each next 0.1 step costs destination level × 100 XP (10 XP for 0.1, 1,000 for 10.0); carry the remainder through successive steps, cap level at 10 | [personnelExperience.ts](../src/domain/personnelExperience.ts) |
| Stage progress and forecast dates | Existing daily progress: preparation 0.04, production 0.03, post-production 0.04, release 0.08. Script 0.05 is a legacy fallback; current writing uses stored working days. `ceil((1 − progress) / rate)` estimates remaining stage days. Operational gates, decisions and release schedules can delay progression | [productionTiming.ts](../src/domain/productionTiming.ts), [advanceDay](../src/store/useStudioStore.ts) |
| Scene location forecasts | Provisional scene date intervals and estimated reservations; not an independent real shooting scheduler | [scenePlanning.ts](../src/domain/scenePlanning.ts) |
| Building purchase, upgrade and capacity | Authored price/duration tables; writer/producer capacity 2/5/10 and sound stage capacity 1/3/5 at levels 1/2/3 | [buildings.ts](../src/domain/buildings.ts), [producerEmployment.ts](../src/domain/producerEmployment.ts) |

The simulation's remaining prototype calculations (stage quality increments, operating charges and release revenue) live in [useStudioStore.ts](../src/store/useStudioStore.ts). Their future balancing is separate work; this change only rebalances screenplay duration. Manager speed/quality bonuses, employee upkeep modifiers and building wear remain design proposals.


## Employment quotes (2026-09-13)

All eight hiring professions use the same baseline salary curve above. A selected term `Y` must be an integer from 1 to 5. The signed rate is `round(baselineDailySalary(L) × (1 + 0.05 × (Y − 1)))`, rounded once to whole dollars after the term premium. At level 5 the base is $150/day; 1–5 years quote $150, $158, $165, $173, and $180/day. This is additive per extra year, not compounded. [Implementation](../src/domain/employmentContracts.ts).

The quote is evaluated only when hiring or explicitly renewing an expired agreement, not on daily XP changes. Renewal uses the current level, and its anniversary is measured from the renewal date. Existing pay continues during the provisional renewal grace period. Existing dated contracts retain their rates and deadlines on migration; undated non-manager employees receive one year from the campaign's saved date at their existing rate. [Contract and migration rules](game-design.md#studio-wide-employment-contracts-2026-09-13).


## Future configuration boundary (2026-09-16)

The [gameplay configuration direction](gameplay-configuration.md) calls for extracting tunable coefficients, tables and rule choices into validated, versioned data as mechanics are revised. This does not change any active formula above or imply that current constants have already been extracted. Update this reference alongside each actual migration and preserve existing contract and historical-result semantics.
