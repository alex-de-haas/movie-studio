# Personnel base attributes, rarity and campaign growth

Date: 2026-09-14. Status: exploratory design proposal; documentation only. No runtime, catalog, salary, level or save migration changes are authorized by this note.

Related: [game design](game-design.md), [personnel lifecycle](personnel-campaign-development.md), [traits and context](personnel-trait-story-interactions.md), [writing mechanics](scriptwriting-tag-mechanics.md), [research](research-and-staff-wellbeing.md), [manager effects](building-maintenance-and-manager-effects.md).

## Requested direction and conflicts

The user proposes equal initial levels, different authored professional abilities, rarity reflecting starting ability, campaign-local growth, and a modest ability-related salary premium. They ask for analysis before a large refactor. Keep the current 0.1 level steps and level-10 cap for now; unlimited progression remains deferred. A universal start at level 1.0 is a candidate, not an instruction to reset existing people. Starting at 1.0 would leave 90 increases to 10.0, although the full 0.1–10.0 scale has 100 values.

Explicit conflicts to resolve before implementation:

- Current definitions have different initial levels. The lifecycle document previously interpreted stable baselines as different authored starting levels, not a shared level 1.0. This proposal would revise that interpretation for future campaigns only.
- Rarity is currently authored collectible metadata, initially bootstrapped from level, and has no gameplay or salary multiplier. Here it would summarize a base-attribute budget. Do not multiply performance by rarity again after applying those attributes.
- Pay currently depends on level and contract length only. An ability premium would revise that rule; existing agreed contracts must stay fixed until renewal.
- Writer output currently multiplies story potential by `level / 10`. Simply resetting everyone to 1.0 would yield only 10% of story potential, regardless of rarity. Writing time and automatic story composition also depend on level. They require coordinated replacements, not a catalog-only reset.
- Main runtime production uses provisional stage progress and stage-completion quality adjustments. Do not describe the proposed director, actor or editor effects as already simulated. Engineer research and most manager bonuses are also future mechanics.

## Separate four concepts

1. **Base professional attributes:** authored, stable numerical capabilities of a person in a profession. They explain how employees of the same level differ. They are game abstractions of craft, not measures of human worth or real-world psychometric scores.
2. **Campaign level:** growth through work in this campaign. It improves those capabilities without changing the original definition or rarity. It measures game progression, not the historical person's entire prior career.
3. **Traits:** particular behavior, specialization or a conditional tradeoff. A trait can modify an attribute or an outcome, but must have one explicit application point.
4. **Conditions and popularity:** temporary state and earned recognition belong to the campaign; neither determines base rarity. An excellent unknown actor and a famous ordinary actor remain possible.

Retain a person across dismissal and rehiring. Starting level is applied when a campaign person is first initialized, not on each hire. Collection discovery never transfers developed abilities into a fresh campaign. A future multi-profession person needs an authored attribute profile per qualified profession; assigning an actor as a manager must not silently copy acting ability into management. Multi-profession qualification itself is not part of this proposal.

## Proposed profession profiles

Use four attributes per profession initially. Each needs a distinct, explainable outcome; avoid one universal “quality” stat that makes the others irrelevant. The following effects are proposals, including systems not yet implemented.

