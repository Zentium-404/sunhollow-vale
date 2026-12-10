/* Run with Node. Browser interactions are real clicks/keys, never state setters. */
const { chromium } = require('/root/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../game');
const shots = path.resolve(__dirname, '../screenshots');
const errors = [], external = [];
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : 'text/html' }); res.end(data);
  });
});
let browser;
async function snapshot(page) { return page.evaluate(() => window.__vale.snapshot()); }
async function clickButton(page, id) {
  await page.waitForFunction(id => window.__vale.buttons().some(b => b.id === id), id);
  const b = await page.evaluate(id => window.__vale.buttons().find(b => b.id === id), id);
  assert(b, `Button ${id} must be available`);
  await page.mouse.click(b.x + b.w / 2, b.y + b.h / 2);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function open(page, query = '') {
  await page.goto('http://127.0.0.1:8099/' + query);
  await page.waitForFunction(() => window.__valeReady);
}
async function sleep(page) {
  const before = (await snapshot(page)).day;
  await page.keyboard.press('r');
  await page.waitForFunction(day => window.__vale.snapshot().day === day + 1 && !window.__vale.snapshot().sleeping, before);
}
async function run() {
  await new Promise(resolve => server.listen(8099, '127.0.0.1', resolve));
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('request', req => { if (!req.url().startsWith('http://127.0.0.1:8099/') && !req.url().startsWith('file:')) external.push(req.url()); });
  await open(page);
  assert.equal((await snapshot(page)).screen, 'title');
  await clickButton(page, 'start');
  assert.equal((await snapshot(page)).screen, 'intro');
  await clickButton(page, 'intro');
  assert.equal((await snapshot(page)).screen, 'play');
  // First-minute loop: free seed → water → three dawns → harvest → ship.
  const tx = 302, ty = 434;
  await page.keyboard.press('2'); await page.mouse.click(tx, ty);
  let s = await snapshot(page); assert.equal(s.tiles[25].crop, 0, 'Planting creates a turnip'); assert.equal(s.seeds[0], 7);
  await page.keyboard.press('3'); await page.mouse.click(tx, ty);
  assert.equal((await snapshot(page)).tiles[25].watered, true);
  await sleep(page); assert.equal((await snapshot(page)).tiles[25].growth, 1, 'Watered crops grow at dawn');
  // A dry day must not advance growth.
  await sleep(page); assert.equal((await snapshot(page)).tiles[25].growth, 1, 'Dry crops do not grow');
  for (let i = 0; i < 2; i++) { await page.mouse.click(tx, ty); await sleep(page); }
  assert.equal((await snapshot(page)).tiles[25].growth, 3, 'Turnip reaches maturity');
  await page.keyboard.press('4'); await page.mouse.click(tx, ty);
  s = await snapshot(page); assert.equal(s.bag[0], 1); assert.equal(s.tiles[25].crop, -1);
  const coinsBefore = s.coins; await page.keyboard.press('b'); s = await snapshot(page);
  assert.equal(s.coins, coinsBefore + 18, 'Selling changes coins by crop value'); assert.equal(s.bag[0], 0);
  // Escalating shop prices use the same purchase buttons as the screenshots.
  await page.keyboard.press('e'); assert.equal((await snapshot(page)).shop, true);
  for (let i = 0; i < 4; i++) await clickButton(page, 'buy0');
  assert.equal((await snapshot(page)).coins, coinsBefore + 18 - 22, 'Fourth seed costs 7 rather than 5');
  await clickButton(page, 'close');
  await page.keyboard.press('1'); await page.mouse.click(346, 434);
  assert.equal((await snapshot(page)).tiles[26].tilled, true, 'Hoe tills adjacent soil');
  const beforeMove = (await snapshot(page)).player.x;
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(250); await page.keyboard.up('ArrowRight');
  assert((await snapshot(page)).player.x > beforeMove + 10, 'Delta-time movement works');
  await page.keyboard.press('p'); assert.equal((await snapshot(page)).screen, 'paused');
  const pauseDay = (await snapshot(page)).day; await page.keyboard.press('r'); assert.equal((await snapshot(page)).day, pauseDay);
  await clickButton(page, 'resume');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  assert.equal((await snapshot(page)).screen, 'paused', 'Blur auto-pauses');
  await clickButton(page, 'resume');
  // Title saves, and normal reload restores the versioned game.
  await clickButton(page, 'title'); const saved = await snapshot(page);
  await page.reload(); await page.waitForFunction(() => window.__valeReady);
  s = await snapshot(page); assert.equal(s.day, saved.day); assert.equal(s.coins, saved.coins); assert.equal(s.tiles[26].tilled, true);
  // Capture four genuine browser-rendered competition screenshots.
  fs.mkdirSync(shots, { recursive: true });
  for (const name of ['1-start.jpg', '2-play.jpg', '3-end.jpg']) { const f = path.join(shots, name); if (fs.existsSync(f)) fs.unlinkSync(f); }
  async function shot(name) { await page.mouse.move(12, 710); await page.screenshot({ path: path.join(shots, name), type: 'jpeg', quality: 80 }); }
  await open(page, '?auto=cover'); await page.waitForTimeout(300); await shot('01-cover.jpg');
  await open(page, '?auto=planting');
  await page.mouse.click(tx, ty); assert.equal((await snapshot(page)).tiles[25].crop, 0);
  await page.keyboard.press('3'); await page.mouse.click(tx, ty); await page.waitForTimeout(100); await shot('02-planting.jpg');
  await open(page, '?auto=harvest');
  await page.mouse.click(tx, ty); assert.equal((await snapshot(page)).bag[4], 1);
  await page.waitForTimeout(120); await shot('03-harvest.jpg');
  await open(page, '?auto=market'); await page.waitForTimeout(200); await shot('04-market.jpg');
  // Exercise all upgrades, then sprinkler and winter care in deterministic scenes.
  await clickButton(page, 'upgrade0'); assert.equal((await snapshot(page)).upgrades.can, true);
  await clickButton(page, 'upgrade1'); assert.equal((await snapshot(page)).upgrades.sprinkler, true);
  await clickButton(page, 'upgrade3'); assert.equal((await snapshot(page)).upgrades.boots, true);
  await page.keyboard.press('b');
  await clickButton(page, 'upgrade2'); assert.equal((await snapshot(page)).upgrades.expansion, true, 'Field expansion unlocks eastern plots');
  await clickButton(page, 'close');
  await page.keyboard.press('3'); await page.mouse.click(tx, ty);
  s=await snapshot(page); assert(s.tiles[24].watered && s.tiles[26].watered && s.tiles[13].watered && s.tiles[37].watered, 'Copper can waters cross');
  await open(page, '?auto=winter'); assert.equal((await snapshot(page)).day, 23);
  await page.keyboard.press('2'); await page.mouse.click(tx, ty); await page.keyboard.press('3'); await page.mouse.click(tx, ty);
  await sleep(page); s=await snapshot(page); assert.equal(s.tiles[25].growth, .25, 'Winter grows slowly with care'); assert.equal(s.tiles[41].watered, true, 'Sprinkler waters at dawn');
  // Every season transition, including the year wrap.
  for (let i=0;i<5;i++) await sleep(page);
  assert.equal((await snapshot(page)).day, 29, 'Season cycle wraps to next spring');
  await open(page); await clickButton(page, 'reset'); await clickButton(page, 'start'); await clickButton(page, 'intro');
  await page.keyboard.press('e'); assert((await snapshot(page)).coins < 65); assert(!(await page.evaluate(() => window.__vale.buttons().some(b=>b.id==='upgrade0'))), 'Unaffordable upgrades disabled');
  await page.keyboard.press('Escape');
  // Corrupt storage gets a safe fresh world.
  await page.evaluate(() => localStorage.setItem('sunhollow-vale-v1', '{broken'));
  await page.reload(); await page.waitForFunction(() => window.__valeReady); assert.equal((await snapshot(page)).day, 1);
  // Direct file launch proves classic local scripts work without a web server.
  await page.goto('file://' + path.join(root, 'index.html') + '?auto=cover'); await page.waitForFunction(() => window.__valeReady);
  assert.equal((await snapshot(page)).screen, 'play');
  assert.deepEqual(errors, [], 'No JavaScript or console errors'); assert.deepEqual(external, [], 'No external network requests');
  const files = fs.readdirSync(shots).filter(f => f.endsWith('.jpg'));
  for (const f of files) {
    assert(fs.statSync(path.join(shots,f)).size < 262144, f+' fits screenshot cap');
    const data = fs.readFileSync(path.join(shots,f));
    assert.equal(data.readUInt16BE(0), 0xffd8, 'Real JPEG signature');
    let pos = 2, dimensions;
    while (pos < data.length) {
      assert.equal(data[pos++], 0xff); const marker = data[pos++], length = data.readUInt16BE(pos);
      if ([0xc0,0xc1,0xc2].includes(marker)) { dimensions = [data.readUInt16BE(pos+5),data.readUInt16BE(pos+3)]; break; }
      pos += length;
    }
    assert.deepEqual(dimensions,[1280,800], 'Screenshot dimensions');
  }
  console.log('PASS: no JS/console errors; no external requests; direct offline file launch; onboarding; planting; watering; dry-day growth gate; harvest; day advances; selling changes coins; escalating prices; hoe; movement; pause/blur; save/reload/reset/fallback; upgrades; sprinkler; winter care; season wrap.');
  console.log('Screenshots: ' + files.map(f => `${f} (${fs.statSync(path.join(shots,f)).size} bytes)`).join(', '));
}
run().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); server.close(); });
