// The farmer, Juno, in a wide straw hat and teal overalls, holding the selected tool.
// Tools swing on use and land on the tile under the gold cursor (the tile the farmer faces).

function drawToolShape(ctx, id, s) {
  // Drawn pointing up from the grip at (0,0); s is the tool length.
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  if (id === 'hoe') {
    ctx.fillStyle = '#b07a3a';
    ctx.fillRect(-3, -s, 6, s); ctx.strokeRect(-3, -s, 6, s);
    ctx.fillStyle = '#c9ccd6';
    ctx.beginPath(); ctx.moveTo(-3, -s); ctx.lineTo(-s * 0.42, -s * 0.94); ctx.lineTo(-s * 0.4, -s * 0.78); ctx.lineTo(-3, -s * 0.84); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (id === 'can') {
    ctx.fillStyle = '#3fb0d8';
    roundRectPath(ctx, -s * 0.28, -s * 0.62, s * 0.56, s * 0.5, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.26, -s * 0.5); ctx.lineTo(s * 0.58, -s * 0.72); ctx.lineTo(s * 0.62, -s * 0.64); ctx.lineTo(s * 0.28, -s * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.2, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#9fe6ff'; ctx.fillRect(-s * 0.2, -s * 0.52, s * 0.4, 5);
  } else if (id === 'seed') {
    ctx.fillStyle = '#e9cf9a';
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.15); ctx.quadraticCurveTo(-s * 0.38, -s * 0.62, -s * 0.12, -s * 0.7);
    ctx.lineTo(s * 0.12, -s * 0.7); ctx.quadraticCurveTo(s * 0.38, -s * 0.62, s * 0.3, -s * 0.15); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a8743a'; ctx.fillRect(-s * 0.14, -s * 0.76, s * 0.28, 7);
    ctx.fillStyle = '#7ccf4a';
    ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (id === 'sickle') {
    ctx.fillStyle = '#b07a3a';
    ctx.fillRect(-3, -s * 0.45, 6, s * 0.45); ctx.strokeRect(-3, -s * 0.45, 6, s * 0.45);
    ctx.fillStyle = '#dfe3ee';
    ctx.beginPath();
    ctx.arc(s * 0.22, -s * 0.62, s * 0.3, Math.PI * 0.85, Math.PI * 2.05);
    ctx.arc(s * 0.22, -s * 0.56, s * 0.2, Math.PI * 2.05, Math.PI * 0.85, true);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (id === 'bees') {
    // A glass jar of bees with a honey-gold lid.
    ctx.fillStyle = 'rgba(210, 240, 255, 0.9)';
    roundRectPath(ctx, -s * 0.3, -s * 0.72, s * 0.6, s * 0.62, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.honey;
    roundRectPath(ctx, -s * 0.34, -s * 0.84, s * 0.68, s * 0.14, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 178, 30, 0.55)';
    ctx.fillRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.16);
    drawBeeIcon(ctx, -s * 0.1, -s * 0.5, s * 0.12);
    drawBeeIcon(ctx, s * 0.12, -s * 0.34, s * 0.1);
  }
}

function drawFarmer(ctx, S) {
  const p = S.player;
  const x = p.x, y = p.y + 34;
  const face = p.face;
  const bob = Math.abs(Math.sin(p.walkT)) * 3;
  const tool = TOOLS[S.tool];
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(1.1, 1.1);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.lineJoin = 'round';
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, bob, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Back arm holds nothing; tool arm is in front.
  ctx.scale(face, 1);
  // Legs and boots.
  const step = Math.sin(p.walkT) * 5;
  ctx.fillStyle = '#2a7f86';
  ctx.fillRect(-14, -34, 11, 28 + step * 0.3); ctx.strokeRect(-14, -34, 11, 28 + step * 0.3);
  ctx.fillRect(3, -34, 11, 28 - step * 0.3); ctx.strokeRect(3, -34, 11, 28 - step * 0.3);
  ctx.fillStyle = '#4a2418';
  roundRectPath(ctx, -17, -8 + step * 0.3, 16, 10, 4); ctx.fill(); ctx.stroke();
  roundRectPath(ctx, 1, -8 - step * 0.3, 18, 10, 4); ctx.fill(); ctx.stroke();
  // Back arm.
  ctx.fillStyle = '#ff7a4a';
  roundRectPath(ctx, -26, -70, 11, 30, 5); ctx.fill(); ctx.stroke();
  // Shirt and overalls.
  ctx.fillStyle = '#ff7a4a';
  roundRectPath(ctx, -20, -76, 40, 44, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2fa8a0';
  roundRectPath(ctx, -17, -60, 34, 30, 6); ctx.fill(); ctx.stroke();
  ctx.fillRect(-13, -72, 5, 14); ctx.fillRect(8, -72, 5, 14);
  ctx.fillStyle = PAL.gold;
  ctx.beginPath(); ctx.arc(-10, -60, 3, 0, Math.PI * 2); ctx.arc(10, -60, 3, 0, Math.PI * 2); ctx.fill();
  // Scarf.
  ctx.fillStyle = '#d8283a';
  roundRectPath(ctx, -15, -82, 30, 10, 4); ctx.fill(); ctx.stroke();
  // Head.
  ctx.fillStyle = '#f2b48a';
  ctx.beginPath(); ctx.arc(2, -98, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.arc(9, -100, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -100, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8a7a';
  ctx.beginPath(); ctx.arc(14, -92, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(5, -93, 5, 0.2, Math.PI - 0.6); ctx.stroke();
  ctx.lineWidth = 3;
  // Straw hat.
  ctx.fillStyle = '#f5c242';
  ctx.beginPath(); ctx.ellipse(2, -112, 36, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -112); ctx.quadraticCurveTo(-14, -136, 2, -136); ctx.quadraticCurveTo(18, -136, 20, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d8283a';
  ctx.fillRect(-16, -120, 36, 6);
  // Front arm with the tool: rests raised, swings down onto the tile.
  const swing = p.swing;
  const ang = swing > 0 ? (-1.9 + (1 - swing) * 2.6) : -0.35 + Math.sin(S.time * 2) * 0.05;
  ctx.save();
  ctx.translate(16, -64);
  ctx.rotate(ang + 0.35);
  ctx.save();
  ctx.translate(0, -26);
  drawToolShape(ctx, tool.id, 62);
  ctx.restore();
  ctx.fillStyle = '#ff7a4a';
  roundRectPath(ctx, -6, -28, 12, 30, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2b48a';
  ctx.beginPath(); ctx.arc(0, -28, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
