# FRAME UI Design Constitution

This document is the authority for how FRAME looks. It describes the system that is implemented, not a redesign that has not been built.

Three layers have different jobs. Do not collapse them.

| Layer | Where it lives | What it decides |
| --- | --- | --- |
| Design tokens | `src/design-system/theme-types.ts`, `src/design-system/themes/`, emitted by `src/design-system/theme-css.ts` | The values: type sizes, colors, spacing, radii, shadows, motion. Mood and light/dark change tokens. They do not change which role a piece of content has. |
| Shared components and classes | `src/design-system/components.css` and the components under `src/components/` | How a recurring element looks and behaves: a button, a synopsis, a review comment, a fact row, a card. |
| This constitution | `docs/UI_DESIGN_CONSTITUTION.md` | When and why a token or class is used. Equivalent content must use the same role. |

Feature components must not hard-code colors, type sizes, radii, shadows, or spacing. They use a shared class, and that class uses tokens. A page must not override the size, color, or weight of a shared role. Reviewer Overview, Dimensions, and Highlights are the exception in `docs/REVIEWER_TASTE_UI.md`, and only inside `.reviewer-taste`.

The Cursor rule in `.cursor/rules/design-system.mdc` points here. Read this file before adding or restyling a page.

## 1. Visual philosophy

FRAME is one product with several moods. Core is the default: editorial, analytical, and at ease with entertainment. Other moods change token values. They do not get their own pages or components.

The work's artwork stays more important than the site chrome. Evaluation color (positive, mixed, negative) reports a judgment. It is never a brand color. Accent is for interaction only.

Similar content uses one treatment wherever it appears. Different purposes may use different treatments. A discovery card and a review page share the same tokens and the same button, and they do not have to share the same card.

## 2. Mandatory rules

1. This constitution governs UI work across the application.
2. Equivalent content uses the shared class for that role.
3. Use tokens. Do not introduce a one-off size or color because it is convenient.
4. Do not override a shared role on a single page. If the role is wrong, change the shared class, or give the content its actual role.
5. Reuse shared components. Do not copy a component to change a few styles.
6. Heading level follows the outline. Visual size follows the role in section 3, which is not always the browser default for that heading level.
7. Keep keyboard focus visible. Interactive controls use `cursor: pointer` and have hover, focus-visible, active, and disabled states where they apply.
8. Respect `prefers-reduced-motion`. The stylesheet already disables animation and transition under that preference.
9. Do not use positive, caution, or negative as decoration.
10. Do not change evaluation logic, data, routing, or workflows in order to tidy the UI.
11. An intentional exception is written in section 12. An undocumented exception is a bug.
12. If a new visual need appears, add or change the token and the shared class, then update this document in the same change.

## 3. Typography

Fonts come from the active theme. On Core, body text is Source Sans 3 and display text is DM Sans. Body line height is `--leading-body` (1.65 on Core).

Sizes, Core light, at a 16px root:

| Token | Core value | Role |
| --- | --- | --- |
| `--text-display` | 3.25rem (52px) | `.display` only. Marketing and the homepage statement. Not a work title. |
| `--text-h1` | 2.5rem (40px) | Page title. The work title, the record title, the evaluation title, and ordinary `h1` elements. |
| `--text-h2` | 1.85rem (29.6px) | Editorial section title. `h2` inside a normal page, such as Related works. |
| `--text-h3` | 1.35rem (21.6px) | Subheading and the wordmark size. Default `h3`. |
| `--text-body` | 1.0625rem (17px) | Text fields, selects, and textareas only. The control sets this size itself. |
| `--text-meta` | 0.875rem (14px) | Metadata, labels, review comments, the work synopsis, the one-line impression, fact values, record navigation, buttons, chips. |
| `--text-micro` | 0.75rem (12px) | Kickers, captions, and uppercase panel labels. |

`--text-lede` does not exist. The page introduction is the class `.lede` at `1.15rem` with `--color-text-secondary`. That size is part of the shared class, not a per-page choice. Do not set a different font size on `.lede`.

### Size is declared

The page default is `--text-meta`. That is the backstop, not a role. A visible role sets `font-size` on its own class. It does not inherit a size from `body`, and it does not inherit a size from a wrapper.

Do not set `font: inherit` on text or on a control. The `font` shorthand discards `font-size`, and the element then takes whatever size wraps it. Set `font-family: inherit` when the family should follow the theme, and set `font-size` to the role's token on the next line.

`--text-body` is declared on `.search-form input` and on `.field` controls. Evaluation builder fields declare `--text-meta`. No other role uses `--text-body`.

### Roles

Use the class. Do not restyle the content in the page.

