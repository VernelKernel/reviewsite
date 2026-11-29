# FRAME — Review Experience Classification

## Purpose

FRAME must distinguish reviews written after limited exposure to a game from reviews written after a substantial playthrough or completion.

This classification is based on two review inputs only:

1. **Completion** — how far the reviewer got in the game.
2. **How you had access** — the form of access the reviewer had, especially whether they played a demo.

Do not use approximate playtime, hours played, or the game's total length to determine this classification. A short game can be fully experienced in under an hour; a long game can be sampled for many hours without reaching its core gameplay loop.

The classification describes the reviewer's experience. It is not a score of review quality, credibility, or the game's quality.

## Core rule

The existing category label, **“Less than 75% complete,”** is a display name, not a literal measurement. FRAME does not know the exact percentage of a game completed, and must not imply that it does.

The underlying intent is to identify reviews based on limited progress or demo-only access. The working idea is that roughly 40% of a game may already provide enough exposure to experience its overall gameplay loop and form a meaningful opinion. That is a qualitative design threshold, not a percentage to calculate or enforce.

### Inputs that affect the classification

- **Completion: Just started** — qualifies as limited experience.
- **Completion: Limited Amount** — qualifies as limited experience. This is the renamed limited-progress option (current label **Early portion**; the product owner referred to that option as **Limited portion**).
- **How you had access: Demo** — qualifies as limited experience, regardless of the completion selection.

In other words, the limited-experience classification is triggered when either the reviewer is still at the very beginning or has only a limited amount of the game, or their access method is Demo.

### Completion selections that should not automatically trigger it

- **Decent Amount** — its own Completion option, not a rename of Substantial portion. It indicates meaningful exposure, potentially enough to experience the core gameplay loop. It should not, by itself, put a review in the limited-experience category.
- **Substantial Amount** — the renamed **Substantial portion** option. It should not, by itself, put a review in the limited-experience category.
- **Completed**
- **Endgame**
- **Post-game**
- **Not specified** — neutral; do not infer progress.

**Not Played** is a new Completion option. This mandate adds it to the dropdown and does not define its classification effect. Do not treat it as a limited-experience trigger, and do not treat silence as permission to classify it as substantial, until the product owner defines that effect.

If the existing product uses different labels or additional values, inspect the current implementation before changing them. Preserve any values that have a separate, established meaning unless the product owner explicitly approves a change.

## Completion field

The current Completion labels are:

- Just started
- Early portion
- Substantial portion
- Completed
- Endgame
- Post-game
- Abandoned
- Not specified

### Mandated dropdown changes

Apply these changes to the Completion dropdown:

- Add **Decent Amount**.
- Add **Not Played**.
- Change **Limited portion** to **Limited Amount**.
- Change **Substantial portion** to **Substantial Amount**.

The stored early-progress label is **Early portion**, not “Limited portion.” **Limited portion → Limited Amount** is the mandated rename of that option. The earlier proposal to call it **Early Stage** is withdrawn. **Substantial portion** does not become **Decent Amount**. **Decent Amount** is an added option. **Substantial portion** becomes **Substantial Amount**.

| Value | Meaning | Classification effect |
|---|---|---|
| Not Played | The reviewer has not played the game | Not defined by this mandate |
| Just started | The reviewer has barely begun the game | Limited experience |
| Limited Amount | The reviewer has only a limited amount of the game. Renames Early portion / Limited portion | Limited experience |
| Decent Amount | The reviewer has played enough to experience a meaningful portion or the core gameplay loop, but has not necessarily finished | Does not trigger by itself |
| Substantial Amount | The reviewer has a substantial amount of the game. Renames Substantial portion | Does not trigger by itself |
| Completed | The reviewer reached the game's completion | Does not trigger |
| Endgame | The reviewer reached endgame content | Does not trigger |
| Post-game | The reviewer played content after the main completion point | Does not trigger |
| Not specified | The reviewer did not provide a completion estimate | Neutral |