| Profession | Base attributes and their intended effects |
| --- | --- |
| Department manager | **Organization:** reduces coordination delays within the assigned department. **Resource management:** reduces eligible building/operational waste, never agreed wages. **Leadership:** improves team resilience to work-related conditions and coordination incidents. **Mentoring:** improves assigned staff's work XP, not their own XP and not passive reserve XP. |
| Screenwriter | **Dramaturgy:** coherent act structure and capacity to handle story complexity. **Characterization:** convincing character motives, relationships and emotional payoff. **Invention:** artistic distinctiveness and handling unusual story combinations, without a compulsory novelty bonus for every genre. **Writing discipline:** work rate and revision efficiency, without directly increasing quality. |
| Producer | **Planning:** preparation rate and coordination of locations, cast and resources for one film. **Budgeting:** controls eligible project overruns. **Negotiation:** improves terms on future eligible rentals/services, not existing employment agreements. **Audience judgment:** evaluates commercial fit and helps target release choices; does not create guaranteed demand. |
| Director | **Dramatic interpretation:** realizes a screenplay's dramatic/artistic potential. **Actor direction:** helps cast deliver performances appropriate to assigned roles. **Visual storytelling:** makes scenes communicate through staging and camera choices. **Set coordination:** reduces time lost organizing takes and departments. |
| Cinematographer / operator | **Composition:** visual clarity and expressive framing. **Lighting:** image quality under the scene's lighting conditions. **Camera craft:** reliable execution of motion, exposure and technically demanding shots. **Setup efficiency:** shorter camera/lighting preparation and fewer avoidable resets. The existing operator role represents this combined camera-department abstraction. |
| Actor | **Expressiveness:** emotional credibility of performance. **Range:** ability to meet differing role demands without a generic bonus from every genre. **Screen presence:** audience engagement with the performance, separate from accumulated fame. **Consistency:** repeatable takes and fewer performance-related delays. In silent films, expression and physical performance remain useful; vocal specialization can be a later trait. |
| Editor | **Narrative assembly:** coherent selection and ordering of available material. **Rhythm:** pacing, tension and comedic timing. **Continuity craft:** reduces distracting continuity problems when the footage permits a repair. **Editing efficiency:** faster assembly and revisions. Editing cannot recover footage that was never shot or erase every production defect. |
| Composer | **Thematic invention:** memorable musical identity. **Dramatic sensitivity:** music's fit to scene emotion and narrative. **Arrangement:** realizing the score for available performers and recording resources. **Scoring efficiency:** faster composition and revisions. Silent-era scores/accompaniment do not require synchronized sound; recorded synchronized music does. |
| Sound specialist — future operational use | **Recording craft:** source clarity and usable captured sound. **Sound design:** expressive effects and sonic atmosphere. **Mixing:** intelligibility and balance of dialogue, effects and music. **Workflow efficiency:** setup, editing and revision time. `sound` already exists in the role type but has no comparable complete hiring/assignment flow; do not present it as a fully supported ninth profession. |
| Research engineer — new proposed profession | **Scientific insight:** progress on theoretical research. **Experiment design:** efficient, informative experiments and fewer repeated test cycles. **Prototyping:** progress on working camera, sound, lighting or film-process prototypes. **Process engineering:** converting prototypes into dependable studio capability, with lower material waste during adoption. |

Managers serve a department; producers serve a film. Their planning effects must be combined inside one bounded coordination calculation, not applied as two independent discounts to every task. A manager's resource savings and a producer's budgeting apply to different named cost categories. Commercial judgment and screen presence affect relevant components of a demand model; neither directly guarantees ticket revenue.

For a first implementation, select only effects with an actual simulation hook. Leadership, negotiation, contextual incident mitigation and technical defects need their own systems; do not ship impressive-looking numbers that do nothing. If those systems remain deferred, introduce only two or three functioning attributes for the affected profession and expand the profile later through versioned content.

## Rarity and a small numerical experiment

Revised authoring direction (2026-09-14): the creator explicitly chooses rarity and hand-tunes the base profile to suit it. Do not automatically derive or change rarity from attributes, their mean, level, traits or popularity. The bands below are optional balancing references only, not a classifier or enforced validation rule. Keep the authored grade stable during campaign growth.

For an initial balancing experiment only, use base values on a 1–100 scale and the mean of the four equally weighted attributes:

| Grade | Example mean base-attribute band |
| --- | --- |
| Common | 30 to below 45 |
| Rare | 45 to below 60 |
| Epic | 60 to below 75 |
| Legendary | 75–90 |

