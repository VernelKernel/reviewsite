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

The intro card holds the cover, the title, and the diamonds. The charts are the full width of that column underneath. The diamonds show the same review twice, so a reader can see when the headline and the dimensions disagree.

- **Overall Impression** is the headline. Execution is one stance. Enjoyment is one stance. Both diamonds are solid.
- **Overall Break Down** is the judged dimensions. Each diamond blends those stances. It is not a new score.

The red note on the design mock ("the point is showing how their impression differs from the breakdown") is an explanation of the card. It is not page copy. Do not render it.

## Left charts

`EvaluationGraph` titles the two charts **Execution Break Down** and **Enjoyment Break Down**.

The visible title does not add Positive, Mixed, or Negative. The headline stance stays in the chart's accessible name, and in the color of the field and the points. Distance stays how much a dimension mattered.

That title format lives in `EvaluationGraph`. The published page and the builder and intake previews share the component, so they share the titles. Do not append the headline stance again in a preview.

## Right card

One `.panel.evaluation-panel.diamond-reading` inside `.evaluation-intro`, beside the cover. On that card the diamond block does not draw its own panel. It replaces the two lists that were titled "Execution breakdown" and "Enjoyment breakdown". Do not put those dimension rows back on this page, and do not move the diamonds back beside the chart.

The card holds two pairs side by side, then one legend. It is only as tall as its contents. It does not stretch to the chart.

| Pair | Visible heading | Outer diamond | Inner diamond |
| --- | --- | --- | --- |
| Left | Overall Impression | Execution headline, solid | Enjoyment headline, solid |
| Right | Overall Break Down | Execution dimensions, blended | Enjoyment dimensions, blended |

Headings use the existing panel label: `.evaluation-panel h2`, micro size, muted, uppercase tracking. The source strings are "Overall Impression" and "Overall Break Down". Each heading is centered on the top point of its diamond.

### Mapping

On this card:

- The inner diamond is Enjoyment.
- The outer diamond is Execution.

That is the same mapping as the nest emblem. Do not swap them. `docs/UI_DESIGN_CONSTITUTION.md` records it.

Both pairs use it. The legend is written once and applies to both.

### Impression fills

A headline is one stance. The diamond is that stance at full share through `paintInfluenceDiamond`, the same field as the breakdown and the nest. The field's own color standard is what shows: bright green for Positive, a lighter red for Negative, and gold for Mixed. Do not paint the raw token hex. A headline does not mix in the dimensions. A missing headline fills that diamond with `--color-border-strong`, the neutral gray. It is not a guessed stance. Do not use `--color-divided`. That yellow is for a population with no majority.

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

Those weights become shares of the diamond. The paint is `paintInfluenceDiamond`, the same field the nest uses. Positive gathers toward the top, Mixed through the middle, Negative toward the bottom tip. The field blends in the site's color space, so a review that holds more than one stance shows regions of those colors instead of a flat stripe. A stance with no weight is absent. It does not leave a gap and it does not keep a sliver. One stance only stays that solid color, so agreement with the impression pair still reads as the same solid.

Colors are the same three tokens as the impression pair. Other moods and dark mode supply the token values. Do not hard-code a hex in the component. Do not store the blend. Do not print the blend as a percentage or a score. Do not invent a Mixed judgment when the dimensions did not include one. The field only receives the stances those dimensions actually hold.

### Empty breakdown

A family with no judgments fills that diamond with `--color-border-strong`, the same neutral gray as a missing headline. The other diamond still shows when it has judgments. The gutter stays clear. Do not copy the headline color into an empty breakdown. The impression pair is allowed to be a stance color while the breakdown pair is gray. That difference is the point.

### Legend

Under both pairs, centered on the card, two lines. Text is `0.625rem` (10px) and `--color-text-muted`. Not a heading, not uppercase. That size is the legend class. Do not restyle it on the page. The two lines of text start at the same place. The solid mark sits in the same `0.8rem` column as the outline mark, centered on it, so the two diamonds share a vertical center.

| Mark | Copy |
| --- | --- |
| Solid diamond | inner diamond — Enjoyment |
| Outline diamond, no fill | outer diamond — Execution |

The marks match the mattered rings on the evaluation builder (`/games/{slug}/evaluate`), not a new scale:

- The solid mark's point-to-point size is `0.55rem`, the same as `.mattered-ring` ("A little bit").
- The outline mark's point-to-point size is `0.8rem`, the same as `.mattered-ring-middle` ("Quite a bit"). Larger than the solid mark, and still a legend mark.
- The outline stroke is `1.5`, in step with `.mattered-ring`'s `1.5px` stroke. No fill.

