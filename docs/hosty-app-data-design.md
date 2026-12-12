# Hosty app data and campaign saves

## Dashboard, roster and building catalog (2026-09-10)

The shared HUD is a view over existing campaign `topBar`, departments, personnel, projects and scene plans. Its employee metric and read-only roster use `studioId = player`. UI-only menu, catalog-plan selection and resource inspector state do not create new saved entities. Time, budget and workforce continue through the existing campaign snapshot and persistence gates.

Building cards currently derive from department records and aggregate stage count; the construction catalog is a non-mutating preview. Before implementing purchases, define persistent building-instance IDs, ownership, queued/completed construction, cost/upkeep, uniqueness, repeatability and research prerequisites. Integrate payment and construction state atomically and migrate existing starter departments/stage IDs without invalidating saved scene assignments. No save-schema version change or new Hosty capability is introduced by this dashboard delivery.


## Saved scene location choices (2026-09-10)

Scene plans in preparation drafts and canonical projects now retain ordered scene entries with optional `locationCardId`: absent for legacy type-only plans, null for explicit empty slots, a nonempty string for a named stage or outdoor card. Schema 1 validates this additive field and accepts old snapshots. Save order and choices with the existing campaign snapshot, autosave/retry and export mechanism.

Forecast dates and competing-stage allocations are derived from saved project state, date and shared simulation progress rates. They are not a separately persisted reservation ledger. Saved drafts now contribute provisional commitments to other films' planning checks; they still do not reserve personnel or alter employment. Actor attendance, authoritative building-instance bookings, original/actual schedule history and atomic event-driven rescheduling need a future schema design. See [compatibility and limits](scene-location-planning.md).

## Possible person and career-edition identities (2026-09-10)

The [optional career-edition proposal](personnel-career-editions.md) would separate stable person identity, authored collectible edition, campaign person and optional artwork variant. Recommended uniqueness is one person per campaign across market, employment, quest grants and film assignments. Pin the edition used for the baseline and retain runtime progress and history when other editions are encountered.

Collection granularity, edition discovery for an already-known person, overlapping periods, cross-pack identities and migration are unresolved. Do not add edition-specific random rolls or award every edition from one discovery by inference. Age artwork is presentation data, not a second person or automatic progression. Existing Hosty workspace/schema and collection proposals remain unchanged in this documentation update.


## Proposed quest grants and bundled content (2026-09-10)

