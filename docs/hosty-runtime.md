# Running Movie Studio in Hosty

Requires Node.js 24 or newer. Version 0.3.0 uses one Node service for the built React UI, Canvas desk, identity bridge and SQLite API.

## Local development

```sh
npm ci
npm run dev
```

Vite proxies `/api` and `/health` to the local API on port 4173. Override `STUDIO_API_PORT` for the development API. Standalone built execution:

```sh
npm run build
npm start
```

The server reads `PORT` or `HOSTY_PORT_HTTP`, and `HOST` defaults to `127.0.0.1`. Set `HOSTY_APP_DATA_DIR` to a dedicated directory for disposable tests. Local development without Hosty identity configuration uses one local workspace.

## Install from a manifest

Paste the [raw manifest URL](https://raw.githubusercontent.com/alex-de-haas/movie-studio/main/manifest.json) into the Hosty install dialog. Review the image, the web endpoint and the app-data mount. Choose **docker** for the prebuilt Linux x86-64 image. Start Movie Studio and open **Studio** through Hosty. No catalog subscription is required.

The **dev** profile builds from the public Git source with Node 24, a read-only source tree and separate dependency and build caches. Use it with a local Docker engine for development. It needs npm access on first start. The local development commands above still run outside Hosty.

In either Hosty profile Core mounts the app's persistent directory at `/app/data` and supplies `HOSTY_APP_DATA_DIR`. The app serves `/health` and the UI on container port 4173. The server requires Hosty credentials in both profiles. The browser uses the Hosty SDK overlay and PKCE. The server revalidates the signed-in user before each workspace read or write. A failed write stays pending until the player retries. The local, single-player database is never imported automatically.

Use Hosty app-data backups. Copying an open SQLite file alone may miss transactions in the WAL. To move a local campaign, export the save from the local game and import it under the intended Hosty account. Keep a backup of any existing campaigns first.

## Checks

```sh
npm run build
npm test
npm run test:server
```

The HTTP integration test binds an ephemeral loopback port. Browser checks require Playwright and Chromium. By default the browser script starts an ephemeral server with a fresh temporary database and removes it afterward. An explicit `STUDIO_TEST_ORIGIN` instead targets an already running disposable server; the test intentionally edits/adds campaigns:

```sh
node scripts/verify-browser.mjs
```

If Playwright is installed outside this repository, set `PLAYWRIGHT_MODULE` to its module path. `CHROMIUM_EXECUTABLE` optionally selects an installed browser. Screenshots go to ignored `output/browser/`.

The complete prototype feature checklist remains in [the inventory](hybrid-ui-feature-inventory.md). The production plan uses a Canvas stage board with an HTML project inspector. Departments and editors share its light-paper/ink-blue styling and keep their existing React workflows. Browser verification targets desktop widths 1200, 1440 and 1920; mobile work is excluded by the user.

## Connected writing-to-preparation workflow

Open `/studio` (Studio board in the in-game sidebar), enter `/workshop` through the writing-department card, compose story cards and commission a writer. The resulting `/film/:projectId` page uses the existing calendar, budget and project. After writing completes, Prepare this film opens the existing crew and scene-planning screen. See [delivery scope](connected-studio-first-slice.md).

The writing draft and submitted project reference belong to the active campaign and are saved through the existing application-data API. All original departments/editors and standalone design studies remain available. No Hosty manifest routes or Gateway capability are added by this slice.

```sh
node scripts/verify-connected-studio.mjs
```

This check always uses a disposable local database. It covers draft/act-card reload, failed-save recovery, campaign switching, a single paid commission, real calendar completion, crew/scene assignment and financial-history preservation in the same project. It accepts `PLAYWRIGHT_MODULE` when the browser library is outside the repository and writes screenshots under `output/connected-studio/`.

## Saved preparation board (2026-09-10)

Open a ready film and choose Prepare this film. The preparation department now shows crew/cast cards, illustrated location choices and a budget/capacity summary. Department management and hiring remain in the expandable section above it. Per-project drafts survive reload, leaving, another film and campaign switching. Start validates current availability/requirements, commits the same project and returns to its film page. No extra reservation or preparation fee is introduced. Source personnel without portraits use text cards.

The schema-1 snapshot accepts optional per-project `preparationDraft` and campaign `activePreparationProjectId`; old saves need no new fields. The existing atomic workspace save, retry and conflict protection cover these additions. Local preview remains on port 4190; original design studies on 4188 are unchanged.

`npm run build`, `npm test`, `scripts/verify-browser.mjs` and the extended `scripts/verify-connected-studio.mjs` cover this slice. The connected check additionally verifies draft reload, separate film/campaign drafts, location choice persistence and failure/retry before launch. Set `GAME_CLIENT_SCRIPT` to the develop-web-game client path to capture the prepared state with that client too; it opens a second window, so the test refreshes the original window's revision before continuing. Current Hosty launch/authentication fixtures are tested locally; live Hosty installation and AI artwork generation are not part of this slice.


## Keep the save server and interface in sync

`npm run build` replaces frontend assets but does not restart an already running `npm start` server. After changing save schemas/server code, restart Movie Studio through the local Hosty lifecycle (`hosty apps restart com.haas.movie-studio`) and reload its open tabs. The save-contract handshake now blocks incompatible versions instead of accepting potentially lossy writes. An old tab is rejected until reloaded. Database schema validation also rejects saves that would lose fields.

## Theme-specific app icons (0.2.1 history)

The manifest declares `catalogMetadata.iconLight` and `iconDark` as
`public/icon-light.svg` and `public/icon-dark.svg`. They retain the existing clapperboard geometry
with light-paper/dark-ink palettes. `icon` references the unchanged `public/favicon.svg` for older
clients and image-load fallback; the existing named `ui.icon` also remains available. The app
version is 0.2.1. No game logic, runtime profile or ordinary Hosty installation is changed.

Artwork verification on 2026-10-27: `npm test` passes 237 tests and `npm run build` preserves all three declared SVGs in the distribution; the existing large-bundle warning remains. SVG structure, geometry, base-file preservation and manifest paths pass. No runtime activation or publication is performed.
