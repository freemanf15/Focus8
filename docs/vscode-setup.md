# Run Focus 8 in VS Code

## Current state

Focus 8 has a React, TypeScript, and Vite app in `app/`. The field-test build offers eight concern positions, an equivalent accessible list, editing, urgency scores, quick reference, local saving, data recovery/reset, and offline installation. The current app adds separate Save/Suggest controls, persistent chosen or custom actions, outcomes/notes, read-only history, manual archiving, and duty-day transitions. Guided priority check-ins and AI remain future work.

Use `npm.cmd` in PowerShell to avoid the script execution policy restriction. No policy change is needed. Node v26.15.0 and npm 11.21.3 were verified for setup. CI uses Node 26.

## Start development

From the Focus8 root:

```powershell
cd app
npm.cmd ci
npm.cmd run dev
```

Open the printed address. Ctrl+C stops the server. Development previews save locally but do not register an offline service worker. To reach development from a phone on the same Wi-Fi, use `npm.cmd run dev -- --host 0.0.0.0` and the printed Network address.

## Checks

From `app/`:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run test:pwa
```

The first browser suite covers keyboard entry, concern capacity, editing, persistence, accessibility, save failure, unreadable data recovery, confirmed deletion, HTTP-compatible IDs, and responsive layouts. The PWA suite builds the production version under `/Focus8/`, verifies the installation manifest, waits for caching, disables the network, closes and reopens the page, reads the fabric asset, and edits/saves/reloads offline.

Tests use installed Edge locally. CI installs Playwright Chromium instead. Run `npx.cmd playwright install chromium` and use `CI=1` in environments without Edge, or adjust the browser channel in the Playwright configurations. Generated test results are ignored by Git.

## Production preview

For the GitHub Pages path:

```powershell
npm.cmd run build:pages
npm.cmd run preview:pages -- --host 127.0.0.1 --port 4173 --strictPort
```

Open `http://127.0.0.1:4173/Focus8/`. Localhost supports offline testing; the plain HTTP Wi-Fi address does not support service-worker installation. For phone installation use the published HTTPS address in [the phone guide](mobile-testing.md).

`npm.cmd run build` builds a root-path deployment instead. Keep the matching preview mode: `preview` for root, `preview:pages` for `/Focus8/`. The public fabric URL, manifest, app links, icons, and worker scope follow the selected base path.

## Publishing

The Git remote is `https://github.com/freemanf15/Focus8.git`. `.github/workflows/pages.yml` runs checks and deploys `app/dist` on pushes to `main`. In GitHub repository Settings > Pages, select GitHub Actions as the source. It uses GitHub's HTTPS address and needs no paid domain. Deployment status is visible in the repository Actions tab.

The workflow uses the setup pattern from [Vite's official GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages).

## Next product work

Continue [the build plan](build-plan.md) with guided priority check-ins and optional AI boundaries, then the final full-prototype acceptance review. Built-in suggestions/actions, outcomes/notes, versioned saving, duty-day transitions, and history are implemented.

## December 13 implementation update

The current app adds the Save > Suggest > choose-action flow, data-driven built-in recommendations, custom actions, outcomes/notes, an indented concern/action overview, read-only 30-day history, manual archiving, and duty-day rollover. This supersedes the initial December 11 single-board field test.

The stored model is now version 2 under `focus8.app.v2`. Legacy `focus8.board.v1` concerns migrate on first opening. Current-format records take precedence, preventing an older open tab from overwriting history. Storage failures remain visible and unreadable data is preserved for backup/reset. The migration cannot reconstruct dates that the old build never stored.

Domain logic lives in `domain.ts`, `duty-days.ts`, and `recommendations.ts`. Suggestion content lives in `recommendation-library.ts` and follows `docs/recommendations.md`. Rendering is split into the board, editor, overview, and history view. Tests include the eight-concern journey, migration, duplicate-data protection, read-only manual history, persistence, keyboard/accessibility/layout, carry-forward boundaries, missed days, cutoff edits, and daylight-saving days. The PWA test verifies suggestions, action selection, and history while offline.

Guided priority check-ins and optional AI augmentation remain unimplemented. No live AI provider is configured or required.