| Role | Class | Size | Color | Notes |
| --- | --- | --- | --- | --- |
| Page title | `h1` | `--text-h1` | primary | Display font, weight 560. |
| Display statement | `h1.display` or `.display` | `--text-display` | primary | The homepage and the new-review entry. Shrinks to 2.3rem below 860px. |
| Editorial section | `h2` | `--text-h2` | primary | Related works, discover shelves, compare page sections. |
| Panel label | `h2` inside `.evaluation-panel`, `.note-card`, `.evaluation-details`, `.evaluation-related` | `--text-micro` | muted | Uppercase, weight 650, letter-spacing 0.08em. This `h2` is a label, not a title. |
| Column title | `.column-head h2` | `--text-h3` | primary | Critics and Audience on the overview. |
| Landscape label | `.shape-gap h3`, `.landscape .split h3`, `.paired-heading` | `--text-meta` | primary | Enjoyment and Execution labels inside a landscape. A label, not an editorial heading. |
| Page introduction | `.lede` | 1.15rem | secondary | Instructions under a page title: sign in, discover, compare, errors. Not a work synopsis. Settings does not use `.lede`. |
| Work synopsis | `.synopsis` | `--text-meta` | secondary | The same synopsis on the overview and on details. Overview removes the measure cap so the column can use its own width. |
| Review impression | `.impression-line` | `--text-meta` | primary | Display font, weight 560. The one-line summation on a review card. It is not a heading. |
| Review comment, primary reading | `.evaluation-details .prose` | `--text-meta` | primary | The written review on the evaluation page, where the comment is the subject. |
| Review comment, supporting | `.review-list .prose`, `.excerpt-body` | `--text-meta` | muted | The same comment in the audience list and in the overview excerpt. |
| Review section heading, primary reading | `.review-heading` | `calc(var(--text-h3) - 2px)` | primary | Section titles in the written review, including the review title above them. On Core that is 19.6px, two pixels under the subheading size. |
| Review section heading, list | `.review-list .prose h3` | inherits the comment size | inherits | Must not jump back up to `--text-h3`. The list rule wins over `.review-heading`. |
| Metadata and labels | `.meta`, `.context-line`, `.provenance`, `.fact-list dt`, `.sample-note`, `.review-platform` | `--text-meta` | muted | Timestamps, platform, imported-from lines, fact labels, and the reviewer biography or source note. A reviewer note is not a page introduction. |
| Failure banner | `.form-error` | `--text-meta` | `--color-negative` | A failed save or a missing requirement. Red border, pink fill (`--color-negative-soft`), red text. |
| Success banner | `.builder-status` | `--text-meta` | `--color-positive` | A saved draft or a published note. Green border, light green fill (`--color-positive-soft`), green text. The draft note says “Draft saved”. The published note says “Published.” Both add the review-experience placement sentence. |
| Common message | `.empty`, `.evaluation-chart-empty`, `.field-missing` | `--text-meta` | primary, or `--color-negative` for `.field-missing` | Empty states, chart placeholders, and the note under a field that is missing. The same size as labels. Not a heading, not `.lede`, and not body type. A missing field also uses a `--color-negative` border on that control. |
| Account section | `.account-section h2` | `--text-meta` | primary | Reviews, followed reviewers, and tools on the account. A list label, not an editorial section title. Not a settings heading. |
| Settings page title | `.settings-page h1` | 1.75rem (28px) | primary | Settings and delete account. Display font, weight 560. Smaller than the editorial page title because the page is a control surface. |
| Settings section heading | `.settings-section h2`, `.danger-zone h2` | 1.1875rem (19px) | primary, or `--color-negative` in the danger zone | Sentence case. Display font, weight 560. An icon may sit beside it. |
| Settings row title | `.settings-row-title` | `--text-meta` | primary | Weight 560. The name of a preference. Optional `.settings-row-help` is `--text-micro` and muted. |
| Settings identity name | `.account-identity-name` | 1.125rem (18px) | primary | Display font, weight 560. Not a page title. |
| Field helper | `.field-help` | `--text-micro` | muted | Constraint or placement under a field. Not a page introduction. |
| Account status | `.account-status` | `--text-meta` | muted, or `--color-positive` when verified | “Email verified” includes a check icon. “Email not verified” is words only. |
| Experience list label | `.experience-list h3` | `--text-meta` | primary | “How much critics experienced” and the same list for the audience. A list label, not a subheading. |
| Dialog title | `.confirm-dialog h2` | `--text-h3` | primary | The title inside a confirmation dialog. |
| Account list title | `.account-block .reviewer-link` | `--text-meta` | primary | A review title or followed reviewer on the account. The reviewer name on a review card stays 1.2rem. |
| Fact value | `.fact-card .fact-list dd`, `.record-facts dd` | `--text-meta` | primary | Released, creators, publisher, genres, platforms. Same size as the label, primary color so the value reads as the content. |
| Kicker | `.kicker` | `--text-micro` | muted | Uppercase, letter-spacing 0.12em. Work type, record back-link, account label. |
| Diamond legend | `.diamond-reading-legend` | 0.625rem (10px) | muted | The two key lines under the evaluation diamonds, centered on the card: "inner diamond — Enjoyment" and "outer diamond — Execution". The words start together. Not a heading. |
| Card label | `h4`, `h5`, `h6` | `--text-meta` | primary | Critics and Audience labels on a catalog card. Not a section heading. |
| Button label | `.btn`, and every other `button` | `--text-meta` | depends on variant | See section 6. Never the page body size. |
| Primary category link | `.nav-category` | 1rem (16px) | `--color-nav-foreground`; Games or Movies color when hovered, focused, or current | Space Grotesk, weight 600. Games and Movies only. Icon, label, and a diamond that stays inside the link. Not a button, and not an underline. About is not in this row. |
| Record navigation | `.record-tabs a`, `.evaluation-nav a`, `.work-nav-action` | `--text-meta` | secondary, current item primary | Record tabs keep the accent underline. They are not the primary category links. |
| Chip | `.chip` | `--text-meta` | secondary | |
| Experience pill | `.experience-pill` | `--text-meta` | `--color-experience-substantial` or `--color-experience-limited` | Dashboard label only. Substantial to Completion is a blue border, light blue fill, and blue text. Limited Completion is a gold border, light yellow fill, and gold text. Not a button. |
| Publication state | `.state-pill` | `--text-meta` | `--color-experience-substantial` or `--color-positive` | Draft and Published, wherever a review's state is named. `.state-pill-draft` is a blue border, light blue fill (`--color-experience-substantial-soft`), and blue text. `.state-pill-published` is a green border, light green fill (`--color-positive-soft`), and green text. Same shape as `.experience-pill`. A label, not a button. Any other state stays `.meta`. |
| Compact card title | `.work-card h2`, `.work-card h3`, `.compare-column-body h2` | 1.15rem | primary | Dense catalog and compare cards. Not the page title. |
| Home strip title | `.home-review-body h3` | 1.05rem | primary | Denser than a catalog card. Intentional. |
| Reviewer name on a card | `.reviewer-link` | 1.2rem | primary | Display font. Same class on the overview excerpt and the audience card. |

