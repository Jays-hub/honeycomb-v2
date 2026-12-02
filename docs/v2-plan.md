# Honeycomb V2 plan

Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803-DCA, Fall 2026. Drafted Dec 1, 2026
from the V2 assignment page and Team A13's heuristic evaluation of V1. This plan wins over `plan.html`
(the V1 plan) wherever they differ.

## Decisions

| Decision | Choice |
|---|---|
| Where V2 lives | Its own public repo, `Jays-hub/honeycomb-v2`, copied from V1 with its history, at https://jays-hub.github.io/honeycomb-v2/. The V1 repo and link stay as graded. |
| Scope | Every A13 finding below, plus four gaps from the team's own V1 review. |
| Screenshots | All in `docs/screenshots/`: `v1-before/`, `a13-evaluation/` and `v2-after/`, made by `scripts/screenshots.mjs`. |
| Saved state | sessionStorage, as in V1, under a `honeycomb-v2-` key. V1 and V2 share the `jays-hub.github.io` origin, so V1's keys would load into V2 in the same tab. |
| Scenarios | The same three V1 scenarios and sample data, so the scenarios read the same as in V1. Labels the V1 guides quote stay where the screen still has them. |
| Feedback sources | A13's evaluation and the team's V1 review. No PM feedback is on file. |

## What A13 found

A13 evaluated V1 on Nov 5, 2026. The evaluation document names A13's members, so it stays out of this
public repo. This is a summary.

**Working well:** importing Canvas and Google Calendar into one place, the honeycombs that fill as tasks
get done, and the recommendation card, especially "Why this first" with the freedom to skip.

| # | Finding | Where | Heuristic |
|---|---|---|---|
| A1 | Due date, expected time and % hide under "More details," which makes them look unimportant | Add task | 8 (top problem 1) |
| A2 | Tonight and Tomorrow show no selected state after a click | Add task | 1 (top problem 2) |
| A3 | The due day is a dropdown instead of a calendar | Add and edit task | 4 (top problem 3) |
| A4 | Typing "1" as expected time saves 1 minute | Add task | 5 (top problem 3) |
| A5 | A task with no due date carries no warning, so it could be overlooked | Rows | 5 |
| A6 | Editing a task isn't obvious; a pencil or gear icon is the familiar cue | Rows | 2, 8 |
| A7 | The side colors on Week have no legend | Week | 4, 8, 10 |
| A8 | Tasks open for editing but classes and shifts don't, which reads as inconsistent | Week | 4, 5 |
| A9 | Three weeks is as far ahead as you can see | Week | 2, 3 |
| A10 | No way to make a task repeat | Add task | 7 |
| A11 | No way to disconnect Canvas or Google Calendar, and no sign of a failed sync | Connect | 3, 9 |

## What the team's V1 review found

| # | Finding | Heuristic |
|---|---|---|
| B1 | Tasks can't be deleted | 3 |
| B2 | Undo disappears as soon as you leave the screen it appeared on | 3 |
| B3 | There's no Log out | 3, 4 |
| B4 | Cells says its order breaks ties, but the order can't be changed | 3 |

## Changes

| Change | Answers |
|---|---|
| Add task shows every field at once and marks the optional ones | A1 |
| Tonight, Tomorrow and Pick a date are toggle buttons that show which one is chosen | A2 |
| Pick a date opens a calendar tied to the demo clock, with past days unavailable | A3 |
| Expected time has separate Hours and Minutes boxes | A4 |
| Rows and the card show a "No due date" warning tag | A5 |
| Every task row has an Edit button with a pencil icon | A6 |
| Week has a legend, and each item names its kind in words, so color is never the only cue | A7 |
| Classes and shifts open an edit screen that says where they came from; changes apply every week | A8 |
| Week moves forward and back without a limit, and a Month view shows the whole month | A9 |
| Add task has Repeats (every day or every week); marking a repeating task done schedules the next one | A10 |
| Settings lists connected accounts with Disconnect, Connect and Sync now, and Home warns when one is disconnected | A11 |
| Edit task has Delete task, with Undo | B1 |
| A confirmation with Undo stays until it is dismissed or replaced, across screens | B2 |
| Settings has Log out; the sample data stays until the tab closes | B3 |
| Cells has Change order; ranking ties follow the new order | B4 |
| A Help screen and first-visit tips on Home explain cells, tags, colors and ranking | V2 rubric: help and guidance |

## Labels that changed from V1

The V1 step-by-step guides (in `TeamA17-HiFiPrototypeV1.pdf`) quote these. V2 doesn't ask for new
guides, but anyone walking the V1 guides through V2, or quoting them in the UX Report, needs this
table.

| V1 | V2 |
|---|---|
| Add task: "More details" opens Due date, Expected time and % of course grade | Gone. Every field shows, and the optional ones say Optional |
| Add task: a "Day" dropdown | "Pick a date" opens a calendar; choose the day by its number. Tonight, Tomorrow and No due date stay |
| Add task: one "Expected time" box | "Hours" and "Minutes" boxes under Expected time |
| Week: "This week", "Next week" and "Week after" | "Previous week", "This week" and "Next week", with no limit. "Week after" is Next week twice |
| Nav: Home, Week, Cells | Home, Week, Cells, Help, Settings |

Every V1 label not listed here is unchanged. New controls: Edit, Delete task, Repeats, Week view and
Month view, Previous month and Next month, Save changes and Remove from every week (classes and
shifts), Change order, Move up, Move down and Done (Cells), Sync now, Disconnect, Keep connected and
Log out (Settings), and Got it and More help (Home tips).

## Design tokens added

| Token | Value | Use |
|---|---|---|
| Sky | `#2F6DB5` | Class blocks on Week. 5.3:1 on white |
| Warn | honey-soft fill with honey-ink text | "No due date" tag. It isn't an error, so it isn't red |

## Left out

Plan chat, real imports and sign-in, notifications, late-policy rules, and editing a single week of a
repeating class or shift.
