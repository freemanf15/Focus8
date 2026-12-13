# Prototype build plan

## Working scope

Implement the behavior in [prototype-spec.md](prototype-spec.md), using [CONTEXT.md](../CONTEXT.md) for vocabulary. This plan sequences the work; the specification owns the product rules, and the recommendation and AI documents own their content and contracts.

The application uses React, TypeScript, Vite, plain CSS, and local browser storage. Keep duty-day calculations, carry-forward, recommendation matching, persistence, and AI context construction separate from rendering so their behavior can be verified directly.

## 1. Establish the daily board

Build the responsive shell, eight-wedge board, accessible list alternative, concern detail editor, score input, and quick reference. Keep urgency and outcome labels separate.

Done when a user can enter, edit, and review eight concerns on phone and desktop layouts, use every essential control with a keyboard, and see the eight-slot capacity constraint.

## 2. Add built-in suggestions and actions

Create the data-driven seed library and keyword matcher from [recommendations.md](recommendations.md). Offer two relevant randomized suggestions, a request for alternatives, and a custom action. Add all four outcomes and notes.

Done when the subordinate example produces relevant suggestions with no AI or network dependency, selection remains under user control, and manual review can record an attempted action that failed.

## 3. Save locally

Introduce versioned browser persistence for concerns, boards, suggestions, and settings. Restore the same suggestion pair and chosen action after reload. Implement save-failure feedback, unreadable-data recovery, and confirmed deletion.

Done when reload preserves work, failed saving is visible, and deleting all data produces a fresh default state after reload.

## 4. Implement duty days and history

Add configurable cutoff handling, idempotent carry-forward, prior-entry links, explicit manual archiving, and the past-month calendar. Preserve historical snapshots and support full-capacity replacement without losing history.

Done when specification acceptance scenarios 5–8 pass, including repeated reloads after cutoff, missed days, overnight duty days, and all-eight carry-forward capacity.

## 5. Prepare AI augmentation

Implement the reviewed sharing payload, fixed prompt, provider interface, response validation, and request states from [ai-augmentation.md](ai-augmentation.md). Add an explicitly labeled development fixture for verifying the success path. Preserve the useful unconfigured state.

Done when the UI and context contract work without a provider, fixture results are clearly identified, failures preserve local work, and stale responses cannot alter edited or deleted data. Live integration requires a verified provider choice and configuration; record that status explicitly.

## 6. Verify the complete journey

Run the acceptance scenarios in the prototype specification. Automate checks for the behavioral boundaries that can silently lose or misclassify data:

- Keyword matching, relevant sampling, fallback, and pair persistence.
- Duty-day assignment, cutoff changes, carry-forward eligibility, and duplicate prevention.
- Manual archive exclusion from future carry-forward and preservation of old entries.
- Local state restoration, storage failure, and data deletion.
- AI payload selection, output validation, and stale-response handling.

Use manual browser checks for the full concern-to-action-to-review journey, narrow-screen layout, keyboard operation, archive readability, and the distinct meanings of score and outcome colors.

The prototype is ready for user review when the core journey works with no account or AI connection, acceptance scenarios pass, and any live AI integration status is accurately stated. Report the implementation, validation results, and remaining provider configuration together.

## Implementation progress - December 10, 2026

Milestone 1 is implemented in `app/` with React, TypeScript, and Vite. Concern validation and urgency meanings live in `src/domain.ts`, separate from rendering. The board has eight fixed positions and no replacement/delete shortcut; manual archiving will be introduced with history so old entries are preserved. Work is session-only, explicitly labeled in the UI.

Next: milestone 2. Persistence and duty-day reconciliation remain unimplemented and unverified until milestones 3 and 4.

## Field-test installation update

At the user's request, local board saving and offline installation were brought forward to support an away-from-computer phone test. This does not mark milestones 2-4 complete. The current version persists one eight-position board, has no automatic cutoff, and preserves it until the user clears it. Suggestions, actions, editable outcomes, daily transitions, and history remain outstanding.

Versioned saving includes validation, visible failure feedback, unreadable-data backup without automatic overwrite, and confirmed deletion. The production PWA caches the shell, icons, and static fabric; updates require user action. GitHub Pages is configured for `/Focus8/`, with automated checks before deployment.

## December 13, 2026 - Save, Suggest, overview, and history

The user requested separate Save and Suggest actions. This overrides the original automatic suggestion offering for scores 6-10. A saved concern gets two keyword-matched, randomized built-in suggestions only on request. Choosing an option persists the action without changing urgency or outcome. The overview pairs each numbered concern with an indented chosen action and opens automatically once all eight actions are chosen.

Milestone 2's library, matching, alternatives, custom actions, outcomes, and notes are implemented. The versioned storage now saves the full app record in `focus8.app.v2`; it migrates the earlier `focus8.board.v1` board without inventing prior dates. A separate key prevents an older open tab from overwriting the new-format history. Unreadable current data is not replaced by legacy data. Delete all data clears both formats.

History and duty-day behavior are implemented: a bottom-of-page Archive / 30-day history link opens date selection and read-only entries; manual archiving retains the entry and releases the block; rollover snapshots the old board and carries only unfinished scores 6-10 in their existing positions. Carry-forward retains identity/action and prior outcome history, starts a fresh unanswered entry, and never fabricates missed-day reviews. Cutoff changes preserve the active boundary, then use the new cutoff for subsequent closing boundaries. The transitional duty day can be longer than 24 hours when changing midnight to 04:00.

Migration assigns earlier undated field-test concerns to the current duty day; there is no reliable earlier history to reconstruct. Older history remains stored beyond the visible 30-day window. Domain and browser checks cover persistence, legacy migration, save failure/recovery/deletion, relevant pairs and alternatives, all-eight overview, manual replacement, midnight and overnight assignment, missed days, idempotence, cutoff changes, and daylight-saving boundaries. The offline production-build check also chooses and archives an action without a network.

Remaining: guided priority check-ins, optional AI augmentation boundary, and a final full-prototype review. Live AI is not configured.
