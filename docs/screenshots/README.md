# Screenshot history

Generated with Claude Code (Claude Opus 5.5). Every screenshot of Honeycomb for the UX Report lives here.
All data in them is fictional.

| Folder | What it holds | How it was made |
|---|---|---|
| [v1-before/](v1-before/index.md) | V1 as graded, before any V2 change, across all three scenarios | `node scripts/screenshots.mjs v1 https://jays-hub.github.io/honeycomb-v1/` on Dec 1, 2026 |
| [a13-evaluation/](a13-evaluation/index.md) | The five screenshots in A13's heuristic evaluation of V1 | Copied from their evaluation |
| `v2-after/` | V2 after the changes, with the same shot names where the screen still exists | `node scripts/screenshots.mjs v2 <V2 link>` |

The script drives the installed Google Chrome through `playwright-core`, so nothing extra downloads.
Shot names pair up across `v1-before/` and `v2-after/`, so `s1-03-add-task.png` in each folder is the
same step before and after.