Weights in use: 400 for body, 560 for display headings and the impression, 620 for stance words, 650 for panel labels and card titles that set it.

## 4. Color

Tokens are semantic. Core light is listed. Dark mode and other moods replace the values. Slightly Game-Native keeps Core's positive, caution, negative, and experience colors in both modes, including the soft fills. Its own values are the neutrals, the accent, and the chart stage. Do not paste a hex value into a component.

| Token | Core light | Use |
| --- | --- | --- |
| `--color-text-primary` | `#17191C` | Titles, fact values, primary review comments, the impression, primary buttons' contrast. |
| `--color-text-secondary` | `#34383D` | Page introductions, the synopsis, secondary buttons' border context. |
| `--color-text-muted` | `#737981` | Labels, metadata, kickers, supporting review comments, panel labels. |
| `--color-canvas` | `#F7F7F5` | Page background. |
| `--color-surface` | `#FFFFFF` | Cards, fields, secondary buttons. |
| `--color-surface-elevated` | `#FFFFFF` | Art wells and raised areas. |
| `--color-border` | `#D9DCE0` | Hairline dividers and card edges. |
| `--color-border-strong` | `#B7BCC3` | Fact rule, field borders, secondary button borders. |
| `--color-accent` | `#3157D5` | Interaction: primary button, current tab mark, focus, link hover. |
| `--color-positive` | `#1F7A4D` | A positive stance. Also the Published pill and the success banner: border and text. |
| `--color-caution` | `#9A6700` | A mixed stance. |
| `--color-negative` | `#B42318` | A negative stance. Also failure, invalid fields, and destructive actions. The danger button uses this fill with `--color-canvas` text. |
| `--color-divided` | `#FFF200` | A reading with no majority. Same yellow in every mood. |
| `--color-experience-substantial` | `#2F5BD0` | Substantial-to-completion pill text and border, the Audience overall toggle, and the Draft pill. |
| `--color-experience-substantial-soft` | `#E7EEFB` | Substantial-to-completion pill fill. |
| `--color-experience-limited` | `#8A6A12` | Limited-completion pill text and border. |
| `--color-experience-limited-soft` | `#FBF6DE` | Limited-completion pill fill. |

Stance text uses `.stance-positive`, `.stance-mixed`, and `.stance-negative`. Those classes are the only place evaluation color is applied to words. Do not color a heading or a button with them.

Games and Movies navigation colors are entertainment identity. They are not a positive stance, a mixed stance, success, warning, or error. Do not point `.nav-category` at `--color-positive`, `--color-caution`, or their soft fills. Every mood uses the same values. Dark mode replaces them.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-nav-foreground` | `#1B3A5C` | `#E6EDF5` | Resting Games and Movies ink. FRAME navy in light mode. |
| `--color-nav-games` | `#247B53` | `#74CFA0` | Games foreground and diamond on hover, focus, and the current page. |
| `--color-nav-games-soft` | `#DCEEE3` | `#1C3D30` | Games fill on hover, focus, and the current page. |
| `--color-nav-movies` | `#A16A19` | `#E4B56A` | Movies foreground and diamond on hover, focus, and the current page. |
| `--color-nav-movies-soft` | `#F5E8D2` | `#3A2E1A` | Movies fill on hover, focus, and the current page. |

