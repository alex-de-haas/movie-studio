# Screenplay balance and extensible modifier review

Date: 2026-09-09. Status: review and proposals; no gameplay changes approved or implemented by this document.

## Scope and conclusion

Reviewed the current [V3 rules](scriptwriting-v3-spec.md), [script mechanics](scriptwriting-tag-mechanics.md), catalog, editor/assembly UI, quality calculation, writer assignment and the active store's production/release path. The actual clock calls `useStudioStore.advanceDay`; the separate `domain/simulation.ts` is not the release formula assessed here.

The foundation is feasible: a required story core, three acts, genre vectors, writing complexity and declarative modifier operations already exist. Modifier cards are a reasonable extension. The main issues are weak differentiation of numerical outcomes, early score saturation, ambiguous card-instance semantics and insufficient validation for authored content. A larger catalog alone would magnify these issues.

A universally profitable screenplay has not been established. Costs, staff, production and release scheduling still matter. However, the active release formula is deterministic and does not model changing genre demand, theme fatigue or originality. A successful numerical recipe therefore has little reason to stop working under the same conditions.

## Reproducible evidence

Run `node_modules/.bin/vite-node scripts/analyze-script-balance.ts`. The script uses only isolated in-memory catalog/store state and prints JSON; it does not modify campaign saves. The captured [results](scriptwriting-audit-results.json) include exact sample cards and probes. Non-finite numbers serialize as `null`; the overflow probe also explicitly lists non-finite fields.

Sampling: seed 20260909, 3,000 drafts per genre, five valid required cards and six unique optional cards, two per act, using the current 61-card selectable catalog. Optional cards are sampled from THEME/CONFLICT without optimizing combinations or applying a writer factor. This 11-card layout fits the auto-generation capacity of a level-6 writer. The sample is neither an exhaustive search nor a simulation of player behavior, research availability or profit.

| Genre | Median base potential / 10 | Base artistic score 100 / 100 | Base commercial score 100 / 100 |
| --- | ---: | ---: | ---: |
| Noir | 9.50 | 2,569 / 3,000 (85.6%) | 2 / 3,000 |
| Drama | 9.27 | 700 / 3,000 (23.3%) | 0 / 3,000 |
| Western | 9.49 | 2,745 / 3,000 (91.5%) | 0 / 3,000 |
| Comedy | 7.86 | 0 / 3,000 | 0 / 3,000 |

The result supports a saturation concern, especially for artistic quality. It does not show that all genres can easily reach commercial 100, or that these scripts guarantee profitable films. Comedy's lower distribution also indicates a catalog/profile mismatch worth investigating before merely changing genre coefficients.

## Findings

### 1. High base scores leave little room for meaningful differentiation

`src/domain/scriptTags.ts`, `buildScriptMvpNarrativeProfile` and `estimateScriptQualityV2`: narrative signals are summed and clamped, depth strongly rewards filling six optional positions across acts, then derived scores add large offsets to an already high potential. The sampled balanced layouts cluster near the top for three genres. Once artistic quality reaches 100, further improvements become invisible.

All eight current selectable antagonists produced identical V3 numerical scores when substituted into the same test screenplay. This does not make the cards identical in every system: cast size, complexity, scene templates and descriptions can differ. It does mean their dramatic identity is often absent from the quality calculation. Numeric fallback by type makes missing authored behavior difficult to notice.

Recommendation: define distinct dramatic tradeoffs, rebalance score distributions using both random and optimized drafts, and reserve headroom for excellent combinations. Do not solve saturation solely by increasing random failure. Keep good decisions understandable.

### 2. Duplicate cards and act assignments disagree

`src/app/department-pages/ScriptDepartmentPage.tsx`, `applyTagSelection`, deduplicates within an act only. `src/store/useStudioStore.ts`, `createScript`, flattens all acts without global duplicate validation. `estimateScriptQualityV2` maps a tag ID to its first act but retains every occurrence for vectors and operations; the narrative profile reads the separate act entries instead.

Probe: one Mentor gives potential 7.13 and commercial/artistic 84/85; Mentor in each of three acts gives 7.99 and 88/92. The latter numerical estimate is identical to putting all three Mentor copies in act I. Repetition raises cost/time as well, so this is not evidence of a free unlimited-profit strategy. It is a confirmed inconsistency between visible placement and calculation, with repeated modifier application.

Recommendation: distinguish a catalog definition ID from a placed card instance ID. For an initial version, allow one instance of a story card per screenplay. If recurring motifs should span acts, model their setup/development/payoff explicitly rather than duplicating their full rewards.

