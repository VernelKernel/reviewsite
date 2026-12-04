# Agent mandates

These rules apply to every page, component, and message. `AGENTS.md` points here. The visual roles also live in `docs/UI_DESIGN_CONSTITUTION.md`. Use the shared class. Do not invent a color or size for one page.

## Content size

Common content and messages use the normal size, `--text-meta`. That includes form errors, status notes, empty states, labels, reviewer notes, and other short copy. Do not set that copy in a heading size, a display size, `.lede`, or body type. Page titles stay `h1`. Editorial section titles stay `h2`.

The page default is `--text-meta`. A role does not take its size by inheriting that default, and it does not take a size from whatever wraps it. Each role sets `font-size` on its own class. Do not set `font: inherit` on text or on a control. That shorthand throws the size away.

`--text-body` belongs only to text fields, selects, and textareas. Those controls set it themselves. Evaluation builder fields set `--text-meta`. The header search is the other exception: it is a compact navigation control and sets `--text-meta`. Primary navigation is also an exception, and it is specified in section 7 of `docs/UI_DESIGN_CONSTITUTION.md`: Games and Movies are 16px Space Grotesk at weight 600. About is not in the header. A reviewer biography or source note is `.meta`, not `.lede`.

## Buttons

Every button is `--text-meta`. On Core that is 14px. That includes `.btn`, chips, segmented controls, filters, toggles, menu items, and any other `<button>`. A `.btn` label is weight 560. A wider hero action (`.btn-large`) may use wider padding. Its label stays `--text-meta`.

`.btn-primary` is the constructive action. `.btn-secondary` is a supporting action, including cancel and sign out. `.btn-ghost` is a low-priority action. `.btn-danger` is the solid red confirmation. `.btn-danger-outline` is the earlier destructive step. Do not use either danger class for sign out, cancel, or an ordinary link. A button that changes its label while busy uses `.btn-swap` so the control keeps its size. Settings follow section 14 of `docs/UI_DESIGN_CONSTITUTION.md`.

A button must not throw away its font size. Do not set `font: inherit` on a button. That shorthand discards `font-size` and the control then adopts the page body size, `--text-body`. Use `font-family: inherit` and keep `font-size: var(--text-meta)`. Do not leave a button to inherit the blanket page size.

## Status banners

A success uses `.builder-status`. A failure uses `.form-error`. Both stay `--text-meta`. A saved profile says **Profile saved.**

| State | Class | Border | Fill | Text |
| --- | --- | --- | --- | --- |
| Success | `.builder-status` | `--color-positive` | `--color-positive-soft` | `--color-positive` |
| Failure | `.form-error` | `--color-negative` | `--color-negative-soft` | `--color-negative` |

On Core light, success is a green border, a light green fill, and green text. Failure is a red border, a pink fill, and red text. Other moods supply the same tokens. Do not hard-code a green or a red.

The note after a draft saves says **Draft saved**. The note after a review is published says **Published.** Both also include the placement sentence from the review experience classification: the review will appear under **Limited Reviews** or **Substantial to Completion Reviews**. That sentence is the only listing detail these banners may add. Do not add when the review appears on the work page. A review whose completion is **Not Played**, and whose access is not Demo, has no placement sentence.

## Publication state

Draft and Published are pills wherever they name a review's state. Use `.state-pill` and one tone. The pill is a label, not a control. It is `--text-meta`, with the same shape as `.experience-pill`: a full radius, `0.1rem 0.65rem` padding, and no pointer.

| State | Class | Border | Fill | Text |
| --- | --- | --- | --- | --- |
| Draft | `.state-pill-draft` | `--color-experience-substantial` | `--color-experience-substantial-soft` | `--color-experience-substantial` |
| Published | `.state-pill-published` | `--color-positive` | `--color-positive-soft` | `--color-positive` |

On Core light, Draft is a blue border, a light blue fill, and blue text. Published is a green border, a light green fill, and green text. Other moods supply the same tokens. Do not hard-code a blue or a green. The word is always visible, so the color is not the only signal. Published uses the success green. That green still means a positive stance everywhere else, and it is never a brand color.

A state that is not Draft or Published stays ordinary metadata. Personal record is one of those. The words on the pills stay **Draft** and **Published**.

The notes **Draft saved** and **Published.** stay success banners. They are sentences, not these pills.
