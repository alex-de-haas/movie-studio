# Future economy and studio specialization — idea backlog

Date: 2026-09-15. Status: user-proposed ideas for later exploration, not an implementation specification or approved balance model.

Related: [game design](game-design.md), [screenwriting mechanics](scriptwriting-tag-mechanics.md), [research and wellbeing](research-and-staff-wellbeing.md), [personnel development](personnel-campaign-development.md), [personnel discovery](personnel-discovery-and-collection.md).

## Product direction

Think of the game as an economic strategy with collectible-card elements. Plausible industry behavior should support understandable decisions within that format; exhaustive realism is not the goal. Competitor studios should be economic participants, not merely background names. A player could build a successful specialist business without operating every stage of film production.

These ideas are deliberately broad. Explore which combinations create useful tradeoffs, which overlap and which produce exploits before committing to them. No new screens, examples, simulation, prices or runtime changes are requested by this backlog entry.

## External services and renting spare capacity

- Maintain identifiable external sound-recording and music facilities with different quality and basic capabilities. The player can buy their services for a film when an internal facility is absent or unsuitable.
- Allow the player's own facilities to sell equivalent services to other studios. A service contract can reserve both facility capacity and a particular eligible specialist, rather than renting an abstract building with unlimited throughput.
- Example: a developed recording facility has four sound specialists and capacity for four simultaneous jobs. Dedicate one staffed work slot to external contracts while the other three serve internal projects. This is an illustrative allocation, not an approved four-slot building rule.
- A specialist assigned to external work could repeatedly accept suitable orders, analogous to continuous screenwriting. Customer demand still determines whether work exists; enabling the mode must not itself create guaranteed income.
- Apply the idea where appropriate to composition/music recording, sound work and potentially other facilities. Idle shooting stages could be rented to other studios. Bare-space rental and a staffed production service are different possible offers.
- Internal and external work compete for the same time and resources. An outside commitment must not imply the employee or stage is simultaneously free for the player's film.

TODO: define booking windows, pricing, customer selection, quality requirements, delivery, pauses/cancellation, overruns and priority between existing contracts and internal plans. Decide whether recurring external work reserves a worker continuously or only when an order is accepted. Not every building necessarily needs a rentable service.

## A demand-driven screenplay market

Replace the idea of selling every screenplay immediately with listing it for actual potential buyers. Other studios buy only when they want a suitable screenplay and can use it. For example, a rival may have an available director and production capacity while its own writers have not finished an appropriate story.

Supply should come from identifiable sources: player studios, rival studios and independent writers. Unemployed writers may continue writing independently and place their work on the market. This gives market scripts an author and explains supply without an anonymous unlimited generator. Both the player and rival studios can buy these scripts. Discovering an excellent independent author's work could also motivate trying to hire that writer; purchasing their screenplay does not automatically employ them.

Listing is not a guaranteed transaction. A script may wait a long time, receive no suitable offer or never sell. The user suggested that many scripts might ultimately be discarded, but no fixed failure share is agreed. Buyer needs, limited demand and uncertainty should matter alongside quality. Exact preferences, prices, budgets, offer frequency and negotiation rules remain open.

Continuous writing itself can remain useful. The concern is the combination of fast output, low recurring costs and guaranteed instant sales to an unlimited buyer. Revisit writing time for substantial, polished and expensive scripts, rather than assuming several valuable scripts per writer per month is the desired pace. Do not silently apply a new duration formula before balancing it against salaries, development and demand.

## Unsold scripts, analysis and inspiration

Possible choices for old unsold work include retaining it, withdrawing it from sale, discarding it, or assigning a writer to analyze and rework its ideas. The proposed analysis consumes staff time and could consume the screenplay itself. It has a chance of producing inspiration or unlocking a new story tag; a useful reward is not guaranteed.

TODO: decide whether destruction is mandatory, what qualifies as an eligible old script, how long analysis takes, what inspiration means, and how rewards interact with research and the existing tag collection. Check repeated analysis, cheap purchased scripts and deliberate low-quality output for reward-farming loops. This is an exploratory alternative to throwing away work, not an approved tag-acquisition mechanic.

