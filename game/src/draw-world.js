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
  if (S.unlockedRows < FIELD_ROWS && S.screen !== 'title') {
    const y = fy + S.unlockedRows * TILE;
    drawPanel(ctx, { x: fx + fw / 2 - 150, y: y + 20, w: 300, h: 40 }, { fill: 'rgba(38,20,34,0.85)', edge: PAL.panelEdgeDim, lineWidth: 3 });
    drawText(ctx, 'ROCKY ROW - ' + EXPAND_COST + ' COINS', fx + fw / 2, y + 40, 18, PAL.textDim, 'center');
  }
}

function drawPlot(ctx, S, c, r) {
  const x = FIELD_X + c * TILE, y = FIELD_Y + r * TILE;
  const p = plotAt(S, c, r);
  const frost = seasonIndexOf(S.day) === 3;
  const u = TILE / 64;
  if (plotLocked(S, r)) {
    ctx.fillStyle = '#7a5a4a';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = PAL.rock;
    ctx.beginPath(); ctx.ellipse(x + 20 * u, y + 40 * u, 12 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 46 * u, y + 24 * u, 9 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    return;
  }
  if (!p.tilled) {
    ctx.fillStyle = frost ? '#d9d0d6' : '#c98a4a';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = frost ? '#f4f8ff' : '#b0703a';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + (8 + ((i * 23 + c * 7) % 44)) * u, y + (10 + ((i * 17 + r * 11) % 42)) * u, 7 * u, 3 * u);
  } else {
    // Wet soil is darker with a blue rim.
    ctx.fillStyle = p.watered ? PAL.soilWet : PAL.soilDry;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = p.watered ? '#40200e' : PAL.soilRow;
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 5 * u, y + (8 + i * 14) * u, TILE - 10 * u, 5 * u);
    if (p.watered) {
      ctx.fillStyle = 'rgba(79, 195, 232, 0.55)';
      ctx.fillRect(x + 3, y + 3, TILE - 6, 4);
      ctx.fillRect(x + 3, y + TILE - 7, TILE - 6, 4);
    }
    // A pollinated plot gets a small honey-gold x2 tag in its corner.
    if (p.bee) {
      drawPanel(ctx, { x: x + TILE - 29, y: y + 3, w: 26, h: 17 }, { fill: PAL.honey, edge: PAL.ink, lineWidth: 2, radius: 5, flat: true });
      drawText(ctx, 'x2', x + TILE - 16, y + 11.5, 12, '#fff6e0', 'center');
    }
  }
  if (p.scorch > 0) {
    ctx.fillStyle = 'rgba(20, 8, 8, 0.55)';
    ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 24 * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30, 10, 10, 0.45)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
}

// Gold dashes mark the plot the tool will hit: the tile in front of the farmer.
function drawTileCursor(ctx, S) {
  const t = frontTile(S);
  if (plotAt(S, t.col, t.row) && !nearestInteractable(S, 64)) {
    const x = FIELD_X + t.col * TILE, y = FIELD_Y + t.row * TILE;
    ctx.save();
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -S.time * 30;
    ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
    ctx.restore();
  }
  if (S.hoverTile) {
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
  if (ev && ev.type === 'storm') {
    // Slanted wind-driven rain and blowing leaves.
    ctx.strokeStyle = 'rgba(200, 225, 255, 0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = (i * 131 + t * 260) % SCREEN_W;
      const y = (i * 71 + t * 520) % SCREEN_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 18); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90, 160, 60, 0.9)';
    for (let i = 0; i < 12; i++) {
      const x = (i * 173 + t * 180) % SCREEN_W;
      const y = (i * 97 + Math.sin(t * 2 + i) * 40 + 200) % SCREEN_H;
      ctx.beginPath(); ctx.ellipse(x, y, 6, 3, t * 3 + i, 0, Math.PI * 2); ctx.fill();
    }
  } else if (ev && ev.type === 'swarm') {
    for (let i = 0; i < 14; i++) {
      const x = FIELD_X + ((i * 67 + Math.sin(t * 2 + i) * 40) % (FIELD_COLS * TILE));
      const y = FIELD_Y + ((i * 43 + Math.cos(t * 1.7 + i) * 30) % (S.unlockedRows * TILE));
      drawBeeIcon(ctx, x, y, 6);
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
    ctx.fillStyle = 'rgba(240, 120, 40, 0.85)';
    for (let i = 0; i < 16; i++) {
      const x = (i * 163 + Math.sin(t * 0.7 + i) * 30) % SCREEN_W;
      const y = (i * 97 + t * 40) % SCREEN_H;
      ctx.beginPath(); ctx.ellipse(x, y, 6, 3, t + i, 0, Math.PI * 2); ctx.fill();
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
  ctx.fillStyle = 'rgba(40, 30, 90,' + Math.min(0.3, late * 0.3) + ')';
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
