# Agents

## Mandates

Follow `docs/AGENT_MANDATES.md` before adding or restyling a page, component, or message. That file is the mandate for content size, for buttons, for success and failure banners, and for the Draft and Published pills.

Overview, Dimensions, and Highlights on a reviewer profile follow `docs/REVIEWER_TASTE_UI.md`. That mandate applies only inside `.reviewer-taste`. It does not restyle the rest of the site.

## Settings and account management

The rules live in section 14 of `docs/UI_DESIGN_CONSTITUTION.md`. Follow them for settings, profile editing, appearance preferences, account deletion, and the confirmation dialog.

Use the shared settings classes. Do not restyle one settings page on its own, and do not invent a setting the product does not already perform. Profile, appearance, and deletion are the current groups. Appearance applies immediately. Profile save is a separate action. Deletion stays in `.danger-zone`, and the final confirmation is `.btn-danger` labeled **Permanently delete account**. Sign out stays `.btn-secondary`.

## Global UI guide

`docs/UI_DESIGN_CONSTITUTION.md` is the global UI guide for FRAME. Read it before adding or restyling a page, component, or message. Use the role and shared class it names. Do not invent a font size, color, or weight for one page.

## Primary navigation

The approved header treatment is in section 7 of `docs/UI_DESIGN_CONSTITUTION.md`. Games and Movies share `.nav-category`. About is not in the header. Category colors are `--color-nav-games` and `--color-nav-movies` with their soft fills. They are entertainment navigation identity, not stance or status colors. The diamond stays inside the link. Do not restore the underline, outline these links as buttons, or grow the header to fit them.

## Evaluation diamond reading

The full brief is `docs/evaluation-diamond-reading.md`. Follow it on every published evaluation (`/games/{slug}/reviews/{reviewer}` and the movie equivalent). Do not replace this design.

The left charts are titled **Execution Break Down** and **Enjoyment Break Down**. The visible title does not add Positive, Mixed, or Negative. `EvaluationGraph` owns that title, including the builder and intake previews that reuse it.

The diamonds sit in the intro card, beside the cover, not in a column next to the charts. The builder and intake previews show the same two pairs above the charts. They update as the form changes. A missing headline, and a breakdown family with no judgments, stays gray. **Overall Impression** is the left pair: each diamond is one headline stance, painted by `paintInfluenceDiamond` at full share so it stays a single field color. That color is the field standard, not the raw token: bright green, lighter red, and gold. **Overall Break Down** is the right pair: each diamond blends that family's judged dimensions through the same field. The inner diamond is Enjoyment. The outer diamond is Execution. That is the same mapping as the nest. Do not swap them.

Impression diamonds are one stance each. The outer diamond is a frame and the inner diamond sits inside it. The gap between them is the nest gutter from `nestGeometry`, and it stays clear. A missing headline, and a breakdown family with no judgments, fills that diamond with `--color-border-strong`. That gray is empty data. It is not a stance. After the data is painted, both pairs take the nest's facet finish: `paintFacetSheen`, `paintFacetRim` on the outer edge, the hole, and the inner diamond, and the nest's resting drop shadow. The wash is illumination. It does not change the stance colors and it does not paint the gutter.

Breakdown weight is mattered, not stance: Matters a lot is 3, Quite a bit is 2, A little bit is 1, and a judgment with no mattered value is 1. Those weights are the shares passed to `paintInfluenceDiamond`, the same color field the nest uses. Only that family's judged dimensions contribute. Positive gathers toward the top, Mixed through the middle, Negative toward the bottom tip. A single stance is a solid fill. Do not paint a flat stripe, do not average the breakdown into one hex, and do not store or print the blend as a score.

The legend sits under both pairs, centered on the card. A solid diamond at `0.55rem` (the same size as `.mattered-ring`, "A little bit") reads **inner diamond — Enjoyment**. An unfilled outline diamond at `0.8rem` (the same size as `.mattered-ring-middle`, "Quite a bit") reads **outer diamond — Execution**. Both marks share one center line, and the two lines of text start at the same place. The lines are `0.625rem` (10px) and `--color-text-muted`. Both marks use `--color-text-primary`. They are keys, not stances.

The red note on the design mock is not page copy. The nest, the glance shapes, and the work overview do not use this card. The builder and intake previews do not list Key impressions.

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