These are display-label and option changes. Do not silently migrate or discard stored values. Map **Early portion** to **Limited Amount** and **Substantial portion** to **Substantial Amount** only after checking persisted values, API contracts, and historical reviews. **Not Played** and **Decent Amount** are new options; do not rewrite old reviews into them.

## Remove “Abandoned” from Completion

The proposed direction is to remove **Abandoned** from the Completion choices.

“Abandoned” describes a decision or outcome (the player stopped), not how much of the game they experienced. It is therefore not a useful progress level for this classification. A reviewer may stop after playing only a few minutes, or after experiencing a substantial portion of the game; those are materially different experiences.

Do not make “Abandoned” a trigger in the classification logic. If FRAME later needs to capture whether someone stopped playing, treat that as a separate concept rather than mixing it into Completion.

Before removing the option, check existing records and all consumers of the value. Do not break historical reviews or silently reinterpret stored data. If a migration or compatibility mapping is needed, document it and preserve the original information where appropriate.

## Category label

Do not hard-code the assumption that the category must be called **“Less than 75% complete.”** The number is not measured and is only a provisional label.

The product owner is considering a lower conceptual threshold (approximately 40%) because that may be enough to experience the core gameplay loop. The UI label should communicate limited exposure without claiming a precise completion percentage.

A descriptive label such as **“Limited Experience”** or **“Partial Playthrough”** is preferable to a percentage-based label unless the product owner explicitly chooses otherwise.

The product owner has chosen the surface strings in **Reviewer notice and dashboard label** below. Use those strings on the save/publish banner and on the dashboard pill. Do not substitute “Limited Experience” or “Partial Playthrough” there.

Keep the classification logic independent of the display label so the wording can be changed without changing the rules or stored review data.

## Audience overall: completion dataset toggle

The Audience overall panel shows one audience review dataset at a time. The blue text at the top right is the control that switches that dataset. The gray line under **AUDIENCE OVERALL** names the dataset on screen.

The blue control:

- Its default label is **Limited Completion Reviews**.
- Underline that label on mouseover.
- Clicking it does not refresh the page and does not navigate away.
- The click loads the audience review dataset for Audience overall, and it updates the audience reviewer list at the bottom of `/games/<game title>` to that same set. It does not reload critics or any other population.
- After the click, the blue label changes to **Substantial to Completion**.

The gray line under Audience:

- After that click, it reads **Limited Completion Reviews**.
- It is a descriptor of the dataset currently shown. It is not a button. It does not underline, and it does not respond to a click.

The blue control is a toggle. Clicking it again loads the other audience dataset the same way: no page refresh, and only the audience review data is loaded. The labels swap back.

| Dataset on screen | Blue toggle | Gray descriptor under Audience |
|---|---|---|
| Substantial to completion (default) | Limited Completion Reviews | Substantial to Completion Reviews |
| Limited completion | Substantial to Completion | Limited Completion Reviews |

Use those strings as written. The limited-completion set is the limited-experience classification in this document. The substantial-to-completion set is the other published audience reviews. The toggle changes which set is shown. It does not change how a review is classified, and it does not change stance or score math.

### Reviewer list on the game page

Toggling between **Limited Completion Reviews** and **Substantial to Completion** changes the audience reviewer list at the bottom of `/games/<game title>` to the set just loaded. The list follows the Audience overall dataset. The page does not refresh.

The bottom of that list has its own control. From there, a user can load any one of these sets:

- **All** reviews
- **Limited Completion** reviews
- **Substantial to Completion** reviews

That bottom control does not change the Audience overall dataset at the top. Audience overall stays on the set its own toggle last selected. Using the bottom control after the top toggle does not reset Audience overall, and using the top toggle does not remove the bottom control. A later click on the top toggle sets the list to the Audience overall set again. The bottom control can then show a different set without affecting the top.

## Reviewer notice and dashboard label

After the reviewer saves a draft, and after the reviewer publishes a review, show a banner that says which audience set that review will appear under. The reviewer does not choose the set. The classification rule assigns it.

The banner names one of these two sets:

