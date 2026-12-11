// Finishing pass over the 3D frame, drawn on the HUD canvas before the HUD: bloom around
// lamps, windows, bulbs and the sun; a colour grade for the time of day and the weather; pollen
// motes in the light on fair days; the first snow on the last night of Fall; a soft vignette.

function snowingNow(S) {
  const season = seasonIndexOf(S.day);
  const lastFallNight = season === 2 && S.day % DAYS_PER_SEASON === 0 && S.clock >= 19 * 60 + 30;
  return lastFallNight || (season === 3 && S.clock >= 20 * 60);
}

function drawBloom(ctx, S) {
  const glows = GL3D.glows || [];
  if (!glows.length) return;
  const night = WORLD_MOOD.night;
  const k = WORLD_MOOD.storm ? 0.55 : 0.22 + night * 0.65;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const g of glows) {
    const p = project3D(g.x, g.y, g.z);
    if (!p) continue;
    const edge = project3D(g.x + g.r, g.y, g.z);
    const pr = edge ? Math.abs(edge.x - p.x) : 4;
    const big = g.r > 100;
    const r = Math.min(big ? 260 : 46, Math.max(10, pr * (big ? 2.2 : 4.5)));
    const a = big ? 0.55 : k;
    const c = hexColor(g.color);
    const rgb = Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255);
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    grad.addColorStop(0, 'rgba(' + rgb + ',' + (a * 0.9).toFixed(3) + ')');
    grad.addColorStop(0.35, 'rgba(' + rgb + ',' + (a * 0.3).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = grad;
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  }
  ctx.restore();
}

function drawGrade(ctx, S) {
  const m = S.clock;
  ctx.save();
  if (WORLD_MOOD.storm) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(150, 166, 200, 0.42)';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  } else if (m >= 990 && m < 1170) {
    // Golden hour: warm light washes the valley.
    const a = Math.min(1, (m - 990) / 60) * (1 - Math.max(0, (m - 1110) / 60));
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255, 160, 70, ' + (0.2 * a).toFixed(3) + ')';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  }
  if (WORLD_MOOD.night > 0.2) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(120, 140, 220, ' + (0.3 * WORLD_MOOD.night).toFixed(3) + ')';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  }
  ctx.restore();
}

// Pollen and dust motes drifting in the sunlight on clear and market-surge days.
function drawMotes(ctx, S) {
  if (WORLD_MOOD.storm || WORLD_MOOD.night > 0.5 || S.screen === 'summary') return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const x = (i * 211 + Math.sin(S.time * 0.4 + i) * 40 + S.time * 12) % SCREEN_W;
    const y = 140 + (i * 137 + Math.cos(S.time * 0.3 + i * 2) * 30) % 520;
    const r = 1.2 + (i % 3) * 0.8;
    ctx.fillStyle = 'rgba(255, 236, 150, ' + (0.35 + 0.3 * Math.sin(S.time * 2 + i)).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSnow(ctx, S) {
  if (!snowingNow(S)) return;
  ctx.save();
  for (let i = 0; i < 220; i++) {
    const depth = 0.5 + (i % 3) * 0.35;
    const x = (i * 157 + Math.sin(S.time * 0.8 + i) * 24 + S.time * 14 * depth) % SCREEN_W;
    const y = (i * 89 + S.time * 46 * depth) % SCREEN_H;
    ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.55 + depth * 0.3).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.4 + depth * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2, SCREEN_H * 0.45, SCREEN_W / 2, SCREEN_H / 2, SCREEN_W * 0.72);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, 'rgba(10, 6, 20, 0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
}

function drawPost(ctx, S) {
  drawGrade(ctx, S);
  drawBloom(ctx, S);
  drawMotes(ctx, S);
  drawSnow(ctx, S);
  drawVignette(ctx);
}
