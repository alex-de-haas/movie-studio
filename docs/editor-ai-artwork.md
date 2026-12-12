# AI artwork generation in the card editor

## Period portraits and optional identity-preserving variants (2026-09-10)

A personnel card's default artwork depicts its subject during the authored appearance period; the on-card age may subsequently advance without changing the image. Real-person content remains undecided. The user separately floated several prepared illustrations of the same individual at different ages, and different collectible career editions. Neither is approved for implementation.

If age illustrations are adopted, preserve the same person's identity across accepted assets and store their depicted period separately. Such artwork must not itself create another employee, collectible unlock or stat change. If career editions are adopted, each edition can reference period-appropriate artwork and its own authored baseline, while sharing person identity. See [career-edition note](personnel-career-editions.md). The current expanded demo depicts independent faces; no transformation, generation or editor control is added by this note.


## Distinct identities and occupational surroundings (2026-09-10)

The user clarified the immediate art request: broaden the cast with distinct people, allowing occasional repeats in the prototype. Do not automatically replace a character with another face at an age threshold. The current demo uses fixed record-to-portrait assignments; a future editor should accept an individual character's chosen artwork as part of the authored definition.

For future generation, suggest surroundings from the personnel profession while preserving the shared illustration style and depicted era: writer's desk, manuscripts and typewriter for screenwriters; camera, lens and lighting equipment for cinematographers; rehearsal set and blocking plan for directors; dressing room or rehearsal space for actors; production office and planning materials for producers/managers; piano, score and recording room for composers; cutting bench and film reels for editors. Authors can adjust the prompt before generation. These visual cues imply neither new skills nor gameplay bonuses.