These are authoring targets, not approved thresholds. Exceptional weaknesses/strengths can sit outside the mean band. Revisit weights after measuring the value of each attribute; a cheap speed stat must not dominate an expensive artistic stat. Unsupported attributes cannot count toward a paid gameplay advantage.

Illustrative profiles: a Common writer has dramaturgy 60, characterization 30, invention 30 and discipline 40 (mean 40). A Legendary writer has 75, 85, 90 and 80 (mean 82.5). The latter is substantially better overall at the same level, while profiles still have recognizable specialties.

A simple candidate growth rule, for the proposed level-1 start:

`DevelopedAttribute = BaseAttribute × (1 + 0.04 × (Level − 1))`

At level 1.0 it equals the base; at 5.0 it is 16% higher; at 10.0 it is 36% higher. The Common specialist's dramaturgy becomes 81.6 at level 10, exceeding the new Legendary writer's 75 in that one field. Legendary level-10 dramaturgy becomes 102. Values above 100 are intentional developed ratings; 100 is an authoring reference, not a percentage or a hard developed-attribute cap. Retain precision in simulation and round only display values.

This preserves identity and a reason to develop ordinary staff without requiring every veteran to surpass every rare newcomer. If testing shows rarity dominates growth too strongly, adjust the base spread and growth together. Do not alter the XP curve as a side effect.

Attributes must enter bounded, outcome-specific mappings. An attribute of 80 does not mean +80% speed or an 8/10 film. A first speed experiment could use `Rate = clamp(0.75 + 0.005 × EffectiveSpeedAttribute, 0.8, 1.4)` and `Duration = ceil(BaseWork / Rate)`. Thus 40 gives rate 0.95 and 80 gives 1.15, before separately bounded coordination effects. This replaces an old speed factor rather than stacking on top of the same level benefit. Creative potential, task difficulty, team contribution and equipment still constrain quality; there is no approved quality conversion formula yet.

## Traits without duplicate bonuses

Ordinary high dramaturgy belongs in the base profile. A trait should add a useful distinction: a night-scene specialist gains a lighting modifier only on night scenes; a perfectionist improves revision results but spends more time; an experimental chemist is more effective on film-stock topics. These are fictional examples, not new trait definitions.

Keep useful existing progression traits: Gifted and Slow learner affect XP rather than being duplicated by an additional base learning-speed stat. Visionary currently gives a writer quality-level bonus; a later migration must translate that bonus into the new calculation and retire the old hook, not apply both.

Suggested calculation order: base → level development → attribute modifiers/conditions → task and team outcome mapping → explicit outcome modifiers → final bounds/rounding. Each modifier records its source, scope, duration and stacking rule. Rarity adds no extra multiplier at any step. Avoid counting a single talent in the attribute budget, a trait and a rarity bonus simultaneously.

## Salary and contracts

Keep the agreed daily rate fixed for the contract. Recalculate an offer on hiring or renewal using level plus authored ability; temporary conditions should not cause daily renegotiation. Preserve the approved 1–5-year duration choice and additive 5% per extra year.

A modest candidate premium is `AbilityPremium = clamp(1 + 0.005 × (MeanBase − 40), 1, 1.25)`. Apply it once to the level-based quote, then the existing term premium, with one final currency rounding. The above Common writer receives no premium; the Legendary writer receives +21.25% before the term adjustment. This is an alternative to a direct rarity surcharge, not an additional surcharge.

The existing baseline is `round((25 + 5 × Level²) / 5) × 5`. At level 1 it is only $30/day. Equal starting levels plus a small premium would therefore make strong Legendary staff far cheaper than today's high-level market. Do not adopt this proposal without testing startup payroll, availability, output value and long-contract savings together. There is no approved replacement base wage, scarcity rule or recruitment fee. A visually modest premium alone does not establish economic balance.

## Research engineer and color-film example