The [quest direction](narrative-event-chains.md#events-quests-and-bundled-content-2026-09-10) adds objective progress, bound film/person IDs, accepted terms, supplied screenplay instances and milestone grants to future occurrence state. Keep presentation assets separate from gameplay definitions and retain their pinned versions/dependencies. Record the source occurrence/milestone for granted people, tags and scripts, plus discovery provenance and applied reward identities. Store any future authored screenplay-quality adjustment with that screenplay, not as a mutation of shared tag definitions.

Recommended grant handling updates campaign state and the future collection ledger consistently and idempotently. Reloads, retry, duplicate discovery and pack updates must not produce cloned actors, repeated screenplay projects, repeated bonuses or notifications. Retain assets required by granted content after quest completion/removal. Cross-campaign access for quest-exclusive people/tags, temporary personnel lifecycle and migration are TODOs. Current schema-1 workspace retry handling does not implement these quest/collection guarantees; this is documentation only.

## Connected writing desk (2026-09-09)

The [connected first slice](connected-studio-first-slice.md) adds optional `ui.writingDesk` to each campaign snapshot: draft ID, title/genre, required story IDs, optional cards by act, selected writer and accepted project reference. Commissioning records its project and submission reference in one store update, covered by the existing atomic revision-checked workspace save. Repeated submission returns the same project without another charge. New campaigns and reset start without this draft; entering the writing room initializes their own composition. The library does not publish drafts.

The additive field is validated in schema version 1. Older snapshots without it remain accepted. Drafts use the same debounce, retry, conflict, export and owner isolation as other campaign data. Accepted crew/scenes remain in the canonical project. Since the saved-preparation slice (2026-09-10), each project can also retain an optional `preparationDraft` with crew IDs, actor-by-role bindings and scene locations. `activePreparationProjectId` restores the active preparation in its campaign. Start revalidates and commits these choices to the same project, clears its draft and retains accumulated spending. Leaving closes the active preparation without discarding its project draft. Older snapshots without either optional field remain accepted in schema version 1. Drafts do not reserve people or change employment. The later scene-card forecast includes their provisional stage choices when checking other films.

## Proposed research tree and wellbeing state (2026-09-09)

The [research/wellbeing direction](research-and-staff-wellbeing.md) requires versioned topic/plan definitions and campaign-local research progress, completion, unlocked construction plans, operating facilities and personnel support assignments/effects. Keep these distinct from permanent personnel discovery. Cross-campaign research/plan ownership is undecided. Inactive campaigns remain paused, and repeated completion/save requests must not grant unlocks or apply support effects twice. This is a future state/migration requirement; the existing workspace schema does not implement these systems.

## Proposed narrative chain state and assets (2026-09-09)

[Narrative event chains](narrative-event-chains.md) separate authored definitions/accepted illustrations from campaign occurrences. A future occurrence records the pinned definition version, bound participants, current node, pending decision, scheduled continuation, resolved random outcomes, choices and applied-effect identities. Resolve a choice and consequences atomically with revision validation so reloads and duplicate requests cannot reroll or double-apply them. Existing workspace retry handling alone does not implement this event model.

Keep accepted illustrations in durable Hosty app data and include referenced assets in backup/export design. Retain the content needed by in-progress chains across author edits or pack removal, or provide an explicit migration. Shared collection discovery must not carry occurrence progress or acquired effects into another campaign. Inactive campaigns remain paused. These are proposed schema/asset requirements; the current version-1 JSON workspace does not yet implement chain records or this artwork lifecycle.

## Proposed film poster assets (2026-09-09)

The proposed [titles and posters](scriptwriting-evaluation-and-ai.md#film-titles-and-posters-2026-09-09) belong to the campaign project. Link each poster job/asset to its frozen screenplay revision and derived brief, retaining provenance and accepted output. Store the chosen title separately from illustration data so renaming can update typography. Do not invent cast references before casting.

Poster binaries belong in durable MovieStudio Hosty app data, not Gateway cache or expiring URLs. Include referenced originals in backup/export design and retain accepted assets with archived films. Reload/retry must not duplicate accepted assets or reroll gameplay. Keep prior artwork until replacement succeeds and identify outdated posters after a screenplay rewrite. Limits, retention, variants and migration from the current JSON-only model remain open; no schema or storage implementation is added here.

## Proposed screenplay evaluation and generated text (2026-09-09)

The [evaluation discussion](scriptwriting-evaluation-and-ai.md) proposes frozen card/placement/writer context, versioned evaluation and optional generated screenplay artifacts retained with the campaign project. Jobs need stable identities, status and accepted outputs; retries must not reroll mechanical results. Accepted text must outlive Gateway sessions and be included in archive/export policy. The current JSON workspace is bounded, so long text and multiple drafts need explicit artifact/size/versioning decisions. This is a future schema requirement, not implemented storage.

## Next state boundary: personnel development (2026-09-09)

The user's earned Star/popularity status belongs to the campaign person, independently of the definition's collectible rarity. Future saves must preserve acquired popularity/status and its history with other campaign effects; do not publish it as a rarity or carry earned status into a new campaign through the collection. Exact popularity fields and effect rules remain open; see [personnel development](personnel-campaign-development.md).

The user confirmed separate authored personnel baselines and mutable campaign instances; see [personnel development](personnel-campaign-development.md). Definitions contain initial values; campaigns own current XP/level, compensation, acquired effects and personnel-event history. Collection records retain discovery, not developed employee stats. New campaigns initialize from the selected definition/version; saves continue their own state.

This conflicts with the current publication behavior described below: resetting XP alone cannot restore a baseline. Separate definition and instance data through an explicit schema migration, preserving legacy campaign progress. Original baselines may not be recoverable from current saves alone. Proposed effect/event records require stable identities and idempotent choice application in Hosty app data. No schema or runtime change is made here.

Date: 2026-09-09. Status: implemented in the first hybrid delivery, app version 0.2.0.

Related: [feature inventory](hybrid-ui-feature-inventory.md), [screen map](hybrid-ui-screen-map.md), [game design](game-design.md), [local operation](hosty-runtime.md).

## Storage and ownership

The Node 24 application server owns `movie-studio.sqlite` under `HOSTY_APP_DATA_DIR`. The Hosty manifest enables persistent app data and backup/log capabilities. SQLite uses WAL and synchronous FULL; the database and its sidecars stay together in app data. Shutdown checkpoints the WAL. Direct local development defaults to `.data/`, excluded from Git.

Hosty launch codes are exchanged through Core and revalidated against the installed app ID. The server stores the opaque app token in an HttpOnly cookie and revalidates identity before data access. The Core-returned user ID selects the workspace; no client-supplied owner is accepted. Missing/revoked identity returns 401, denied or foreign-app identity returns 403, and Core unavailability returns 503 without deleting the cookie. Local development without Hosty identity configuration has one `local` workspace and binds to loopback by default.

The workspace is a single atomic JSON document with a schema version and revision. It contains a library for new campaigns and up to 50 independent campaign snapshots. The API is `GET /api/workspace` and revision-checked `PUT /api/workspace`. JSON writes require the application request header; cross-site writes are refused. Request bodies are capped at 16 MB.

## Snapshot contents and catalog scope

A snapshot includes the complete studio UI model: projects and archive, staff and managers, assignments, dates, finances, release schedules and results, pavilion, pending decisions and department selection. It also includes the employee market, tag definitions, tag-scene templates, remembered simulation speed and partial-day progress.

The editor changes the **active campaign's** employee and tag catalogs. Employee edits update the corresponding hired personnel; progression/hiring/dismissal update their market records. Existing IDs remain stable when editing employees. Advanced tag fields absent from the basic form are preserved. Editing metadata does not automatically reassign a person's existing job when their role label changes.

“Use these cards for new campaigns” explicitly copies current definitions into the workspace library, restoring seed employment and resetting experience. Other campaigns keep their snapshots. New campaigns use the library and the prototype's seeded opening projects. Resetting a campaign restarts the simulation with its current card/tag definitions; resetting tag defaults is a separate action. Runtime levels and edited levels currently share the same field, so publishing/resetting keeps the current level.

## Save and load behavior

State changes and catalog edits schedule a serialized save within 750 ms. New changes arriving during a write are included in a following write. The UI only reports Saved after server acknowledgement. Each request has a mutation ID so a retry after a lost response cannot apply the same revision twice. Stale revisions return 409; the UI stops simulation and offers export of unsaved changes before reloading. It never silently overwrites a newer window.

Failed writes retain the in-memory snapshot and pause the clock until a successful retry. Pending writes trigger the browser's unload warning. Abruptly terminating the browser can lose the short interval after the last acknowledged save; unload is not treated as a reliable commit mechanism.

Opening, resetting or switching a campaign restores it paused, with its remembered speed and pending decision queue. Hidden tabs, closed apps and inactive campaigns do not advance. The clock lives outside route content. Switching campaigns saves the outgoing snapshot before replacing it, and remounts transient project/editor dialogs against the selected campaign. Modal visibility and unfinished form drafts are intentionally transient; only applied edits are saved.

## Import, export and compatibility

Export writes the complete workspace, including currently unsaved changes, as JSON. Import validates schema version 1 and adds campaigns with new IDs; it never replaces existing campaigns or the current library. Unsupported versions are rejected instead of guessed. Future data-version changes require an explicit migration.

The optional legacy import reads these two keys on the **same browser origin**:

- `movie_studio_script_tag_catalog_v1`
- `movie_studio_script_tag_scene_template_catalog_v1`

Import is explicit and leaves those source keys untouched. Normal operation no longer writes catalogs into localStorage. A different origin cannot read the prototype's old localStorage; transfer the exported tag JSON through the advanced editor. There was no old durable employee/campaign save to recover after a lost browser session. Cross-origin legacy scene-template transfer needs a dedicated import UI in a later delivery.

## Verification and remaining acceptance work

Automated coverage includes snapshot round-trip, database reopen, owner isolation, stale revisions, idempotent retry, invalid saves, real HTTP writes, identity outcomes, employee synchronization, and paused/blocked clock behavior. The browser workflow exercises applied employee/tag edits, reloads, campaign isolation, library publication, reset, save failures/retry, two-window conflicts and recovery export. A real Hosty launch, authenticated reload, backup creation and exact workspace comparison before/after a managed restart have also passed.

The original acceptance groups HS-01–HS-07 remain the migration checklist: durable catalogs, complete restoration, lifecycle/failures, independent campaigns, catalog scope, no lost updates, and legacy import. Full end-to-end replays at every production/release gate, forced process termination during a write, backup restoration, and cross-origin legacy migration are not yet comprehensively verified. Docker publishing/runtime switching is outside this delivery; the installed Hosty profile is `dev`.

## Future collectible-card extension (design only)

The new [collectible-card direction](collectible-cards-and-content-packs.md) proposes separate pack definitions, user collection entries and campaign instances. Grade is distinct from employee level and trait strength. The user has since proposed keeping encountered personnel across new campaigns; [discovery design](personnel-discovery-and-collection.md) refines that loop. First-appearance discovery and known-contact access in eligible later campaigns are now approved, including a new-card notification. Simultaneous-campaign behavior, duplicate/edition identity, asset retention and pack distribution remain open decisions. The current workspace schema is unchanged; introducing these concepts requires an explicit migration that preserves existing campaign snapshots and user-authored content. Hosty Marketplace data-extension support has not been established by this proposal.

## Future artwork and administrator authoring (design only)

All personnel and screenplay-card editors are planned as administrator-only, including artwork generation and style-profile editing. Current owner-scoped authentication does not yet enforce that authoring role. Catalog and gameplay writes share a workspace document; future backend validation must separate authored definitions from legal gameplay changes without blocking ordinary players' saves.

The [AI artwork design](editor-ai-artwork.md) proposes durable binary image assets under MovieStudio app data, opaque references in card definitions, versioned style profiles and generation provenance. Accepted images must outlive Gateway cache/session cleanup. Keep originals and crop metadata, retain assets referenced by older campaigns, and include required media in backups and future portable exports. Current JSON-only export does not yet package images. All of this remains documentation only at the user's request.

## Future player discovery ledger (design only)

The [personnel discovery proposal](personnel-discovery-and-collection.md) separates installed content, campaign market offers, a private per-user discovery ledger and campaign employment. It recommends recording first encounter/campaign/date and stable character/edition provenance, merging concurrent discoveries rather than replacing the ledger from a stale campaign. Offer state and discovery must be persisted consistently and idempotently. Campaign reset or restoring an older campaign should not silently erase later collection progress under this proposed model.

Market random state, appearance windows and a campaign's known-contact baseline require explicit new schema fields. Birth date is not a substitute for career availability. Existing market encounters were not logged, so migration must use an agreed evidence-based policy rather than fabricate history. Backups/exports need the ledger plus referenced content/assets when implemented. Current storage and save behavior are unchanged.

The approved discovery notification requires an event identity and unread/delivered state associated with the durable discovery. Save retries and market reappearances must not create duplicate unlocks or new notification records. The exact presentation and delivery bookkeeping remain to be implemented.

The personnel-discovery contract now specifies an author-defined annual probability per character. Campaign definition snapshots must retain that probability and its appearance period; simulation state must retain the chosen schedule/outcomes or random progression so reloads cannot produce extra chances. Known characters bypass rolls at period entry. No new probability fields or scheduling state have been added to the current schema.


## Delete inactive campaigns (2026-09-11)

Deletion removes one campaign by ID through the existing revision-checked workspace save. The persistence function rejects the active campaign both before and after flushing outstanding writes. It preserves the active ID, current studio state, other campaigns and shared library. It does not restore a snapshot or increment the campaign generation. A missing target after a completed retry is a no-op. Save failures use the existing pending-write retry and conflict handling; success is reported only after the workspace write completes. No workspace schema change or new server endpoint is needed.

The UI requires confirmation and exposes deletion only for inactive campaigns. This removes saved campaign progress, not library definitions or external assets. See [campaign controls](ui-design.md#campaign-deletion-and-compact-creation-form-2026-09-11).


## Sandbox ownership recovery and save contract (2026-09-11)

A long-running pre-sandbox server could strip the optional department `built` field while validating a newer client's workspace. Reload then interpreted missing flags as legacy owned departments, despite retaining the correct campaign ID, sandbox scenario, balance and zero stage capacity. A successful HTTP response alone did not guarantee a lossless save.

Client and server now require matching `saveContract` values (currently 2). GET workspace advertises the contract and the client checks it before restoring or autosaving; PUT workspace includes it and the server rejects mismatches. Restart the Hosty service after server/schema updates and reload old tabs. The database additionally compares validated data against the submitted workspace and rejects transformations that would silently discard fields. Revision checks and retry IDs remain unchanged.

On load/import, a migration fills only missing ownership flags: false for sandbox, true for developer/legacy starts. Explicit true/false values, campaign IDs, active selection, finances, employees, stage capacity and projects remain intact. This is a repair for the earlier preview-only sandbox period, before construction existed. The repaired workspace is saved through the ordinary revision-checked path. It does not reset or recreate a campaign.


## Construction ownership (2026-09-11)

Save contract 3 adds the optional, duplicate-free `ui.ownedAuxiliaryBuildings` list for props, research, recording, music and wellbeing. Missing lists mean none owned; core department ownership remains in `built`. Both are campaign snapshot data and use ordinary autosave, export/import and reset behavior. Construction does not alter the shared library or other campaigns. Hosty must restart with the updated schema and tabs must reload for contract 3.


## Persisted construction orders (2026-09-11)

Save contract 4 adds optional `ui.buildingConstruction` entries with unique building IDs, positive integer `daysRemaining`/`totalDays`, and remaining <= total validation. Missing lists mean no active construction. Starting construction reserves a type without granting ownership; the simulation-day transaction removes completed orders and grants their department/auxiliary ownership together. Reload preserves the countdown, and existing completed ownership requires no migration.
