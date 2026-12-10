# Sunhollow Vale

**A little land, a slower life.** A warm, single-player farming game with a completely procedural pixel-art valley, made for make.fun’s best farming game bounty.

## Play

Open **`game/index.html`** directly in desktop Chrome. Everything is local: no downloads, libraries, network services, build step, or webfonts. Alternatively, run `node serve.ts` and open http://localhost:8080.

Start your little life, read your neighbor’s note, and plant a free turnip in the tilled patch beside your farmer. Water it, sleep to advance the day, and repeat until it is ripe. Gather it and ship your basket to fund more seeds and improvements.

## Controls

| Control | Action |
| --- | --- |
| WASD / arrows | Walk around the valley |
| Mouse click | Use selected tool on a plot within two steps |
| Space | Use tool on the plot you face |
| 1 / 2 / 3 / 4 | Hoe / seed bag / watering can / harvest |
| Click seed in field notes | Select crop and seed bag |
| E | Open / close Seed & Sundry |
| B | Ship all harvested crops for coins |
| R | Sleep until the next dawn |
| Esc / P | Pause / resume; Esc closes the market |
| M | Toggle oscillator sound |

The toolbar, market, shipping chest, farmhouse, mute, and pause controls are also clickable. Leaving the window pauses the game. Resume explicitly to keep tending your garden.

## Your garden

- Five crops: turnip, carrot, wheat, tomato, pumpkin. Each has four distinct visual stages, preferred seasons, and its own growth duration and market value.
- A 12 × 8 plot garden with 64 initial plots and 32 unlockable eastern plots.
- Watered soil darkens. Crops grow at dawn only when watered; dry crops have wilt-tinted leaves. Three dry days can wither an out-of-season crop.
- Four seven-day seasons change the meadow, trees, skyline, weather, and growth rate. Out-of-season growth is half-speed; winter requires care and grows at quarter-speed. Rain waters tilled soil.
- A seed market with escalating prices (every three purchases of a crop raises its seed price by two coins), harvest basket, and shipping economy.
- Four permanent improvements: copper watering can (five-plot cross), dewcatcher sprinkler (central 3 × 3), east field expansion, and faster boots. The sprinkler replaces its central plot, returning any planted seed.
- Harvest particles, floating rewards, watering ripples, butterflies, pond duck, drifting clouds, and a sleep fade. Gentle WebAudio blips start only after your first gesture.
- Versioned, validated localStorage save, periodic and dawn saves, and safe fallback if storage is unavailable. The title screen includes **Reset save**.
- Responsive canvas, clamped delta-time movement, pooled particles, and no external assets.

## Screenshots and verification

The playable `?auto=cover`, `?auto=planting`, `?auto=harvest`, `?auto=market`, and `?auto=winter` scenes pre-arrange a picturesque garden. They do not overwrite your saved farm.

Run:

```sh
node dev/verify.js
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The verifier uses the installed Playwright at `/root/.npm/_npx/e41f203b7505f1fb/node_modules/playwright`, serves the game on port 8099, tests real gameplay input and offline file launch, and produces four 1280 × 800 JPEG screenshots at quality 80. The submission command copies the static game and screenshots into `out/` and generates `out/dossier.json`.

All art and code are original procedural work. UI text uses the system Georgia serif stack. Licensed MIT, copyright 2026 zentium.
