/* The entire valley is procedural canvas art. Shapes are snapped to a 2px grid. */
(() => {
  const V = window.Vale, F = V.field;
  let c, s, u, env, pal;
  const ink = '#384634', cream = '#f3ebd2', brown = '#74543d', gold = '#d7aa50';
  function rect(x, y, w, h, color) { c.fillStyle = color; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.round(w / 2) * 2, Math.round(h / 2) * 2); }
  function line(x, y, xx, yy, color, width = 1) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy); c.stroke(); }
  function text(t, x, y, size = 16, color = ink, align = 'left', italic = false) {
    c.fillStyle = color; c.font = `${italic ? 'italic ' : ''}${size}px Georgia, serif`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(t, x, y);
  }
  function caps(t, x, y, size = 11, color = brown) {
    c.font = `${size}px Georgia, serif`; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let cursor = x; for (const ch of t.toUpperCase()) { c.fillText(ch, cursor, y); cursor += c.measureText(ch).width + 1.6; }
  }
  function ellipse(x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  function poly(points, color) { c.fillStyle = color; c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
  function panel(x, y, w, h, fill = cream) { rect(x + 4, y + 6, w, h, '#00000022'); rect(x, y, w, h, fill); c.strokeStyle = '#ae9b70'; c.lineWidth = 1; c.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7); }
  function button(id, label, x, y, w, h = 38, dark = false, disabled = false) {
    const hover = u.hover && u.hover.x >= x && u.hover.x <= x + w && u.hover.y >= y && u.hover.y <= y + h;
    rect(x, y + 3, w, h, dark ? '#273a2b' : '#b9a783');
    rect(x, y, w, h, disabled ? '#ded6bc' : dark ? hover ? '#536746' : '#41583e' : hover ? '#fff8df' : '#eee3c3');
    c.strokeStyle = dark ? '#748663' : '#b1a079'; c.lineWidth = 1; c.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
    text(label, x + w / 2, y + h / 2 + 5, 15, disabled ? '#9b9680' : dark ? '#fff3cd' : ink, 'center');
    if (!disabled) u.buttons.push({ id, x, y, w, h });
  }
  function leaf(x, y, color, side = 1, scale = 1) {
    poly([[x, y], [x + side * 10 * scale, y - 8 * scale], [x + side * 16 * scale, y - 6 * scale], [x + side * 10 * scale, y + 1 * scale]], color);
  }
  function crop(kind, stage, x, y, wilt = false, miniature = false) {
    c.save(); c.translate(Math.round(x / 2) * 2, Math.round(y / 2) * 2); if (miniature) c.scale(.75, .75);
    const crop = V.crops[kind], green = wilt ? '#9b985c' : crop.leaf;
    ellipse(0, 8, stage === 3 ? 17 : 11, 4, '#352d242c');
    if (stage === 0) {
      rect(-2, -1, 4, 10, green); leaf(0, 2, green, 1, .55); leaf(0, 1, green, -1, .5);
    } else if (kind === 2) {
      for (let i = -1; i <= 1; i++) {
        const top = -8 - stage * 5 + Math.abs(i) * 5;
        rect(i * 9, top, 2, 8 - top, stage === 3 ? '#b99a42' : green);
        leaf(i * 9, 1, green, i === -1 ? -1 : 1, .55);
        if (stage >= 2) for (let j = 0; j < 4; j++) { rect(i * 9 - 4, top + j * 5, 4, 6, crop.color); rect(i * 9 + 2, top + j * 5 - 2, 4, 6, '#f3d477'); }
      }
    } else if (kind === 3) {
      rect(-2, -12 - stage * 4, 4, 23 + stage * 4, green);
      rect(-12, -21, 2, 32, '#9a7044'); rect(12, -21, 2, 32, '#9a7044'); rect(-12, -9, 26, 2, '#aa8753');
      for (let j = 0; j < stage + 1; j++) { const yy = -6 - j * 7; leaf(0, yy, green, j % 2 ? 1 : -1, .9); }
      if (stage >= 2) for (let j = 0; j < stage; j++) { const xx = j % 2 ? 8 : -8, yy = -3 - j * 6; rect(xx - 5, yy - 4, 10, 10, stage === 3 ? crop.color : '#b4bc5b'); rect(xx - 3, yy - 4, 4, 2, '#f8b678'); rect(xx - 1, yy - 6, 2, 3, green); }
    } else {
      rect(-2, -stage * 5 - 4, 4, stage * 5 + 10, green);
      leaf(0, -stage * 4, green, -1, stage === 3 ? 1 : .75); leaf(0, -stage * 4 - 3, green, 1, stage === 3 ? 1 : .75);
      leaf(0, -stage * 4 - 5, wilt ? '#b2a568' : '#83a25b', -1, .6);
      if (stage >= 2) {
        const k = stage === 3 ? 1 : .65;
        if (kind === 0) { poly([[-12*k, 0], [-8*k, -6*k], [8*k, -6*k], [12*k, 2*k], [8*k, 11*k], [0, 16*k], [-8*k, 10*k]], crop.color); rect(-7*k, 0, 14*k, 4*k, '#c89b78'); rect(-6*k, 5*k, 4*k, 4*k, '#fff1cf'); }
        if (kind === 1) { poly([[-8*k, -3*k], [8*k, -3*k], [6*k, 7*k], [0, 19*k], [-6*k, 9*k]], crop.color); rect(-4*k, 1*k, 8*k, 2*k, '#f4ba61'); rect(-2*k, 8*k, 6*k, 2*k, '#bb622f'); }
        if (kind === 4) { rect(-17*k, 0, 34*k, 18*k, crop.color); rect(-13*k, -4*k, 26*k, 26*k, crop.color); rect(-10*k, 0, 4*k, 18*k, '#eeae4e'); rect(0, -3*k, 3*k, 24*k, '#bc6f2d'); rect(9*k, 0, 3*k, 18*k, '#ba6b29'); rect(-3*k, -8*k, 5*k, 8*k, '#6b7840'); }
      }
    }
    c.restore();
  }
  function tree(x, y, size = 1, evergreen = false) {
    c.save(); c.translate(x, y); c.scale(size, size);
    ellipse(0, 8, 36, 9, '#364b3228'); rect(-7, -36, 14, 44, '#79583c'); rect(-3, -30, 5, 38, '#a17b4b');
    if (evergreen) {
      for (let i = 0; i < 3; i++) poly([[-34 + i*5, -22 - i*21], [0, -81 - i*15], [34 - i*5, -22 - i*21]], i === 1 ? '#557653' : '#426747');
      if (env.season === 3) { poly([[-20,-87],[0,-111],[18,-87]], '#e2e8d9'); rect(-25,-55,21,4,'#d9e2d5'); }
    } else {
      const base = pal.tree;
      rect(-38, -73, 72, 42, '#3a5c39'); rect(-44, -87, 86, 35, base); rect(-34, -104, 67, 52, base); rect(-22, -114, 43, 63, base);
      rect(-30, -101, 26, 12, env.season === 2 ? '#ca9348' : env.season === 3 ? '#bbcbb8' : '#7b9b53'); rect(-39, -78, 21, 9, env.season === 2 ? '#d3a251' : '#89a95f'); rect(7, -96, 21, 8, env.season === 2 ? '#ce9d4f' : '#719451');
      rect(20, -57, 14, 6, '#3a5c39');
      if (env.season === 3) { rect(-24,-108,47,8,'#e2e9de'); rect(-40,-85,28,8,'#e2e9de'); }
    }
    c.restore();
  }
  function fence(x, y, length, vertical = false) {
    if (vertical) { rect(x + 3, y, 5, length, '#947348'); rect(x + 11, y, 4, length, '#d6b27b'); }
    else { rect(x, y + 8, length, 5, '#8c6b46'); rect(x, y + 20, length, 5, '#d5ae75'); }
    for (let i = 0; i <= length; i += 34) {
      const xx = vertical ? x : x + i, yy = vertical ? y + i : y;
      rect(xx, yy, 8, 30, '#987447'); rect(xx, yy, 5, 26, '#d9bd89'); rect(xx, yy, 8, 4, '#e8cea0');
    }
  }
  function house() {
    ellipse(145, 303, 92, 19, '#4c583d28');
    rect(80, 214, 130, 100, '#ad8c61'); rect(86, 222, 118, 88, '#e6cf99');
    for (let y = 230; y < 308; y += 12) rect(87, y, 116, 2, '#d1b782');
    rect(181, 157, 16, 46, '#b58661'); rect(177, 154, 24, 8, '#d4b293');
    const drift = Math.sin(u.time * .5) * 6;
    rect(184 + drift, 140 - u.time * 3 % 30, 12, 12, '#fff5dc66'); rect(190 + drift, 114 - u.time * 2 % 20, 16, 10, '#fff5dc44');
    poly([[66, 223], [77, 201], [142, 159], [222, 215], [222, 229]], '#714c38');
    poly([[72, 210], [142, 164], [214, 210]], '#b76847');
    for (let y = 181; y <= 210; y += 9) { const span = (y - 160) * 1.5; rect(142 - span/2, y, span, 3, '#d18a58'); }
    rect(129, 258, 28, 55, '#75513a'); rect(135, 264, 18, 45, '#926744'); rect(149, 283, 3, 3, '#e8c467');
    for (const x of [97, 174]) {
      rect(x, 245, 22, 25, '#8b694a'); rect(x + 3, 248, 16, 19, '#8dada1'); rect(x + 10, 248, 2, 19, '#efdfb9'); rect(x + 3, 256, 16, 2, '#efdfb9'); rect(x - 4, 273, 30, 7, '#9b6040');
      for (let i = 0; i < 3; i++) { rect(x + i*7, 267, 4, 7, '#5e8049'); rect(x + i*7, 265, 5, 4, i % 2 ? '#e0b758' : '#e0a789'); }
    }
    rect(124, 313, 38, 6, '#c0aa83'); rect(120, 319, 46, 5, '#e2c99e');
    text('HOME · R TO SLEEP', 145, 342, 10, '#3b5035', 'center');
  }
  function stall() {
    rect(804, 244, 104, 60, '#a87b4e'); rect(812, 250, 86, 48, '#c39b63');
    rect(803, 231, 6, 71, '#71543c'); rect(901, 231, 6, 71, '#71543c');
    poly([[786, 246], [801, 210], [906, 210], [922, 246]], '#f0d2a0');
    for (let i = 0; i < 5; i++) poly([[803 + i*22,210],[814+i*22,210],[827+i*22,246],[813+i*22,246]], '#b76647');
    rect(787, 246, 136, 8, '#b56848');
    for (let i = 0; i < 3; i++) { rect(817 + i*27, 277, 22, 18, '#86603b'); crop(i, 3, 828 + i*27, 278, false, true); }
    panel(806, 178, 100, 28, '#ead7ae'); caps('Seed & sundry', 813, 197, 8, '#6b4f37');
    text('MARKET · E', 854, 321, 10, '#3b5035', 'center');
    // Shipping chest, tilted lid and brass clasp.
    ellipse(852, 405, 54, 10, '#364b3228'); rect(810, 359, 82, 43, '#80593a'); rect(814, 366, 74, 31, '#b68a50');
    rect(813, 376, 75, 3, '#8f693e'); rect(824, 365, 5, 33, '#d2aa68'); rect(876,365,5,33,'#d2aa68');
    poly([[806,358],[819,347],[896,347],[892,362]], '#d1ad74'); rect(842, 360, 12, 15, '#e2bd61'); rect(846, 366, 4, 5, '#745b36');
    text('SHIPPING · B', 852, 423, 10, '#3b5035', 'center');
  }
  function pond() {
    poly([[58,435],[120,423],[182,438],[204,479],[190,542],[158,573],[88,581],[45,551],[30,484]], '#c1bf82');
    poly([[61,445],[119,432],[173,446],[192,481],[180,535],[150,563],[90,570],[56,543],[42,482]], '#638f8b');
    poly([[66,457],[119,443],[164,454],[181,484],[169,528],[145,552],[91,559],[66,535],[52,484]], '#82aaa0');
    for (let i = 0; i < 14; i++) { const x = 62 + (i*31 % 100), y = 462 + (i*19 % 87); rect(x + Math.sin(u.time + i)*3, y, 14 + i%3*4, 2, '#b6cec044'); }
    ellipse(144, 499, 14, 6, '#657f4d'); rect(137, 494, 12, 3, '#95a06a'); rect(146, 492, 5, 5, '#e9c6ab');
    ellipse(89, 532, 13, 5, '#6e8b56');
    // A duck and reeds.
    const dx = 109 + Math.sin(u.time * .35) * 14;
    rect(dx - 8, 473, 17, 9, '#f5ecc9'); rect(dx + 3, 467, 8, 10, '#fff4d8'); rect(dx + 10, 473, 6, 3, '#d4a24c'); rect(dx + 7, 469, 2, 2, '#474b35');
    for (let i = 0; i < 7; i++) { const x = 44 + i * 9, y = 553 + (i % 3) * 8; rect(x, y-21, 2, 24, '#657f4b'); rect(x-2,y-24,5,9,'#8b663d'); }
    tree(84, 647, .78); tree(179, 637, .58);
  }
  function world() {
    rect(0, 98, 970, 624, pal.grass);
    rect(0, 98, 970, 88, pal.sky);
    ellipse(716, 137, 22, 22, '#f6d888');
    poly([[0,180],[0,156],[78,135],[121,151],[201,116],[287,148],[339,127],[418,157],[501,119],[574,141],[633,117],[706,157],[794,136],[898,151],[970,126],[970,191]], '#a4b59a');
    poly([[0,180],[87,160],[175,175],[273,143],[381,176],[475,155],[588,177],[683,153],[795,172],[892,155],[970,176],[970,209],[0,209]], '#82996d');
    for (let i = 0; i < 6; i++) { const x = (i*171 + u.time*2) % 1040 - 60; rect(x,115+i%3*10,44,6,'#fff8df77'); rect(x+10,110+i%3*10,26,6,'#fff8df77'); }
    rect(0, 200, 970, 522, pal.grass);
    // Stable seeded meadow detail: no frame-to-frame random flicker.
    for (let i = 0; i < 650; i++) {
      const x = (i * 139 + 17) % 966, y = 208 + (i * 79 + 13) % 508;
      rect(x,y, i%5===0 ? 6 : 2, 2, i%3 ? pal.light : pal.dark);
      if (i % 17 === 0) { rect(x,y-4,2,4,pal.dark); rect(x-2,y-2,2,2,pal.dark); }
      if (i%29 === 0) { rect(x,y-2,4,4,env.season === 2 ? '#daaa53' : '#f3e5a8'); rect(x+2,y,2,2,'#ba9252'); }
    }
    // Gravel paths connect house, field, market and the south gate.
    rect(126, 304, 44, 107, '#cbb788'); rect(155, 285, 682, 36, '#cbb788'); rect(767, 300, 30, 396, '#cbb788');
    rect(209, 680, 604, 28, '#cbb788'); rect(490, 704, 40, 18, '#cbb788');
    for (let i = 0; i < 85; i++) { rect(170 + i*71%617,292+i%4*6,3,2,'#e6cf9f'); rect(771 + i%4*6,320+i*37%370,3,2,'#ddc69a'); }
    house(); stall(); pond();
    tree(31, 322, 1.04); tree(243, 277, .78); tree(325, 262, .72); tree(437, 249, .66); tree(554, 251, .66); tree(663, 268, .81); tree(742, 267, .69);
    tree(944, 338, .8, true); tree(928, 558, 1.03, true); tree(877, 618, .74); tree(955, 704, .9, true);
    fence(223, 312, 535); fence(220, 326, 336, true); fence(235, 677, 221); fence(559, 677, 197);
    // A little field sign, not a UI card.
    rect(414, 281, 5, 31, '#7d6440'); panel(362, 272, 111, 24, '#e6d2a5'); text('THE KITCHEN GARDEN', 417, 288, 8, '#6b5739', 'center');
    rect(F.x-3,F.y-3,534,358,'#6c6c3b');
    for (let r = 0; r < 8; r++) for (let col = 0; col < 12; col++) {
      const i = r * 12 + col, t = s.tiles[i], x = F.x + col*44, y = F.y + r*44, locked = col >= 8 && !s.upgrades.expansion;
      if (locked) {
        rect(x,y,44,44,pal.dark); rect(x+5,y+12,2,8,pal.light); rect(x+21,y+30,9,2,pal.light);
        if ((r+col)%3===0) { rect(x+27,y+16,8,6,'#9f9e7c'); rect(x+25,y+20,12,5,'#868b69'); }
        continue;
      }
      rect(x,y,44,44, t.tilled ? t.watered ? '#644b38' : '#9b724e' : pal.grass);
      if (t.tilled) {
        rect(x+2,y+2,40,2,t.watered ? '#534330' : '#b0885b');
        for (let j = 0; j < 3; j++) { rect(x+5,y+12+j*10,34,2,t.watered ? '#564331' : '#805b3f'); rect(x+7,y+14+j*10,27,2,t.watered ? '#73583c' : '#b08759'); }
        if (t.watered) { rect(x+6,y+6,4,2,'#88a9a044'); rect(x+33,y+31,3,2,'#88a9a077'); }
      } else { rect(x+6,y+29,3,5,pal.dark); rect(x+27,y+13,5,2,pal.light); }
      rect(x+42,y,2,44, '#4e49242a'); rect(x,y+42,44,2,'#4e49242a');
      if (s.upgrades.sprinkler && i === 42) {
        ellipse(x+22,y+25,13,5,'#423b2f44'); rect(x+18,y+5,8,25,'#648d8d'); rect(x+12,y+8,21,5,'#abc5b5'); rect(x+21,y+2,3,11,'#cce0ce');
        for (let j = 0; j < 5; j++) rect(x+3+j*9,y+2+Math.sin(u.time*3+j)*5,2,4,'#b5ddd477');
      } else if (t.crop >= 0) {
        const stage = Math.min(3, Math.floor(t.growth / V.crops[t.crop].days * 3.99));
        crop(t.crop, stage, x+22,y+24,!t.watered && !env.ready(t));
        if (env.ready(t) && (i + Math.floor(u.time*2))%5 === 0) { rect(x+35,y+6,2,8,'#fff1b9'); rect(x+32,y+9,8,2,'#fff1b9'); }
      }
    }
    if (!s.upgrades.expansion) {
      fence(F.x+352,F.y,338,true);
      panel(620, 479, 103, 58, '#e5d2aa'); text('A little room', 672,500,13,brown,'center'); text('to grow…',672,518,13,brown,'center',true);
    }
    // Reachable plot cursor.
    if (u.screen === 'play' && !u.shop && u.hover && u.hover.x >= F.x && u.hover.x < F.x+528 && u.hover.y >= F.y && u.hover.y < F.y+352) {
      const col = Math.floor((u.hover.x-F.x)/44), row = Math.floor((u.hover.y-F.y)/44), x = F.x+col*44,y=F.y+row*44;
      const near = Math.hypot(x+22-s.player.x,y+22-s.player.y)<=91;
      c.strokeStyle = near ? '#f6df94' : '#e7e1c088'; c.lineWidth=2; c.strokeRect(x+2,y+2,40,40);
      const tile=s.tiles[row*12+col]; const label = tile.crop>=0 ? `${V.crops[tile.crop].name} · ${env.ready(tile)?'Ripe!':`${Math.floor(tile.growth/V.crops[tile.crop].days*100)}% grown`}` : tile.tilled ? 'Fresh soil' : 'Meadow';
      panel(x-28,y-34,147,26,'#f1e7c9'); text(label,x+45,y-16,11,ink,'center');
    }
    player();
    // Butterflies and drifting petals.
    for (let i = 0; i < 5; i++) {
      const x = 220+i*129+Math.sin(u.time*.65+i)*28, y=280+Math.cos(u.time*.8+i)*15;
      if (env.season !== 3) { rect(x-4,y,4,Math.sin(u.time*9+i)>0?4:2,'#f6e6b4'); rect(x+2,y-2,4,4,'#e8c77c'); }
    }
    if (env.season===3 || env.weather==='Gentle rain') for (let i=0;i<75;i++) {
      const x=(i*113+u.time*15)%968,y=200+(i*53+u.time*(env.season===3?14:90))%516;
      rect(x,y,env.season===3?3:2,env.season===3?3:8,env.season===3?'#fff8eab0':'#dceac755');
    }
    for (const p of u.particles) if(p.life>0) {
      c.save();c.globalAlpha=Math.min(1,p.life*2);
      if(p.text) text(p.text,p.x,p.y,17,p.color,'center');
      else if(p.ripple) { c.strokeStyle=p.color; c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y,8+(p.max-p.life)*18,3+(p.max-p.life)*6,0,0,Math.PI*2);c.stroke(); }
      else rect(p.x,p.y,4,4,p.color);c.restore();
    }
  }
  function player() {
    const x=Math.round(s.player.x/2)*2,y=Math.round(s.player.y/2)*2, step=Math.sin(u.walk)*2;
    ellipse(x,y+14,16,6,'#342e2938');
    rect(x-9,y+4,7,13+step,'#66503c');rect(x+3,y+4,7,13-step,'#66503c');
    rect(x-11,y+15+step,10,5,'#473e32');rect(x+3,y+15-step,10,5,'#473e32');
    rect(x-11,y-12,22,20,'#be7752');rect(x-7,y-11,14,20,'#d79363');rect(x-14,y-9,5,16,'#e6b783');rect(x+10,y-9,5,16,'#e6b783');
    rect(x-8,y-22,16,13,'#ecc698');rect(x-10,y-23,20,6,'#805a39');
    if(s.player.facing!=='up'){rect(x-5,y-15,2,2,'#4b4434');rect(x+4,y-15,2,2,'#4b4434');rect(x-2,y-11,4,2,'#b17651');}
    rect(x-17,y-28,34,7,'#e3bf73');rect(x-11,y-39,22,12,'#d9b26a');rect(x-9,y-38,16,4,'#efd598');rect(x-11,y-29,22,3,'#9c7945');
    if(u.tool===2){rect(x+13,y,11,10,'#6f9c9c');rect(x+23,y-3,4,7,'#94bdb0');rect(x+15,y-4,7,4,'#c2d4b9');}
    if(u.tool===0){rect(x+15,y-20,3,32,'#a88452');rect(x+11,y-23,15,5,'#8e9b8b');}
    if(u.tool===1){rect(x+12,y-1,13,12,'#e1c383');rect(x+15,y+1,6,5,'#809354');}
  }
  function toolIcon(i,x,y) {
    if(i===0){rect(x+10,y-12,3,25,'#a3804f');rect(x+3,y-15,21,6,'#7d8e7d');rect(x+3,y-15,21,2,'#c4cbb2');}
    if(i===1){rect(x+1,y-10,23,25,'#c6a260');rect(x+4,y-13,17,5,'#dfc591');rect(x+8,y-3,9,10,'#627d45');leaf(x+12,y+3,'#819850',1,.5);}
    if(i===2){rect(x,y-5,23,19,'#6b9693');rect(x+3,y-8,17,6,'#aec7b4');rect(x+22,y-9,4,10,'#6b9693');rect(x+24,y-12,6,5,'#96b6a6');c.strokeStyle='#6b9693';c.lineWidth=3;c.strokeRect(x-5,y-5,7,11);}
    if(i===3){rect(x+6,y-3,14,15,'#ce9f71');rect(x+5,y-11,3,16,'#e2b98d');rect(x+10,y-15,3,19,'#e2b98d');rect(x+15,y-14,3,18,'#e2b98d');rect(x+20,y-10,3,17,'#e2b98d');rect(x,y+1,8,5,'#e2b98d');}
  }
  function hud() {
    rect(0,0,1280,100,cream); rect(0,97,1280,3,'#b8a77b');
    // Botanical emblem.
    ellipse(45,48,25,25,'#e0dbb4');line(44,68,47,31,'#647a47',2);leaf(46,49,'#78904f',1,.85);leaf(45,57,'#8a9b5a',-1,.8);leaf(46,40,'#9aa967',-1,.55);
    text('Sunhollow Vale',84,50,35,ink);caps('A little land, a slower life',86,74,10,'#897449');
    line(427,24,427,76,'#cbbb96');
    caps('YEAR '+(Math.floor((s.day-1)/28)+1),450,34,10);text(`${V.seasons[env.season]} ${((s.day-1)%7)+1}`,450,59,24);text(`Day ${s.day}  ·  ${env.weather}`,451,80,12,'#7b8062');
    ellipse(676,47,18,18,env.season===3?'#c1d1c7':'#e7bd63');text(env.season===3?'❄':'☀',676,55,25,env.season===3?'#57726a':'#fff0b9','center');
    caps('YOUR POCKET',724,35,10);ellipse(737,60,10,10,'#d9b14f');ellipse(737,60,6,6,'#ebcf7c');text(String(s.coins),755,69,27);text('coins',822,68,13,'#8b7954');
    button('mute',s.muted?'Sound off':'Sound on',935,32,105,33);button('pause','Ⅱ  Pause',1052,32,101,33);button('title','Home',1165,32,86,33);
    // Field notebook sidebar.
    rect(970,100,310,622,'#ece3c5');rect(970,100,4,622,'#b19d71');rect(990,118,270,583,'#f7efd7');
    for(let y=153;y<699;y+=28) line(1004,y,1244,y,'#ded5b955');
    caps('THE FIELD NOTES',1009,148,11);text('Good things take tending.',1009,177,18,ink,'left',true);
    line(1009,191,1241,191,'#baa97e');
    caps('TODAY’S LITTLE RHYTHM',1009,218,10);
    const tasks=[['01','Sow something small','Till → plant → water'],['02','Give it time','Water each day, sleep to grow'],['03','Gather the goodness','Ripe crops → basket → coins']];
    tasks.forEach((t,i)=>{text(t[0],1009,251+i*53,17,'#a48851');text(t[1],1042,249+i*53,15);text(t[2],1042,267+i*53,11,'#898267');});
    line(1009,384,1241,384,'#baa97e');
    caps('IN YOUR SEED SATCHEL',1009,407,10);
    V.crops.forEach((cr,i)=>{
      const y=425+i*33,selected=u.seed===i;
      if(selected)rect(1005,y-2,240,31,'#e2e4c6');
      crop(i,3,1023,y+13,false,true);text(cr.name,1046,y+19,15);text(`× ${s.seeds[i]}`,1230,y+19,15,selected?'#4a6840':'#877b5b','right');
      u.buttons.push({id:'seed'+i,x:1005,y:y-2,w:240,h:31});
    });
    const basket=s.bag.reduce((a,b)=>a+b,0),value=s.bag.reduce((a,b,i)=>a+b*V.crops[i].sell,0);
    line(1009,601,1241,601,'#baa97e');text(`Harvest basket: ${basket}`,1009,626,16);text(value?`${value} coins waiting to be shipped`:'A home for your next harvest.',1009,647,12,'#877b5b', 'left',true);
    button('sell',value?`Ship basket  ·  +${value} coins`:'Ship harvest  [B]',1007,663,237,32,value>0);
    // Bottom tool rail, generous and handmade.
    rect(0,722,1280,78,cream);rect(0,722,1280,3,'#b8a77b');
    for(let i=0;i<4;i++){
      const x=23+i*151,selected=u.tool===i;
      rect(x,737,140,49,selected?'#dce1bb':'#e9dfc0');c.strokeStyle=selected?'#718653':'#c0b18a';c.lineWidth=selected?2:1;c.strokeRect(x+.5,737.5,140,49);
      toolIcon(i,x+28,759);text(String(i+1),x+8,750,10,'#8b805f');text(V.tools[i],x+63,768,13);u.buttons.push({id:'tool'+i,x,y:737,w:140,h:49});
    }
    text('WASD to wander · Click nearby soil',651,750,13,'#6f765b');text('Space to use tool · E market · R sleep',651,773,12,'#929074');
    button('shop','Seed & sundry  [E]',943,741,159,39);button('sleep','Sleep to dawn  [R]',1114,741,145,39,true);
    if(u.toastTime>0 && u.screen==='play' && !u.shop){
      c.font='15px Georgia';const w=Math.min(860,c.measureText(u.toast).width+38);
      panel(485-w/2,109,w,36,'#f7efd8');text(u.toast,485,133,15,ink,'center');
    }
    if(!u.storageOK)text('Save unavailable · progress lasts this visit',984,716,10,'#9a6344');
  }
  function market() {
    rect(0,100,1280,622,'#23372488');u.buttons=u.buttons.filter(b=>b.id==='mute');
    panel(220,132,840,561,'#f4ebd0');rect(222,134,836,81,'#405a40');
    caps('THE VILLAGE MARKET',247,161,10,'#d9d6a7');text('Seed & sundry',247,196,32,'#fff0ce');text(`${s.coins} coins in your pocket`,1025,184,18,'#f0d28a','right');
    button('close','×',1017,140,32,29);
    text('Plant a little possibility.',247,245,17,brown,'left',true);text('A seed today, a feast tomorrow. Prices rise every 3 purchases.',247,269,12,'#8a8064');
    V.crops.forEach((cr,i)=>{
      const x=246+i*155, price=cr.seed+Math.floor(s.bought[i]/3)*2;
      if(i>0)line(x-13,296,x-13,449,'#d7c9a4');
      crop(i,3,x+60,326);text(cr.name,x+60,370,20,ink,'center');
      text(cr.seasons.map(j=>V.seasons[j]).join(' / '),x+60,391,11,'#798064','center');
      text(`${cr.days} days  ·  sells for ${cr.sell}`,x+60,409,11,'#8a8064','center');
      button('buy'+i,`Buy seed · ${price}`,x,425,131,35,false,s.coins<price);
    });
    line(247,482,1032,482,'#bba77a');caps('SMALL IMPROVEMENTS, BIGGER POSSIBILITIES',247,506,10);
    V.upgrades.forEach((up,i)=>{
      const col=i%2,row=Math.floor(i/2),x=247+col*398,y=526+row*66;
      text(up.name,x,y+15,16);text(up.detail,x,y+34,10,'#8a8064');
      button('upgrade'+i,s.upgrades[up.key]?'Owned':`${up.price} coins`,x+278,y,102,34,s.coins>=up.price,!(!s.upgrades[up.key]&&s.coins>=up.price));
    });
    if(u.toastTime>0)text(u.toast,640,681,12,brown,'center');
  }
  function title() {
    rect(0,100,1280,622,'#253c2c66');u.buttons=[];
    panel(301,182,678,435,'#f3e9cd');
    caps('WELCOME TO YOUR OWN LITTLE CORNER',419,229,10);
    text('Sunhollow',640,302,66,ink,'center');text('Vale',640,359,54,ink,'center',true);
    line(450,388,830,388,'#b6a271');leaf(641,393,'#8b9c5b',-1,.8);leaf(641,390,'#8b9c5b',1,.8);
    text('Plant something. Tend it. Watch your world grow.',640,429,18,brown,'center',true);
    text('Seven-day seasons · quiet mornings · a harvest of your own',640,458,13,'#8a8064','center');
    button('start',s.seenIntro?'Return to the vale':'Begin your little life',475,486,330,49,true);
    button('reset','Reset save · start fresh',530,556,220,31);
    text('Made of pixels, patience, and a little sunshine.',640,651,15,'#fff0c5','center',true);
  }
  function intro() {
    rect(0,100,1280,622,'#253c2c88');u.buttons=[];panel(315,175,650,464,'#f7efd7');
    caps('A NOTE FROM YOUR NEIGHBOR',354,214,11);text('There’s no hurry here.',354,259,35,ink);
    text('Welcome, friend. The little farmhouse is yours.',354,293,18,brown,'left',true);
    text('I left eight turnip seeds and a patch of soft soil to get you started.',354,321,15,brown);
    const steps=[['1','Wander','WASD or arrows. Click a plot within two steps.'],['2','Tend','1 hoe · 2 seeds · 3 water · 4 harvest.'],['3','Rest & grow','Water every day. Sleep [R] to greet the next dawn.'],['4','Make a living','Ship ripe crops [B]. Buy seeds & upgrades [E].']];
    steps.forEach((t,i)=>{ellipse(369,359+i*48,13,13,'#dfe2bf');text(t[0],369,364+i*48,15,ink,'center');text(t[1],398,355+i*48,17);text(t[2],398,375+i*48,13,'#877c60');});
    text('Turnips love spring. Winter crops need daily water and grow slowly.',354,558,12,'#8b7856','left',true);
    button('intro','Let’s plant something',473,579,334,41,true);
  }
  function paused() {
    rect(0,100,1280,622,'#253c2c99');u.buttons=[];panel(439,275,402,245);
    caps('A MOMENT TO BREATHE',495,316,10);text('The vale is waiting.',640,361,29,ink,'center');
    text('Your garden rests while you’re away.',640,392,15,brown,'center',true);
    button('resume','Return to the sunshine',482,423,316,42,true);button('title','Back to title',544,478,192,29);
  }
  V.render = (canvas, state, ui, environment) => {
    c=canvas.getContext('2d');s=state;u=ui;env=environment;pal=V.palettes[env.season];u.buttons=[];
    c.imageSmoothingEnabled=false;c.clearRect(0,0,1280,800);
    c.save();c.beginPath();c.rect(0,100,970,622);c.clip();world();c.restore();hud();
    if(u.screen==='title')title();else if(u.screen==='intro')intro();else if(u.screen==='paused')paused();else if(u.shop)market();
    if(u.sleep){const a=u.fade<.65?u.fade/.65:Math.max(0,1-(u.fade-.75)/.65);rect(0,0,1280,800,`rgba(30,43,34,${Math.min(1,a)})`);if(a>.7){text('The vale dreams…',640,395,30,'#f5e9c6','center',true);text('Another dawn is on its way.',640,432,15,'#d6d5b3','center');}}
    canvas.style.cursor=u.buttons.some(b=>u.hover&&u.hover.x>=b.x&&u.hover.x<=b.x+b.w&&u.hover.y>=b.y&&u.hover.y<=b.y+b.h)?'pointer':'default';
  };
})();
