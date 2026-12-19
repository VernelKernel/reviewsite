# Reviewer taste UI

This mandate governs Overview, Dimensions, and Highlights on a reviewer profile, including a dimension card, a Highlight workshop, and a saved Highlight. It does not govern the rest of the site.

The HTML prototype is the behavior and layout reference for these features only. Do not apply its page chrome, palette, or type to any other route.

These pages wrap their content in `.reviewer-taste`.

## Type

Inside `.reviewer-taste`, the family is `system-ui`. Sizes:

| Role | Size |
| --- | --- |
| Feature page title | `clamp(2.6rem, 7vw, 5rem)`, line-height 1.03, letter-spacing -0.075em |
| Feature section title | `clamp(1.45rem, 4vw, 2.45rem)`, line-height 1.12 |
| Panel title | `1.45rem` |
| Body and feature controls | `16px` |
| Muted line, tile label, caption | `0.875rem`. Tile label is weight 700 |
| Chart tick and genre name | `0.72rem` |
| Tile preview title | `clamp(12px, 10cqw, 27px)` |
| Tile number | `clamp(21px, 17cqw, 48px)` |
| Poster headline | `clamp(25px, 10.6cqw, 56px)`. Some cards use `clamp(22px, 8cqw, 42px)` |
| Poster stat | `clamp(43px, 20cqw, 108px)`. Matters, time, and opening cards use `clamp(35px, 13cqw, 70px)` |
| Poster body | `clamp(12px, 3.9cqw, 20px)` |

A control inside the feature sets its own size. It does not use `font: inherit`. Site `.btn` labels stay `--text-meta`.

## Layout

- Overview stacks its chart panels in one column, `16px` apart.
- Highlights and Dimensions use a gallery of 3 columns and a `16px` gap. Below `700px` that becomes 2 columns and a `10px` gap.
- A tile is a `4:3` preview with `container-type: inline-size`, then the label under it.
- A standard poster is `4:5` with a `15px` radius. A ranking poster sizes to its cover grid: 3 columns up to 9 titles, 4 up to 16, 5 above that.
- A matters, time, or opening poster uses `min-height: 125cqw` so the cover row fits.
- The workshop is a centered column, at most `940px`. Settings sit in two columns up to `660px`, and one column below `380px`.
- Cover art is `2:3`. A matching-cover row on a poster is 7 columns.

## Preview states

Gallery tiles and opened card previews use one of three states. Card labels, filters, period controls, and profile navigation stay theme-aware in every state.

### Theme-aware placeholder

Use this state when there are no matching reviews, or when matching reviews have no artwork, including after a cover fails to load.

- The well uses a mix of the active surface and chart-grid tokens in light mode, and a mix of surface-elevated and canvas in dark mode. Light mode is a soft cool neutral. Dark mode is a subdued slate.
- Primary preview text uses `--color-text-primary`. The empty-state explanation uses the empty-state size `0.875rem` and `--color-text-secondary`.
- A grayed-out outer and inner diamond sits behind the copy. The pair uses the nest geometry: outer diamond for Execution, inner diamond for Enjoyment, and the nest gutter between them. Both diamonds use `--color-border-strong`. There is no inset placeholder rectangle and no dark artwork scrim.
- Dimension tiles use the dimension description as the primary line. The secondary line keeps the real count: `No ratings yet`, `No titles at this importance level`, `N marked Matters a lot`, or `N marked Matters a lot · Artwork unavailable`.
- Tiles stay links when the card can still be opened or a filter can still be changed.

### Artwork-backed preview

Use this state when a matching title has cover art that loaded.

- Gallery tiles and single-title posters use full-bleed artwork in both themes.
- Ranking and mosaic posters keep their cover grids on the dark artwork field.
- A dark readability gradient stays on full-bleed art.
- Every line of text on the art uses the explicit light preview colors. It does not inherit the page foreground.
- Hover and keyboard focus keep the existing cover scale and brightness change.
- If the cover fails to load, the preview falls back to the placeholder state and keeps the real count.

### Branded graphical preview

Enjoyment vs. Execution, Year in Review, Impression–Breakdown Gap, and My Top Games keep their designed compositions in both themes when the card has data.

- Year in Review shows the year as the large figure, then the review count.
- Enjoyment vs. Execution keeps the navy field and places the gray nest pair beside the headline. Mint enjoyment figures and gold execution figures stay on the opened card.
- My Top Games shows a row of up to three covers.
- Game Spotlight shows the title beside its cover. Personal Exception shows its headline beside its cover.
- Text on those compositions uses the explicit light preview colors.
- An empty branded card uses the theme-aware placeholder instead. The Highlights gallery shows the full set of cards.

Cover slots on a placeholder card or a matching-title list follow the placeholder well. Cover slots on an artwork or branded poster keep the dark poster treatment and light title text.

## Overview colors

Overview charts use the prototype series colors:

| Use | Color |
| --- | --- |
| Enjoyment, and Matters a lot | `#aef0ca` |
| Execution | `#c4afff` |
| Quite a bit | `#9274da` |
| A little bit | `#65738f` |

A selected layout control on Overview may use the sea green fill with `#14251d` text. These colors mark a series or an importance level. They are not stance colors and they are not the site accent. The words Enjoyment, Execution, and the importance names stay visible beside the color. Period controls, Games and Movies, and Only you / Public view use the theme surface, border, and foreground tokens.

## Motion

- Tile cover hover and keyboard focus: the cover scales to `1.06` and the filter moves from `brightness(.81) saturate(.84)` to `brightness(.97) saturate(.95)`, over `250ms ease`.
- Poster mosaic drift, on the large preview only: the cover track loops over `36s linear`.

Both stop when `prefers-reduced-motion` is set. Print also stops the mosaic. Chart hits may brighten on hover and focus. Nothing else loops.

## What stays outside this mandate

The site header, Games and Movies, the review list, evaluation pages, work pages, the dashboard, and the existing review and community share cards stay on `docs/UI_DESIGN_CONSTITUTION.md` and `docs/AGENT_MANDATES.md`.
