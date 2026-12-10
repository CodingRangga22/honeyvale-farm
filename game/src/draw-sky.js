// The sky band above the farm: clear season sky, the sun on the clock, puffy clouds drifting,
// grey stone mountains and the farm windmill.

const SKY_H = 170;

function drawSky(ctx, S) {
  const season = seasonOf(S);
  const ev = S.todayEvent ? S.todayEvent.type : 'calm';
  const stormy = ev === 'storm' || ev === 'rain';
  const g = ctx.createLinearGradient(0, 0, 0, SKY_H);
  g.addColorStop(0, stormy ? '#6a7f9a' : season.sky[0]);
  g.addColorStop(0.6, stormy ? '#93a6bc' : season.sky[1]);
  g.addColorStop(1, stormy ? '#c4d0dc' : season.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_W, SKY_H);
  const f = (S.clock - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  if (!stormy) {
    const sx = 300 + f * 680;
    const sy = 110 - Math.sin(f * Math.PI) * 76;
    ctx.save();
    ctx.fillStyle = '#fff7c8';
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawMountains(ctx, S);
  drawClouds(ctx, S, stormy);
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 60 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * s, y - 10 * s, 30 * s, 22 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 10 * s, y - 20 * s, 36 * s, 28 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 42 * s, y - 6 * s, 26 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, S, stormy) {
  const drift = S.time * 6;
  const spots = [[120, 64, 1.2], [470, 46, 1.0], [880, 60, 1.3], [1140, 42, 0.9], [640, 96, 0.7]];
  for (const c of spots) {
    const x = ((c[0] + drift * c[2]) % (SCREEN_W + 240)) - 120;
    drawCloud(ctx, x + 4, c[1] + 6, c[2], stormy ? 'rgba(70, 80, 100, 0.35)' : 'rgba(120, 170, 220, 0.35)');
    drawCloud(ctx, x, c[1], c[2], stormy ? '#a8b4c4' : '#ffffff');
  }
}

function drawMountains(ctx, S) {
  const winter = seasonIndexOf(S.day) === 3;
  ctx.fillStyle = '#9ab0c8';
  ctx.beginPath();
  ctx.moveTo(0, 150); ctx.lineTo(120, 96); ctx.lineTo(210, 124); ctx.lineTo(330, 84); ctx.lineTo(460, 130);
  ctx.lineTo(600, 92); ctx.lineTo(760, 128); ctx.lineTo(900, 80); ctx.lineTo(1040, 120); ctx.lineTo(1160, 90); ctx.lineTo(1280, 126);
  ctx.lineTo(1280, SKY_H); ctx.lineTo(0, SKY_H);
  ctx.fill();
  const peaks = [[560, 62, 150], [690, 40, 170], [880, 66, 140]];
  for (const p of peaks) {
    const x = p[0], top = p[1], half = p[2];
    ctx.fillStyle = '#8c8f98';
    ctx.beginPath(); ctx.moveTo(x - half, SKY_H); ctx.lineTo(x - 20, top + 6); ctx.lineTo(x + 14, top); ctx.lineTo(x + half, SKY_H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9adb6';
    ctx.beginPath(); ctx.moveTo(x - half, SKY_H); ctx.lineTo(x - 20, top + 6); ctx.lineTo(x - 10, SKY_H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = winter ? '#ffffff' : '#c9ccd4';
    ctx.beginPath(); ctx.moveTo(x - 20, top + 6); ctx.lineTo(x + 14, top); ctx.lineTo(x + 34, top + 26); ctx.lineTo(x + 6, top + 18); ctx.lineTo(x - 30, top + 24); ctx.closePath(); ctx.fill();
  }
}

// The windmill turns slowly behind the farm, between the coop and the barn.
function drawWindmill(ctx, S) {
  const x = 762, base = 222, top = 104;
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#f3e6cc';
  ctx.beginPath(); ctx.moveTo(x - 22, base); ctx.lineTo(x - 14, top); ctx.lineTo(x + 14, top); ctx.lineTo(x + 22, base); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2f8f8a';
  ctx.beginPath(); ctx.moveTo(x - 20, top + 2); ctx.lineTo(x, top - 22); ctx.lineTo(x + 20, top + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  const a0 = S.time * 0.8;
  ctx.save();
  ctx.translate(x, top - 4);
  ctx.rotate(a0);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
    ctx.fillRect(6, -7, 48, 14); ctx.strokeRect(6, -7, 48, 14);
    ctx.strokeStyle = '#b8844a'; ctx.lineWidth = 1.5;
    for (let k = 16; k < 54; k += 10) { ctx.beginPath(); ctx.moveTo(k, -7); ctx.lineTo(k, 7); ctx.stroke(); }
  }
  ctx.fillStyle = '#6a3420'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
