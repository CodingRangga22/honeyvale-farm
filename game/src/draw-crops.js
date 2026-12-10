// Crops on the field, drawn in five stages that differ in shape AND colour:
// 0 seed mound, 1 pale sprout, 2 leafy plant, 3 budding plant, 4 ripe crop with a gold glint.

function leafShape(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCrop(ctx, plant, cx, by, time) {
  const crop = CROP_BY_ID[plant.id];
  const stage = growthStage(plant);
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  if (plant.dead) { drawDeadCrop(ctx, cx, by); ctx.restore(); return; }
  const sway = Math.sin(time * 2 + cx * 0.05) * 0.06;
  if (stage === 0) {
    ctx.fillStyle = '#3a160f';
    ctx.beginPath(); ctx.ellipse(cx, by - 14, 20, 9, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8c08a';
    ctx.beginPath(); ctx.arc(cx - 6, by - 18, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, by - 17, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = PAL.ink;
    ctx.fillStyle = '#4a8a2a';
    ctx.fillRect(cx - 2, by - 30, 4, 18);
    leafShape(ctx, cx, by - 28, 18, -2.6 + sway, '#c8f08a');
    leafShape(ctx, cx, by - 28, 18, -0.5 + sway, '#c8f08a');
  } else if (stage === 2) {
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(cx - 3, by - 46, 6, 34);
    leafShape(ctx, cx, by - 24, 24, -2.7 + sway, crop.leaf);
    leafShape(ctx, cx, by - 24, 24, -0.45 + sway, crop.leaf);
    leafShape(ctx, cx, by - 42, 22, -2.3 + sway, crop.leaf);
    leafShape(ctx, cx, by - 42, 22, -0.8 + sway, crop.leaf);
  } else {
    drawGrownCrop(ctx, crop, cx, by, stage === 4, sway);
    if (stage === 4) drawRipeGlint(ctx, cx, by, time);
  }
  ctx.restore();
}

function drawGrownCrop(ctx, crop, cx, by, ripe, sway) {
  const fruit = ripe ? crop.fruit : mixColor(crop.fruit, '#7ccf4a', 0.55);
  if (crop.shape === 'root') {
    const r = ripe ? 18 : 10;
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(cx, by - 14 - r * 0.6, r, r * 0.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = -2; i <= 2; i++) leafShape(ctx, cx, by - 18 - r * 1.2, ripe ? 30 : 24, -1.57 + i * 0.38 + sway, crop.leaf);
  } else if (crop.shape === 'bush') {
    const r = ripe ? 27 : 21;
    ctx.fillStyle = '#3f6a2a';
    ctx.fillRect(cx - 3, by - 20, 6, 10);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx - r * 0.5, by - 18 - r * 0.7, r * 0.62, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.5, by - 18 - r * 0.7, r * 0.62, 0, Math.PI * 2);
    ctx.arc(cx, by - 18 - r * 1.2, r * 0.66, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke(); ctx.fill();
    const n = ripe ? 5 : 3;
    const fr = ripe ? 8 : 4.5;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.4;
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.62, by - 18 - r * 0.95 + Math.sin(a) * r * 0.5, fr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (crop.shape === 'stalk') {
    const h = ripe ? 62 : 46;
    for (let i = -1; i <= 1; i++) {
      const x = cx + i * 14;
      ctx.save();
      ctx.translate(x, by - 12);
      ctx.rotate(sway + i * 0.08);
      ctx.fillStyle = '#7a9a3a';
      ctx.fillRect(-2.5, -h, 5, h);
      ctx.strokeRect(-2.5, -h, 5, h);
      leafShape(ctx, 0, -h * 0.4, 20, -0.6, crop.leaf);
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.ellipse(0, -h - (ripe ? 10 : 6), ripe ? 7 : 4.5, ripe ? 14 : 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (crop.shape === 'vine') {
    ctx.strokeStyle = '#3f7a2a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 30, by - 16); ctx.quadraticCurveTo(cx, by - 40, cx + 30, by - 18); ctx.stroke();
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    leafShape(ctx, cx - 18, by - 30, 22, -2.2 + sway, crop.leaf);
    leafShape(ctx, cx + 14, by - 32, 22, -0.9 + sway, crop.leaf);
    const rx = ripe ? 26 : 13, ry = ripe ? 19 : 10;
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(cx + 2, by - 12 - ry, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(cx + 2, by - 12 - ry, rx * 0.45, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4f7a2a';
    ctx.fillRect(cx, by - 14 - ry * 2 - 6, 5, 8);
  } else {
    const h = ripe ? 60 : 44;
    ctx.fillStyle = fruit;
    ctx.fillRect(cx - 8, by - 12 - h * 0.45, 16, h * 0.45);
    ctx.strokeRect(cx - 8, by - 12 - h * 0.45, 16, h * 0.45);
    for (let i = -2; i <= 2; i++) leafShape(ctx, cx, by - 12 - h * 0.42, h * 0.6, -1.57 + i * 0.22 + sway, crop.leaf);
  }
}

function drawRipeGlint(ctx, cx, by, time) {
  const a = 0.6 + Math.sin(time * 5 + cx) * 0.4;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#fff6a0';
  const x = cx + 22, y = by - 62;
  ctx.beginPath();
  ctx.moveTo(x, y - 9); ctx.lineTo(x + 3, y - 3); ctx.lineTo(x + 9, y); ctx.lineTo(x + 3, y + 3);
  ctx.lineTo(x, y + 9); ctx.lineTo(x - 3, y + 3); ctx.lineTo(x - 9, y); ctx.lineTo(x - 3, y - 3);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawDeadCrop(ctx, cx, by) {
  ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, by - 12); ctx.lineTo(cx - 4, by - 36); ctx.lineTo(cx + 10, by - 44); ctx.stroke();
  ctx.fillStyle = '#5a4a40';
  ctx.beginPath(); ctx.ellipse(cx + 12, by - 30, 10, 4, 0.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 12, by - 24, 10, 4, -0.8, 0, Math.PI * 2); ctx.fill();
}

function mixColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}

// A small ripe crop for inventory rows and the summary screen.
function drawCropIcon(ctx, id, x, y, s) {
  const crop = CROP_BY_ID[id];
  ctx.save();
  ctx.translate(x, y);
  const k = s / 64;
  ctx.scale(k, k);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.ink;
  drawGrownCrop(ctx, crop, 0, 34, true, 0);
  ctx.restore();
}