## Viable specialist businesses

| Specialization | Possible business | Investment and uncertainty |
| --- | --- | --- |
| Writing | Develop strong writers and sell high-quality screenplays | Fund salaries, management, facilities, relevant research and tag access through periods with little or no sales |
| Sound or music | Fulfill external recording, mixing or composition orders | Build quality and skilled teams while balancing external reservations against internal demand |
| Production facilities | Rent temporarily idle shooting stages | Pay for capacity and upkeep despite vacant periods |
| Exhibition and distribution | Own cinemas and earn from exhibition arrangements or rentals | Acquire venues and attract films/audiences; the exact revenue model is undecided |
| Later-era distribution | Develop a streaming/subscription service, with Netflix or HBO as broad user reference points | A future-era business direction, not a literal requirement to reproduce either company |
| R&D | Potentially license or sell selected technologies | Tentative: trading every technology may weaken research progression or be uninteresting |

A writing-focused company might need only the writing operation and research support relevant to it, rather than a full film-production chain. Other focused businesses could follow a similar pattern. The desired balance does not forbid a highly developed specialist from becoming very profitable: reaching that point should require sustained investment and finding demand. A successful screenplay may sell for substantially more than its allocated writer, manager and department costs, while failed work and idle capacity still count toward business profitability.

## Relationships, competition and optional intrigue

- Explore relationships with rival studio heads as well as employees across the long campaign period.
- Past treatment of an employee could affect willingness to return, accept a role or negotiate compensation. A damaged relationship might lead to refusal or a higher requested rate; the exact model is undecided.
- An optional Administration capability could cover security or intelligence. The user floated sending operatives to rival studios for technology theft or sabotage. The department name, staffing and actions are unchosen; this is a speculative game-system idea, not approved scope.
- Technology licensing/trade, theft and protection would need to be considered together with research value, relations and era progression. No universal technology market or espionage subsystem is implied.

## Conflicts and current implementation boundaries

1. **Guaranteed screenplay sale:** the current `sellScript` action removes a ready/purchased screenplay and immediately credits `scriptSalePrice`, with no buyer matching. A demand-driven market would replace that behavior. Completion reports and continuous-writing continuation also need an explicit distinction between listing a script and resolving a sale. Existing runtime behavior is unchanged by this note.
2. **Writing pace:** the current documented duration was rebalanced on 2026-09-13 and already depends on complexity, card count and writer level. The user's throughput concern is a request to revisit its economic results, not evidence that this formula has been reverted or that a replacement duration is settled.
3. **Ownership and provenance:** buying, listing, withdrawing, using and analyzing the same screenplay must be reconciled before implementation. Preserve a real author/seller and resolve who owns which rights; do not infer a licensing model from the word sale.
4. **Staff and facility allocation:** external contracts must respect existing employee work exclusivity, building capacity and planned internal film work. This idea does not restore separate building managers or change the department staffing model.
5. **Tag progression:** consuming scripts for possible discoveries adds a proposed acquisition route. It needs reconciliation with research, writing discoveries and persistent collection rules before becoming available.
6. **Campaign scope:** independent authors, active rival purchasing, venue ownership, streaming businesses and intrigue extend the current simulation. Record them as future options, not working features or additional required departments.

## TODO before selecting an implementation slice

- Decide which services and specialist-only starts are worth supporting first, and which support departments are actually required.
- Define screenplay buyer budgets, demand, preferences, listing duration, pricing and rights transfer. Decide whether purchased scripts can be resold and how to prevent instant buy/sell arbitrage.
- Specify how independent writing coexists with labor-market appearance, hiring and person identity without duplicating a person or their work.
- Measure output and profit over meaningful campaign periods, including salaries, manager costs, upkeep, facility/research investment and unsold stock. Compare novice and developed writers, weak and strong demand, and specialist versus integrated studios.
- Test for guaranteed-money and discovery-farming loops while preserving the possibility of earning well from skilled specialization.
- Decide which relationship and technology interactions improve the core economic decisions, and defer intrigue if its complexity exceeds its value.

No exact rates, script success probability, minimum writing period, analysis reward or priority ordering is approved here.