The [expanded demonstration portrait library](design/personnel-portraits.md#expanded-cast-2026-09-10) provides independent examples and exact prompts. Runtime AI generation and editor artwork selection remain deferred.

## Optional period-aware prompts (2026-09-10)

The user suggested optional reusable era presets that automatically supplement personnel-image prompts with suitable clothing, surroundings and professional equipment. Keep one shared artistic identity across early-cinema and contemporary cards. See [example presets and prompt composition](design/card-art-style.md#optional-era-presets-2026-09-10).

Proposed editor behavior: suggest a preset from the depicted period or relevant card/pack metadata, show its source, and let the administrator change, edit or disable it. Ambiguous careers need an editable depicted period; do not derive portrait era solely from birth date or the current campaign year. Record the resolved period/preset with generation provenance. Existing artwork and gameplay dates remain unchanged. Preset coverage, default enablement and exact metadata are TODOs; this is a nonmandatory future enhancement, with no generation or implementation in this pass.

## Quest content and assets (2026-09-10)

The [expanded quest editor direction](narrative-event-chains.md#events-quests-and-bundled-content-2026-09-10) includes its own NPC portraits, episode illustrations, granted personnel-card artwork and unique story-tag artwork. Administrators can prepare these through the same generate/upload → review → accept workflow, with shared style and participant references. Gameplay definitions, quest objectives and grant terms are authored separately from images. Accepted assets belong to the versioned quest/content bundle and must remain available when a granted character or screenplay outlives the quest. This adds documented authoring scope only; no Gateway calls, generated assets or editor implementation in this pass.

Date: 2026-09-09. Status: documented future feature; implementation explicitly deferred by the user. No generation button, editor role gate or Gateway integration implemented.

## Product direction

Additional confirmed authoring use case: [narrative event chains](narrative-event-chains.md) have per-episode situation/choice illustrations. Administrators generate or upload these while creating a chain, review them with the episode text and accept them before publication. Reuse the versioned visual style and participant appearance references to maintain continuity across branches. Accepted assets belong to durable authored content; gameplay selects prepared episodes without requiring a new AI image request. This extends the planned workflow only; the editor and Gateway capability remain unimplemented.

Separate later use case: [film poster generation](scriptwriting-evaluation-and-ai.md#film-titles-and-posters-2026-09-09) produces campaign project artifacts from the screenplay, rather than artwork for shared card definitions. It needs its own app-scoped gameplay image-generation contract and durable assets. This does not expand ordinary players' catalog-authoring permissions or operator access.

Separate later use case: [AI screenplay writing](scriptwriting-evaluation-and-ai.md) would be requested during ordinary gameplay. Its player/app authorization contract has not been established. It does not inherit this editor's administrator-only exception, and it does not expand ordinary players' access to card authoring or the operator assistant.

The user wants card authors to generate illustrations directly in the editor through Hosty's existing AI Gateway and connected assistants, rather than having to draw or source every image manually. Apply the same workflow to personnel and screenplay cards. Keep a reusable, versioned art-style instruction and allow author-specific subject descriptions. Generation creates artwork, not gameplay definitions or automatic card publication.

The concrete reusable input is [card-art-style.md](design/card-art-style.md), based on the saved examples. Provider choice belongs behind the Gateway; the game should not depend on a single assistant name or hold provider credentials in the browser.

## Confirmed authoring access and deferred implementation

The user clarified that all content editors are administrator-only: personnel (including directors, actors and screenwriters), screenplay tags, advanced tag definitions, and illustration creation. The initial Hosty role mapping is `host.admin`, consistent with the existing AI Gateway operator role. Generation is useful and should be added to Hosty if the current platform lacks it, but the user explicitly requested documentation only for now.

Ordinary players use available cards in gameplay; they do not gain catalog-authoring or card-art-generation access. This decision resolves the earlier concern about exposing the existing administrator-only Gateway to regular card authors: authors are administrators. It does not by itself implement editor authorization or establish an image-generation API.

Future role enforcement covers both navigation/routes and backend mutations. Include create/edit/delete/import/publish of card definitions, advanced JSON editing, artwork uploads/generation and style-profile changes. Do not treat a hidden editor link as authorization. Gameplay progression, hiring and assignment remain separate from catalog authoring.

Current MovieStudio authentication resolves workspace ownership but does not implement this editor-specific administrator restriction (`server/auth.mjs`, `server/server.mjs`). Its combined workspace snapshot contains both catalogs and campaign state; splitting or validating authoring changes must preserve ordinary gameplay saves and imports under a defined policy. This is a recorded requirement conflict, not an access-control change shipped by this document.

## What exists in the inspected Hosty checkout

Source repository: `github.com/alex-de-haas/docker-host`, inspected 2026-09-09. These are local source findings, not a live capability probe of the installed host.

- `docs/features/ai-gateway/feature.md` and `apps/ai-gateway/src/server.ts`: the Gateway exposes assistant sessions, messages, SSE events, settings and approval/question handling. Sessions run through Codex or Claude adapters and can receive enabled app MCP providers.
- `apps/ai-gateway/src/harness/adapter.ts`: the reported capabilities cover questions, app MCP, live reconfiguration, auto-allow and denial reasons. There is no dedicated image-generation capability or typed generated-image result in this inspected adapter contract.
- `apps/ai-gateway/src/auth.ts` and `server.ts`: the existing operator API requires a host administrator. Its existence does not grant ordinary MovieStudio users access to the operator assistant.
- `docs/features/ai-gateway/feature.md`: app MCP enablement permits the assistant to call that app; it does not permit the app to invoke the assistant. Shell's delegated-token handshake is restricted to the Gateway frame, not a generic mechanism for arbitrary apps to acquire an administrator token.
- `docs/features/assistant-attachments/feature.md`: assistant workspaces live under Hosty cache, are removed with sessions/retention, and are not backed up. That is not durable storage for accepted card artwork.
- Gateway settings support a global operator system prompt. MovieStudio's style belongs in a versioned app-owned profile included in its own jobs, not a rewrite of every assistant session's global instructions.

An assistant may gain image generation through a supported provider or tool, but its availability and binary result transport must be verified. The image tool used to create the current design examples in Codex desktop is not evidence that the Hosty Codex adapter exposes that same tool.

## Integration gaps recorded before implementation

1. **Administrator-only authoring and integration.** Reuse the existing administrator role for authors and Gateway calls; no general-player Gateway access is required. Still define the authenticated handoff from the MovieStudio editor and associate jobs with the requesting administrator/app. Do not assume MovieStudio can mint a Gateway token merely because it is installed.
2. **Chat completion versus artwork result.** A text reply or successful assistant turn is insufficient. Require a validated image artifact or an explicit unsupported/failed result. Do not infer success from a filename in a chat message.
3. **Transient workspace versus saved asset.** Copy accepted results into MovieStudio's Hosty app data before referencing them from a saved card. A Gateway cache path or expiring provider URL is not an artwork ID.
4. **Current definitions versus future media.** Existing personnel/tag definitions and workspace snapshots have no implemented image-asset model. Add a versioned schema migration and asset ownership/reference rules before connecting generation to saved cards.

## Proposed editor workflow

1. Open a personnel or screenplay card and use its Artwork section. Offer upload alongside Generate artwork.
2. Start from the card description, with an editable image brief. Show the selected style profile and its reference preview. Provider capabilities determine whether identity/style image inputs are available.
3. Generate one candidate by default. An explicit additional-variants control can request more. Show provider/limit information when the Gateway supplies it; do not invent a price estimate.
4. Show progress with pending/running/completed/failed/cancelled states and an actionable unavailable state. Closing the editor must not imply that an already-submitted job was cancelled.
5. Show candidate images inside a preview of the actual card, with crop/focal controls. Offer another variant and, when supported, revision of a chosen image.
6. Use artwork copies/adopts the selected candidate into the user's draft asset library. Save card commits the draft's artwork reference through the existing revision-aware save path. A generated candidate must never silently replace a saved image.

Keep the previous artwork until the new card revision is saved successfully. On a revision conflict, preserve the candidate and let the author reconcile the card draft. Reopening a job resumes its state rather than silently generating and charging for another request. Cancellation support must describe what the provider can actually stop.

## Proposed responsibility boundary

- **MovieStudio editor/backend:** authoring context, style profiles, job-to-card-draft association, candidate previews, cropping, validated asset import, ownership and saved card revisions.
- **Hosty AI Gateway:** capability discovery, provider/tool routing, administrator authorization and app/job attribution, job execution and result delivery, provider credentials, and supported usage/limit reporting.
- **Image-capable provider/tool:** image generation and supported editing/reference operations. A text-only assistant can help formulate a prompt but is not itself an image result.

Expose image generation as an explicit Gateway capability used by the administrator editor, retaining the existing operator access boundary. The transport and endpoint names are intentionally undecided: no speculative `/images/generate` route has been added to either repository.

## Proposed job and asset records

A generation job needs a stable job ID, caller app/user, draft/card reference and revision, a client request key for safe retries, style-profile ID/version, resolved prompt, supported output options and reference asset IDs, provider/model where reported, status, candidate artifact IDs and a structured failure reason. Provider usage and a seed are optional facts when returned, not guaranteed fields.

Store generated originals as binary assets in MovieStudio app data, with size/type/dimension validation and opaque asset IDs. Store thumbnails/crops separately and keep definitions/snapshots small; do not place base64 images into every campaign JSON save. Asset metadata records origin (generated/uploaded), generation job, style version, and the author-approved crop. Preserve the effective prompt so the author can revise it later.

Saved campaign and pack references must continue to resolve after the Gateway session expires or a card gets a new illustration. Retain images referenced by existing campaigns. Backup/restore and any self-contained content-pack/save export must include required assets; the current JSON-only export does not satisfy that future requirement. Define explicit cleanup for unselected candidates and unreferenced media without removing saved references.

## Remaining deliverables

- [ ] Establish and verify Gateway image-generation capability, provider configuration and typed image result delivery; include an unavailable-provider case.
- [ ] Enforce administrator-only content editing in MovieStudio routes and backend operations; preserve normal gameplay state writes.
- [ ] Establish the editor-to-Gateway administrator-authenticated handoff and job ownership without changing Gateway access for ordinary players.
- [ ] Implement versioned artwork assets, style profiles, migrations and backup/export behavior in MovieStudio app data.
- [ ] Add the shared Artwork section to personnel and tag editors with upload, generation, crop, candidate selection and draft save.
- [ ] Handle job progress, restart/reconnect, request deduplication, errors and cancellation without duplicate generations or lost candidates.
- [ ] Validate against the real Core-managed Hosty runtime: generate for both card families, persist/reload, retry a failed request, handle a save conflict, deny ordinary-player authoring/generation, verify administrator job attribution, and restore a backup with the Gateway session removed.

## Verification of this design pass

Reviewed the local Gateway API, adapter capability contract, authorization and cache lifecycle. Linked the reusable style profile and existing image examples. No provider request, credential change, Gateway settings change, runtime implementation or paid image generation was performed. Documentation links and whitespace are checked; application tests are not repeated for this documentation-only pass.

The scope above is a deferred backlog. It does not authorize immediate implementation in either repository.

Related: [UI design](ui-design.md), [Hosty app data](hosty-app-data-design.md), [cards and content packs](collectible-cards-and-content-packs.md), [saved examples](design/README.md).
