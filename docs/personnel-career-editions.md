# Personnel appearance periods, portraits and career editions

Date: 2026-09-10. Status: appearance/portrait clarification recorded; alternate artwork and career editions are optional ideas, not approved mechanics. Documentation only.

Related: [discovery and known contacts](personnel-discovery-and-collection.md), [campaign development](personnel-campaign-development.md), [content packs](collectible-cards-and-content-packs.md), [UI](ui-design.md#personnel-periods-and-career-editions-2026-09-10).

## Confirmed clarification

- Personnel cards are authored in advance. They may eventually depict fictional or real people; using real people remains undecided.
- Each card has an authored appearance period, associated approximately with the person's age at that stage of life. Discovery does not remove the period restriction: both undiscovered personnel and previously discovered known contacts can enter the hiring pool only during the applicable window.
- The portrait depicts the person in that authored period. After encountering and hiring the person, the displayed age continues to follow game time. The default portrait remains unchanged; it is not regenerated or replaced on birthdays.
- Existing discovery, notification and separate hiring rules still apply. Known contacts bypass the random first-appearance check only within their applicable window. Collection history remains visible outside that window and is not itself a hiring offer.

The window governs appearance/access, not the person's entire lifetime. Its end does not establish automatic dismissal, death, retirement or removal from an ongoing production. Existing notes distinguish these lifecycle questions from market entry; exact expiry/re-entry behavior still needs a decision.

## Optional ideas from the user

**Prepared age illustrations:** one character/card could have several images authored ahead of time for different ages. This would be an optional presentation feature. Image selection need not create a new collectible, change rarity or update stats. Preserving the same person's recognizable identity and deciding whether/when the image changes remain open.

**Career editions:** one person could have separate collectible cards depicting different career periods, such as an early career, a highly successful period or later genre/B-movie work. Editions might differ in portrait, appearance window, initial level, reputation-related values, characteristics and rarity. The user has not selected a rarity ordering or a gameplay rule; a peak edition is not automatically legendary, and later work is not inherently a worse card.

The user explicitly raised the problem of two versions becoming two simultaneous actors/directors in the roster. No duplicate-person mechanic is approved.

## Recommended model: multiple editions, one campaign person

This section is a proposal for discussion, not additional confirmed scope.

| Identity | Purpose |
| --- | --- |
| `personId` | The same individual across periods, cards and packs |
| `cardEditionId` | An authored collectible career version, with its own period, baseline and artwork |
| Campaign person | One continuing record per campaign and `personId`: experience, effects, employment, contracts and credits |
| Artwork variant | An optional prepared image of that same identity; no implied collectible or stat change |

Keep a consistent birth date for the shared person identity. A different edition or depicted portrait age must not reset the employee's chronological age.

Initialize a person's campaign baseline from the eligible edition selected when they first enter that campaign's personnel lifecycle. Pin that source edition/version. Dismissal, rehiring or discovering another edition should not create a second person, reset progress, remove harmful effects, replace a contract or duplicate assignments. A person already working at the studio should not appear as another hireable copy under a different edition.

Recommend collecting editions separately while grouping them under one person. A discovered early-career edition should not automatically unlock the peak edition, bypass its period or grant every later version. How qualifying edition discovery occurs when the person already exists in the campaign is deliberately unresolved: the current first-market-appearance rule cannot simply offer the player's own actor as a duplicate. An alternative discovery event would require explicit design and approval.

An edition's authored baseline describes a possible starting point, not a scheduled overwrite of a running campaign. If the player hires someone early and develops them differently, reaching the historical date of a peak or downturn should not automatically raise or lower their stats. Campaign work, progression and authored events remain the sources of changes. Collecting a better edition must not become a free stat replacement, salary reset or way to remove negative effects.

Illustrative fictional example: Arthur Vale has **Breakthrough (1930–1938)**, **Leading years (1945–1952)** and **Genre veteran (1960–1968)** editions. A campaign first meeting him in 1948 could initialize from the eligible leading-years baseline. A campaign that already employed him in 1934 retains its one evolving Arthur in 1948. Which other editions that campaign can discover, and how, is still an open question. These dates, names and labels are examples, not content or balance commitments.

## Conflicts and boundaries before implementation

1. Current runtime employee records and saved demonstration portraits have no shared-person/edition split or period-gated discovery. The new idea requires a versioned content and save model; it must not be implemented by adding unrelated duplicate employee records.
2. The approved authored annual probability and known-contact guarantee are currently described per character/card in a single-edition model. Moving them to editions is a new decision. Overlapping editions must not silently multiply discovery chances, dilute an authored chance, or let one unlocked edition guarantee every other one.
3. A new edition must not overwrite existing campaign progression or bypass the baseline/instance boundary. Edition rarity remains separate from earned Star/popularity status and skill level.
4. Quest grants already leave career-window exceptions open. This clarification approves no exception; a quest must not silently bypass the window or clone someone already in the campaign.
5. Optional authored age illustrations extend the fixed-portrait default; they do not enable the previously rejected automatic substitution of unrelated demo faces. No image or runtime change is included here.

## TODO before choosing this feature

- [ ] Decide whether career editions are desirable at all, and separately whether optional age illustrations are useful.
- [ ] Choose collection/discovery granularity and known-contact guarantees for individual editions; define discovery when the person is already on or off the roster.
- [ ] Resolve overlapping windows and multiple eligible editions without duplicate employees or unintended extra rolls. Define which baseline wins before first introduction and whether there is any player choice.
- [ ] Define exact window endpoints, expiry of an unaccepted offer, rehiring after the window, and any explicitly authored quest exception. Retirement and death remain separate potential systems.
- [ ] Specify whether an edition can ever affect an existing person's gameplay. Default recommendation: no automatic stat overwrite or reset.
- [ ] If age illustrations are adopted, define authored identity-preserving assets, selection rules and depicted-period metadata separately from collection editions.
- [ ] Define stable identity across packs, duplicate-definition validation, migration, pinned versions and retention of historical artwork/credits in Hosty app data.
- [ ] Decide fictional versus real-person content later; no real-person roster is committed by this note.
