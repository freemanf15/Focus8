# Built-in recommendation library

## Purpose

Deliver useful next actions from programmed content before involving AI. Suggestions should encourage a manageable action, avoid assuming motives, and leave the decision with the user.

The following matching algorithm and seed content are prototype defaults implementing the user's request for keyword-triggered, randomly assorted recommendations. Content should be editable independently of the UI and provider code.

## Matching and assortment

1. Normalize case, punctuation, and whitespace in the concern text.
2. Match complete words and phrases against the trigger lists below. Support the explicitly listed word variants rather than arbitrary substring matching: `late` should not match `plate`.
3. Pool suggestions from all matched categories, deduplicating by stable suggestion ID. Each suggestion belongs to a category and has its own text.
4. If nothing matches, use the general category. If a pool has fewer than two distinct suggestions, fill from general suggestions.
5. Randomly sample two different suggestions without replacement. Randomness affects assortment, not the relevance filter.
6. Persist the displayed pair for that concern entry. Rerendering, navigation, and reload must not reshuffle it.
7. On **Show other suggestions**, avoid the previous pair where enough alternatives exist. When the pool is exhausted, reuse is allowed. Keep the user's chosen action unchanged.
8. Recompute candidates after an explicit concern-text update; keep the chosen action and let the user request a fresh pair. Scores express urgency, not category matching. Following the December 13 Save/Suggest update, suggestions are offered only on an explicit Suggest request at any score.

The library is a practical starting vocabulary, not an inference engine. If a match is unhelpful, the user can choose general suggestions or write an action. AI augmentation is another optional route.

## Seed categories

### Supervising someone

Triggers: `subordinate`, `subordinates`, `direct report`, `direct reports`, `employee`, `employees`, `team member`, `team members`.

- `supervising-01`: Write down one specific behavior and its impact before deciding what to say.
- `supervising-02`: Arrange a private conversation and ask for their view of what happened.
- `supervising-03`: Agree on one clear next step, who owns it, and when you will check back.
- `supervising-04`: Check whether expectations, training, workload, or resources need clarification.

### Working relationships

Triggers: `coworker`, `coworkers`, `colleague`, `colleagues`, `conflict`, `argument`, `disagreement`.

- `relationships-01`: Separate what you observed from what you are assuming about the other person.
- `relationships-02`: Ask for a short conversation focused on one concrete issue.
- `relationships-03`: Name the shared outcome you want and propose one next step toward it.
- `relationships-04`: Write a neutral opening sentence before starting the conversation.

### Leadership and expectations

Triggers: `boss`, `supervisor`, `manager`, `leadership`, `expectation`, `expectations`, `unclear`.

- `expectations-01`: Write the specific decision or clarification you need from the other person.
- `expectations-02`: Summarize your current understanding and ask them to confirm or correct it.
- `expectations-03`: Prepare two possible next steps and the trade-off between them.
- `expectations-04`: Ask which priority should move if this new request takes precedence.

### Workload and time

Triggers: `overwhelmed`, `workload`, `deadline`, `deadlines`, `late`, `behind`, `too much`, `time`.

- `workload-01`: Choose the smallest useful step you can finish in the next ten minutes.
- `workload-02`: Identify one item you can defer, delegate, or renegotiate today.
- `workload-03`: Check the actual deadline and what must be complete by then.
- `workload-04`: Protect a short block of time for the highest-priority action.

### Uncertainty and decisions

Triggers: `unsure`, `uncertain`, `decide`, `decision`, `decisions`, `choice`, `choices`, `worried`, `worry`.

- `uncertainty-01`: Write the decision in one sentence and name the next fact you need.
- `uncertainty-02`: List two realistic options and one consequence of each.
- `uncertainty-03`: Identify what you can influence today and choose an action within that boundary.
- `uncertainty-04`: Set a time to revisit the issue after gathering one missing piece of information.

### General fallback

Triggers: no match, or the user requests general suggestions.

- `general-01`: Describe the concern in one concrete sentence, using only what you know.
- `general-02`: Choose one small action you can take today to move the situation forward.
- `general-03`: Identify a person who can clarify the situation and write the question you will ask.
- `general-04`: Decide what improvement would look like and when you will check again.

## Content and behavior checks

- A subordinate concern yields supervising suggestions without AI.
- A concern mentioning a subordinate and a deadline can draw from both matched categories.
- Case and punctuation do not prevent a match; partial words do not create one.
- Every offered pair has two distinct IDs and remains stable across reloads.
- No match still produces two suggestions.
- Requesting alternatives does not overwrite a selected or custom action.
- Suggestions do not change urgency or mark a concern resolved.
