# Agents

## Mandates

Follow `docs/AGENT_MANDATES.md` before adding or restyling a page, component, or message. That file is the mandate for content size, for buttons, and for success and failure banners.

## Global UI guide

`docs/UI_DESIGN_CONSTITUTION.md` is the global UI guide for FRAME. Read it before adding or restyling a page, component, or message. Use the role and shared class it names. Do not invent a font size, color, or weight for one page.

## FRAME review experience classification

The full brief is `docs/FRAME-review-experience-classification.md`.

FRAME's limited-experience review classification is determined only by the reviewer's **Completion** selection and **How you had access** selection. It is not determined by approximate playtime, hours played, or the game's total length.

The intended rule is: classify as limited experience when Completion is **Just started** or **Limited Amount**, OR when How you had access is **Demo**. **Decent Amount** and **Substantial Amount** do not trigger the category by themselves. Completed, Endgame, Post-game, and Not specified do not trigger it by themselves. **Not Played** has no classification effect unless Demo is selected: it is not limited, it is not substantial, it has no placement sentence, it has no dashboard pill, and it appears only in the game page's All reviewer list.

The Completion dropdown adds **Decent Amount** and **Not Played**, renames the limited-progress option (**Limited portion** / stored **Early portion**, enum `EARLY`) to **Limited Amount**, and renames **Substantial portion** (`SUBSTANTIAL`) to **Substantial Amount**. Do not rename or delete stored enum values.

On Audience overall, the blue text **Limited Completion Reviews** underlines on mouseover. Clicking it does not refresh the page. It loads the audience review dataset, then the blue text reads **Substantial to Completion** and the gray descriptor under Audience reads **Limited Completion Reviews**. That gray text is a descriptor, not a button. Clicking the blue text again swaps the dataset and the labels back. The same toggle also sets the audience reviewer list at the bottom of `/games/<game title>` to that dataset.

The bottom of that reviewer list can independently load **All**, **Limited Completion**, or **Substantial to Completion** reviews. That bottom control does not change the Audience overall dataset.

After a draft is saved, and after a review is published, the success banner says which set the review will appear under: **Limited Reviews** or **Substantial to Completion Reviews**. This placement sentence is required. It is an exception to the rule that the draft note only says “Draft saved.”

The reviewer’s dashboard shows the same assignment as a pill. **Substantial to Completion** uses a blue border, a light blue fill, and blue text. **Limited Completion** uses a gold border, a light yellow fill, and gold text. The pill is a label, not a control. Supply those colors from theme tokens.

Selecting **Demo** for **How you had access** assigns Limited Completion automatically, regardless of Completion. The banner and the dashboard pill must show the limited assignment in that case.

The existing “Less than 75% complete” wording is a provisional display label, not a measured percentage. Do not calculate or claim an actual completion percentage. The design premise is that around 40% may be enough to experience the core gameplay loop, but this is qualitative, not a time- or percentage-based calculation.

“Abandoned” is not a progress level and should not be used as a classification trigger. Keep it off the Completion dropdown for new reviews. Do not silently migrate or discard historical values.

Keep this rule centralized, preserve historical review data, and do not alter unrelated review analytics when implementing it.
