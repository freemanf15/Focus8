# Focus 8 app

React, TypeScript, Vite, and an offline service worker. See the [workspace README](../README.md), [setup guide](../docs/vscode-setup.md), and [phone guide](../docs/mobile-testing.md).

Select a block, save the concern and urgency, tap Suggest, and choose one of two built-in actions. The overview shows each numbered concern with its chosen action indented underneath. Outcomes and notes stay separate from urgency. Manual archives and duty-day rollover preserve read-only history, available from the bottom-of-page link.

Saved concerns and history stay on this device and URL. Earlier field-test data is migrated automatically. No account, AI provider, or credentials are required.

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run lint
npm.cmd test
npm.cmd run test:pwa
```

`test:pwa` builds for `/Focus8/` and verifies the production build offline. Use `npm.cmd run build:pages` then `npm.cmd run preview:pages` to inspect that build manually. GitHub Actions runs both test suites before deploying.
