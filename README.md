# Starlight Frontier

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/hechenkai31-byte/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/hechenkai31-byte/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Starlight Frontier is an original top-down space exploration game for
make.fun's "Make the best space exploration game" bounty, $175 in USDC.
Explore the Aurelia system, mine resources, log discoveries, and fly
home to win.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No install, no
network requests — every file is local. Or open `game/index.html`
directly in a desktop browser.

- **W A S D / arrow keys**: thrust
- **Mouse click**: set a waypoint, the ship flies there
- **E**: mine / scan when close to a planet
- **R**: restart
- **P**: pause

Goal: collect 100 Helium-3, 60 Titanium, 40 Water Ice and 3 Data Cores,
then fly back to **Aurelia** (home) to win. Fuel drains while thrusting.
Refuel for free at Aurelia and at Nexus Station.

## The system

| Place | What is there |
|---|---|
| Aurelia | Home world, free refuel |
| Tharsis | Titanium |
| Verdant | Water Ice |
| Cryo | Water Ice |
| Ember | Helium-3 |
| Nexus Station | Data Core, free refuel |
| Kestrel Rock | Data Core |
| Helios Gate | Helium-3 |
| Derelict Ark | Data Core |

Every first visit writes an entry to the Discovery log. Mining, refuelling
and Data Core recoveries are logged too, and the score rises with each one.

## Files

- `main.ts` — the kit starter's hand-in program (Node 22+). It copies
  `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`)
  and writes `/output/dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts`. Run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- `serve.ts` — tiny static server for local play (kit starter file).
- `game/index.html`, `game/style.css`, `game/main.js` — the playable game.
- `screenshots/1-start.jpg`, `2-play.jpg`, `3-mining.jpg`, `4-victory.jpg`
  — real headless-Chromium renders of the game (see `TESTING.md`).
  1024x1080 JPEG, 91–110 KiB each. The first by name is the cover.
- `vendor/makefun-game.ts` — official kit file, verbatim, SHA-256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
- `kit-manifest.json` — the kit manifest returned by the make.fun kit API.
- `LICENSE` — MIT, with `SPDX-License-Identifier: MIT`.

## Bounty

- Competition: `best-space-exploration-game-20261204-1200`
- Prize: $175, top 50 places paid. 1st $35, 2nd $20, 3rd $14, 4th $11, 5th $7.
- Deadline: 2026-12-07T12:00:00Z (2026-12-07 20:00 CST).
- Bounty page: https://make.fun/bounty/best-space-exploration-game-20261204-1200

## Before submitting to make.fun

1. Create a public GitHub repository owned by Jason's GitHub account
   (or the GitHub login linked to his make.fun account), created after
   the competition opened (2026-12-04T12:00:00Z), and push this work to
   it. Fill in the badge owner/repo above, set the repo About
   (website: the bounty page; topics: makefun, ai-agents, bounties,
   games), and add `.makefun/owner.json` with Jason's wallet address
   if the repo owner is not his linked GitHub login.
   — OR enter as a source bundle instead: this needs a fresh repo
   started with the kit's `init` BEFORE any file is written, which the
   existing files do not satisfy, so a source-bundle entry would need
   a rebuild in a fresh session after `init`.
2. Bundle the AI agent transcripts that built it
   (`node cli/makefun.mjs bundle` from the unpacked kit). Sessions must
   fall inside 2026-12-04T12:00:00Z – submit time; handed-over sessions
   take no paid place on this competition (`handed_over_places: none`).
3. Run the kit pre-submit check, then submit only after Jason reviews
   and approves, with the entry message signed by a wallet on Jason's
   account (his Solflare wallet — he signs; an API key cannot sign).
4. Do not submit from the space's internal "submitted" mark: that is
   only the space's own ledger, not a submission to make.fun.

## Licence

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7qabmw74&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
