# Agent mandates

These rules apply to every page, component, and message. `AGENTS.md` points here. The visual roles also live in `docs/UI_DESIGN_CONSTITUTION.md`. Use the shared class. Do not invent a color or size for one page.

## Content size

Common content and messages use the normal size, `--text-meta`. That includes form errors, status notes, empty states, labels, and other short copy. Do not set that copy in a heading size, a display size, `.lede`, or body type. Page titles stay `h1`. Editorial section titles stay `h2`.

## Status banners

A success uses `.builder-status`. A failure uses `.form-error`. Both stay `--text-meta`.

| State | Class | Border | Fill | Text |
| --- | --- | --- | --- | --- |
| Success | `.builder-status` | `--color-positive` | `--color-positive-soft` | `--color-positive` |
| Failure | `.form-error` | `--color-negative` | `--color-negative-soft` | `--color-negative` |

On Core light, success is a green border, a light green fill, and green text. Failure is a red border, a pink fill, and red text. Other moods supply the same tokens. Do not hard-code a green or a red.

The note after a draft saves says **Draft saved**. The note after a review is published says **Published. This page is the evaluation.** Both also include the placement sentence from the review experience classification: the review will appear under **Limited Reviews** or **Substantial to Completion Reviews**. That sentence is the only listing detail these banners may add. Do not add when the review appears on the work page. A review whose completion is **Not Played**, and whose access is not Demo, has no placement sentence.