Links inherit their parent's text color and underline. Hover uses accent. A link inside muted comment text stays muted until hover. Primary navigation in section 7 does not use accent for its hover color.

Disabled controls drop to opacity 0.55 and `cursor: not-allowed`.

## 5. Spacing and layout

Spacing tokens run from `--space-1` (0.25rem) through `--space-8` (4.5rem).

| Token | Core | Use |
| --- | --- | --- |
| `--page-gutter` | `clamp(1.5rem, 3vw, 3rem)` | Page inset. |
| `--content-max` | `clamp(70rem, 88vw, 108rem)` | `.shell` width. |
| `--content-focus` | 80rem | The main column on work and evaluation pages. |
| `--measure` | 68ch | Reading measure for `.lede`, `.synopsis`, and `.prose`. |

`.page` pads with `--space-7` above and `--space-8` below. A work overview's main column then uses `--space-7` between regions. Do not also add section margin inside that column.

Cards use `--radius-md`, `--shadow-card`, and padding of `--space-4` or `--space-5`. The fact block on a work is not a card: no fill, no radius, no shadow, only a left border.

Work and evaluation pages share the rail described in `docs/work-overview-layout.md` and `docs/evaluation-page-layout.md`. Change a shared track only when both pages should move together.

Below 860px, multi-column layouts stack. The fact list on a record stacks to one column. The fact card beside a synopsis keeps its label column. Display headings shrink to 2.3rem.

## 6. Components

### Buttons

Every button is `--text-meta`, including a button that does not use `.btn`. A button-like link uses `.btn` plus one variant, and that link is the same size.

A button must not throw away its font size. Do not set `font: inherit` on a button. The `font` shorthand discards `font-size`, and the control then adopts the page body size. Set `font-family: inherit` and keep `font-size: var(--text-meta)`.

| Class | Treatment |
| --- | --- |
| `button` | Metadata size. The base rule. A later rule must not replace it with the page body size. |
| `.btn` | Metadata size, weight 560, `--radius-sm`, padding `0.7rem 0.95rem`, at least 2.375rem tall, pointer, hover, active press, focus-visible, disabled, and `aria-busy`. |
| `.btn-primary` | Accent fill, accent-contrast text. The page's main constructive action: save, publish, sign in. |
| `.btn-secondary` | Surface fill, strong border, primary text. Hover border becomes accent. Supporting actions, including cancel and sign out. |
| `.btn-ghost` | No border, secondary text, tighter inline padding. Low-priority actions. |
| `.btn-danger` | Negative fill, canvas text. The final destructive confirmation only. |
| `.btn-danger-outline` | Negative text, a restrained negative border, transparent fill. The destructive action before that confirmation. |
| `.btn-swap` | Stacks the idle and loading labels so the button keeps its size while `aria-busy` is set. |
| `.btn-large` | Wider padding only. The home hero action. The label stays `--text-meta`. |
| `.share-banner-action` | Still a `.btn`. Surface fill on the share banner, because that banner is already accent. |
| `.menu-button` | Header menu only. A 2.5rem circle. Deep navy from the chart stage, near-white icon. Not a `.btn`. |

Do not invent a new button class for a new page. The header menu is the exception: `.btn` would put the rectangular field treatment back on that circle.

### Other controls

| Element | Class | Rule |
| --- | --- | --- |
| Text field, select, textarea | `.field` controls and `.search-form input` | Declare `--text-body`. Evaluation builder fields declare `--text-meta`. |
| Header search | `.header-search` | One pill in the header, 2.5rem tall. Soft fill, no resting border, no drop shadow. Declares `--text-meta`. Not the search page field. |
| Color mode | `.mode-toggle` | Header switch beside the menu. Sun and moon graphics, 2.5rem tall. Soft fill like the search pill. Not a `.btn`, and not the settings `.switch`. |
| Choice chip | `.chip` | Metadata size. Current chip uses an accent border. |
| Publication state | `.state-pill` | Draft and Published labels. Metadata size, full radius, same padding as `.experience-pill`. Not a button. |
| Segmented control | `.shape-segment button` | Metadata size. The checked segment is accent. |
| Library or personal record | `.record-path` | Plain radios in the review builder. Metadata size. Accent on the control. |
| Library request | `.record-request` | The same treatment, as a checkbox under the personal-record fields. |
| Tabs on a record | `.record-tabs a` | Text link with an accent underline on the current page. Not a button. |
| Work and evaluation nav | `.evaluation-nav a`, `.work-nav-action` | `--text-meta`, with the icon at 1em. Current item mixes accent into the surface. |
| Dialog | `.share-card-dialog` | Uses `--shadow-modal` and the strong border. |

