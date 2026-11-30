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

### Board

`.evaluation-board` is `11rem` and `minmax(0, 1fr)` with column gap `space-7`. The nav and the reading column start on the same row. The nav is sticky at `top: 5.5rem`:

| Item | Target |
| --- | --- |
| Overview | `#overview` |
| Graph | `#graph` on the chart stage |
| Details | `#details` |
| Related reviews | `#related` |

Current item comes from the hash. Empty hash means Overview.

### Intro card

`.evaluation-intro` is the first row of the reading column. It is one surface: kicker, work title, cover, reviewer name, and the diamond card.

```text
[ kicker ]
[ title ]
[ poster 7.5rem | diamonds ]
[ name under the poster ]
```

- Poster: `.evaluation-poster` is `7.5rem` wide. Height follows `--hero-ratio` (`3 / 4` on Core). The reviewer name sits under it, centered, at the kicker size and muted color, and links to the reviewer. A long name wraps inside the poster width.
- Copy: kicker is "{type} review". The `h1` is the work title and links to the overview. The enjoyment/execution sentence stays off this header.
- Diamonds: `DiamondReading` is centered on the card. A column the same width as the poster balances the right side, so Overall Impression, Overall Break Down, and the legend share that center. Inside this card the diamonds do not draw a second panel. The rule for them is `docs/evaluation-diamond-reading.md`.

Genre chips sit in `.impression-card` on the next grid column, aligned to the top of the intro card. They are not inside the intro card. The card is omitted when the work has no genres. The chart, the glance, and the details stay in the first column, so they match the intro card's width and do not run under the genres.

### Overview block

`.evaluation-overview` is one column, the same width as the intro card.

- One chart stage (`#graph`), then the "At a glance" card (platform, playtime, completion, lens, access). Glance is omitted when nothing qualifies. The stage holds two charts. Execution is on the left and plots judged work dimensions. Enjoyment is on the right and plots judged enjoyment dimensions. The visible titles are "Execution Break Down" and "Enjoyment Break Down". They do not name the headline stance. On a single review, distance is how much that dimension mattered: the inner ring is "A little bit", the middle ring is "Quite a bit", and the outer ring is "Matters a lot". Color stays the stance. Community shapes are unchanged. A family with fewer than three judgments keeps its points and does not close a shape. A family with none says so.
- Details (`#details`) follows the glance, at the same width. The review text wraps inside that column.

### Narrow text

Strengths and weaknesses (`.evaluation-cards`) and related reviews (`#related`) share `max-width: min(76%, 58rem)`. Either strengths card is omitted when that polarity is empty. Related reviews are the other published evaluations of this work.

### Share banner

`EvaluationShare` renders in the reading column, under the details, so it stays inside the same width as the intro card.

## Breakpoints

`1100px`:

- The genre card drops under the intro card. Charts, glance, and details stay one column.
- Strengths and related reviews drop the `58rem` cap.

`860px`:

- Page grid collapses to one column, and the share banner does too.
- The board stacks. The nav becomes a horizontal scroller, `position: static`, links `flex: 0 0 auto`.
- The intro row stacks. The poster is `min(8.5rem, 42%)`, and the name stays under it.

## Do not

- Do not put the diamonds back beside the chart. They belong in the intro card, beside the cover.
- Do not put the headline stance back on the chart titles, and do not turn the diamonds back into dimension lists.
- Do not move the share banner into the rail column.
- Do not duplicate this page per theme. Poster shape comes from `--hero-ratio`. Focus width comes from `--content-focus`.
