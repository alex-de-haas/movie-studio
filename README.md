# Movie Studio

A desktop-browser prototype for running a film studio. Start a campaign, staff departments, commission a screenplay and take a project through production and release. Campaigns and card catalogs are saved in SQLite.

## Install on Hosty

Use **Install from URL** in Hosty with [manifest.json](https://raw.githubusercontent.com/alex-de-haas/movie-studio/main/manifest.json). Select the `docker` profile, review the installation and open **Movie Studio**. Hosty keeps each player's saves in its app-data directory. No Marketplace listing is needed.

See [runtime and backups](docs/hosty-runtime.md) for the development profile, data storage and verification.

## Run locally

Use Node.js 24 and npm. The standalone server is single-player and listens on loopback by default. Keep it private.

```sh
npm ci
npm run build
npm test
npm start
```

Open [the studio desk](http://127.0.0.1:4173/desk). For live frontend edits, use `npm run dev`. Local data lives in `.data/` unless you set `HOSTY_APP_DATA_DIR`.

## Development

- [Game design](docs/game-design.md)
- [Interface design](docs/ui-design.md)
- [Screenwriting mechanics](docs/scriptwriting-tag-mechanics.md)

The GitHub workflow builds the app and runs the test suite, then checks the Docker image before publishing its version tag from main. Keep the app, package and image versions in sync.