- **Limited Reviews** — the review is in the limited-experience classification.
- **Substantial to Completion Reviews** — the review is not.

Use those banner strings as written. A limited assignment reads that the review will appear under **Limited Reviews**. Any other assignment reads that it will appear under **Substantial to Completion Reviews**.

This placement sentence is required on both the draft-saved banner and the published banner. It is an explicit exception to the agent mandate that the draft note only says **Draft saved** and must not say where the review is listed. Keep the existing success confirmation, and add the placement sentence to that banner. Do not make the banner a second page load.

### Dashboard pill

On the reviewer’s dashboard, each review shows the same assignment as a pill-shaped label.

| Assignment | Pill text | Border | Fill | Text |
|---|---|---|---|---|
| Substantial to completion | Substantial to Completion | Blue | Light blue | Blue |
| Limited completion | Limited Completion | Gold | Light yellow | Gold |

The pill is a label, not a button. It does not switch datasets and it does not navigate. Supply the blue and gold treatments from theme tokens. Do not hard-code a one-off hex value in the dashboard component. If the theme contract has no token for this pill, add the token and use it.

The pill text is **Substantial to Completion** or **Limited Completion**. Those are the dashboard strings. They are not the banner strings and they are not the Audience overall toggle strings.

### Demo assigns Limited Completion automatically

Selecting **Demo** for **How you had access** assigns the review to Limited Completion automatically, no matter which Completion value is selected. The banner then says the review will appear under **Limited Reviews**. The dashboard pill then reads **Limited Completion**, with the gold border and light yellow fill.

The reviewer cannot opt out of that assignment while Demo remains selected. Changing access away from Demo removes the automatic Demo assignment and leaves only the Completion rule.

## Implementation requirements

1. Trace the existing review form fields, persistence model, classification logic, API/server validation, and review display before making changes.
2. Confirm that only **Completion** and **How you had access** feed this classification.
3. Confirm that approximate time / playtime is not used by this rule. Do not add it as a proxy for progress.
4. Implement the trigger as an explicit, centralized rule rather than duplicating conditionals across form, API, and display components.
5. Keep the category label separate from its underlying rule.
6. Preserve existing review data and compatibility. Do not silently delete, rewrite, or misclassify historical values.
7. Ensure the selected Completion and access values remain visible and understandable to reviewers.
8. Add or update tests for the classification rule, including the cases below.
9. Do not change review scoring, sentiment calculations, execution/enjoyment dimensions, or other review analytics as part of this work unless a direct dependency is discovered and documented. The Audience overall completion toggle is in scope: it switches which audience review dataset is shown, in place.
10. Do not redesign unrelated parts of the review form or review-results UI. The Completion dropdown label changes, the Audience overall toggle, the game-page reviewer list, the save/publish placement banner, and the dashboard assignment pill are in scope. Leave the rest of those surfaces as they are.

## Minimum behavior tests

| Completion | How you had access | Limited-experience category? |
|---|---|---|
| Just started | Full game / other non-demo access | Yes |
| Limited Amount | Full game / other non-demo access | Yes |
| Decent Amount | Full game / other non-demo access | No |
| Substantial Amount | Full game / other non-demo access | No |
| Completed | Full game / other non-demo access | No |
| Endgame | Full game / other non-demo access | No |
| Post-game | Full game / other non-demo access | No |
| Not specified | Full game / other non-demo access | No |
| Decent Amount | Demo | Yes |
| Completed | Demo | Yes |

“Full game / other non-demo access” in this table means any existing access value other than Demo; it is explanatory test language, not a request to rename or add access options.

Also test that changing approximate time does not change the classification.

Also test the notice and the dashboard pill:

- Saving a draft with a limited assignment shows that the review will appear under **Limited Reviews**.
- Saving a draft with a substantial assignment shows that the review will appear under **Substantial to Completion Reviews**.
- Publishing shows the same placement sentence for the assignment in effect.
- **How you had access: Demo** assigns Limited Completion even when Completion is **Completed** or **Substantial Amount**. The banner names **Limited Reviews**, and the dashboard pill reads **Limited Completion**.
- The dashboard pill for a substantial assignment reads **Substantial to Completion**.

