# Connected studio: writing to film preparation

Date: 2026-09-09. Status: historical implementation; runtime board and writing-room presentation superseded on 2026-09-11.

The current navigation uses Production plan and the writing department wizard. See [retired screens and saved-draft compatibility](ui-design.md#retired-studio-board-and-writing-room-2026-09-11). Canonical projects, writing costs and persistence from this slice remain in use; the standalone HTML studies remain available.

The user approved connecting the studio board and screenplay workshop through a saved film project as the first step toward a complete playable loop. This delivery targets that first connection in the existing React/Hosty runtime. Existing standalone design comparisons remain intact. The later authored event chain, personnel wellbeing, research tree and construction integration are separate follow-on work, not silently implemented by this connection.

## Decisions and conflicts recorded before implementation

- The standalone workshop's attachment rules and experimental scoring conflict with the running V3 model. Use V3 catalogs, validation, optional act placement, writing duration, evaluation and personnel assignments in the connected workshop. Preserve the experimental HTML study for comparison. Do not migrate its hard-coded score or pretend it is equivalent to V3.
- The facility board represents existing runtime departments and pavilion capacity. It must not replace them with the smaller demo's independent budget, calendar or construction engine. Construction/research remain available as design comparisons, not new campaign actions here.
- Persist an uncommissioned writing-desk draft per campaign, separately from the canonical project. Commissioning creates the existing project in its script stage; completing writing continues that same project ID into preparation. A persisted submission reference prevents duplicate commissioning of the same draft.
- Accounting defect found during inspection: createScript records its writing cost in project spending but does not debit studio funds. This connection fixes the debit on acceptance and rejects unaffordable submissions; retries must not charge again. Existing saves are not retroactively charged. This is an explicit accounting behavior change, not a screenplay-score change.
- Reuse the existing personnel/scene preparation flow, stage decisions, production capacity indicators, completion events and financial views. No new random events or promises of guaranteed revenue are introduced.
- The transition to preparation previously reset accumulated project spending to the initial writing price. Preserve accumulated spending and use it as the preparation-stage baseline; prior stage expense records remain intact. Legacy records whose spending is below the recorded writing price retain that price as a minimum, without another debit to the studio balance. This corrects financial history loss when following the newly connected workflow.

## Presentation

Use the existing full-art building/story illustrations, ink-blue captions and neutral borders. A connected studio overview links the writing department to its illustrated desk and films to a persistent project page. The project shows writing progress, story cards, team requirements, scenes and pavilion status, with access to the existing preparation and detailed management screens. Unillustrated catalog entries use a typographic card rather than an unrelated image. All catalog definitions remain selectable.

An uncommissioned draft survives navigation, reload and campaign switching through Hosty app data. Draft changes and its commissioning reference are covered by existing revision-checked workspace saves, failure recovery and export. Old saves without the optional draft load unchanged. Inactive/offline campaigns remain paused; gameplay time is the existing shared clock. AI prose/posters remain deferred.

## TODO beyond this first slice

- Integrate the final building/research/wellbeing mechanics after their open rules are selected.
- Add the first authored branching production story and personnel effects.
- Broaden balance checks and content beyond the current catalogs; decide how the experimental workshop proposals evolve V3.
- Continue visual migration of preparation, production and release while preserving their existing actions.
- Resolved on 2026-09-10: preparation now has per-project saved drafts and a card-based team/scene board; see [the UI update](ui-design.md#saved-preparation-board-2026-09-10). Further production/release visual migration remains open.

## Entry points and verification

- Runtime `/studio`: actual department cards, capacity and current projects.
- Runtime `/workshop`: campaign draft, catalog-backed card selection, act modifiers, employed writer, duration/cost and commissioning validation.
- Runtime `/film/:projectId`: persistent story, stage progress, finances and preparation/departments.
- `npm run build`: passed. Existing bundle-size, Browserslist-age and Tailwind utility warnings remain.
- `npm test`: 56 passing tests, including canonical/idempotent commissioning, missing funds/cards, busy writers, backward-compatible draft schema and preserved preparation spending.
- `scripts/verify-browser.mjs`: existing campaign, editor, failure/conflict/export, Hosty launch-mode, department and desktop checks passed.
- `scripts/verify-connected-studio.mjs`: complete writing-to-preparation path passed using the real clock, with reload, modifier movement, save failure/retry, campaign isolation and widths 1200/1440/1920. Browser console had no page errors.
- The develop-web-game browser client captured the studio and workshop with `render_game_to_text`; screenshots were visually inspected. This slice is HTML/React over the existing runtime; the Canvas production plan is unchanged.

The current Hosty authentication and storage integration was exercised through existing local fixtures. A live Hosty installation/session was not run for this slice; the manifest and launch bridge were unchanged. AI generation and future construction/research/events are not implemented here.

Saved reference captures: [studio](design/connected-studio-board.png), [writing room](design/connected-writing-room.png), [prepared film](design/connected-film-project.png). Source artwork remains in `docs/design/assets/`; original studies remain unchanged.
