# Honeycomb prototype V2

Team A17's revised mid-high-fidelity prototype for CS 3803, Fall 2026. Honeycomb ranks a Georgia Tech
student's school, club, job and personal tasks into one "Do this next" card. V2 responds to Team A13's
heuristic evaluation of V1; `docs/v2-plan.md` lists every change and the finding behind it.

**Live link:** https://jays-hub.github.io/honeycomb-v2/
**V1, as graded:** https://jays-hub.github.io/honeycomb-v1/ ([repo](https://github.com/Jays-hub/honeycomb-v1))

This prototype uses fictional sample data. It has no real Canvas or Google connection. Do not enter
real links or passwords. Keep secrets, interview notes and recordings out of this repo.

## Run it

```sh
npm ci
npm run dev      # local development
npm run build    # production build in dist/
npm run preview  # serve the build locally
npm test         # ranking rules and the scripted run of all three scenarios
```

## Screenshots

`docs/screenshots/` holds the screenshot history for the UX Report: V1 before any change, the
screenshots from A13's evaluation, and V2 after. To refresh the V2 set, run `npm run build`,
`npm run preview`, then `node scripts/screenshots.mjs v2 http://localhost:4173/`. It uses the installed
Google Chrome.

## Deploy

Every push to `main` deploys to GitHub Pages. To freeze V2 once it's submitted:

```sh
gh variable set FROZEN --body true --repo Jays-hub/honeycomb-v2
git tag v2.0 && git push origin v2.0
```

After that, pushes to `main` no longer deploy, and only a `v2.*` tag can.

## AI use

Generated with Claude Code (Claude Opus 5.5). Generated source files carry a header comment, and
commits carry a trailer. Details are in the team's AI Disclosure and Tool Strategy Log.
