# Focus 8

A phone-friendly decision warm-up: name what is on your mind, decide what deserves attention, choose an action, and return to record what happened.

## Project status

The offline field-test build is implemented in `app/` using React, TypeScript, and Vite: eight concern positions, an equivalent keyboard-accessible list, concern editing, urgency scores, quick reference, versioned local saving, recovery/reset, and installable offline support. Saved concerns survive reloads and stay on this device. This build keeps one board until cleared; suggestions, actions, outcome editing, duty-day transitions, archive, and AI remain future work. Product documents define the complete prototype. The original project brief remains in the local workspace at `docs/reference/Focus8_Project_Brief.docx`.

The product decisions were settled in the December 10, 2026 interview. The user accepted the proposed answers to questions 1â€“6 and 8. For question 7, the user specified a programmed recommendation library triggered by concern keywords, with randomized relevant suggestions and optional AI augmentation using app context.

## Start here

For the next practical steps, open [the VS Code setup guide](docs/vscode-setup.md). It covers running the existing app, checks, and the next implementation milestone.

Once the prototype builds, follow [the phone testing guide](docs/mobile-testing.md) to open the build on iPhone and Android.

1. Read [CONTEXT.md](CONTEXT.md) for product vocabulary.
2. Read [the prototype specification](docs/prototype-spec.md) for behavior and acceptance scenarios.
3. Read [the recommendation library](docs/recommendations.md) for matching rules and initial suggestion content.
4. Read [AI augmentation](docs/ai-augmentation.md) when implementing the contextual prompt and provider boundary.
5. Follow [the build plan](docs/build-plan.md) to implement and verify the prototype.

## Prototype boundary

Build a responsive website with eight concern slots, manual reviews, local browser saving, a month calendar archive, and useful built-in recommendations without an AI connection. AI supplements those recommendations when the user requests more specific help.

Accounts, cross-device sync, scheduled notifications, and a native mobile app are outside the first prototype. Provider choice and claims about free AI access remain unverified integration decisions. The tagline in the original brief remains a proposal.

## Workspace layout

```text
Focus8/
  AGENTS.md                 Instructions for coding assistants
  README.md                 Project entry point
  CONTEXT.md                Product vocabulary
  docs/
    vscode-setup.md          Setup and next steps
    mobile-testing.md        iPhone and Android testing
    build-plan.md           Implementation sequence
    prototype-spec.md       Product rules and acceptance scenarios
    recommendations.md      Built-in suggestion library
    ai-augmentation.md      Optional AI contract
    reference/
      Focus8_Project_Brief.docx
```

Application code is in `app/`, alongside these planning documents. Run `cd app` then `npm.cmd run dev` to open it locally.
