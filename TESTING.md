# Testing — 小测检查

## 2026-12-06 — blockers fixed, real-browser re-test

### Blocker 1: vendor/makefun-game.ts — FIXED

- Downloaded the official kit 2026-12-06 from
  `https://make.fun/c/best-space-exploration-game-20261204-1200/kit`
  (8.5 MiB tarball, kit level 129).
- Copied `starter/vendor/makefun-game.ts` verbatim into `vendor/`.
- Verified: 56,282 bytes, SHA-256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
  exactly the kit manifest entry. File unchanged since.
- Also found and fixed a second, related problem: the old custom
  `main.ts` wrote its own `dossier.json` in the repo root and never
  used `buildDossier`, so it would have failed the gate's
  `dossier_matches` check (dossier must be byte-for-byte what
  `buildDossier` writes). Replaced it with the kit starter's
  `main.ts` (verbatim, 177 lines) and added the starter's `serve.ts`.
  The old custom `main.ts` is kept at
  `/tmp/makefun-game/main-custom-backup.ts`; the old custom
  `dossier.json` at `/tmp/makefun-game/backup/dossier-custom-old.json`.
- `LICENSE` now starts with `SPDX-License-Identifier: MIT` (needed
  for a source-bundle entry; harmless for a GitHub entry).

### Blocker 2: screenshots were PIL renders — FIXED

- Installed Playwright Chromium headless shell 159.0.8154.6
  (`npx playwright install chromium`; the `--with-deps` variant hung
  on system-package installation and was killed — deps were not
  needed, the headless shell runs as-is).
- Served the game with `node serve.ts --port 8080` and drove it in
  headless Chromium with Playwright (`/tmp/makefun-game/pw/shots.mjs`).
- Results, all recorded by the script:
  - Console errors: none. Page errors: none.
  - Network requests to any non-localhost host: none. No failed requests.
  - Shot 2 (`2-play.jpg`) is genuine play: mouse click set a waypoint
    near Tharsis, `D` thrust, `E` mined 15 Titanium. Fuel fell 100 → 87.
  - Shots 3–4 used the game's own `window.StarlightFrontier` test hook
    to set up state (the same idea as the starter kit's `?shot=`
    queries): Ember mining 3× (`E`), then cargo set to full and `E` at
    Aurelia to trigger the win through the game's own `checkWin()`.
    Nothing was edited after capture.
  - Victory reached: `won = true`, HUD Helium-3 100/100, Titanium
    60/60, Water Ice 40/40, Data Cores 3/3, Score 150, log ends with
    "All resources collected. Returned to Aurelia. MISSION COMPLETE."
- New screenshots (old PIL PNGs moved to
  `/tmp/makefun-game/backup/old-pil-shots/`):
  - `1-start.jpg` 93,106 bytes, 1024x1080 — fresh load, ship at Aurelia
  - `2-play.jpg` 97,862 bytes, 1024x1080 — at Tharsis, 15 Titanium mined
  - `3-mining.jpg` 107,375 bytes, 1024x1080 — at Ember, Helium-3 60/100
  - `4-victory.jpg` 112,357 bytes, 1024x1080 — MISSION COMPLETE, 150
  - All 4 are JPEG, under the 256 KiB cap, long side 1080 ≤ 1280,
    short side 1024 ≥ 480. Visually checked: ship, 9 planets, HUD
    resource figures and Discovery log are all readable in each shot.
  - Minor: the victory banner overlaps the Derelict Ark label; the
    start shot's score is 10, not 0, because the game auto-discovers
    Aurelia on load. Both are real game behaviour, left as-is.

### Determinism — main.ts

- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, run twice
  into two separate output dirs (2026-12-06, Node v24.22.1):
  - Both runs exit 0, copy `game/` + `screenshots/` to the output dir.
  - `dossier.json` SHA-256 both runs:
    `9c9f98a391e65957fbc5bf77129ebd9a5c32725364004803b767550030bdc5e2`
  - Byte-identical. `dossier.json` is 562,183 bytes (< 1.5 MiB cap).

### Earlier checks (2026-12-06, kept)

- `node --check game/main.js` — syntax OK.
- No external URLs in `game/` or `main.ts` — grep found none.
- Logic test (Node, DOM stubbed): teleport the ship to each planet and
  mine. Helium-3 reaches 100, Titanium 60, Water Ice 45+, Data Cores 3,
  then returning to Aurelia sets `won = true`.
- Bug found and fixed in testing: Data Cores were unwinnable (goal 3,
  only 2 sources). Added a third source, Derelict Ark at (620, 290).

## Still to do before submitting (not done here)

- Create the public GitHub repository (Jason's GitHub account, created
  after 2026-12-04T12:00:00Z) and push this work; fill in README
  badge owner/repo and referral code; set repo About; add
  `.makefun/owner.json` if the repo owner is not his linked GitHub login.
- Bundle the transcripts that built the entry with the kit CLI and run
  `node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz`.
  Note: a source-bundle entry is NOT viable with these files as-is —
  the kit's `init` must run before any file is written, and these files
  were written before any `init`. Use the GitHub route.
- Sign the entry message with a wallet on Jason's account (his Solflare
  wallet — Jason signs; an API key cannot sign) and submit within
  10 minutes of signing, before 2026-12-07 20:00 CST.
