// Drawing helpers shared by every screen: panels, outlined text, key caps and small icons.

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPanel(ctx, box, opts) {
  const o = opts || {};
  const r = o.radius || 14;
  ctx.save();
  if (!o.flat) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRectPath(ctx, box.x + 4, box.y + 5, box.w, box.h, r);
    ctx.fill();
  }
  ctx.fillStyle = o.fill || PAL.panel;
  roundRectPath(ctx, box.x, box.y, box.w, box.h, r);
  ctx.fill();
  ctx.lineWidth = o.lineWidth || 4;
  ctx.strokeStyle = o.edge || PAL.panelEdge;
  ctx.stroke();
  ctx.restore();
}

function drawText(ctx, str, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = (weight || 'bold') + ' ' + size + 'px ' + FONT;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.18);
  ctx.strokeStyle = PAL.ink;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color || PAL.text;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function textWidth(ctx, str, size, weight) {
  ctx.save();
  ctx.font = (weight || 'bold') + ' ' + size + 'px ' + FONT;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

function drawKeyCap(ctx, label, x, y, size) {
  const s = size || 30;
  ctx.save();
  ctx.font = 'bold ' + Math.round(s * 0.55) + 'px ' + FONT;
  const w = Math.max(s, ctx.measureText(label).width + s * 0.5);
  ctx.fillStyle = '#5a3a22';
  roundRectPath(ctx, x, y + 3, w, s, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3dc';
  roundRectPath(ctx, x, y, w, s - 2, 6);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + s / 2);
  ctx.restore();
  return w;
}

function drawCoinIcon(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#b86a10';
  ctx.beginPath(); ctx.arc(x, y + 2, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.coin;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff0a0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawEggIcon(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#fff4e0';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff9a5a';
  ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.3, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A round bumble bee: gold body, ink stripes, pale wings.
function drawBeeIcon(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.fillStyle = 'rgba(230, 246, 255, 0.95)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.75, r * 0.38, r * 0.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + r * 0.3, y - r * 0.75, r * 0.38, r * 0.5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.bee;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(x - r * 0.38, y - r, r * 0.26, r * 2);
  ctx.fillRect(x + r * 0.12, y - r, r * 0.26, r * 2);
  ctx.restore();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.12, r * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMilkIcon(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.3, y - r); ctx.lineTo(x + r * 0.3, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.6);
  ctx.lineTo(x + r * 0.62, y - r * 0.2); ctx.lineTo(x + r * 0.62, y + r); ctx.lineTo(x - r * 0.62, y + r);
  ctx.lineTo(x - r * 0.62, y - r * 0.2); ctx.lineTo(x - r * 0.3, y - r * 0.6); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4fa8e8';
  ctx.fillRect(x - r * 0.62 + 1, y, r * 1.24 - 2, r * 0.4);
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, s, crop) {
  ctx.save();
  ctx.fillStyle = '#e9cf9a';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  roundRectPath(ctx, x - s * 0.45, y - s * 0.55, s * 0.9, s * 1.1, 4);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x, y + s * 0.05, s * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(x + s * 0.12, y - s * 0.28, s * 0.16, s * 0.08, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8743a';
  ctx.fillRect(x - s * 0.45, y - s * 0.55, s * 0.9, s * 0.16);
  ctx.restore();
}

function drawBar(ctx, x, y, w, h, frac, color) {
  ctx.save();
  ctx.fillStyle = '#140a12';
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 2) {
    ctx.fillStyle = color;
    roundRectPath(ctx, x + 2, y + 2, fw, h - 4, (h - 4) / 2); ctx.fill();
  }
  ctx.strokeStyle = PAL.text; ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, box, label, sub, hot, color) {
  drawPanel(ctx, box, { fill: hot ? '#8a4a1a' : PAL.panel, edge: color || PAL.panelEdge });
  drawText(ctx, label, box.x + box.w / 2, box.y + box.h / 2 - (sub ? 9 : 0), 22, PAL.text, 'center');
  if (sub) drawText(ctx, sub, box.x + box.w / 2, box.y + box.h / 2 + 15, 15, PAL.textDim, 'center');
}

function pointIn(box, x, y) {
  return x >= box.x && y >= box.y && x <= box.x + box.w && y <= box.y + box.h;
}
