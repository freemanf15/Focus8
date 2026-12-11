# Focus 8 app

React, TypeScript, Vite, and a generated offline service worker. See the [workspace README](../README.md) for status and the [setup guide](../docs/vscode-setup.md) for commands.

Saved concerns stay in local browser storage on this device. No account, AI provider, or credentials are required. The field-test build keeps one board until cleared; automatic duty-day transitions are not implemented yet.

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd test
npm.cmd run lint
npm.cmd run test:pwa
```

`test:pwa` builds for the `/Focus8/` GitHub Pages path and verifies offline reopening and editing against the production build. Use `npm.cmd run build:pages` then `npm.cmd run preview:pages` to inspect that build manually.
