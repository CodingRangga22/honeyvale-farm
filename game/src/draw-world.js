// The world behind the HUD: season sky, the smoking volcano, ochre ground, and the field plots.

function drawSky(ctx, S) {
  const season = seasonOf(S);
  const erupting = S.todayEvent && S.todayEvent.type === 'eruption';
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, erupting ? '#2a0f1a' : season.sky[0]);
  g.addColorStop(0.55, erupting ? '#9a2f22' : season.sky[1]);
  g.addColorStop(1, erupting ? '#ff8a3a' : season.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_W, 260);
  // Sun travels across the sky with the clock.
  const f = (S.clock - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  const sx = 330 + f * 620;
  const sy = 150 - Math.sin(f * Math.PI) * 90;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = f > 0.8 ? '#ffe9c0' : '#fff0b0';
  ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.arc(sx, sy, 38, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Far mesas.
  ctx.fillStyle = 'rgba(70, 28, 48, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.lineTo(80, 170); ctx.lineTo(170, 168); ctx.lineTo(230, 196); ctx.lineTo(330, 180);
  ctx.lineTo(1000, 186); ctx.lineTo(1080, 160); ctx.lineTo(1180, 162); ctx.lineTo(1280, 196);
  ctx.lineTo(1280, 260); ctx.lineTo(0, 260);
  ctx.fill();
}

function drawVolcano(ctx, S) {
  const t = S.time;
  const erupting = S.todayEvent && S.todayEvent.type === 'eruption';
  const cx = 640, baseY = 236, topY = 96;
  // Smoke plume.
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.25 + i / 7) % 1;
    const r = 14 + k * 46;
    ctx.fillStyle = erupting ? 'rgba(60, 40, 50,' + (0.7 - k * 0.6) + ')' : 'rgba(120, 100, 110,' + (0.45 - k * 0.4) + ')';
    ctx.beginPath(); ctx.arc(cx + Math.sin(k * 5 + i) * 18 + k * 40, topY - 8 - k * 90, r, 0, Math.PI * 2); ctx.fill();
  }
  // Mountain body.
  const g = ctx.createLinearGradient(0, topY, 0, baseY);
  g.addColorStop(0, '#5a2a3a');
  g.addColorStop(1, '#3a1a2a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 300, baseY);
  ctx.lineTo(cx - 60, topY + 6);
  ctx.lineTo(cx - 34, topY);
  ctx.lineTo(cx + 34, topY);
  ctx.lineTo(cx + 60, topY + 6);
  ctx.lineTo(cx + 300, baseY);
  ctx.closePath();
  ctx.fill();
  // Snow cap in Frost, lava streaks otherwise.
  if (seasonIndexOf(S.day) === 3) {
    ctx.fillStyle = PAL.frost;
    ctx.beginPath();
    ctx.moveTo(cx - 60, topY + 6); ctx.lineTo(cx - 34, topY); ctx.lineTo(cx + 34, topY); ctx.lineTo(cx + 60, topY + 6);
    ctx.lineTo(cx + 80, topY + 30); ctx.lineTo(cx + 40, topY + 22); ctx.lineTo(cx, topY + 34); ctx.lineTo(cx - 40, topY + 22); ctx.lineTo(cx - 80, topY + 30);
    ctx.fill();
  }
  ctx.strokeStyle = erupting ? '#ff7a2a' : 'rgba(255, 106, 43, 0.75)';
  ctx.lineWidth = erupting ? 7 : 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12, topY + 2); ctx.quadraticCurveTo(cx - 30, topY + 60, cx - 70, baseY - 20);
  ctx.moveTo(cx + 14, topY + 2); ctx.quadraticCurveTo(cx + 40, topY + 70, cx + 90, baseY - 14);
  ctx.stroke();
  // Crater glow.
  const glow = 0.6 + Math.sin(t * 3) * 0.2 + (erupting ? 0.3 : 0);
  ctx.fillStyle = 'rgba(255, 120, 40,' + Math.min(1, glow) + ')';
  ctx.beginPath(); ctx.ellipse(cx, topY + 2, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (erupting) {
    for (let i = 0; i < 9; i++) {
      const k = (t * 0.9 + i / 9) % 1;
      const dir = (i % 2 ? 1 : -1) * (30 + (i * 37) % 120);
      const x = cx + dir * k;
      const y = topY - 4 - Math.sin(k * Math.PI) * (60 + (i * 13) % 50);
      ctx.fillStyle = i % 3 ? PAL.lava : '#ffd35a';
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawGround(ctx, S) {
  const season = seasonOf(S);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 230, SCREEN_W, SCREEN_H - 230);
  // Soft texture stripes keep the ground from looking flat.
  ctx.fillStyle = 'rgba(120, 60, 30, 0.12)';
  for (let y = 250; y < SCREEN_H; y += 26) {
    for (let x = (y % 52 === 0 ? 0 : 30); x < SCREEN_W; x += 60) {
      ctx.fillRect(x, y, 22, 4);
    }
  }
  drawFieldProps(ctx, S);
}

function drawTree(ctx, x, y, s, color) {
  ctx.fillStyle = '#5a2f22';
  ctx.fillRect(x - s * 0.08, y - s * 0.5, s * 0.16, s * 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.4, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - s * 0.18, y - s * 0.62, s * 0.26, 0, Math.PI * 2);
  ctx.arc(x + s * 0.18, y - s * 0.62, s * 0.26, 0, Math.PI * 2);
  ctx.arc(x, y - s * 0.85, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fill();
}

function drawFieldProps(ctx, S) {
  const season = seasonOf(S);
  drawTree(ctx, 318, 330, 86, season.tree);
  drawTree(ctx, 962, 560, 80, season.tree);
  drawTree(ctx, 322, 610, 70, season.tree);
  // Basalt rocks.
  ctx.fillStyle = PAL.rock;
  ctx.beginPath(); ctx.ellipse(960, 300, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(318, 470, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
}

function drawField(ctx, S) {
  const fx = FIELD_X, fy = FIELD_Y, fw = FIELD_COLS * TILE, fh = FIELD_ROWS * TILE;
  // Stone border.
  ctx.fillStyle = '#6a3a2a';
  roundRectPath(ctx, fx - 10, fy - 10, fw + 20, fh + 20, 12);
  ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.stroke();
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) drawPlot(ctx, S, c, r);
  }
  if (S.unlockedRows < FIELD_ROWS) {
    const y = fy + S.unlockedRows * TILE;
    drawPanel(ctx, { x: fx + fw / 2 - 150, y: y + 20, w: 300, h: 40 }, { fill: 'rgba(38,20,34,0.85)', edge: PAL.panelEdgeDim, lineWidth: 3 });
    drawText(ctx, 'ROCKY ROW - ' + EXPAND_COST + ' COINS', fx + fw / 2, y + 40, 18, PAL.textDim, 'center');
  }
}

function drawPlot(ctx, S, c, r) {
  const x = FIELD_X + c * TILE, y = FIELD_Y + r * TILE;
  const p = plotAt(S, c, r);
  const frost = seasonIndexOf(S.day) === 3;
  if (plotLocked(S, r)) {
    ctx.fillStyle = '#7a5a4a';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = PAL.rock;
    ctx.beginPath(); ctx.ellipse(x + 24, y + 50, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 58, y + 30, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    return;
  }
  if (!p.tilled) {
    ctx.fillStyle = frost ? '#d9d0d6' : '#c98a4a';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = frost ? '#f4f8ff' : '#b0703a';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 10 + ((i * 23 + c * 7) % 56), y + 14 + ((i * 17 + r * 11) % 50), 8, 3);
  } else {
    // Ash soil is grey basalt dust with glowing flecks; wet soil is darker with a blue rim.
    if (p.ash) ctx.fillStyle = p.watered ? '#3e3640' : '#6a6070';
    else ctx.fillStyle = p.watered ? PAL.soilWet : PAL.soilDry;
    ctx.fillRect(x, y, TILE, TILE);
    if (p.ash) ctx.fillStyle = p.watered ? '#2e2830' : '#564d5c';
    else ctx.fillStyle = p.watered ? '#36140f' : PAL.soilRow;
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 6, y + 10 + i * 18, TILE - 12, 6);
    if (p.watered) {
      ctx.fillStyle = 'rgba(79, 195, 232, 0.45)';
      ctx.fillRect(x + 4, y + 4, TILE - 8, 5);
      ctx.fillRect(x + 4, y + TILE - 9, TILE - 8, 5);
    }
    if (p.ash) {
      ctx.fillStyle = '#d8d0da';
      for (let i = 0; i < 7; i++) ctx.fillRect(x + 8 + ((i * 29) % 62), y + 8 + ((i * 41) % 62), 3, 3);
      ctx.fillStyle = PAL.ember;
      ctx.fillRect(x + 14, y + 62, 4, 4); ctx.fillRect(x + 62, y + 40, 4, 4); ctx.fillRect(x + 30, y + 20, 3, 3);
      drawText(ctx, 'x2', x + TILE - 6, y + 13, 15, PAL.gold, 'right');
    }
  }
  if (p.scorch > 0) {
    ctx.fillStyle = 'rgba(20, 8, 8, 0.55)';
    ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 30, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30, 10, 10, 0.45)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
}

function drawTileCursor(ctx, S) {
  const p = S.player;
  const x = FIELD_X + p.col * TILE, y = FIELD_Y + p.row * TILE;
  ctx.save();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
  ctx.setLineDash([12, 6]);
  ctx.lineDashOffset = -S.time * 30;
  ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
  ctx.restore();
  if (S.hoverTile && (S.hoverTile.col !== p.col || S.hoverTile.row !== p.row)) {
    const hx = FIELD_X + S.hoverTile.col * TILE, hy = FIELD_Y + S.hoverTile.row * TILE;
    ctx.strokeStyle = 'rgba(255, 243, 220, 0.8)'; ctx.lineWidth = 3;
    ctx.strokeRect(hx + 4, hy + 4, TILE - 8, TILE - 8);
  }
}

function drawWeather(ctx, S) {
  const si = seasonIndexOf(S.day);
  const t = S.time;
  const ev = S.todayEvent;
  ctx.save();
  if (ev && ev.type === 'eruption') {
    ctx.fillStyle = 'rgba(210, 200, 210, 0.8)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 97 + t * 30) % SCREEN_W;
      const y = (i * 53 + t * 60) % SCREEN_H;
      ctx.fillRect(x, y, 3, 3);
    }
  } else if (ev && ev.type === 'rain') {
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 50; i++) {
      const x = (i * 131 + t * 120) % SCREEN_W;
      const y = (i * 71 + t * 500) % SCREEN_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
    }
  } else if (si === 0) {
    ctx.fillStyle = 'rgba(255, 170, 210, 0.85)';
    for (let i = 0; i < 18; i++) {
      const x = (i * 151 + t * 40 + Math.sin(t + i) * 20) % SCREEN_W;
      const y = (i * 89 + t * 35) % SCREEN_H;
      ctx.beginPath(); ctx.ellipse(x, y, 5, 3, t + i, 0, Math.PI * 2); ctx.fill();
    }
  } else if (si === 2) {
    ctx.fillStyle = 'rgba(255, 120, 40, 0.8)';
    for (let i = 0; i < 16; i++) {
      const x = (i * 163 + Math.sin(t * 0.7 + i) * 30) % SCREEN_W;
      const y = SCREEN_H - ((i * 97 + t * 40) % SCREEN_H);
      ctx.fillRect(x, y, 4, 4);
    }
  } else if (si === 3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 113 + Math.sin(t + i) * 16) % SCREEN_W;
      const y = (i * 61 + t * 45) % SCREEN_H;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawDusk(ctx, S) {
  const late = (S.clock - 18 * 60) / (4 * 60);
  if (late <= 0) return;
  ctx.fillStyle = 'rgba(30, 20, 70,' + Math.min(0.32, late * 0.32) + ')';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
}

function drawParticles(ctx, S) {
  for (const p of S.particles) {
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    if (p.text) drawText(ctx, p.text, p.x, p.y, 26, p.color, 'center');
    else { ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
  }
  ctx.globalAlpha = 1;
}

function updateParticles(S, dt) {
  for (const p of S.particles) {
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (!p.text) p.vy += 400 * dt;
  }
  S.particles = S.particles.filter(function (p) { return p.life > 0; });
}