### 3. Dynamic modifiers have neither a stable evaluation contract nor strict content validation

`src/domain/scriptTags.ts`, `applyModifierOps`: sources apply operations sequentially in input order. Two synthetic cards, one adding 1 drama to Detective and another multiplying that dimension by 2, produce different vectors when reordered in the same act: average drama 0.723 versus 0.580, artistic score 93 versus 92. The current four modifier definitions do not by themselves establish this exact exploit; the probe demonstrates what an imported pack can introduce.

The catalog sanitizer accepts finite but unbounded `power` and vector values. A synthetic card with power and drama of `1e308` produces non-finite scores. It also lacks complete operation-specific validation, resolvable-target validation and consistent numeric validation of narrative/cast metadata. Unknown required IDs and a CONFLICT card in the protagonist slot are accepted by the creation command; fallback definitions/type overrides conceal the error. A command with 30 repeated optional tags is accepted too. That last fact is a capacity-policy gap, since current documentation explicitly defines the writer limit for auto-generation only.

Recommendation: versioned schemas, clear import errors, bounded numeric fields and aggregate effects, valid targets, duplicate/type checks and one shared validation path for editor preview, manual assembly, auto-generation and save loading. Preserve legacy `market_*` scenarios through explicit migrations, rather than removing all fallback behavior without review.

### 4. Late writer replacement bypasses contribution history

`src/store/useStudioStore.ts`, `assignScriptWriter`: the new author's level determines the entire forecast while fractional progress is retained. In a fixture at 99% completion, replacing a level-2 writer with an already hired level-10 writer changes commercial forecast from 15 to 77 and rounds remaining work from one day to zero. The next writing tick can finish the script with that new forecast.

This is not free access to a high-level employee, and hiring/payroll still apply. The loophole is that an author's contribution to this particular screenplay need not match the attributed quality. Recommendation: accumulate quality contribution over completed work, or require a priced/timed rewrite for upgrading completed material. Keep staff replacement possible.

### 5. Economic feedback currently favors reusable recipes

`src/store/useStudioStore.ts`, `advanceDay`: release demand uses the average of commercial and artistic levels, a fixed market capacity and decay derived from that average. The screenplay's genre, themes and resemblance to recent releases do not enter this calculation. Artistic and commercial quality also become partially interchangeable at this step. This is a design limitation rather than proof of unlimited audience capacity: release scheduling still has constraints.

`createScript` additionally books the estimated writing cost into project `totalSpent` without subtracting it from studio balance. The no-optional-card probe records cost/spend 16,000 and balance delta zero. Daily payroll/operating costs are separate and still charged. Decide whether this is an upfront charge or an estimate before calibrating screenplay return on investment; otherwise the accounting display and cash-based strategy describe different economics.

Recommendation: separate screenplay quality, audience appeal, production execution and financial return. Introduce a small number of visible market contexts and audience limits before adding many hidden modifiers. A specific recipe can be excellent for its audience and budget without being best for every campaign. If repetition fatigue is added, compare dramatic structure/features, not raw IDs, and allow deliberate sequels/genre specialization rather than universally punishing reuse.

### 6. Catalog growth has UI and computation consequences

`src/app/App.tsx`, `writeForecastV2`/`writeForecast`, and `ScriptDepartmentPage.tsx`, `tagPickerOptions`, omit catalog revision from memo dependencies. Editing an existing definition can leave the current preview/options stale until another dependency changes. This finding is based on source inspection, not an interactive browser reproduction.

Auto-generation repeatedly scores candidates synchronously. One isolated generation with 61 catalog cards and writer level 6 took approximately 1.16 seconds on this machine. This is a single timing, not a scalability curve or browser latency measurement. Larger packs warrant profiling, eligibility/type/trait indexes, bounded search, cached immutable features and moving generation off the UI thread if needed. The basic final-score calculation is much smaller than the search.

`computeAutoDraftScore` also penalizes exceeding a writer-dependent target potential, whereas manual assembly does not apply that target penalty. Together with the auto-only capacity rule, this can make manual and automatic writing behave as different difficulty systems. Decide whether auto-generation represents an employee's independent creativity or is an assistant for the player's same rules.

## Proposed modifier-card model

This is a proposal, not a migration or a new approved rule. Keep the existing six story roles. Add an orthogonal card kind for an attachment, so a modifier is not forced to masquerade as a standalone theme and accidentally earn theme/depth/scene rewards as well.

Separate three concepts:

