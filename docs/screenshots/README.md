# Screenshot history

Generated with Claude Code (Claude Opus 5.5). Every screenshot of Honeycomb for the UX Report lives here.
All data in them is fictional.

| Folder | What it holds | How it was made |
|---|---|---|
| [v1-before/](v1-before/index.md) | V1 as graded, before any V2 change, across all three scenarios | `node scripts/screenshots.mjs v1 https://jays-hub.github.io/honeycomb-v1/` on Dec 1, 2026 |
| [a13-evaluation/](a13-evaluation/index.md) | The five screenshots in A13's heuristic evaluation of V1 | Copied from their evaluation |
| [v2-after/](v2-after/index.md) | V2 after the changes, the same steps plus each new screen | `node scripts/screenshots.mjs v2 https://jays-hub.github.io/honeycomb-v2/` on Dec 1, 2026 |

The script drives the installed Google Chrome through `playwright-core`, so nothing extra downloads.
Shots pair up by number across `v1-before/` and `v2-after/`, so `s1-03` in each folder is the same
step before and after. Where the screen changed, the rest of the name says how:
`s2-06-edit-date-dropdown` before, `s2-06-edit-date-calendar` after. Screens new in V2 take a new
number or a letter, like `s3-05b`. `s1-04-add-task-more-details` has no V2 match, because V2 shows
those fields on `s1-03`.

`v1-before/index.md` gives its capture date in UTC, a day later than the local date above. The folder
stays as captured.