### Review blocks

One review is not one card everywhere, and that is deliberate.

| Surface | Component | What the reader gets |
| --- | --- | --- |
| Overview excerpt | `AudienceExcerpt` in `reception-columns.tsx` | Name, stances, a short `.excerpt-body`, a link onward. |
| Audience and critic lists | `ReviewCard` in `work-record.tsx` | Name, context, stance table, `.impression-line`, then `.prose`. |
| Evaluation page | `ReviewProse` inside `.evaluation-details` | The comment as the subject, primary color, same metadata size. |
| Critic reading | `CriticReading` | Outlet, stances, and a link to the full review. No comment body. |

The comment size is always `--text-meta`. Color changes only with the job: muted when the comment supports a list or excerpt, primary when the page is the reading.

### Cards

Catalog cards (`.work-card`), compare columns, and the home strip share surface, border, radius, and shadow. A card rests on `--shadow-card` layered with `--shadow-floating`. Its border is a softer mix of `--color-border`. Hover lifts it and leaves `--shadow-floating`. Titles stay compact because the card is a browse object, not a page. The games catalog (`/games`) and the movies catalog (`/movies`) use the denser list card: cover, critic nest, and glance shapes, four to a row, with a wide skyscraper column on the right. That card still uses tokens. `/game-list-6` redirects to `/games`.

Cover art uses `.art-well`: the card shadow, plus a hairline inset of `--color-text-primary`. When the art is its own link (`.art-link`), hovering that link lifts the well and scales the image. Hovering the whole card does not.

### Hover tips

A short label that appears on hover and keyboard focus uses `.tip` with `data-tooltip`. The tip is micro type, primary text on the canvas color, the floating shadow, and sits `0.45rem` above the control. That offset and the `0.28rem 0.45rem` padding belong to the shared class. `.tip-start` aligns the tip to the leading edge. Profile review diamonds, share hits, the two diamonds of a nest emblem, and a glance shape target use this class. Do not add another tooltip treatment.

### Nest emblem

The outer diamond is execution. The inner diamond is enjoyment. A nest that is not decorative exposes each diamond as `.nest-target`. The gutter between them, and the corners outside the outer diamond, are not tip targets. The cursor stays the arrow on the gutter. The tip names the diamond and the reading. The emblem sets `--nest-hole` and `--nest-inner` from `nestShares()`. Those are geometry, not a color or a margin.

On the games and movies catalogs, each diamond and `.list-six-nest-link` open the work page. The surrounding link is the emblem’s square plus `--space-3` on every side, and it stays inside `.list-six-nest`. The gutter does not navigate. Hover still shows the reading. The pointer is a hand on a diamond and on the surrounding link, and an arrow on the gutter. Hover and active lift the emblem. The boundary is not drawn. Keyboard focus uses the focus ring.

On screen, the nest, every glance shape, and the evaluation diamond card take the shared facet finish: a neutral white-to-black wash, and a hairline rim. The wash is illumination, clipped to pixels that are already painted, so the gutter stays clear and the stance colors stay the data. Exported images do not take the wash. The canvas shadow is neutral black through `color-mix`, because `--color-text-primary` flips in dark mode and would glow. A mark sitting on artwork (`.emblem-badge`) uses the smaller shadow. Hovering a nest diamond lifts the emblem. Hovering a glance target lifts `.shape-slot`.

### Evaluation diamond card

The published evaluation's intro card holds the diamonds beside the cover. The builder and intake previews reuse that same card above the charts, without its own panel, and it updates as the form changes. An unselected headline or an unjudged family stays the empty gray. They use the nest's mapping, gutter, and facet finish. `docs/evaluation-diamond-reading.md` is the rule, and `AGENTS.md` points at it. The inner diamond is Enjoyment. The outer diamond is Execution. Do not swap them. The colors under that finish come from the review through the color field. Overall Impression is one headline stance at full share, in the field's bright green, lighter red, or gold. Overall Break Down is the dimension blend. The legend text is 0.625rem (10px) on `.diamond-reading-legend`, centered under the pairs. Its legend marks use `--color-text-primary` and the mattered-ring sizes.

A reviewer profile review card shows that same two pairs, stacked on the left of the review: Overall Impression above Overall Break Down. The diamond column is centered on the review text, so the title sits on the top pair and the excerpt sits with the lower pair. The pairs keep the nest mapping, gutter, and facet finish. They do not repeat the card headings or the legend. Hover and keyboard focus on a diamond use `.tip`: the inner diamond reads **Overall Enjoyment**, and the outer diamond reads **Overall Execution**. The gutter is not a tip target. These diamonds are not links and they do not lift.

### Glance shape target

