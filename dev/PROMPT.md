# TASK: Build "Sunhollow Vale" - a polished browser farming game

You are building a competition entry for make.fun's "best farming game" bounty. Work ONLY inside this repository (/root/farmentry). The deliverable is a static browser game under game/ plus real screenshots under screenshots/.

## Hard constraints (the scorer rejects violations)
- Everything playable lives under game/ as plain static files. game/index.html (<= 1 MiB) opens in desktop Chrome and plays with NO network request: every script, image, sound and font is a file under game/ or a data: URI. No CDN links, no external fetches.
- No build step. Vanilla JS (ES modules fine) on plain canvas 2D; do not add external libraries.
- Do NOT modify vendor/makefun-game.ts, main.ts, or serve.ts.
- Keep game/ under ~40 MiB and under 900 files.

## The game (single-player, keyboard + mouse)
A top-down 2D farming sim on HTML5 canvas, rendered with crisp procedural pixel art drawn in code (rects/paths, no external images). Warm pastoral palette: cream, wheat gold, sage green, terracotta, deep soil brown. NO purple gradients, no generic AI-slop UI, no identical repeated cards. UI font stack "Georgia, serif" (no webfonts over network).

Core loop (must all work):
1. Farm plots: grid of tiles (e.g. 12x8) with a player character moved by WASD/arrows; mouse click interacts on the faced/adjacent tile. Tools: hoe (till), seed bag (plant), watering can (water), hand (harvest) - selectable with keys 1-4 AND clickable toolbar.
2. Crops with growth stages: at least 5 crop types (turnip, carrot, wheat, tomato, pumpkin) each with 4 distinct visual growth stages. Watered soil visibly darker. Crops progress only when watered; unwatered shows wilt tint.
3. Day cycle and seasons: day advances via "Sleep" (fade transition). Day counter in HUD. Seasons Spring/Summer/Autumn/Winter, ~7 days each: each crop has preferred season(s); out-of-season grows slower or withers. Season changes tint, grass color, sky. Winter stalls growth without care.
4. Economy: shipping bin / market to sell harvested crops for coins; seed shop to buy seeds with escalating prices. Coins HUD.
5. Upgrades: at least 3 (bigger watering can, sprinkler tile auto-watering, field expansion, faster boots). Persist via localStorage (schemaVersion'd JSON, try/catch, safe fallback).
6. Onboarding: charming how-to overlay on first launch, dismissible. Start with a few free turnip seeds and one tilled patch so the first 60 seconds are fun immediately.
7. Juice: particles on harvest, floating coin numbers, watering ripple, day fade. Tiny WebAudio oscillator blips for plant/water/harvest/sell with a mute button (audio only after first user gesture).
8. HUD: coins, day + season + weather, selected tool, seed counts. Hand-drawn feel, not bootstrap-like.

## Quality bar
- All movement/timers use clamped deltaTime; update(dt)/render() split; requestAnimationFrame.
- Auto-pause on visibilitychange/blur with resume overlay; Esc/P pauses.
- preventDefault on Space/arrows so the page never scrolls.
- Particle pooling; no console.log in the loop.
- localStorage save: schemaVersion, try/catch, fallback; save on day end and periodically; "Reset save" on title screen.
- touch-action: none on canvas; canvas scales to fit window.

## Deliverables to produce IN THIS REPO (/root/farmentry)
- game/index.html + game/src/*.js - the game.
- game must support a tiny ?auto= query hook: ?auto=cover|planting|harvest|market|winter pre-arranges those states (tilled field with crops at multiple stages; shop open; winter scene; harvest moment) for screenshots.
- dev/verify.js: Node script (playwright at /root/.npm/_npx/e41f203b7505f1fb/node_modules/playwright) that serves game/ on port 8099, opens headless Chrome 1280x800, collects pageerror/console errors, drives the game through states and saves screenshots/01-cover.jpg, 02-planting.jpg, 03-harvest.jpg, 04-market.jpg (JPEG, quality 80). Must assert: no JS errors, planting works, day advances, coins change after selling. Run `node dev/verify.js` until clean.
- README.md (name, run instructions, controls, features) and LICENSE (MIT, copyright 2026 zentium).
- Run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` and confirm it prints success with out/dossier.json present.

When done, report file sizes and the verify.js summary.