# Studio lot: a place to grow

Status: standalone interactive desktop concept, September 9, 2026. Not integrated with campaigns.

## Subsequent visual feedback

The user finds the schematic map inconsistent with the realistic painted cards and prefers exploring a [facility-card alternative](building-card-study.html), while remaining uncertain. Preserve this map as a comparison; it is not the chosen final direction.

## Design plan

- Palette: bureau ink `#243d52`, paper `#f6f5ef`, planted ground `#a9bba2`, slate roofs `#526d79`, workshop brick `#b77e64`, brass selection `#c3a061`.
- Type: Avenir Next for the management interface, Georgia for the studio name. Sentence-case controls; plot numbers are actual addresses on the lot.
- Layout: a large illustrated isometric campus at left, a property/construction inspector at right, and a compact time/budget strip above. A persistent plot list provides keyboard alternatives to canvas selection.
- Principle: buildings should look like a working film studio, with sound stages, sawtooth workshop roofs, a writing bungalow, a technology lab and a gate. Quiet management chrome leaves the map as the distinctive feature.
- Review before building: retain the established bureau palette, but use an actual spatial campus rather than repeating the card gallery. Canvas geometry makes every building an independently selectable object; no background image suggests a building that cannot be selected. No mobile layout is in scope.

## Existing requirements and declared differences

Game design sections 12.8 and 16 already describe buildings, contractor price/time/quality tradeoffs, condition, upkeep and department effects. The feature inventory records construction/research as an unimplemented flow. This study does not replace those requirements or claim the runtime now supports construction.

**Differences declared before implementation:** this display uses nine fixed plots and a smaller illustrative starting campus, rather than the seven default starting departments in the design document. Its small build catalog does not remove the remaining department types. Building levels, costs, construction days, research topics and benefits are provisional. It omits deterioration, repair, contractor-derived condition and campaign bankruptcy, but retains contractor price/time tradeoffs and monthly upkeep accounting in the preview. No adjacency bonus or universal film-quality bonus is inferred.

## Proposed progression

Buildings should open decisions and production capabilities as well as improve throughput. Sound stages provide indoor capacity, a prop workshop enables complex practical sets, a technology lab supports targeted research, and a screening room supports audience previews. A level upgrade deepens the same facility instead of multiplying every film's score.

The demo can construct facilities on free plots, upgrade an operational facility once, advance a week and complete one research project after a lab opens. A completed research project exposes a clearly labeled example modifier, Forced perspective, only inside this preview. It is a proposed production modifier, not silently a compatible screenplay modifier. Its eventual card family and compatibility need a decision.

Land, facilities, construction orders and active research belong to campaign state. Permanent discovery history is a separate collection concern. Do not automatically unlock every researched effect in every new session, or require rediscovery, until that policy is selected. A laboratory can supply the means to research while screenwriters contribute narrative knowledge; acquiring a card need not follow one rule for all card families.

## TODO before implementation in the game

- Fixed plots versus free placement, expansion and relocation costs.
- Map the visual facilities to the full department catalog and preserve existing department screens.
- Decide staff requirements, research choice, speed, costs, prerequisites and permanent discovery versus campaign usability.
- Specify which modifiers affect screenplay meaning versus physical production, and author compatible targets.
- Integrate condition, repairs, exact contractor quality, upkeep billing and bankruptcy from the main rules.
- Balance capacity and operating costs against film income; prevent unlimited stacking of percentage bonuses.
- Persist versioned lot/research state per Hosty campaign; retain multiple-session isolation and separate discovery history.

## Additional facility direction

Subsequent user direction adds a separate research tree with building-plan unlocks and a wellbeing facility family for actors, directors and writers. See [research and staff wellbeing](../research-and-staff-wellbeing.md) for candidate facilities and links to personnel events. The same direction applies to the map, gallery and studio-board proposals; it does not change this demo's catalog or implement a full tree.

The user also proposed a publicity department, recording studio, orchestral scoring hall, a separate screenplay department, casting/recruitment and support services, with some facilities already built and upgradeable. These extend the visual catalog here. The Movies is a user-suggested reference for the feeling of an inhabited film-studio campus; this study does not claim to reproduce or audit its systems. The demo separates production, people/operations and research capabilities. Workforce hiring, orchestral staff and campaign publicity remain design topics rather than implemented effects.

## Preview rules

Start with $180,000, day 1, studio house, writers' bungalow, sound stage and editing house. Five plots are free. The catalog includes sound stage, prop workshop, technology lab, publicity office, recording studio, scoring stage, casting office, studio services and screening room. Each plot can hold one facility and one order; this preview has no demolition or relocation. Costs/days/upkeep are retained in [the model](studio-lot-model.js).

Local builders charge the listed cost/time. Specialists charge 25% more and divide time by 1.5, rounded up. Upgrades cost 65% of base construction before contractor adjustment and take 70% of base days before speed adjustment, rounded up. Only level 2 is supported. The existing facility remains operational during an upgrade; a newly built facility has no operational effect until completion. Listed benefits are design previews; no film calculation consumes them. Lab level 2 does not accelerate the single research sample.

Construction/research costs are charged on acceptance; unaffordable or duplicate orders are rejected. Operating upkeep accrues per day, using the active level, and bills every thirty elapsed preview days. Completed buildings begin accruing upkeep on the next day. Upgrade completion doubles that facility's listed upkeep. No film income is simulated; this sandbox can run into a negative budget after upkeep and then refuses unaffordable new orders. Bankruptcy is not implemented here.

Research requires a completed lab and prop workshop, costs $8,000 and lasts fourteen days. A second order is rejected while active or after discovery. The example card is not consumed or exported into the collection. Calendar time advances only through Advance one week; real-world waiting and the animation hook do not run the economy. Reset/reload clears all preview state.

## Verification and reuse

Serve `docs/design` and open `studio-lot.html`. The HTML, stylesheet, model and Canvas scene have no extra runtime dependencies. The source drawing retains every building as editable geometry rather than a flattened illustration.

- `node --test scripts/studio-lot.test.mjs` checks lifecycle, charging, upkeep, prerequisites, single discovery and invalid orders.
- `node scripts/verify-studio-lot.mjs` verifies browser interaction when Playwright is resolvable; alternatively set `PLAYWRIGHT_MODULE` to its ESM entry. `STUDIO_LOT_ORIGIN` defaults to the local server on port 4188.
- `window.render_game_to_text()` reports the visible planning state and logical canvas coordinates. `window.advanceTime()` redraws without advancing the explicit week-based calendar.
- The supplied develop-web-game client captures the map and state. Full-page browser captures cover the property inspector, time controls and research panel.