A clickable glance shape uses `.shape-target` inside `.shape-slot`. The target is the bounding square of a shape at full radius (`glanceMaxSpan()`), plus `--space-3` on every side. It is not the whole plot. The slot sets `--shape-max-width` and `--shape-max-height` from that span. Two targets in a row keep the row gap, so the pointer is an arrow and the click ends between them. The boundary is not drawn. Hover and active change the shape outline to accent. Keyboard focus uses the focus ring. The target carries a `.tip`: “Enjoyment Breakdown” or “Execution Breakdown.”

## 7. Navigation and interaction

The header is one component, `SiteHeader`. Brand, primary links, search, color mode, and menu do not get a second header. The logo and the tagline stay. The bar stays one compact row on `--color-canvas`, with the hairline along the bottom. The controls are centered on that row.

Primary links are Games and Movies. They share `.nav-category`. About is not in the header. They are links, not buttons, and they are not outlined controls. The resting link has a transparent fill and no border. Mood stays in settings Appearance. Color mode is the quiet header toggle. Neither is primary navigation.

Games and Movies use Space Grotesk (`var(--font-space-grotesk)`, loaded in the root layout). The label is 1rem and weight 600. The icon is 20px, 8px from the label. Horizontal padding is 16px. The radius is 8px. The link is 2.5rem tall, the same height as the mark and the search pill, so the header row stays at its current height. Resting ink is `--color-nav-foreground`. Hover, keyboard focus, and the current page use that category's fill and ink. The link's box does not change size between those states.

Each category link holds its diamond in `.nav-category-clip`, which is the link's box with overflow hidden. The link itself stays `overflow: visible` so the focus ring is not clipped. The diamond is a 6px square, rotated 45 degrees, centered under the icon and label, with its box 5px above the link's bottom edge. It does not take pointer events. At rest it is scale 0 and opacity 0. Hover and focus scale it to 1 and fade it to 1. Leaving returns it to scale 0 and opacity 0. The 45-degree rotation stays in both states. The current page (`aria-current="page"`) keeps its category fill, ink, and diamond. Hovering the other category does not clear that current state.

The icon lifts 1px, rotates -8 degrees, and scales to 1.1 on hover and keyboard focus. Motion is 220ms ease-out on transform, opacity, color, and fill. Nothing loops. `prefers-reduced-motion` already removes transitions. Do not grow the header, shift the other links, or let the diamond draw outside the link. Do not add About to this row.

The header search is `.header-search`, separate from the search page's `.search-form`. It is one pill, 2.5rem tall, filled with a soft mix of the border and the canvas. No resting border and no drop shadow. A magnifying glass sits in the left edge. The placeholder is "Find a game or movie". Enter submits `/search`. Ctrl+K and Command+K focus the field. Focus draws a soft ring on the pill from `--color-focus-ring`. The field uses `--text-meta` because it is a compact navigation control.

The color mode control is `.mode-toggle`, immediately before the header menu. Visitors and signed-in readers both use it. It is a switch named Dark mode, 2.5rem tall, the same height as the search pill and the menu. The track uses the same soft mix as the search pill. A surface thumb sits under the current mode. The sun graphic is on the left and the moon graphic is on the right. The current mode's graphic uses `--color-text-primary`; the other uses `--color-text-muted`. The graphics are keys for light and dark. They are not brand colors, and they do not use evaluation green, amber, or red. It is not a `.btn`, and it does not reuse the settings `.switch`. Hover and active deepen the track mix. Focus uses the focus ring. Changing it keeps the current mood, writes the same local and account preference as settings, and applies immediately.

The header menu is `.menu-button`, a 2.5rem circle, the same height as the search pill. The fill mixes `--color-chart-stage` into `--color-chart-stage-end`, the deep navy already used for the chart backing, close to the mark. The icon uses `--color-chart-label`, so it stays light in every mood. It is not a `.btn`. Hover shifts the mix toward the lighter stage color. Active uses the stage end. Focus uses the focus ring. The accessible name stays Menu.

Current location uses `aria-current`. Record tabs keep the accent underline. Games and Movies use the category fill, ink, and diamond above.

Hover, active, and focus-visible are required on buttons, chips, nav rows, and links that look like controls. Focus uses `--color-focus-ring` with a 2px outline. The header search shows that ring on the pill, and the field itself does not draw a second outline.

## 8. Responsive behavior

Breakpoints already in the stylesheet:

| Width | What changes |
| --- | --- |
| 1100px | Work intro stacks. The fact card loses its left border and gains a top border. Some grids drop a column. |
| 860px | Page grids become a single column. Display type shrinks. Record facts stack. |
| 720px | The games and movies catalogs become one column. |

Do not add a breakpoint for a single page if an existing one already stacks that kind of layout.

## 9. Accessibility

- Text contrast follows the token pairs. Do not put muted text on a muted surface.
- Stance is never color alone. The word Positive, Mixed, or Negative is present.
- Icon-only controls have an accessible name.
- The skip link is present in the root layout.
- Motion is removed under `prefers-reduced-motion`.
- A control that is busy sets `aria-busy` and uses the disabled button treatment.

