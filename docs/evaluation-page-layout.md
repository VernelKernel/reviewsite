# Evaluation page layout

Reference page: `http://localhost:3000/games/ace-combat-8-wings-of-theve/reviews/midknightranger`

The same layout is `EvaluationRecord` for every published evaluation (`/games/{slug}/reviews/{reviewer}`, and the movie equivalent). The work overview in `docs/work-overview-layout.md` is built to match this page. When a width or alignment is in question, copy this page rather than stretching the overview to the shell.

Source:

- `src/components/evaluations/evaluation-record.tsx`
- `src/components/evaluations/evaluation-nav.tsx`
- `src/components/evaluations/evaluation-graph.tsx`
- `src/components/evaluations/diamond-reading.tsx`
- `src/lib/evaluations/diamond-reading.ts`
- `src/design-system/components.css` (`.evaluation-page`, `.evaluation-hero`, `.evaluation-board`, `.evaluation-overview`, `.diamond-reading`)

The right-hand diamond card is specified in `docs/evaluation-diamond-reading.md`. This layout doc does not restate that blend.

## Width system

The page is `.page.shell.evaluation-page`.

`.shell` is `min(var(--content-max), 100% - 2 × page gutter)`. On Core, `--content-max` is `clamp(70rem, 88vw, 108rem)` and the gutter is `clamp(1.5rem, 3vw, 3rem)`.

`.evaluation-page` sets the tracks shared with `.work-page`:

```text
[ rail: 11rem + space-7 ] [ main: minmax(0, --content-focus) ] [ leftover: minmax(0, 1fr) ]
```

`space-7` is `3rem`, so the rail track is `14rem`. `--content-focus` is `80rem` on Core. Direct children span from `rail-start` through `main-end`. The leftover `1fr` is empty space on the right once the shell is wider than about `94rem`. Leave it empty.

The share banner is the exception. `.evaluation-page > .share-banner` starts at `main-start`, so it lines up with the reading column and does not include the rail.

At a 1440px viewport on Core, measured on this layout: the content span is about `1267px`, the poster is `120 × 159`, the main column starts near `x = 303` and is about `1043px`, the chart stage is about `662px`, the side panels are about `365px`, and details, strengths, and related reviews are about `793px` (`min(76%, 58rem)`). The share banner is the `1043px` main column.

## Regions, top to bottom

### Hero

`.evaluation-hero` is three columns, `align-items: end`:

```text
[ poster 7.5rem ] [ title, reviewer ] [ genre card, 14rem to 20rem ]
```

Gap is `space-5`.

- Poster: `.evaluation-poster` is `7.5rem` wide. Height follows `--hero-ratio` (`3 / 4` on Core). It is smaller than the work-overview poster. The overview is the work; this page is one reading of it.
- Copy: kicker is "{type} review". The `h1` is the work title and links to the overview. Under the title, the reviewer handle uses the kicker's size and muted color and links to the reviewer. The enjoyment/execution sentence stays off this header.
- Genre card: genre chips linking to Discover. The card is omitted when the work has no genres. It sits on the baseline of the title block (`align-items: end`), not stretched to a tall poster.

### Board

`.evaluation-board` is `11rem` and `minmax(0, 1fr)` with column gap `space-7`. That matches the work overview's rail and main.

The nav is sticky at `top: 5.5rem`:

| Item | Target |
| --- | --- |
| Overview | `#overview` |
| Graph | `#graph` on the chart stage |
| Details | `#details` |
| Related reviews | `#related` |

Current item comes from the hash. Empty hash means Overview.

### Overview block

`.evaluation-overview` is `minmax(0, 1.45fr)` and `minmax(15rem, 0.8fr)`, `align-items: start`. The work overview's `.dimension-shape` uses this same ratio.

- Column 1: one chart stage (`#graph`), then the "At a glance" card (platform, playtime, completion, lens, access). Glance is omitted when nothing qualifies. The stage holds two charts. Execution is on the left and plots judged work dimensions. Enjoyment is on the right and plots judged enjoyment dimensions. The visible titles are "Execution Break Down" and "Enjoyment Break Down". They do not name the headline stance. On a single review, distance is how much that dimension mattered: the inner ring is "A little bit", the middle ring is "Quite a bit", and the outer ring is "Matters a lot". Color stays the stance. Community shapes are unchanged. A family with fewer than three judgments keeps its points and does not close a shape. A family with none says so.
- Column 2: `.evaluation-side` spans both rows and holds one diamond card. The rule for that card is `docs/evaluation-diamond-reading.md`. The side column is only as tall as the card. It does not stretch into an empty card beside the graph. Work dimensions stay off the enjoyment chart. Enjoyment dimensions stay off the execution chart.

### Narrow text

These three share `max-width: min(76%, 58rem)`:

- Strengths and weaknesses (`.evaluation-cards`). Either card is omitted when that polarity is empty.
- Details (`#details`): standard note, review title, body paragraphs, import provenance, review date. The prose inside details is `max-width: none` so it uses the `58rem` cap rather than a second, narrower measure.
- Related reviews (`#related`): other published evaluations of this work, reviewer name and headline.

Do not let these run the full main column. The graph is the wide object. The writing is the narrow one.

### Share banner

`EvaluationShare` renders after the board, as a direct child of `.evaluation-page`, aligned to the main column only.

## Breakpoints

`1100px`:

- Hero becomes poster plus copy. The impression card spans both columns underneath.
- Overview becomes one column. Graph, glance, and side panels stack in source order.
- Strengths, details, and related reviews drop the `58rem` cap.

`860px`:

- Page grid collapses to one column, and the share banner does too.
- Hero and board stack.
- Nav becomes a horizontal scroller, `position: static`, links `flex: 0 0 auto`.
- Poster is `min(8.5rem, 42%)`.

## Do not

- Do not make the hero, the writing, and the share banner one shared width.
- Do not stretch the side panels to the graph.
- Do not put the headline stance back on the chart titles, and do not turn the side column back into dimension lists. The diamond card in `docs/evaluation-diamond-reading.md` is the side column.
- Do not move the share banner into the rail column.
- Do not duplicate this page per theme. Poster shape comes from `--hero-ratio`. Focus width comes from `--content-focus`.
