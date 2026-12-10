(() => {
  'use strict';
  const V = window.Vale, F = V.field, canvas = document.getElementById('game');
  const SAVE = 'sunhollow-vale-v1', auto = new URLSearchParams(location.search).get('auto');
  const keys = new Set(), particles = Array.from({ length: 160 }, () => ({ life: 0 }));
  const emptyTile = () => ({ tilled: false, crop: -1, growth: 0, watered: false, dry: 0 });
  const fresh = () => {
    const tiles = Array.from({ length: 96 }, emptyTile);
    tiles[25].tilled = true;
    return { schemaVersion: 1, day: 1, coins: 40, seeds: [8, 2, 0, 0, 0], bag: [0, 0, 0, 0, 0],
      bought: [0, 0, 0, 0, 0], upgrades: { can: false, sprinkler: false, expansion: false, boots: false },
      tiles, player: { x: 302, y: 438, facing: 'up' }, totalHarvest: 0, totalSold: 0, seenIntro: false, muted: false };
  };
  function valid(s) {
    return s && s.schemaVersion === 1 && Number.isInteger(s.day) && s.day > 0 && s.day < 100000 &&
      Number.isFinite(s.coins) && s.coins >= 0 && ['seeds', 'bag', 'bought'].every(k => Array.isArray(s[k]) && s[k].length === 5 && s[k].every(n => Number.isInteger(n) && n >= 0 && n < 1e8)) &&
      s.tiles?.length === 96 && s.tiles.every(t => t && Number.isInteger(t.crop) && t.crop >= -1 && t.crop <= 4 && Number.isFinite(t.growth) && t.growth >= 0 && Number.isFinite(t.dry) && t.dry >= 0 && typeof t.tilled === 'boolean' && typeof t.watered === 'boolean') &&
      s.upgrades && V.upgrades.every(u => typeof s.upgrades[u.key] === 'boolean') && s.player && Number.isFinite(s.player.x) && Number.isFinite(s.player.y) && s.player.x >= 40 && s.player.x <= 930 && s.player.y >= 275 && s.player.y <= 715 &&
      typeof s.seenIntro === 'boolean' && typeof s.muted === 'boolean' && Number.isFinite(s.totalHarvest) && Number.isFinite(s.totalSold);
  }
  let state = fresh(), storageOK = true;
  if (!auto) { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (valid(s)) state = s; } catch { storageOK = false; } }
  const ui = { screen: auto ? 'play' : 'title', tool: 0, seed: 0, shop: false, hover: null, toast: '', toastTime: 0, time: 0, fade: 0, sleep: false, slept: false, storageOK, particles, buttons: [], walk: 0, autosave: 0 };
  let audio;
  function unlockAudio() { if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } if (audio?.state === 'suspended') audio.resume().catch(() => {}); }
  function sound(kind) {
    if (!audio || state.muted) return;
    try {
      const o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime({ plant: 440, water: 680, harvest: 880, sell: 1046, click: 330 }[kind] || 440, now);
      o.frequency.exponentialRampToValueAtTime(kind === 'water' ? 260 : o.frequency.value * 1.5, now + .12);
      g.gain.setValueAtTime(.045, now); g.gain.exponentialRampToValueAtTime(.001, now + .18);
      o.connect(g); g.connect(audio.destination); o.start(now); o.stop(now + .2);
    } catch {}
  }
  function save() {
    if (auto) return;
    try { localStorage.setItem(SAVE, JSON.stringify(state)); ui.storageOK = true; } catch { ui.storageOK = false; }
  }
  function toast(text) { ui.toast = text; ui.toastTime = 4; document.getElementById('status').textContent = text; }
  function emit(x, y, color, count = 12, text = '') {
    for (let i = 0; i < count; i++) {
      const p = particles.find(p => p.life <= 0); if (!p) break;
      Object.assign(p, { x, y, vx: text ? 0 : (Math.random() - .5) * 95, vy: text ? -32 : -35 - Math.random() * 65, life: text ? 1.8 : .7 + Math.random() * .5, max: text ? 1.8 : 1.2, color, text, ripple: color === '#8dbfc1' });
    }
  }
  const season = () => Math.floor((state.day - 1) / 7) % 4;
  const weather = () => season() === 3 ? 'Snow flurries' : state.day % 4 === 0 ? 'Gentle rain' : state.day % 3 === 0 ? 'Soft clouds' : 'Clear skies';
  function accessible(col) { return col < 8 || state.upgrades.expansion; }
  function ready(tile) { return tile.crop >= 0 && tile.growth >= V.crops[tile.crop].days; }
  function interact(index) {
    if (ui.screen !== 'play' || ui.shop || ui.sleep) return;
    const col = index % 12, row = Math.floor(index / 12), x = F.x + col * 44 + 22, y = F.y + row * 44 + 22;
    if (!accessible(col)) { toast('The east field is resting. Open it at the market.'); return; }
    if (Math.hypot(x - state.player.x, y - state.player.y) > 91) { toast('Walk a little closer to that plot.'); return; }
    const t = state.tiles[index];
    if (state.upgrades.sprinkler && index === 42) { toast('Your dewcatcher tends the nine surrounding plots.'); return; }
    if (ui.tool === 0) {
      if (t.crop >= 0) { toast('A crop lives here. Harvest it with tool 4 when ripe.'); return; }
      t.tilled = !t.tilled ? true : t.tilled; emit(x, y, '#916144', 6); sound('click'); toast('Fresh earth. A good place to begin.');
    } else if (ui.tool === 1) {
      if (!t.tilled) { toast('Till the soil first with your hoe [1].'); return; }
      if (t.crop >= 0) { toast('This plot is already planted.'); return; }
      if (!state.seeds[ui.seed]) { toast('No seeds left. Visit the market [E].'); return; }
      state.seeds[ui.seed]--; Object.assign(t, { crop: ui.seed, growth: 0, dry: 0 });
      emit(x, y, '#e5cd70', 8); sound('plant'); toast(`${V.crops[ui.seed].name} planted. Give it a drink [3].`);
    } else if (ui.tool === 2) {
      const targets = state.upgrades.can ? [index, col > 0 ? index - 1 : -1, col < 11 ? index + 1 : -1, index - 12, index + 12] : [index];
      for (const i of targets) if (i >= 0 && i < 96 && accessible(i % 12) && state.tiles[i].tilled) {
        state.tiles[i].watered = true; state.tiles[i].dry = 0; emit(F.x + i % 12 * 44 + 22, F.y + Math.floor(i / 12) * 44 + 22, '#8dbfc1', 3);
      }
      sound('water'); toast('A little water, a little patience. Growth comes at dawn.');
    } else {
      if (!ready(t)) { toast(t.crop < 0 ? 'Nothing to gather here yet.' : 'Still growing. Water it, then sleep until dawn.'); return; }
      const c = t.crop; state.bag[c]++; state.totalHarvest++;
      Object.assign(t, { crop: -1, growth: 0, dry: 0 }); emit(x, y, V.crops[c].color, 22); emit(x, y - 20, '#fff4cd', 1, `+1 ${V.crops[c].name}`);
      sound('harvest'); toast(`A beautiful ${V.crops[c].name.toLowerCase()}! Ship your basket [B] for coins.`);
    }
  }
  function sell() {
    const total = state.bag.reduce((n, q, i) => n + q * V.crops[i].sell, 0);
    if (!total) { toast('Your basket is empty. Ripe crops are yours to gather.'); return; }
    state.coins += total; state.totalSold += total; state.bag.fill(0); emit(853, 393, '#f6d573', 20); emit(847, 354, '#f9e9a9', 1, `+${total} coins`);
    sound('sell'); toast(`Shipped with love. +${total} coins in your pocket.`); save();
  }
  function buy(i) {
    const price = V.crops[i].seed + Math.floor(state.bought[i] / 3) * 2;
    if (state.coins < price) return toast('A few more coins needed. Ship your harvest first.');
    state.coins -= price; state.seeds[i]++; state.bought[i]++; ui.seed = i; sound('sell'); toast(`One ${V.crops[i].name.toLowerCase()} seed, ready for the soil.`); save();
  }
  function upgrade(i) {
    const u = V.upgrades[i]; if (state.upgrades[u.key]) return;
    if (state.coins < u.price) return toast('Save a little more of your harvest money.');
    state.coins -= u.price; state.upgrades[u.key] = true;
    if (u.key === 'sprinkler') { const t = state.tiles[42]; if (t.crop >= 0) state.seeds[t.crop]++; Object.assign(t, emptyTile(), { tilled: true }); irrigate(); }
    sound('sell'); toast(`${u.name} is yours. A little easier, every day.`); save();
  }
  function irrigate() {
    if (state.upgrades.sprinkler) for (let r = 2; r <= 4; r++) for (let c = 5; c <= 7; c++) state.tiles[r * 12 + c].watered = true;
  }
  function dawn() {
    const oldSeason = season(), rain = state.day % 4 === 0 && oldSeason !== 3;
    irrigate();
    for (const t of state.tiles) {
      if (t.crop >= 0 && !ready(t)) {
        const c = V.crops[t.crop], wet = t.watered || rain;
        if (wet) { t.growth = Math.min(c.days, t.growth + (c.seasons.includes(oldSeason) ? 1 : oldSeason === 3 ? .25 : .5)); t.dry = 0; }
        else { t.dry++; if (t.dry >= 3 && !c.seasons.includes(oldSeason)) Object.assign(t, { crop: -1, growth: 0, dry: 0 }); }
      }
      t.watered = false;
    }
    state.day++; irrigate();
    if (state.day % 4 === 0 && season() !== 3) state.tiles.forEach(t => { if (t.tilled) t.watered = true; });
    toast(oldSeason !== season() ? `Welcome, ${V.seasons[season()]}. The vale turns a new leaf.` : `Day ${state.day}. ${weather()}. A fresh beginning.`); save();
  }
  function sleep() { if (ui.screen === 'play' && !ui.shop && !ui.sleep) { ui.sleep = true; ui.fade = 0; ui.slept = false; keys.clear(); } }
  function start() { ui.screen = state.seenIntro ? 'play' : 'intro'; keys.clear(); }
  function pause() { if (ui.screen === 'play' && !ui.sleep) { ui.screen = 'paused'; keys.clear(); save(); } }
  function action(id) {
    if (id === 'mute') { state.muted = !state.muted; save(); return; }
    if (id === 'start') return start();
    if (id === 'reset') { state = fresh(); try { localStorage.removeItem(SAVE); } catch {} toast('A new beginning is waiting.'); return; }
    if (id === 'intro') { state.seenIntro = true; ui.screen = 'play'; ui.tool = 1; save(); toast('Your first patch is ready. Plant a turnip right above you!'); return; }
    if (id === 'resume') { ui.screen = 'play'; keys.clear(); return; }
    if (id === 'title') { ui.screen = 'title'; ui.shop = false; save(); return; }
    if (ui.screen !== 'play' || ui.sleep) return;
    if (id === 'shop') { ui.shop = !ui.shop; keys.clear(); return; }
    if (id === 'close') { ui.shop = false; return; }
    if (id === 'sell') return sell();
    if (id === 'sleep') return sleep();
    if (id === 'pause') return pause();
    if (id.startsWith('tool')) { ui.tool = +id.slice(4); sound('click'); }
    if (id.startsWith('seed')) { ui.seed = +id.slice(4); ui.tool = 1; }
    if (id.startsWith('buy')) buy(+id.slice(3));
    if (id.startsWith('upgrade')) upgrade(+id.slice(7));
  }
  canvas.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); ui.hover = { x: (e.clientX - b.left) * 1280 / b.width, y: (e.clientY - b.top) * 800 / b.height }; });
  canvas.addEventListener('pointerleave', () => { ui.hover = null; });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); canvas.focus(); unlockAudio();
    const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * 1280 / b.width, y = (e.clientY - b.top) * 800 / b.height;
    const button = [...ui.buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (button) return action(button.id);
    if (ui.shop || ui.screen !== 'play') return;
    if (x >= F.x && x < F.x + 528 && y >= F.y && y < F.y + 352) interact(Math.floor((y - F.y) / 44) * 12 + Math.floor((x - F.x) / 44));
    else if (x > 794 && x < 915 && y > 335 && y < 420) sell();
    else if (x > 60 && x < 226 && y > 186 && y < 330) sleep();
    else if (x > 770 && y > 182 && y < 325) action('shop');
  });
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    unlockAudio(); if (e.repeat) return; const k = e.key.toLowerCase(); keys.add(k);
    if (k === 'escape' || k === 'p') { if (ui.shop) ui.shop = false; else if (ui.screen === 'paused') action('resume'); else pause(); return; }
    if (ui.screen === 'title' && (k === 'enter' || k === ' ')) return start();
    if (ui.screen === 'intro' && (k === 'enter' || k === ' ')) return action('intro');
    if (ui.screen !== 'play' || ui.sleep) return;
    if (/^[1-4]$/.test(k) && !ui.shop) ui.tool = +k - 1;
    if (k === 'e') action('shop');
    if (k === 'b') sell();
    if (k === 'r') sleep();
    if (k === 'm') action('mute');
    if (k === ' ' && !ui.shop) {
      let { x, y, facing } = state.player;
      if (facing === 'up') y -= 44; if (facing === 'down') y += 44; if (facing === 'left') x -= 44; if (facing === 'right') x += 44;
      const c = Math.floor((x - F.x) / 44), r = Math.floor((y - F.y) / 44);
      if (c >= 0 && c < 12 && r >= 0 && r < 8) interact(r * 12 + c);
    }
  });
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', save);
  function stage(name) {
    state.seenIntro = true; state.coins = name === 'market' ? 286 : 128; state.seeds = [12, 6, 8, 4, 3]; state.upgrades.expansion = name !== 'market';
    state.day = name === 'winter' ? 23 : name === 'harvest' ? 16 : name === 'planting' ? 3 : 5;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) {
      const t = state.tiles[r * 12 + c]; t.tilled = true;
      if (r < 6 && !(r === 2 && c < 3)) { t.crop = Math.floor(c / 2) % 5; t.growth = V.crops[t.crop].days * ([.06, .35, .68, 1][(r + Math.floor(c / 2)) % 4]); t.watered = (r + c) % 3 !== 0; }
    }
    state.player = { x: 302, y: 438, facing: 'up' };
    ui.tool = name === 'harvest' ? 3 : name === 'planting' ? 1 : 2;
    if (name === 'harvest') { state.tiles[25] = { tilled: true, crop: 4, growth: 6, watered: true, dry: 0 }; }
    if (name === 'market') { ui.shop = true; state.bag = [4, 2, 3, 2, 1]; }
    if (name === 'winter') { state.upgrades.sprinkler = true; state.tiles[42] = { ...emptyTile(), tilled: true }; irrigate(); }
    toast(name === 'winter' ? 'Winter slows the vale. Watered crops still grow, a little at a time.' : 'A little land. A slower life. Welcome to Sunhollow.');
  }
  if (auto) stage(auto);
  function update(dt) {
    if (ui.screen === 'paused') return;
    ui.time += dt; ui.toastTime = Math.max(0, ui.toastTime - dt);
    if (ui.sleep) {
      ui.fade += dt;
      if (ui.fade >= .65 && !ui.slept) { dawn(); ui.slept = true; }
      if (ui.fade >= 1.4) { ui.sleep = false; ui.fade = 0; }
    }
    for (const p of particles) if (p.life > 0) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text && !p.ripple) p.vy += 100 * dt; }
    if (ui.screen !== 'play' || ui.shop || ui.sleep) return;
    let dx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    let dy = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    if (dx || dy) {
      const length = Math.hypot(dx, dy), speed = state.upgrades.boots ? 172 : 118;
      state.player.x = Math.max(45, Math.min(931, state.player.x + dx / length * speed * dt));
      state.player.y = Math.max(290, Math.min(705, state.player.y + dy / length * speed * dt));
      state.player.facing = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; ui.walk += dt * 10;
    }
    ui.autosave += dt; if (ui.autosave > 12) { save(); ui.autosave = 0; }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    update(dt); V.render(canvas, state, ui, { season: season(), weather: weather(), ready });
    window.__valeReady = true; requestAnimationFrame(frame);
  }
  // Read-only observability for the browser verifier; interactions still use real inputs.
  window.__vale = { snapshot: () => JSON.parse(JSON.stringify({ ...state, screen: ui.screen, shop: ui.shop, tool: ui.tool, sleeping: ui.sleep })), buttons: () => ui.buttons.map(b => ({ ...b })) };
  requestAnimationFrame(frame);
})();