## 10. Adding a component or a treatment

1. Name the role. If an existing row in section 3 matches, use that class.
2. If it is a new role, add one class in `components.css` that uses tokens.
3. If no token fits, add the token to the `Theme` contract and set it in every theme. Then use the variable.
4. Update this document in the same change, including any exception.
5. Check the same role on the other pages that show it.
6. Do not branch the markup on `theme === ...` unless the structure cannot be expressed with tokens.

## 11. Changing an existing page

1. Find the shared class the content already uses.
2. If the page looks different from its counterpart, the page is wrong, or the shared class is wrong. Fix the shared class, or move the content onto the correct role.
3. Do not add a selector like `.some-page .lede` to change type size.
4. Inline `style` for margin or color is not allowed on new work. Existing inline margins are listed in section 12.
5. After a visual change, compare the equivalent block on at least one other route that shows it.

## 12. Intentional exceptions

These are allowed to differ. They are not unfinished cleanup.

| Exception | Why |
| --- | --- |
| Supporting comments are muted. The evaluation-page comment is primary. | Same size, different job. The evaluation page is the reading. The list and the excerpt point at it. |
| Panel `h2` labels are micro uppercase. Editorial `h2` titles use `--text-h2`. | One is a label inside a chart panel. The other is a section of the page. |
| Compact card titles (1.15rem) and the home strip title (1.05rem) are below `--text-h3`. | Browse objects, not page titles. The home strip is denser than a catalog card. |
| `.lede` is 1.15rem and is not a theme token. | It is the page-introduction class. Pages must not override it. A mood that needs its own introduction size must add `--text-lede` to every theme first. |
| The diamond legend is 0.625rem (10px). | The two key lines under the evaluation diamonds. Smaller than `--text-micro`. Pages must not override `.diamond-reading-legend`. |
| `.reviewer-link` is 1.2rem. | One shared size for the name on every review card and excerpt. It sits between body and `h3` so the name leads the card without becoming a section heading. |
| `.review-heading` is `calc(var(--text-h3) - 2px)`. | Section titles in the written review. Two pixels under the subheading size. List comments keep the inherited comment size. |
| The gap arrow is `0.85em` of the score beside it. | The arrow stays in proportion with that number. It is not a text role. |
| Radar tick labels are 11px. Overview radar axis labels are 13px. The evaluation chart, the glance labels, and population-stage axis labels use `--text-meta`. | Tick and axis labels are drawn inside a fixed SVG. They are not page text. The evaluation chart and the glance are large enough to use the normal size. |
| Share-card and Open Graph images set their own pixel sizes. | They are exported images, not the page. |
| Sample game lists may use denser cards than the catalog. | They are layout studies. They still consume tokens. |
| `.btn-large` exists only for the home hero. | Wider padding on the entry actions. The label stays `--text-meta`, the same size as every other button. |
| Primary category links are 1rem Space Grotesk, weight 600. | Games and Movies are the expressive primary navigation. About is not in the header. The radius is 8px and the motion is 220ms. Those values belong to `.nav-category`. They do not follow a mood's metadata size or radius. The page body font does not change. |
| The header search is `--text-meta`. | It is a compact navigation control. The search page field stays `--text-body`. |
| The header menu uses the chart-stage navy, not accent. | Accent inverts in dark mode. The menu stays a deep navy disc with a light icon in every mood. The pill and the circle are fully rounded. That radius is the control's shape, not a theme radius. |
| The header color mode control is a sun-and-moon pill, not the settings `.switch`. | Visitors need the same light and dark choice as signed-in readers. The header control stays quiet and graphic. Settings keeps the labeled Dark mode switch. |
| Settings page titles are 1.75rem. Settings section headings are 1.1875rem. The identity name is 1.125rem. Avatar initials are 1rem. | Settings is a control surface, not an editorial page. These sizes belong to the shared settings classes. Do not resize them on one page, and do not apply them to the dashboard list labels. |
| A settings biography or deletion note uses a 6.5rem minimum height. | The shared review textarea stays 11rem. These fields are short account text, not the review composer. |
| Reviewer Overview, Dimensions, and Highlights use the type, grids, Overview series colors, and motion in `docs/REVIEWER_TASTE_UI.md`. | Those values belong to `.reviewer-taste`. They do not change page titles, buttons, or charts on any other route. |

### Known leftovers

These are inconsistencies still in the code. Do not copy them.

| Leftover | Where | What to do next |
| --- | --- | --- |
| Inline margins on `.lede` and a few forms | Discover, compare, reviewer pages, search, admin outlets, error, not-found | Move the spacing onto the page or section class. Do not keep adding inline margins. |
| Wordmark (`.brand-name`) is `1.35rem` rather than `var(--text-h3)` | Header | It matches Core `h3` today and would drift if a mood changes `h3` without a decision. |

