// The farmstead in canvas code: ochre grass, paths, the farmhouse, hen coop, shipping bin, barn,
// merchant cart, pond, pasture fence, the hens and basalt cows, and the "SPACE" hint bubbles.

function drawGround(ctx, S) {
  const season = seasonOf(S);
  const si = seasonIndexOf(S.day);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, SKY_H - 20, SCREEN_W, SCREEN_H - SKY_H + 20);
  // Far meadow band where the farm meets the hills, a shade lighter.
  ctx.fillStyle = si === 3 ? '#f4f8ff' : 'rgba(255, 255, 200, 0.22)';
  ctx.fillRect(0, SKY_H - 20, SCREEN_W, 40);
  ctx.fillStyle = si === 3 ? '#cfd8e4' : '#5f9f3a';
  ctx.fillRect(0, SKY_H - 22, SCREEN_W, 5);
  // Grass blades and wild flowers.
  for (let i = 0; i < 170; i++) {
    const x = (i * 211) % SCREEN_W, y = SKY_H + ((i * 137) % (SCREEN_H - SKY_H));
    ctx.fillStyle = si === 3 ? '#d4dcea' : 'rgba(50, 120, 40, 0.5)';
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 2, y - 4); ctx.lineTo(x + 4, y + 8); ctx.moveTo(x + 5, y + 8); ctx.lineTo(x + 8, y - 1); ctx.lineTo(x + 10, y + 8); ctx.fill();
    if (si !== 3 && i % 9 === 0) {
      ctx.fillStyle = i % 2 ? '#fff6a0' : '#ffffff';
      ctx.beginPath(); ctx.arc(x + 14, y + 2, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Dirt paths: the farm road in front of the buildings and the step to the house door.
  ctx.fillStyle = si === 3 ? '#d8d0cc' : '#d9a868';
  roundRectPath(ctx, 286, 274, 716, 36, 12); ctx.fill();
  ctx.fillRect(HOUSE.door.x - 20, 262, 40, 20);
  ctx.fillStyle = 'rgba(110, 70, 30, 0.25)';
  for (let x = 296; x < 990; x += 34) ctx.fillRect(x, 288 + (x % 3) * 4, 10, 4);
  drawEdgeTrees(ctx, S);
}

function drawEdgeTrees(ctx, S) {
  const c = seasonOf(S).tree;
  const spots = [[296, 440], [984, 300], [986, 690], [260, 330], [1020, 520]];
  for (const s of spots) drawTree(ctx, s[0], s[1], 70, c);
}

function drawTree(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.4, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a2f22';
  ctx.fillRect(x - s * 0.08, y - s * 0.5, s * 0.16, s * 0.5);
  ctx.fillStyle = color;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - s * 0.18, y - s * 0.62, s * 0.26, 0, Math.PI * 2);
  ctx.arc(x + s * 0.18, y - s * 0.62, s * 0.26, 0, Math.PI * 2);
  ctx.arc(x, y - s * 0.85, s * 0.28, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke(); ctx.fill();
}

// On the title screen the high building signs would sit under the subtitle, so they hide there.
let signsHidden = false;

function drawSign(ctx, text, x, y, color) {
  if (signsHidden && y < 160) return;
  const w = textWidth(ctx, text, 15) + 18;
  drawPanel(ctx, { x: x - w / 2, y: y - 13, w: w, h: 26 }, { edge: color || PAL.panelEdgeDim, lineWidth: 2 });
  drawText(ctx, text, x, y, 15, color || PAL.text, 'center');
}

function drawHouse(ctx, S) {
  const h = HOUSE;
  const frost = seasonIndexOf(S.day) === 3;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  // Chimney and smoke.
  ctx.fillStyle = '#7a3a2a';
  ctx.fillRect(h.x + 128, h.y + 2, 20, 40); ctx.strokeRect(h.x + 128, h.y + 2, 20, 40);
  for (let i = 0; i < 3; i++) {
    const k = (S.time * 0.4 + i / 3) % 1;
    ctx.fillStyle = 'rgba(230, 220, 230,' + (0.6 - k * 0.6) + ')';
    ctx.beginPath(); ctx.arc(h.x + 138 + k * 16, h.y - k * 40, 6 + k * 8, 0, Math.PI * 2); ctx.fill();
  }
  // Walls.
  ctx.fillStyle = '#f3dcb0';
  ctx.fillRect(h.x + 10, h.y + 64, h.w - 20, h.h - 64); ctx.strokeRect(h.x + 10, h.y + 64, h.w - 20, h.h - 64);
  ctx.fillStyle = '#a8643a';
  ctx.fillRect(h.x + 10, h.y + 64, h.w - 20, 6);
  // Thatched roof.
  ctx.fillStyle = frost ? '#eef4ff' : '#d9a24a';
  ctx.beginPath();
  ctx.moveTo(h.x - 4, h.y + 72); ctx.lineTo(h.x + 30, h.y + 14); ctx.lineTo(h.x + h.w - 30, h.y + 14); ctx.lineTo(h.x + h.w + 4, h.y + 72);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = frost ? '#c8d4e8' : '#a8742a'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(h.x + 30 - i * 8, h.y + 14 + i * 14); ctx.lineTo(h.x + h.w - 30 + i * 8, h.y + 14 + i * 14); ctx.stroke(); }
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  // Door and windows with warm light.
  ctx.fillStyle = '#6a3420';
  roundRectPath(ctx, h.door.x - 16, h.y + 104, 32, 46, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.fillRect(h.door.x + 7, h.y + 126, 4, 4);
  for (const wx of [h.x + 26, h.x + 122]) {
    ctx.fillStyle = '#ffd77a';
    ctx.fillRect(wx, h.y + 90, 30, 26); ctx.strokeRect(wx, h.y + 90, 30, 26);
    ctx.beginPath(); ctx.moveTo(wx + 15, h.y + 90); ctx.lineTo(wx + 15, h.y + 116); ctx.moveTo(wx, h.y + 103); ctx.lineTo(wx + 30, h.y + 103); ctx.stroke();
  }
  drawSign(ctx, 'HOME', h.x + h.w / 2, h.y + 4, PAL.text);
}

function drawCoop(ctx, S) {
  const c = COOP;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#b8743a';
  ctx.fillRect(c.x + 8, c.y + 48, c.w - 16, c.h - 48); ctx.strokeRect(c.x + 8, c.y + 48, c.w - 16, c.h - 48);
  ctx.strokeStyle = '#8a5028'; ctx.lineWidth = 2;
  for (let x = c.x + 22; x < c.x + c.w - 8; x += 14) { ctx.beginPath(); ctx.moveTo(x, c.y + 50); ctx.lineTo(x, c.y + c.h); ctx.stroke(); }
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.fillStyle = seasonIndexOf(S.day) === 3 ? '#eef4ff' : '#2f8f8a';
  ctx.beginPath(); ctx.moveTo(c.x - 4, c.y + 54); ctx.lineTo(c.x + c.w / 2, c.y + 10); ctx.lineTo(c.x + c.w + 4, c.y + 54); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a1a14';
  roundRectPath(ctx, c.door.x - 13, c.y + 84, 26, 34, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd77a'; ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 38, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Low fence around the hen yard.
  ctx.fillStyle = '#e8c48a';
  for (let x = HEN_YARD.x; x <= HEN_YARD.x + HEN_YARD.w; x += 15) { ctx.fillRect(x, HEN_YARD.y - 2, 5, 18); ctx.strokeRect(x, HEN_YARD.y - 2, 5, 18); }
  drawSign(ctx, 'COOP', c.x + c.w / 2, c.y + 4, PAL.text);
}

function drawShipBin(ctx, S) {
  const b = SHIP_BIN;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#9a5a2a';
  ctx.fillRect(b.x, b.y + 10, b.w, b.h - 10); ctx.strokeRect(b.x, b.y + 10, b.w, b.h - 10);
  ctx.fillStyle = '#c47a3a';
  ctx.fillRect(b.x - 4, b.y, b.w + 8, 14); ctx.strokeRect(b.x - 4, b.y, b.w + 8, 14);
  ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(b.x + 4, b.y + 18); ctx.lineTo(b.x + b.w - 4, b.y + b.h - 4); ctx.moveTo(b.x + b.w - 4, b.y + 18); ctx.lineTo(b.x + 4, b.y + b.h - 4); ctx.stroke();
  const v = binValue(S);
  drawSign(ctx, v > 0 ? 'SHIP ' + v : 'SHIP BIN', b.x + b.w / 2, b.y - 18, PAL.gold);
}

function drawBarn(ctx, S) {
  const b = BARN;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#c0392f';
  ctx.fillRect(b.x + 8, b.y + 62, b.w - 16, b.h - 62); ctx.strokeRect(b.x + 8, b.y + 62, b.w - 16, b.h - 62);
  ctx.strokeStyle = '#9a2a22'; ctx.lineWidth = 2;
  for (let x = b.x + 22; x < b.x + b.w - 8; x += 16) { ctx.beginPath(); ctx.moveTo(x, b.y + 66); ctx.lineTo(x, b.y + b.h); ctx.stroke(); }
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 5;
  ctx.strokeRect(b.x + 12, b.y + 66, b.w - 24, b.h - 70);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.fillStyle = seasonIndexOf(S.day) === 3 ? '#eef4ff' : '#2f8f8a';
  ctx.beginPath();
  ctx.moveTo(b.x - 6, b.y + 70); ctx.lineTo(b.x + 26, b.y + 30); ctx.lineTo(b.x + b.w / 2, b.y + 6);
  ctx.lineTo(b.x + b.w - 26, b.y + 30); ctx.lineTo(b.x + b.w + 6, b.y + 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Weathervane with a little rooster on the ridge.
  ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, b.y + 6); ctx.lineTo(b.x + b.w / 2, b.y - 22); ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.ellipse(b.x + b.w / 2 + 2, b.y - 26, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + b.w / 2 + 9, b.y - 31, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0392f';
  ctx.fillRect(b.door.x - 34, b.y + 96, 68, 64); ctx.strokeRect(b.door.x - 34, b.y + 96, 68, 64);
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(b.door.x - 30, b.y + 100); ctx.lineTo(b.door.x + 30, b.y + 156); ctx.moveTo(b.door.x + 30, b.y + 100); ctx.lineTo(b.door.x - 30, b.y + 156); ctx.stroke();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.fillStyle = '#3a1a14';
  ctx.fillRect(b.door.x - 16, b.y + 40, 32, 26); ctx.strokeRect(b.door.x - 16, b.y + 40, 32, 26);
  drawSign(ctx, 'BARN', b.x + b.w / 2, b.y - 4, PAL.text);
}

function drawCart(ctx, S) {
  const c = CART;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#9a5a2a';
  ctx.fillRect(c.x + 6, c.y + 40, c.w - 12, 34); ctx.strokeRect(c.x + 6, c.y + 40, c.w - 12, 34);
  // Produce crates on the cart.
  const fruits = ['#ff5a2a', '#ffd35a', '#b05cff', '#e8202a'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = fruits[i];
    ctx.beginPath(); ctx.arc(c.x + 22 + i * 22, c.y + 36, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Striped awning.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#fff3dc' : '#ff6a2b';
    ctx.fillRect(c.x + i * c.w / 6, c.y, c.w / 6, 18);
  }
  ctx.strokeRect(c.x, c.y, c.w, 18);
  ctx.fillStyle = '#6a3a1a';
  ctx.fillRect(c.x + 6, c.y + 18, 5, 24); ctx.fillRect(c.x + c.w - 11, c.y + 18, 5, 24);
  ctx.fillStyle = '#5a3020';
  for (const wx of [c.x + 26, c.x + c.w - 26]) { ctx.beginPath(); ctx.arc(wx, c.y + 78, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  drawSign(ctx, 'MARKET', c.x + c.w / 2, c.y - 16, PAL.gold);
}

function drawPond(ctx, S) {
  const p = POND;
  const frost = seasonIndexOf(S.day) === 3;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#8a6a5a';
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2 + 6, p.h / 2 + 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = frost ? '#cfeaff' : '#3fa8c8';
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2 - 2, p.h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const k = (S.time * 0.3 + i / 3) % 1;
    ctx.beginPath(); ctx.ellipse(p.x + 40 + i * 14, p.y + 50 + i * 30, 8 + k * 14, 3 + k * 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (!frost) {
    ctx.fillStyle = '#6fbf5a'; ctx.strokeStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(p.x + 70, p.y + 100, 9, 0.3, Math.PI * 2 - 0.3); ctx.lineTo(p.x + 70, p.y + 100); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8fc0'; ctx.beginPath(); ctx.arc(p.x + 30, p.y + 40, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPasture(ctx, S) {
  const p = PASTURE;
  ctx.fillStyle = 'rgba(160, 140, 60, 0.35)';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#e8c48a';
  for (const ry of [p.y + 4, p.y + p.h - 12]) { ctx.fillRect(p.x, ry, p.w, 6); ctx.strokeRect(p.x, ry, p.w, 6); }
  for (let y = p.y; y <= p.y + p.h; y += 30) {
    for (const px of [p.x, p.x + p.w - 6]) { ctx.fillRect(px, y - 4, 6, 22); ctx.strokeRect(px, y - 4, 6, 22); }
  }
  for (let i = 0; i < S.cows; i++) {
    const c = cowSpot(i, S.time);
    drawCow(ctx, c.x, c.y, c.face, S.cowMilked[i]);
  }
  if (S.cows === 0) drawSign(ctx, 'PASTURE', p.x + p.w / 2, p.y + p.h / 2, PAL.textDim);
}

// Cream cows with soft brown patches.
function drawCow(ctx, x, y, face, milked) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 22, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fbf4e8';
  for (const lx of [-20, -8, 10, 20]) { ctx.fillRect(lx - 3, 4, 7, 18); ctx.strokeRect(lx - 3, 4, 7, 18); }
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5230';
  ctx.beginPath(); ctx.ellipse(-10, -4, 9, 7, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, 4, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fbf4e8';
  ctx.beginPath(); ctx.ellipse(30, -12, 12, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c8b0';
  ctx.beginPath(); ctx.ellipse(38, -8, 7, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3dc';
  ctx.beginPath(); ctx.moveTo(24, -20); ctx.lineTo(20, -30); ctx.lineTo(28, -22); ctx.fill();
  ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(32, -14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb0c0';
  ctx.beginPath(); ctx.ellipse(-4, 16, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!milked) {
    ctx.fillStyle = '#fff3dc';
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - 34, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4fc3e8'; ctx.fillRect(x - 3, y - 38, 6, 8);
  }
}

function drawHens(ctx, S) {
  for (let i = 0; i < S.hens; i++) {
    const h = henSpot(i, S.time);
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(h.face, 1);
    drawHen(ctx, 0, 0, 0.9, S.time * 3 + i);
    ctx.restore();
  }
}

function drawFarmstead(ctx, S) {
  signsHidden = S.screen === 'title';
  drawWindmill(ctx, S);
  drawHouse(ctx, S);
  drawCoop(ctx, S);
  drawHens(ctx, S);
  drawShipBin(ctx, S);
  drawBarn(ctx, S);
  drawPond(ctx, S);
  drawPasture(ctx, S);
  drawCart(ctx, S);
}

// Beehives stand in a row by the pond; bees circle each one.
function drawBeehives(ctx, S) {
  for (let i = 0; i < S.hives; i++) {
    const x = 316 + i * 38, y = 652;
    ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.ink;
    ctx.fillStyle = '#8a5230';
    ctx.fillRect(x - 14, y - 4, 28, 8); ctx.strokeRect(x - 14, y - 4, 28, 8);
    ctx.fillStyle = PAL.honey;
    for (let k = 0; k < 3; k++) {
      const w = 30 - k * 6;
      roundRectPath(ctx, x - w / 2, y - 14 - k * 11, w, 12, 5); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(x, y - 10, 3, 0, Math.PI * 2); ctx.fill();
    drawBeeIcon(ctx, x + Math.sin(S.time * 3 + i) * 18, y - 44 + Math.cos(S.time * 2.4 + i) * 6, 6);
  }
  if (S.hives > 0) drawSign(ctx, 'HIVES', 316 + (S.hives - 1) * 19, 682, PAL.bee);
}

// A "SPACE: SHIP" style bubble over the place the farmer can use right now.
function drawPlaceHint(ctx, S) {
  const it = nearestInteractable(S, 64);
  if (!it) return;
  const text = it.label;
  const w = textWidth(ctx, text, 16) + 92;
  const x = Math.max(296, Math.min(984 - w, S.player.x - w / 2));
  const y = S.player.y - 172;
  drawPanel(ctx, { x: x, y: y, w: w, h: 36 }, { edge: PAL.gold, lineWidth: 3 });
  drawKeyCap(ctx, 'SPACE', x + 8, y + 5, 26);
  drawText(ctx, text, x + w - 12, y + 18, 16, PAL.gold, 'right');
}