Also test the game-page list:

- On `/games/<game title>`, toggling Audience overall to limited completion loads limited-completion reviews in the reviewer list at the bottom.
- Toggling it to substantial to completion loads that set in the same list.
- The bottom control can then show **All**, **Limited Completion**, or **Substantial to Completion** reviews.
- Changing the bottom control does not change the Audience overall dataset.
- Neither control refreshes the page.

## Required agent instructions

This is a durable FRAME product rule. Add a concise version of the following to the repository's existing root agent-instruction file (`AGENTS.md`, `Agents.md`, or whichever convention the repository already uses). Do not create competing instruction files if one already governs the project. Preserve the existing instructions and place this under an appropriate product/domain-rules heading.

> ### FRAME review experience classification
>
> FRAME's limited-experience review classification is determined only by the reviewer's **Completion** selection and **How you had access** selection. It is not determined by approximate playtime, hours played, or the game's total length.
>
> The intended rule is: classify as limited experience when Completion is **Just started** or **Limited Amount**, OR when How you had access is **Demo**. **Decent Amount** and **Substantial Amount** do not trigger the category by themselves. Completed, Endgame, Post-game, and Not specified do not trigger it by themselves. **Not Played** is a Completion option; this mandate does not define its classification effect.
>
> The Completion dropdown adds **Decent Amount** and **Not Played**, renames the limited-progress option (**Limited portion** / current **Early portion**) to **Limited Amount**, and renames **Substantial portion** to **Substantial Amount**.
>
> On Audience overall, the blue text **Limited Completion Reviews** underlines on mouseover. Clicking it does not refresh the page. It loads the audience review dataset, then the blue text reads **Substantial to Completion** and the gray descriptor under Audience reads **Limited Completion Reviews**. That gray text is a descriptor, not a button. Clicking the blue text again swaps the dataset and the labels back. The same toggle also sets the audience reviewer list at the bottom of `/games/<game title>` to that dataset.
>
> The bottom of that reviewer list can independently load **All**, **Limited Completion**, or **Substantial to Completion** reviews. That bottom control does not change the Audience overall dataset.
>
> After a draft is saved, and after a review is published, the success banner says which set the review will appear under: **Limited Reviews** or **Substantial to Completion Reviews**. This placement sentence is required. It is an exception to the rule that the draft note only says “Draft saved.”
>
> The reviewer’s dashboard shows the same assignment as a pill. **Substantial to Completion** uses a blue border, a light blue fill, and blue text. **Limited Completion** uses a gold border, a light yellow fill, and gold text. The pill is a label, not a control. Supply those colors from theme tokens.
>
> Selecting **Demo** for **How you had access** assigns Limited Completion automatically, regardless of Completion. The banner and the dashboard pill must show the limited assignment in that case.
>
> The existing “Less than 75% complete” wording is a provisional display label, not a measured percentage. Do not calculate or claim an actual completion percentage. The design premise is that around 40% may be enough to experience the core gameplay loop, but this is qualitative, not a time- or percentage-based calculation.
>
> “Abandoned” is not a progress level and should not be used as a classification trigger. The proposed direction is to remove it from Completion, after checking stored data and compatibility. Do not silently migrate or discard historical values.
>
> Keep this rule centralized, preserve historical review data, and do not alter unrelated review analytics when implementing it.

## Cursor execution guidance

Treat this document as the product decision brief. Before coding:

- Inspect the current repository instructions and the existing review flow.
- Report the current field values, where the classification is calculated, and where the result is displayed.
- Identify any historical-data or compatibility implications of changing Completion values.
- Call out any mismatch between the proposed vocabulary above and the current implementation.

Then implement only the agreed classification and field changes, update the root agent instructions, and add focused tests. If the current architecture or existing data makes a proposed change unsafe or ambiguous, explain the issue and ask before making a destructive migration.