Use **Research engineer** as the general profession name. “Inventor” can describe an individual card or specialization. A single profession can work across technologies; topic demands select different weights from its four attributes. Do not require a distinct hire for every invention.

Superseded workflow recommendation: color-process study → experiments → prototype → adoption. On 2026-09-14 the user requested simpler, department-specific research in the prototype. Use a topic, assigned researcher and progress bar; do not require these four phases. The following phase discussion is retained only as optional future content design. Theory emphasizes scientific insight, experiments emphasize experiment design, prototypes emphasize prototyping, and adoption emphasizes process engineering. Store phase progress; failure may consume a bounded extra test cycle but should not erase the entire technology arbitrarily. The exact cycle/risk rules remain TODOs.

Prerequisites can include an operational laboratory, assigned engineer, equipment and consumables. Avoid locking the first means of research behind research it must itself perform. A manager operates the research department; the engineer performs the research. A legendary engineer accelerates eligible work but does not bypass equipment or technology prerequisites.

Unlocking color filmmaking creates a capability choice for future film plans, potentially with compatible stock, lighting and processing requirements. It does not recolor an existing film, grant free equipment, or automatically improve every film's artistic quality. Rights/licenses, era gates, costs, active-project upgrades and campaign-versus-collection discovery require later decisions. This is a fictional studio development example; it makes no claim that one historical person single-handedly invented all color cinematography. Research also remains distinct from the unresolved acquisition of narrative story cards.

## Implementation sequence and TODOs

1. Agree on functioning attributes for writers and managers first, and choose the new-campaign initial level (1.0 versus 0.1). Leave current campaigns intact.
2. Replace writer quality, time and automatic-composition level hooks with explicit attribute mappings together; retain tag-derived story potential and complexity. Document canonical formulas in the writing mechanics document.
3. Specify department/film contribution boundaries, supported costs and caps before activating producer and crew attributes. Reuse each formula for UI forecasts and simulation.
4. Add authored profiles and pinned versions; preserve legacy levels, XP, salaries, active task progress and known rarity. Define a separate migration before adding fields to live saves. Never silently regenerate the base profile from current earned level.
5. Balance seeded comparisons: all-Common startup viability, comparable roles at equal levels, specialist veteran versus rare novice, team stacking, long contracts and late-era technology demands. Measure cost per completed work and quality distribution, not just salary differences.
6. Add research only after defining phase work, parallelism, prerequisites, cancellation, material costs and unlock persistence. The sound role also needs a complete operational scope before exposing its proposed stats.

Open decisions: final attribute names/count, growth strength, rarity budget weights, salary scale, trait migration, popularity's economic role, off-roster progression, research costs and historical content policy. No mandatory UI redesign is specified by this note.

## Professional references and limits

The numerical model and profile choices above are game-design proposals, not values supplied by occupational sources. Modern job descriptions help distinguish responsibilities but are not evidence for exact 1920 staffing structures or technology dates.

- [ScreenSkills: Director](https://www.screenskills.com/job-profiles/browse/film-and-tv-drama/development-film-and-tv-drama-job-profiles/director-film-and-tv-drama/) describes creative direction and coordination with producers, actors and cinematography.
- [National Careers Service: Director of photography](https://nationalcareers.service.gov.uk/job-profiles/director-of-photography) describes planning shots, camera and lighting work, crew supervision and reviewing footage. This informs the distinction between visual and technical attributes.
- [ScreenSkills: R&D engineer](https://www.screenskills.com/job-profiles/browse/broadcast-engineering/research-and-development/r-d-engineer-broadcast-engineering/) supports the broad technology-development role; its modern broadcasting context is only an analogy for the proposed studio engineer.


## Isolated visual prototype (2026-09-14)

The [six-department and personnel study](design/studio-futures.md) implements the revised authored-rarity rule in fictional fixtures, illustrates trait cards and keeps research simple. Live levels, catalogs and salaries remain unchanged.