Both marks use `--color-text-primary`. On Core light that is the near-black `#17191C`. They are keys, not stances. Do not paint them green, yellow, or red. Do not use literal `#000`, which disappears in dark mode.

The marks are squares in a diamond orientation (point up), the same orientation as the pair art. They are not circles.

### Accessible names

The pictures are `aria-hidden`. A screen-reader line on each pair states the data the color cannot:

- Impression: "Overall Impression. Inner diamond, Enjoyment, {Positive, Mixed, Negative, or not selected}. Outer diamond, Execution, {stance}."
- Break down: "Overall Break Down. Inner diamond, Enjoyment, {each judged dimension, its stance, and its mattered label, or no dimensions judged}. Outer diamond, Execution, {the same}."

List the judgments. Do not describe the gradient as a percentage.

## Finish

Both pairs are painted the way the nest is painted.

- Geometry comes from `nestGeometry` through `readingFrame`. The outer radius, the frame, the hole, and the gutter are the nest's. The inner diamond is Enjoyment and the outer frame is Execution, the same mapping as the nest.
- Each layer is filled from this card's data through `paintInfluenceDiamond`. A headline is one stance at full share, so the diamond stays a single field color: bright green, lighter red, or gold. A breakdown with more than one stance uses that family's judged dimensions only: enjoyment in the inner diamond, execution in the outer frame.
- After the data is painted, `paintFacetSheen` lays the shared white-to-black wash, and `paintFacetRim` traces the outer edge, the hole, and the inner diamond. The wash uses `source-atop`, so it lights only pixels that already have data. The gutter stays clear. White and black in that wash are illumination, not stance colors.
- The canvas uses the nest's resting shadow: `drop-shadow(0 8px 12px color-mix(in srgb, black 18%, transparent))` on `.diamond-pair-canvas`, the same declaration as `.nest-emblem-canvas`. These diamonds are not controls, so they do not lift on hover.

The art is at most `7.5rem` wide and shrinks with the column. Two pairs sit in `repeat(2, minmax(0, 1fr))`.

## Geometry

A diamond is a square standing on a vertex, the same point-up diamond `radarPoint` draws for the nest. `readingFrame` pulls the outer vertex in by one device pixel, then keeps the nest frame and gutter. The clear gap is `holeRadius` to `innerRadius`.

## Where this does not go

- The nest emblem and the glance shapes keep their own geometry and their own mapping.
- The work overview page keeps its population charts and its gap panel. Those do not become this card.
- The builder and intake previews show this same card above the charts. It updates as the form changes. A headline or a family with no judgments stays the empty gray. The card does not draw its own panel there. The charts under it stay this graph.
- A reviewer profile review card reuses the two pairs, stacked, without the headings or the legend. Hover names the inner diamond Overall Enjoyment and the outer diamond Overall Execution.
- Community radar shapes do not read Mattered.

## Share images

The share image opens with the cover and title, then this same pair, then the two radar charts in one stage. `renderReadingCard` paints it. A published evaluation and a population reading (critics or audience) share that frame.

- One review uses `impressionFill` and `breakdownFill`, the same fills as the page. Execution is the left chart and Enjoyment is the right chart. The reviewer name stays off the image. Stats sits under the stage. Completion reads as the selected label, such as Substantial Amount.
- A population uses `distributionFill` for the headlines and `combinedDistributionFill` for the dimensions. Each judgment counts once. There is no mattered weight. One stance is still solid, and a family with no judgments is still the empty gray. The stage matches the work page: Enjoyment on the left, Execution on the right, the same titles, and the Show points state from the page. The chip is Critics or Audience, with the sample line.

## Do not

- Do not put Positive, Mixed, or Negative back on the visible chart titles.
- Do not restore the right-hand dimension lists on the published evaluation.
- Do not swap the mapping. The inner diamond is Enjoyment. The outer diamond is Execution.
- Do not fill the gutter, and do not replace the facet wash with a flat color.
- Do not average a breakdown into one mixed hex. Each present stance stays visible through the influence field.
- Do not paint the breakdown as a flat stripe. Use `paintInfluenceDiamond`.
- Do not hard-code theme colors, and do not branch the component on mood.
- Do not store a blend, a band height, or a diamond score.
- Do not add a caption that explains the difference between the two pairs.
