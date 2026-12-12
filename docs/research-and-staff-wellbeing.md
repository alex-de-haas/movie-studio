# Research progression and staff wellbeing

Date: 2026-09-09. Status: confirmed product direction with proposed details; documentation only.

Related: [game design](game-design.md), [UI design](ui-design.md), [personnel development](personnel-campaign-development.md), [narrative chains](narrative-event-chains.md), [studio board](design/studio-board.md), [Hosty data](hosty-app-data-design.md).

## Confirmed direction

- The game has a separate research tree that can unlock additional building types.
- The facility roster includes buildings supporting staff wellbeing or psychological state, including actors, directors and screenwriters.
- The Movies is the user's reference for this management direction. This document does not claim to have audited or reproduced that game's mechanics.

The exact research branches, facility names, wellbeing variables and numerical effects below are recommendations, not approved balance rules. Existing HTML studies and runtime rules are unchanged.

## Research, plans and operating facilities

Keep four steps distinct: learn a capability, unlock its construction plan, pay and complete construction, then operate the facility. Research should not silently grant a free building or its benefits. A building can also enable later research through its staff or equipment.

Avoid a circular starting dependency: the means of early research must be available before research that unlocks its first required facility. A proposed solution is basic organizational research through the starter administration, with specialist research requiring the appropriate operational department. Do not require a technology laboratory for every form of staff support or narrative study.

Potential research branches:

| Branch | Example research | Possible unlock |
| --- | --- | --- |
| Film production | Set fabrication, optical experiments, sound recording | Prop workshop, laboratory, recording studio or their upgrades |
| Story development | Writers' collaboration, new narrative methods | Writing-department capabilities; screenplay-card acquisition requires its own unresolved rules |
| Studio organization | Recruitment, publicity, coordination | Casting and publicity facilities or operational upgrades |
| Staff wellbeing | Rest arrangements, private recovery space, support programs | Common room, improved dressing rooms, recreation and staff-support facilities |

These are candidate branches of one research system, with cross-dependencies where meaningful. They do not establish four independent trees. Use explicit prerequisites, costs, time and rewards; era availability can constrain suitable topics. Some starter buildings and ordinary rest options should be available without advanced research. Research represents improved knowledge, organization and equipment rather than discovery of basic human needs.

## Proposed wellbeing facility roster

| Facility/card | Management purpose | Suggested condition or tradeoff |
| --- | --- | --- |
| Staff common room / canteen | Breaks and informal contact | Capacity and scheduled breaks; staff cannot use it while continuously assigned |
| Private dressing rooms | Quiet preparation and recovery between demanding work | Limited rooms and maintenance; allocation choices may matter |
| Recreation club / garden pavilion | Leisure and relationships outside production | Costs and time away from assignments; people can have different preferences |
| Staff support office | Support conversations and follow-up after difficult events | Appropriate staff and appointments; no instant or guaranteed removal of acquired conditions |
| Retreat / guest house | Longer planned rest between projects | Temporary unavailability, limited capacity and operating cost |

Names, services and illustrations must fit the playable era; modern professional terminology and institutions should not be transplanted unchanged into an early studio. A garden pavilion can still be a full-art building card, without introducing terrain placement or pathfinding. This is a proposed roster, not five implemented buildings or an assertion about The Movies' roster.

## Effects should depend on staff experience

Recommend separating short-term fatigue, longer-term motivation and relationships rather than immediately reducing every issue to one happiness score. The final model may be simpler; no new stat is approved yet. Use the established campaign-person/effect boundary so benefits and adverse conditions stay in that session and do not rewrite the collectible baseline.

Facility ownership alone should not offset unlimited overwork. Useful support requires an operational facility, available capacity and time to use it. A room can offer rest; it cannot by itself satisfy a promise of a different role. Distinguish physical tiredness, creative frustration and interpersonal conflicts when defining effects.

Prefer clear choices over tracking individual walks across the studio: assign rest/support or use a manageable policy with visible capacity. This fits the card-board direction. A reasonable future flow is to inspect a person, see relevant pressures, schedule support and understand the resulting availability/cost.

Balance proposals: limit simultaneous users, give repeated equivalent bonuses a stacking policy, and favor recovery/opportunity over universal film-quality multipliers. A wellbeing facility should not guarantee a successful film, eliminate every negative event or make rare personnel immune to consequences. Conversely, missing an advanced facility should not deterministically cause a serious condition. Basic scheduling, breaks and event choices should remain useful management tools.

## Connection to narrative chains

A facility can make a supported response available in a chain: after demanding work, offer a break; after a dispute, arrange a conversation; after a difficult project, propose a longer recovery period. It can also provide context for positive stories, such as a new collaboration formed in the common room.

Do not make every story depend on owning a particular building. Provide coherent alternatives or explicit unavailability reasons. Choices can reserve time/capacity and later continue the chain; their effects use the same source/duration/stacking model as other campaign events. Per-node illustrations remain authored content and may be generated in the administrator editor as already proposed.

## State and compatibility boundaries

Research definitions, prerequisite references, building plans and supported effects are versioned content. Campaign state owns selected research, progress, completed topics, unlocked plans, construction, operating facilities and personnel support assignments/effects. Save them in Hosty application data with campaign isolation and paused inactive campaigns.

Whether research knowledge or plan discovery persists across new campaigns remains open. Do not infer permanent building unlocks from personnel-collection discovery. Content-pack installation also does not automatically bypass research or grant operating buildings. Future data-driven definitions need dependency validation, cycle detection and engine-supported effects before editor exposure.

The existing demos contain one lab-plus-workshop research example, not a research tree or wellbeing system. The broader building roster remains required; adding care facilities does not replace production, recruitment, publicity or support services. The current reduced starter studio and sample board positions do not set the final research access or building capacity.

## TODO before implementation

- Select initial branches, topics and unlock dependencies, including a viable starter research path.
- Decide research resources, contributors, parallelism, cancellation/refunds and era restrictions.
- Select wellbeing variables, warning feedback, capacity/use rules, staffing and effect stacking.
- Define how scheduling and temporary personnel unavailability interact with production deadlines and contracts.
- Decide whether support is assigned individually, by policy, or both, without requiring map movement.
- Decide campaign-versus-collection persistence for research and plans; specify schema migration and content versioning.
- Author and balance a small positive/negative event set around these facilities before expanding the roster.

## Leave and retreats as possible condition responses (2026-09-11)

The writer-progression voice note suggests burnout/exhaustion or other temporary negative conditions that can reduce current performance despite accumulated experience. Leave or a paid retreat/resort stay could be responses. Whether an owned wellbeing building is involved, and costs, duration, availability and recovery success remain undecided. See [writer levels and temporary conditions](writer-levels-and-story-card-access.md); no new facility or recovery rule is implemented.


## Base-attribute exploration (2026-09-14)

See the [personnel base-attribute proposal](personnel-base-attributes-proposal.md) for profession profiles, a possible shared initial level, ability-based rarity, campaign growth and research-engineer work. This is documentation-only analysis. Existing formulas, baseline initialization and runtime behavior remain unchanged; the proposal explicitly records conflicts and decisions required before implementation.


## Simpler department research and support prototype (2026-09-14)

The six-department prototype uses a topic, assigned specialist and one progress bar. Do not require four research phases. Administration groups staff support and potential future rehabilitation facilities. Its paid-leave example reaches a review without guaranteeing recovery; actual effects, costs and outcomes remain undecided. See the [interactive prototypes and specification](design/studio-futures.md). This delivery does not change live gameplay or saved campaigns.
