# Run Focus 8 in VS Code

## Current state

Focus 8 has a React, TypeScript, and Vite app in `app/`. The field-test build offers eight concern positions, an equivalent accessible list, editing, urgency scores, quick reference, local saving, data recovery/reset, and offline installation. It keeps one board until explicitly cleared. Suggestions, chosen actions, outcome editing, duty-day transitions, and archive remain future work.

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

Resume milestone 2 in [the build plan](build-plan.md): built-in keyword suggestions, randomized pairs, chosen/custom actions, outcomes, and notes. Extend the versioned storage contract as those fields are introduced. Then implement and verify duty-day transitions and history. Do not silently clear the current field-test board on a date change.