1. **Definition:** namespaced, versioned pack content, such as `studio.core:disgraced`.
2. **Placement:** an instance of a story card in the current screenplay, with an act/role and stable instance ID.
3. **Attachment:** a modifier instance with an explicit target placement ID. Collection ownership and research eligibility remain separate from these placements.

Define compatibility through types and semantic traits: a modifier may require a character-bearing card, a social conflict or a location. This allows new packs to work together without authoring an all-pairs compatibility table. Use a shared trait vocabulary and validate names; allow exact-ID restrictions for intentionally specific content. Display why an attachment is incompatible. Avoid unrestricted executable expressions in content packs.

Illustrative designs, with effects not yet numerically balanced:

| Base card | Attachment | Benefit | Cost or tension |
| --- | --- | --- | --- |
| Detective | Disgraced | Stronger internal conflict and emotional stakes | More writing work; needs a credible resolution |
| Blackmail | Public exposure | Greater escalation and visibility | Harder to sustain a quiet, intimate story |
| Small town | Under quarantine | Isolation and tension | Restricts plausible locations and movement |
| Open ending | Glimmer of hope | More emotional accessibility | Less bleakness/ambiguity |

Start with one attachment per eligible story card and a small total modifier budget. Do not initially allow modifiers to target other modifiers. Proposed player interaction is recorded separately in [UI design](ui-design.md#modifier-attachment-interaction-proposal-2026-09-09). Another mandatory market or crafting system is not necessary.

Use explicit evaluation phases independent of attachment order: resolve targets from the unmodified placements, aggregate bounded additions, aggregate bounded multipliers, then apply final bounds. Define stack groups and caps, including cross-pack combinations. Restrictions such as cast/location needs must also resolve through the same effective-card representation used by scene generation, time/cost estimates and UI explanations. Do not let one preview read modified stats while another uses unmodified constraints.

Keep campaign content snapshots/version references so a pack update does not silently change an existing screenplay. Unknown or removed definitions need a migration/error path. Admin-only authorship reduces accidental exposure but does not replace validation or cross-pack balance checks.

## Diversity without an unmaintainable combination table

Retain genre vectors as an affinity measure, not a complete judge of storytelling. Add a small vocabulary of narrative needs and payoffs rather than hand-writing a unique bonus for every pair. For example, a betrayal supplies a twist but needs a previously established relationship; a sacrifice needs developed stakes. A single setup should not grant an unlimited payoff bonus to every compatible card. Reuse can be legal with diminishing benefit and clear unresolved-thread feedback.

Both modifiers and story cards should open strategies through tradeoffs: narrative complexity, production requirements, audience specificity or a different act role. Rarity alone should not grant a larger universal quality multiplier. A rare, difficult premise can be excellent in one plan and inappropriate in another.

Before expanding content, compare several strategies across multiple market states and writer levels: cheap concise scripts, complex prestige scripts, broad commercial films, genre specialization and deliberately repetitive recipes. Search for dominant combinations as well as sampling random ones. Track score distributions, cost/time, return and strategy diversity; a single passing example is insufficient.

## Audience fatigue and cliches

User direction added during this review: repeated narrative devices could become cliches and receive weaker audience response, possibly weaker critical reception as well. A cooldown, especially for rare cards, was raised as an alternative. The fatigue direction fits the reusable-recipe problem; its coefficients, scope and any hard cooldown remain undecided.

Recommended initial design:

- **Record exposure at release.** Writing, editing, research and abandoned drafts do not tire audiences. Successful distribution creates exposure; tiny releases should have less impact than widely seen films. Accumulate exposure over release periods instead of awarding one identical penalty to every project.
- **Track recognizable narrative features within the campaign.** Use stable semantic families and their dramatic roles, not artwork, card IDs or pack names. Two packs containing the same betrayal pattern should share exposure. A cosmetic modifier or renamed card must not reset its history. Persist history with the campaign; do not carry fatigue across sessions merely because collection unlocks are shared.
- **Distinguish conventions from distinctive devices.** A protagonist, opposition or a detective premise is not automatically a cliche. Apply stronger sensitivity to distinctive twists/payoffs and repeated combinations; ordinary genre foundations should have low or zero sensitivity. Avoid a system where every valid screenplay inevitably exhausts its required cards.
- **Use recent exposure with gradual recovery in game time.** For example, maintain a decaying exposure value per device and audience, adding exposure as films reach viewers. Choose the decay timescale from campaign pacing rather than real-world waiting. No time constant or penalty percentage is approved yet.
- **Measure fatigue before adding the current period's exposure.** Store processed release periods so loading a save cannot add the same history again. Keep the result deterministic for a given campaign state. A rerender or repeated preview must never count as another release.
- **Apply a bounded reception penalty, not a prohibition.** A well-written screenplay remains well-written. Fatigue primarily lowers novelty/appeal for exposed audiences. Critics may have a separate, stronger originality preference, but should not simply receive the same penalty twice through a shared average quality field. Preserve a distinction between craft, reception and revenue.
- **Let meaningful variation matter.** A new setup, changed stakes or different payoff can partly refresh a familiar device. Merely stacking modifiers should not cancel all fatigue. Genre specialization and intentional sequels must remain viable; familiarity can be neutral or attractive until repetition becomes excessive.
- **Keep rarity separate initially.** Legendary status does not automatically imply a longer cooldown or worse fatigue. An unusually recognizable twist might have greater fatigue sensitivity, while a rare setting might not. Otherwise the player earns a rare card that is systematically less usable without a narrative reason.

A useful first prototype needs only one studio's release history with broad audience groups; competitor exposure can be added later. Describe that initial scope honestly as familiarity with this studio's output, not a complete world cinema simulation. Planned simultaneous releases should be evaluated against shared audience exposure so splitting the same pattern into several projects does not avoid repetition costs.

An illustrative progression: a rare betrayal twist is fresh on its first release; several films reuse the same setup and reveal in quick succession, making that audience more likely to recognize the pattern; time and a genuinely different dramatic construction restore some interest. The card is never consumed. This creates a reason to research alternatives while allowing the player to deliberately reuse a strong device when the rest of the project justifies it.

Collection unlocks, per-campaign research usability and fatigue are three different states. The research decision remains open; this proposal does not make an unlocked card immediately research-complete in every campaign. A viable starter catalog is necessary before adding fatigue so players cannot be trapped with only exhausted choices.

UI feedback is specified separately in [UI design](ui-design.md#audience-fatigue-feedback-proposal-2026-09-09). Balance verification should compare repeated recipes, variation, genre specialization and new devices over equal campaign time and budgets. It should also check that small releases, save reloads, renamed pack cards and modifier swaps do not bypass the agreed exposure rules.

## Conflicts and TODO decisions before implementation

- V3 explicitly excludes hand-authored pairwise synergy. Any proposed needs/payoff layer must be documented as a new rule, not claimed to exist now. Prefer generic traits/roles to a pairwise matrix.
- Current modifiers are THEME/CONFLICT cards with their own narrative contribution. Separating attachment-only cards requires an explicit migration and a decision for existing dual-purpose cards such as Mentor.
- The documented tag cap applies to auto-generation. A shared manual/auto complexity or slot budget changes the current policy and needs an explicit decision.
- Decide whether repeat story cards are forbidden or represent recurring motifs with instance-based act assignments.
- Decide how writer changes affect completed work and whether rewriting is a separate action.
- Decide whether `writeCost` is an actual upfront expense or an estimate; do not charge it twice alongside costs it is meant to summarize.
- Scenario-card research and cross-campaign usability remain open. This review does not turn tags/modifiers into consumable cards or apply personnel annual discovery rolls to them.
- Decide how much market context to add first and what forecast uncertainty the UI should show. Randomness should preserve meaningful player influence and should not be presented as an established requirement.
- Fatigue does not exist in V3 or the current release formula. Decide audience scope, semantic device families, exposure units, decay, caps and the separate critic effect before implementation. Do not assume a rarity-based cooldown was selected over the subsequent fatigue proposal.

## Suggested implementation order

1. Resolve instance/duplicate/attachment semantics, validation, writer contribution and cost accounting; add regression coverage for agreed behavior.
2. Calibrate existing catalog score distributions and distinguish numerical card identities; align manual and auto-generation rules.
3. Prototype a few modifier attachments with visible tradeoffs and a shared effective-card calculation.
4. Validate a second independent data pack, save compatibility and generator performance, then extend market context and research/collection design.

## Verification

- Audit script: completed 12,000 seeded estimates and focused in-memory probes; results captured alongside this review.
- `npm run build`: passed; existing warnings about bundle size, Browserslist data and ambiguous Tailwind animation classes remain.
- `npm test`: all 51 tests passed on rerun with local-server permission. The initial sandboxed run passed 50 tests and could not bind the HTTP server for one persistence test (`EPERM`). Existing passing tests do not cover all balance and validation concerns identified here.
- No browser playthrough, exhaustive optimality search, expanded-pack stress test or full campaign profit simulation was performed. Runtime code and balance were not changed by this review.
