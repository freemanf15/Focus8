# Focus 8 prototype specification

## Outcome and scope

Create a responsive website for a person preparing for work, initially while parked, who wants to move from competing concerns to concrete next actions. The main journey is: enter concerns, score them, choose an action, then return to review what happened.

The initial user is the person using their own device. Use a warm, clear interface with short prompts. This visual direction is an implementation default, not a settled brand system.

## Screens

| View | Required behavior |
| --- | --- |
| Today's board | Eight numbered wedges, empty-slot entry, concern summaries, urgency, and a quick reference list. |
| Concern details | Edit concern and score, view two suggestions, choose or write an action, request more suggestions, record an outcome and optional note. |
| Review my board | Manually step through unfinished concerns, prioritizing scores 6–10. Keep lower scores accessible. |
| Archive | Calendar for the past month, opening a historical daily board and its concern details. |
| Settings | Configure the duty-day cutoff and delete all saved app data. |

Provide an equivalent accessible list for the wheel. Text labels, numbers, and icons must communicate urgency and outcomes alongside color. On narrow screens, details may open as a separate view or sheet; neither board nor details should require horizontal scrolling.

## Concern record

Each concern has user-written text and a user-selected integer score from 1 through 10. Allow short text without requiring categorization. A concern can also hold the currently offered suggestions, one chosen or custom action, an outcome, an optional outcome note, and links to prior daily entries.

Permit editing the concern, action, and urgency during the duty day. Record the latest score at cutoff for carry-forward decisions. Users choose the order of equal-priority concerns; AI assistance is optional.

## Urgency and outcomes

| Score | Meaning | Presentation and behavior |
| --- | --- | --- |
| 1–3 | Low priority | Muted urgency treatment; no automatic suggestions or next-day revisit. |
| 4 | Neutral | Neutral urgency treatment; no automatic suggestions or next-day revisit. |
| 5 | Watch list | Yellow urgency treatment; no automatic suggestions or next-day revisit. |
| 6–10 | Needs attention | Orange through dark red urgency treatment; offer built-in suggestions when the user taps Suggest and include unfinished concerns in review. |

Users may request built-in suggestions at any score. Scores are always assigned by the user.

Outcome colors are separate from urgency colors: unanswered = gray, moot = blue, unresolved = red, solved = green. Keep the urgency score visibly labeled separately from the outcome indicator so red cannot ambiguously mean both.

Choosing an action does not mark a concern solved. An unanswered concern has no recorded outcome; unresolved means the user tried an action and reports that it did not fix the concern. An attempt that failed can be followed by another chosen action.

## Suggestions and action selection

**Updated December 13, 2026:** select a numbered block, enter the concern and urgency, and tap **Save**. Saving does not generate or choose an action. Enable **Suggest** after saving; it offers exactly two relevant options at any urgency. Tap an option to save it as the chosen action. Keep Save and Suggest as separate buttons. If the concern or urgency has unsaved changes, require Save before requesting or choosing suggestions.

The overview lists concerns in block order, numbered 1 through 8. Show the chosen action on an indented line beneath each concern, including before the board is full. When all eight concerns have chosen actions, bring the user to that overview. Put an **Archive / 30-day history** link at the very bottom of the page.

Use the rules and initial content in [recommendations.md](recommendations.md). Match concern wording against a programmed library and draw two different, relevant suggestions at random. A concern about a subordinate should receive useful interpersonal or supervisory suggestions without requiring AI.

Retain the offered pair across rerenders and reopening. A deliberate request for different suggestions may replace the pair; preserve any chosen action until the user changes it. Offer a custom-action input and an optional request for AI help.

## Check-ins

A check-in is initiated by the user through **Review my board**. Unfinished concerns scored 6–10 appear first. Show their current action and any prior outcome so the user can continue the same action, choose another suggestion, change urgency, or mark the concern solved or moot.

The prototype has no scheduled reminders. Returning to the app after cutoff reconciles the daily board before showing it.

## Duty-day cutoff and carry-forward

Default to midnight in the device's local timezone. Allow a different local cutoff time. Label an overnight duty day by the date on which it begins: with a 04:00 cutoff, 02:00 on December 11 still belongs to the December 10 board.

At cutoff, preserve the completed duty day's board as a historical snapshot. Apply these rules using each concern's latest score and outcome:

| Outcome at cutoff | Score | Next duty day |
| --- | --- | --- |
| Unanswered | 1–5 | Archive in gray; release the slot. |
| Unanswered | 6–10 | Archive the prior entry in gray; continue the concern on the next board. |
| Unresolved | 1–5 | Archive in red; release the slot. |
| Unresolved | 6–10 | Archive the prior entry in red; continue the concern on the next board. |
| Moot | Any | Archive in blue; release the slot. |
| Solved | Any | Archive in green; release the slot. |

The current daily entry for a carried concern starts unanswered, retaining the concern text, score, and chosen action. Show its prior outcome and note as history; a new daily unanswered status does not erase the prior failed attempt. Preserve a stable concern identity across days.

Carry-forward must run once per duty-day transition, including when the app was closed at cutoff. Reopening repeatedly must never duplicate concerns or mutate historical entries. If multiple days passed while closed, preserve the last actual board and continue eligible concerns on the current day; do not invent reviews or outcomes for missed days.

Changing the cutoff applies from the next existing duty-day boundary; do not reclassify historical records or immediately roll the current board backward. Store the active day's boundary so the behavior remains predictable.

## Capacity and archiving

Eight is the active concern limit, including carried concerns. If all eight slots are occupied, let the user explicitly archive one concern before adding another. Preserve its actual outcome and history; archiving is not a solved or moot outcome. Manual archiving ends automatic carry-forward for that concern, even at a score of 6–10.

Manually archived concerns remain accessible in that day's history, with an archived label. Reuse of their wedge does not delete the archived entry. The active board and quick reference still contain at most eight concerns.

If nothing carries forward, the new board has eight empty slots. Keep carried concerns in their existing wedge positions where possible, leaving the remaining positions available.

## Local saving and archive

Persist boards, concerns, history, selected suggestions, and settings in the current browser. The implementation may use a versioned browser storage format; no account or sync service is required.

The calendar exposes the past 30 days. Prototype default: retain older local history until the user deletes it, while keeping the initial calendar navigation limited to the past month. Treat the calendar window as a display limit, not an automatic deletion rule.

Historical views are read-only. Clearly distinguish a historical board from today. If saving fails, keep the current session usable and visibly report that changes have not been saved. Empty and unreadable-storage states should offer a clear recovery path; never silently overwrite unreadable data.

**Delete all my data** requires confirmation and clears Focus 8's saved concerns, boards, history, and preferences from this browser. Clear corresponding in-memory state and return to an empty board. Explain browser-only storage in settings and before any optional external AI request.

## AI boundary

Built-in recommendations are required for the initial prototype. Contextual AI prompt construction and a provider integration boundary are also required; see [ai-augmentation.md](ai-augmentation.md). A live AI provider remains a separate configuration and verification task. The app must remain useful without one and must clearly identify any development fixtures.

## Acceptance scenarios

1. Enter eight concerns on a narrow phone viewport. A ninth requires explicitly archiving an existing concern; its history remains readable.
2. Enter “I'm having a problem with my subordinate,” score it 7, tap Save and then Suggest, and receive two relevant built-in suggestions without any network request. Choose an action and reload; the action and offered suggestions remain.
3. Enter a concern without matching keywords. Receive two useful general suggestions. Request alternatives without silently changing the chosen action.
4. Mark a concern unresolved after trying an action. Its outcome is red while its separate urgency score remains visible and editable.
5. Cross a duty-day cutoff with unanswered and unresolved concerns at scores 5 and 6, plus solved and moot concerns. Only the unfinished score-6 concerns carry forward. Yesterday's colors and notes remain intact.
6. Reload after cutoff several times. Carry-forward creates no duplicates. Reopen after several missed days without fabricated check-ins.
7. Carry all eight concerns forward, archive one explicitly, and add a new concern. The removed concern remains in history and does not automatically return tomorrow.
8. Change the cutoff to 04:00. Verify the next boundary, overnight day labels, and unchanged historical records.
9. Use the list alternative and concern controls with a keyboard. Read score and outcome meanings without relying on color.
10. Request AI help when no provider is configured or a provider fails. Built-in suggestions and all local work remain available. A configured successful response is visibly labeled AI-assisted and cannot silently change scores, actions, or outcomes.
11. Delete all app data, reload, and verify a fresh board with default settings. Also verify a failed save is visible to the user.

## Implementation defaults

The interview settled product behavior, not a framework, exact palette, storage library, or AI vendor. The missed-day policy, cutoff-change timing, manual-archive exception, carried entry reset, and archive display window above resolve edge cases as explicit prototype defaults. They can be revised without reopening the core eight-question interview.
