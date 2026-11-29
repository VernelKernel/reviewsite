# Evaluation diamond reading

Reference page: `http://localhost:3003/games/aion-2/reviews/work`

The same card is `EvaluationRecord` for every published evaluation (`/games/{slug}/reviews/{reviewer}`, and the movie equivalent). Do not build a second version for one title.

This is the standing design for that page. `AGENTS.md` points here. Follow it until the design itself is changed in this file.

Source:

- `src/components/evaluations/diamond-reading.tsx`
- `src/components/evaluations/diamond-pair-art.tsx`
- `src/components/evaluations/diamond-pair-paint.ts`
- `src/lib/evaluations/diamond-reading.ts`
- `src/lib/evaluations/facet-depth.ts`
- `src/lib/evaluations/nest-geometry.ts`
- `src/components/evaluations/evaluation-record.tsx`
- `src/components/evaluations/evaluation-graph.tsx`
- `src/design-system/components.css` (`.diamond-reading`, `.diamond-key-solid`, `.diamond-key-outline`)

The paired layout notes are `docs/evaluation-page-layout.md`. The radar field is unchanged and still follows `docs/graph-behavior.md`. This card does not replace that field.

## What the card is for

The left stage keeps the two charts. The right column is one card that shows the same review twice, so a reader can see when the headline and the dimensions disagree.

- **Overall Impression** is the headline. Execution is one stance. Enjoyment is one stance. Both diamonds are solid.
- **Overall Break Down** is the judged dimensions. Each diamond blends those stances. It is not a new score.

The red note on the design mock ("the point is showing how their impression differs from the breakdown") is an explanation of the card. It is not page copy. Do not render it.

## Left charts

`EvaluationGraph` titles the two charts **Execution Break Down** and **Enjoyment Break Down**.

The visible title does not add Positive, Mixed, or Negative. The headline stance stays in the chart's accessible name, and in the color of the field and the points. Distance stays how much a dimension mattered.

That title format lives in `EvaluationGraph`. The published page and the builder and intake previews share the component, so they share the titles. Do not append the headline stance again in a preview.

## Right card

One `.panel.evaluation-panel.diamond-reading` in `.evaluation-side`. It replaces the two lists that were titled "Execution breakdown" and "Enjoyment breakdown". Do not put those dimension rows back on this page.

The card holds two pairs side by side, then one legend. It is only as tall as its contents. It does not stretch to the chart.

| Pair | Visible heading | Outer diamond | Inner diamond |
| --- | --- | --- | --- |
| Left | Overall Impression | Enjoyment headline, solid | Execution headline, solid |
| Right | Overall Break Down | Enjoyment dimensions, blended | Execution dimensions, blended |

Headings use the existing panel label: `.evaluation-panel h2`, micro size, muted, uppercase tracking. The source strings are "Overall Impression" and "Overall Break Down".

### Mapping

On this card:

- The inner diamond is Execution.
- The outer diamond is Enjoyment.

That mapping is the opposite of the nest emblem. The nest stays outer execution, inner enjoyment. Do not "correct" either one to match the other. `docs/UI_DESIGN_CONSTITUTION.md` records the split.

Both pairs use it. The legend is written once and applies to both.

### Impression fills

A headline is one of the three stances the rest of the site already uses. The diamond is a solid fill of that token:

| Stance | Token | Core light |
| --- | --- | --- |
| Positive | `--color-positive` | `#1F7A4D` |
| Mixed | `--color-caution` | `#9A6700` |
| Negative | `--color-negative` | `#B42318` |

No second color, and no mix with the dimensions. A missing headline fills that diamond with `--color-border-strong`, the neutral gray. It is not a guessed stance. Do not use `--color-divided`. That yellow is for a population with no majority.

The outer diamond is a frame. The inner diamond sits inside it. The band between them is the nest gutter, and it stays clear so the card surface shows through. Do not fill that gap with the outer color.

### Breakdown blend

Each diamond blends only its own family. Execution dimensions never enter the Enjoyment diamond, and the reverse. Unjudged dimensions are omitted. They are not a fourth color and they are not Mixed.

Weight is how much that dimension mattered. Stance is the color. Do not turn stance into weight.

| Mattered | Weight |
| --- | --- |
| Matters a lot | 3 |
| Quite a bit | 2 |
| A little bit | 1 |
| No mattered value (older judgments) | 1 |

The fallback weight is equal participation. Do not invent a mattered level for a judgment that has none.

The fill runs from the top vertex to the bottom vertex:

1. Sum the weight of each stance.
2. Positive takes the top band, Mixed the middle, Negative the bottom.
3. A band's height is that stance's share of the total weight.
4. A stance with no weight is left out. It does not leave a gap and it does not keep a sliver.
5. One stance only: the diamond is that solid color. Agreement with the impression pair then reads as the same solid.
6. Positive beside Mixed, or Mixed beside Negative: blend across `0.08` of the diamond height (`BREAKDOWN_BLEND`), half of that on each side of the boundary, and never more than half of either band.
7. Positive directly beside Negative, because Mixed has no weight: a hard edge. Do not blend green into red. That pass goes brown, and it would invent a Mixed reading.

Colors are the same three tokens as the impression pair. Other moods and dark mode supply the token values. Do not hard-code a hex in the component. Do not store the blend. Do not print the blend as a percentage or a score.

### Empty breakdown

A family with no judgments fills that diamond with `--color-border-strong`, the same neutral gray as a missing headline. The other diamond still shows when it has judgments. The gutter stays clear. Do not copy the headline color into an empty breakdown. The impression pair is allowed to be a stance color while the breakdown pair is gray. That difference is the point.

### Legend

Under both pairs, left aligned, two lines. Text is `--text-meta` and `--color-text-muted`. Not a heading, not uppercase.

| Mark | Copy |
| --- | --- |
| Solid diamond | Inner diamond represents Execution |
| Outline diamond, no fill | Outer diamond represents Enjoyment |

The marks match the mattered rings on the evaluation builder (`/games/{slug}/evaluate`), not a new scale:

- The solid mark's point-to-point size is `0.55rem`, the same as `.mattered-ring` ("A little bit").
- The outline mark's point-to-point size is `0.8rem`, the same as `.mattered-ring-middle` ("Quite a bit"). Larger than the solid mark, and still a legend mark.
- The outline stroke is `1.5`, in step with `.mattered-ring`'s `1.5px` stroke. No fill.

Both marks use `--color-text-primary`. On Core light that is the near-black `#17191C`. They are keys, not stances. Do not paint them green, yellow, or red. Do not use literal `#000`, which disappears in dark mode.

The marks are squares in a diamond orientation (point up), the same orientation as the pair art. They are not circles.

### Accessible names

The pictures are `aria-hidden`. A screen-reader line on each pair states the data the color cannot:

- Impression: "Overall Impression. Inner diamond, Execution, {Positive, Mixed, Negative, or not selected}. Outer diamond, Enjoyment, {stance}."
- Break down: "Overall Break Down. Inner diamond, Execution, {each judged dimension, its stance, and its mattered label, or no dimensions judged}. Outer diamond, Enjoyment, {the same}."

List the judgments. Do not describe the gradient as a percentage.

## Finish

Both pairs are painted the way the nest is painted.

- Geometry comes from `nestGeometry` through `readingFrame`. The outer radius, the frame, the hole, and the gutter are the nest's. The inner diamond is Execution and the outer frame is Enjoyment. That mapping stays the opposite of the nest.
- Each layer is filled from this card's data. A solid stance is one token. A breakdown blend runs from that layer's own top vertex to its own bottom vertex, so the inner diamond shows its whole blend and the outer frame shows its own.
- After the data is painted, `paintFacetSheen` lays the shared white-to-black wash, and `paintFacetRim` traces the outer edge, the hole, and the inner diamond. The wash uses `source-atop`, so it lights only pixels that already have data. The gutter stays clear. White and black in that wash are illumination, not stance colors.
- The canvas uses the nest's resting shadow: `drop-shadow(0 8px 12px color-mix(in srgb, black 18%, transparent))` on `.diamond-pair-canvas`, the same declaration as `.nest-emblem-canvas`. These diamonds are not controls, so they do not lift on hover.

The art is at most `7.5rem` wide and shrinks with the column. Two pairs sit in `repeat(2, minmax(0, 1fr))`.

## Geometry

A diamond is a square standing on a vertex, the same point-up diamond `radarPoint` draws for the nest. `readingFrame` pulls the outer vertex in by one device pixel, then keeps the nest frame and gutter. The clear gap is `holeRadius` to `innerRadius`.

## Where this does not go

- The nest emblem and the glance shapes keep their own geometry and their own mapping.
- The work overview landscape is a population chart. It does not grow this card.
- The builder's Key impressions list keeps its stance meters and its dimension rows. That list is the form preview, not this card.
- Community shapes do not read Mattered, and they do not use this blend.

## Do not

- Do not put Positive, Mixed, or Negative back on the visible chart titles.
- Do not restore the right-hand dimension lists on the published evaluation.
- Do not swap this card's inner and outer mapping to match the nest.
- Do not fill the gutter, and do not replace the facet wash with a flat color.
- Do not average a breakdown into one mixed hex. Each present stance stays visible in proportion to its weight.
- Do not blend Positive directly into Negative.
- Do not hard-code theme colors, and do not branch the component on mood.
- Do not store a blend, a band height, or a diamond score.
- Do not add a caption that explains the difference between the two pairs.
