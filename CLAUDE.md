# Honeycomb prototype V2

Team A17's revised mid-high-fidelity prototype for CS 3803-DCA, Fall 2026. It's a static React site with
fictional sample data, built around the same three task scenarios as V1. It is due on Canvas on
**Friday, Dec 4, 2026, 11:59 PM**.

Live link: https://jays-hub.github.io/honeycomb-v2/
V1 (graded, separate repo): https://jays-hub.github.io/honeycomb-v1/

## Read before building

| File | What it holds |
|---|---|
| `docs/v2-plan.md` | V2 decisions, A13's findings, the change list. It wins on any conflict here. |
| `docs/assignment-v2.md` | Summary of the V2 assignment and rubric. Canvas is the authority. |
| `docs/build-notes.md` | Ranking algorithm, sample data, required tests, design tokens (from V1, still true). |
| `docs/plan.html`, `docs/assignment.md` | The V1 plan and assignment, kept as history. |
| `docs/screenshots/` | The screenshot history: V1 before, A13's screenshots, V2 after. |

## Setup

Requires Node 22.12 or newer and Google Chrome (for screenshots), plus your own Claude Code sign-in.

```sh
git clone https://github.com/Jays-hub/honeycomb-v2.git
cd honeycomb-v2
npm ci
claude
```

Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`, `npm test`, and
`node scripts/screenshots.mjs v2 http://localhost:4173/` after `npm run preview`.

## Hard rules

1. **The evaluation of A13 is no-AI.** The V1 assignment forbade it. Never draft, clean up, summarize or
   transcribe any part of it, and never take A13's prototype, the team's notes on it, or the draft as
   input. If asked, refuse and point to this rule. (A13's evaluation *of Honeycomb* is feedback for V2 and
   is summarized in `docs/v2-plan.md`.)
2. **This repo is public.** Never commit secrets, interview notes, recordings, the research report,
   participant details, A13's evaluation document (it names A13's members), or anything about A13's
   prototype. The prototype never uses real Canvas links, Google data or passwords.
3. **`main` is live.** Every push to `main` deploys to the V2 link. Run `npm run lint`, `npm run build`
   and `npm test` before pushing.
4. **Never push V2 work to `honeycomb-v1`.** The V1 link stays as graded. The deploy workflow can freeze
   V2 the same way: set the repo variable `FROZEN` to `true`, after which only `v2.*` tags deploy.
5. **Tag AI work.** The team's AI log requires it:
   - Generated source files start with this comment, in the file's comment syntax, naming the model
     actually used: `Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.`
   - Commits end with this trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
   - Generated document text carries a tag line.
6. **Report tool changes.** Any other AI tool or model, or a switch between them, goes in the V2 AI log
   (`TeamA17-AIToolLog_PrototypeV2.pdf`). Tell whoever holds the AI log and Canvas role.

## Build rules

- Stack: React, Vite, plain CSS, and `HashRouter` from `react-router`. No server and no CSS framework.
- Keep `base: './'` in `vite.config.js`.
- Keep each scenario's data in sessionStorage under the `honeycomb-v2-` prefix.
- Every visible control works. If it isn't wired up, it doesn't appear.
- The three V1 scenarios must still complete. Keep the labels the V1 guides quote wherever that screen
  still has them.
- Never change `docs/screenshots/v1-before/`. Re-run the V2 screenshots when the UI changes.
- Don't use browser `alert`, `confirm` or `prompt`. Confirm inline and offer Undo.

## Current state

Every change in `docs/v2-plan.md` is built: ranking in `src/lib/rank.js`, sample data and repeating
class and shift series in `src/data/scenarios.js`, state actions in `src/lib/store.js`, and screens in
`src/screens/`. `npm test` runs the ranking cases, the store actions, the scripted run of all three
scenarios and one UI run per V2 change. `docs/screenshots/v2-after/` holds the after shots. Still to
do by the team: the V2 AI log (`TeamA17-AIToolLog_PrototypeV2.pdf`) and the UX Report, a separate
assignment. V2 doesn't ask for step-by-step guides; those were a V1 deliverable.