## 13. Audit record

Measured on Core, light mode, before the corrections in this change. Sizes are computed pixels.

| Element | Overview | Details | Audience list | Evaluation page | Standard now |
| --- | --- | --- | --- | --- | --- |
| Work synopsis | 14px, secondary, via a page override on `.lede` | 18.4px, secondary, bare `.lede` | — | — | `.synopsis`, `--text-meta`, secondary, both pages |
| One-line impression | not shown | — | 21.6px, display, `h3` size | not shown | `.impression-line`, `--text-meta`, display, primary |
| Review comment | 14px, muted, excerpt | — | 14px, muted | 14px, primary | same size; color follows the job in section 3 |
| Fact value | 14px, primary | 17px, primary | — | — | `--text-meta`, primary, both fact lists |
| Page title | 40px `h1` | 40px `h1` | 40px `h1` | 40px `h1` | unchanged, `--text-h1` |
| Fact label | 14px, muted | 14px, muted | — | — | unchanged, `--text-meta` |

Page introductions (sign in, discover, compare) stay `.lede` at 1.15rem. They are not the synopsis, so they were not resized. Settings uses the classes in section 14 and does not use `.lede`.

The live homepage is a centered board. Show How You Feel, the polar Execution breakdown, and Share Your Take share one column, and the breakdown is centered on that column. The diamonds sit toward the middle of the board. Dive Into The Details and the share card share the other column, and the card is centered on that column. The review actions are centered under the board. The diamonds — `DiamondPairArt`, inner Enjoyment and outer Execution, with the larger emblem outline — and the breakdown, the same radar as `EvaluationGraph`, are illustrative. None of these marks is a published evaluation. They use the shared painters and theme tokens.

## 14. Settings and account management

This section governs settings, profile editing, appearance preferences, account deletion, and the confirmation dialog. It does not govern the homepage, discover pages, or review visualizations. The dashboard list labels stay `.account-section`. Do not invent a setting the product does not already perform.

Use one `.settings-layout` column, at most 42rem wide. Group what exists. Profile, appearance, and deletion are enough for the current account. Do not add a navigation rail for that set. Do not put each row in its own card. One `.settings-section` surface holds a group. Surfaces use `--color-surface`, `--color-border`, `--radius-lg`, and `--space-5` padding. Sections are `--space-5` apart.

A section heading may include one icon from `src/components/account/settings-icons.tsx`. The icon is decorative. Sentence case. No uppercase labels and no extra paragraph unless the control's timing would otherwise be unclear. Appearance says “Changes apply immediately.” because those controls have no Save button.

A `.settings-row` places the title on the left and the control on the right, vertically centered. `.settings-row-top` is for a control taller than one line, such as the mood radios. Related rows are separated by a `--color-border` divider. Below 720px the control wraps under the title. Profile editing keeps the label above the input, inside `.settings-fields`. Short inputs stop at 22rem. The biography stops at 28rem. Below 720px they use the column width.

`.switch` is for an on/off preference that applies immediately. It is 2.75rem by 1.5625rem, with a neutral track, an accent track when on, and a surface thumb. The change takes `--motion-normal`. `.settings-radio` is for a mutually exclusive choice. Deletion reasons reuse `.choice` with the same radio mark. Do not leave a settings control on the browser's native appearance. Do not use a switch as a button.

`.account-identity` is the account block: a circular avatar, the display name, `@username` when the account has one, the email, and the verification status. No portrait uses initials on a neutral surface. Do not paint a decorative gradient. An `http`, `https`, or site-path `avatarUrl` may fill the circle. View profile is `.btn-secondary`.

Destructive account actions sit in `.danger-zone` at the bottom of settings. The border mixes `--color-negative` into `--color-border`. The fill mixes a little `--color-negative-soft` into the surface. The heading and warning icon use `--color-negative`. The explanation states the real consequence: sign-out, no return to this account, the email can be used again, and published evaluations stay public. The button is `.btn-danger-outline` and reads “Delete account”. It opens the deletion page. It does not sit beside Save profile.

The deletion page repeats that zone and keeps the existing reason step. The final dialog is `.confirm-dialog`. Cancel is `.btn-secondary`. The confirming button is `.btn-danger` and reads “Permanently delete account”. Do not label it Continue or OK. The dialog explains that sign-in to this account ends, the email can be used for a new account, and published evaluations remain. Escape and Cancel close it. Focus moves to the dialog, Tab reaches Cancel first, focus stays inside the dialog, and it returns to the button that opened it. The backdrop is not a second tab stop.

Success uses `.builder-status`. Profile save says “Profile saved.” Failure uses `.form-error`. A missing display name uses `.field-missing` on that field and a `--color-negative` border. A required label uses `.field-label-required`. Do not announce success before the action returns.

Sign out stays `.btn-secondary`. Red is not for navigation, cancel, or closing a dialog.
