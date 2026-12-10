// 3D field, crops and the farmer. The farmer, Juno, is an original character: messy brown hair
// with a cowlick, white shirt with rolled sleeves, olive vest, orange neckerchief, a belt with a
// pouch, dark trousers and tall brown boots. The held tool follows the arm as it swings.

function drawField3D(S) {
  const fw = FIELD_COLS * TILE, fh = FIELD_ROWS * TILE;
  const cx = FIELD_X + fw / 2, cz = FIELD_Y + fh / 2;
  // Low stone terrace wall around the field.
  drawMesh('box', M(cx, 0, cz, fw + 28, 10, fh + 28), '#a8a39a');
  for (let i = 0; i <= FIELD_COLS * 2; i++) {
    drawMesh('box', M(FIELD_X - 7 + i * (fw + 14) / (FIELD_COLS * 2), 0, FIELD_Y + fh + 10, 26, 13, 10), i % 2 ? '#bdb7ad' : '#9e988e');
  }
  const winter = winterNow(S);
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      const x = FIELD_X + c * TILE + TILE / 2, z = FIELD_Y + r * TILE + TILE / 2;
      if (plotLocked(S, r)) {
        drawMesh('box', M(x, 0, z, TILE - 2, 11, TILE - 2), winter ? '#e8eef6' : '#8fbf5a');
        drawMesh('ball', M(x - 14, 11, z + 8, 12, 8, 10), '#8e8e96');
        drawMesh('ball', M(x + 16, 11, z - 10, 9, 6, 8), '#a2a2aa');
        continue;
      }
      if (!p.tilled) {
        drawMesh('box', M(x, 0, z, TILE - 2, 12, TILE - 2), winter ? '#ddd6d0' : '#b98a52');
        continue;
      }
      const soil = p.watered ? '#4a2a16' : '#7a4a2a';
      const ridge = p.watered ? '#3a1e0e' : '#6a3c20';
      drawMesh('box', M(x, 0, z, TILE - 4, 13, TILE - 4), soil);
      for (let k = -1; k <= 1; k++) drawMesh('box', M(x, 13, z + k * 18, TILE - 12, 3.5, 7), ridge);
      if (p.watered) drawMesh('box', M(x, 13.2, z, TILE - 6, 0.4, TILE - 6), '#3f7fc8', 0.22, 0.4);
      // Pollinated plots get a honey-gold rim: their harvest is doubled.
      if (p.bee) drawPlotFrame3D(c, r, PAL.honey, 0.25);
      if (p.scorch > 0) drawMesh('cyl', M(x, 13.5, z, 22, 0.5, 22), '#2a1a10', 0.5);
    }
  }
}

function leaf3D(x, y, z, len, ang, tilt, color) {
  drawMesh('ball', M(x + Math.sin(ang) * len * 0.6, y, z + Math.cos(ang) * len * 0.6, len * 0.42, 2.2, len * 0.85, ang, tilt, 0), color);
}

function drawCrop3D(plant, x, z, t) {
  const crop = CROP_BY_ID[plant.id];
  const st = growthStage(plant);
  const g = 14;
  // Crops sway in the breeze and lean hard into a storm's wind.
  const sway = WORLD_MOOD.storm ? 0.32 + Math.sin(t * 5 + x * 0.05) * 0.1 : Math.sin(t * 1.6 + x * 0.05) * 0.08;
  if (plant.dead) {
    drawMesh('cyl6', M(x, g, z, 2, 12, 2, 0, 0.5, 0.3), '#6a4a2a');
    leaf3D(x, g + 4, z, 12, 0.8, 0.7, '#8a6a3a');
    leaf3D(x, g + 4, z, 12, 3.6, 0.7, '#7a5a30');
    return;
  }
  if (st === 0) {
    drawMesh('ball', M(x, g, z, 12, 5, 9), '#5a3018');
    drawMesh('ball', M(x - 4, g + 4, z + 2, 2.4, 2.4, 2.4), '#f0d090');
    drawMesh('ball', M(x + 4, g + 4, z - 1, 2.4, 2.4, 2.4), '#f0d090');
    return;
  }
  if (st === 1) {
    // Stage 1: a tiny sprout, two seed leaves.
    drawMesh('cyl6', M(x, g, z, 1.4, 7, 1.4), '#8fd85a');
    leaf3D(x, g + 7, z, 7, 1.6 + sway, -0.35, '#8fd85a');
    leaf3D(x, g + 7, z, 7, -1.6 + sway, -0.35, '#8fd85a');
    return;
  }
  if (st === 2) {
    // Stage 2: leafy and in flower, white petals with a gold heart the bees come for.
    drawMesh('cyl6', M(x, g, z, 2, 18, 2), crop.leaf);
    for (let i = 0; i < 4; i++) leaf3D(x, g + 8 + (i % 2) * 5, z, 14, i * 1.57 + 0.6 + sway, -0.3, crop.leaf);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4;
      const fx = x + Math.cos(a) * 9, fz = z + Math.sin(a) * 8, fy = g + 20 + (i % 2) * 5;
      drawMesh('ball', M(fx, fy, fz, 6.5, 2.4, 6.5), i === 1 ? '#ffb0d8' : '#ffffff', 1, 0.35);
      drawMesh('ball', M(fx, fy + 2, fz, 2.6, 2.4, 2.6), '#ffc81a', 1, 0.5);
    }
    return;
  }
  // Stage 3 carries small green fruit; stage 4 is big, bright and glossy: ready to cut.
  const ripe = st === 4;
  const fruit = ripe ? crop.fruit : '#9fd07a';
  const glow = ripe ? 0.28 : 0;
  const k = ripe ? 1.35 : 1;
  if (crop.shape === 'root') {
    for (let i = 0; i < 5; i++) drawMesh('cone', M(x, g + 6, z, 3.4, ripe ? 30 : 22, 3.4, i * 1.26, 0.35 + sway, 0), crop.leaf);
    drawMesh('sphere', M(x, g + (ripe ? 8 : 4), z, ripe ? 17 : 7, ripe ? 16 : 6, ripe ? 17 : 7), fruit, 1, glow);
  } else if (crop.shape === 'bush') {
    drawMesh('sphere', M(x, g + (ripe ? 20 : 15), z, ripe ? 22 : 16, ripe ? 19 : 14, ripe ? 22 : 16), crop.leaf);
    const n = ripe ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.3;
      const r = ripe ? 8.5 : 3.2;
      drawMesh('ball', M(x + Math.cos(a) * (ripe ? 18 : 12), g + (ripe ? 24 : 16) + (i % 2) * 8, z + Math.sin(a) * (ripe ? 16 : 10) + 4, r, r, r), fruit, 1, glow);
    }
  } else if (crop.shape === 'stalk') {
    const h = ripe ? 58 : 40;
    for (const o of [[-10, -6], [9, -4], [0, 9]]) {
      drawMesh('cyl6', M(x + o[0], g, z + o[1], 2.2, h, 2.2, 0, sway, 0), mixColor(crop.leaf, '#e8d080', ripe ? 0.4 : 0));
      leaf3D(x + o[0], g + h * 0.45, z + o[1], 14, o[0] * 0.2 + 1, -0.2, crop.leaf);
      drawMesh('sphere', M(x + o[0] + sway * h, g + h, z + o[1], ripe ? 7.5 : 3.5, ripe ? 16 : 8, ripe ? 7.5 : 3.5), fruit, 1, glow);
    }
  } else if (crop.shape === 'vine') {
    for (let i = 0; i < 5; i++) leaf3D(x, g + 4, z, 18, i * 1.26 + sway, -0.15, crop.leaf);
    drawMesh('sphere', M(x + 2, g + (ripe ? 16 : 8), z + 4, ripe ? 24 : 9, ripe ? 19 : 7, ripe ? 22 : 8), fruit, 1, glow);
    if (ripe) drawMesh('cyl6', M(x + 2, g + 33, z + 4, 2, 7, 2), '#5a7a2a');
  } else {
    drawMesh('cyl', M(x, g, z, 4 * k * (ripe ? 1.2 : 1), 18 * k, 4 * k * (ripe ? 1.2 : 1)), fruit, 1, glow);
    for (let i = 0; i < 4; i++) drawMesh('cone', M(x, g + 18 * k - 2, z, 3.2, ripe ? 30 : 20, 3.2, i * 1.57, 0.3 + sway, 0), crop.leaf);
  }
}

function drawCrops3D(S) {
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      if (!p.plant) continue;
      const x = FIELD_X + c * TILE + TILE / 2, z = FIELD_Y + r * TILE + TILE / 2;
      drawCrop3D(p.plant, x, z, S.time);
      if (p.bee && !p.plant.dead) {
        // A bee works every other pollinated plot, and gold pollen sparkles rise from each.
        if ((c + r) % 2 === 0) {
          const a = S.time * 2.4 + c * 1.7 + r;
          drawBee3D(x + Math.cos(a) * 20, 52 + Math.sin(a * 1.4) * 6, z + Math.sin(a) * 16, 2.1, S.time);
        }
        for (let k = 0; k < 5; k++) {
          const ph = (S.time * 0.5 + k * 0.2 + c * 0.13 + r * 0.29) % 1;
          const ang = k * 1.26 + c;
          const sz = 2.6 * (1 - ph) + 0.8;
          drawMesh('ball', M(x + Math.cos(ang) * 16, 20 + ph * 46, z + Math.sin(ang) * 14, sz, sz, sz), k % 2 ? '#fff6a0' : '#ffd23a', 1, 1);
        }
      }
    }
  }
}

// Gold frame on the plot the tool will hit; white frame on the plot under the mouse.
function drawPlotFrame3D(col, row, color, glow) {
  const x = FIELD_X + col * TILE + TILE / 2, z = FIELD_Y + row * TILE + TILE / 2, h = 15, k = TILE / 2 - 3;
  drawMesh('box', M(x, h, z - k, TILE - 4, 3, 4), color, 1, glow);
  drawMesh('box', M(x, h, z + k, TILE - 4, 3, 4), color, 1, glow);
  drawMesh('box', M(x - k, h, z, 4, 3, TILE - 4), color, 1, glow);
  drawMesh('box', M(x + k, h, z, 4, 3, TILE - 4), color, 1, glow);
}

function drawCursor3D(S) {
  if (S.screen !== 'play') return;
  const t = frontTile(S);
  if (plotAt(S, t.col, t.row) && !nearestInteractable(S, 64)) drawPlotFrame3D(t.col, t.row, '#ffd23a', 0.6 + Math.sin(S.time * 6) * 0.3);
  if (S.hoverTile) drawPlotFrame3D(S.hoverTile.col, S.hoverTile.row, '#ffffff', 0.7);
}

const FACING_RY = { down: 0, up: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 };

function drawTool3D(base, id, pour) {
  const part = function (mesh, m, color, alpha, glow) { drawMesh(mesh, m4mul(base, m), color, alpha, glow); };
  if (id === 'hoe') {
    part('cyl6', M(0, 0, -12, 2.2, 56, 2.2, 0, Math.PI / 2, 0), '#b07a3a');
    part('box', M(0, -14, 44, 14, 16, 3), '#c9ccd6');
  } else if (id === 'can') {
    // Watering can: round tank, a long spout tipped with a sprinkler rose, and a top handle.
    part('cyl', M(0, -20, 4, 10, 18, 9.5), '#2f9fe0');
    part('cyl', M(0, -3, 4, 10.6, 2.4, 10), '#1f6fa8');
    part('cyl6', M(0, -18, 14, 2.6, 34, 2.6, 0, 1.0, 0), '#2f9fe0');
    part('cyl', M(0, 0.4, 33, 6.5, 3, 6.5, 0, 1.0, 0), '#1f6fa8');
    part('box', M(0, 4, 4, 3, 3, 22), '#1f6fa8');
    for (const kz of [-6, 14]) part('box', M(0, -1, 4 + kz, 3, 6, 3), '#1f6fa8');
    if (pour) for (let i = 0; i < 4; i++) part('ball', M((i % 2) * 3 - 1.5, -6 - i * 8, 38 + i * 1.5, 2, 3.4, 2), '#8fd8ff', 0.9, 0.7);
  } else if (id === 'seed') {
    part('sphere', M(0, -12, 6, 10, 12, 10), '#e9cf9a');
    part('cyl6', M(0, -2, 6, 4, 5, 4), '#a8743a');
  } else if (id === 'sickle') {
    part('cyl6', M(0, 0, -6, 2.2, 22, 2.2, 0, Math.PI / 2, 0), '#b07a3a');
    for (let i = 0; i < 4; i++) {
      const a = i * 0.55;
      part('box', M(0, Math.sin(a) * 14, 16 + Math.cos(a) * 14 - 14 + 14, 2, 3, 10, 0, -a, 0), '#e2e6f0');
    }
  } else if (id === 'bees') {
    part('cyl', M(0, -20, 6, 9, 18, 9), '#ffe9a0', 0.92, 0.35);
    part('cyl', M(0, -2, 6, 10, 4, 10), PAL.honey);
    part('ball', M(-2, -12, 6, 3.4, 2.8, 2.8), '#ffd23a', 1, 0.3);
    part('ball', M(3, -16, 8, 3, 2.4, 2.4), '#ffd23a', 1, 0.3);
  }
}

function drawFarmer3D(S) {
  const p = S.player;
  const ry = FACING_RY[p.dir] || 0;
  const bob = p.moving ? Math.abs(Math.sin(p.walkT)) * 2.5 : 0;
  const body = M(p.x, bob, p.y, 1.5, 1.5, 1.5, ry);
  const part = function (mesh, m, color, alpha) { drawMesh(mesh, m4mul(body, m), color, alpha); };
  drawShadow(p.x, p.y, 26, 18);
  const walk = p.moving ? Math.sin(p.walkT) * 0.5 : 0;
  // Boots and legs.
  for (const s of [-1, 1]) {
    const a = walk * s;
    part('cyl', M(s * 7, 46, 0, 5.6, -32, 5.6, 0, a, 0), '#3a3440');
    const fz = Math.sin(a) * 32, fy = 46 - Math.cos(a) * 32;
    part('box', M(s * 7, fy - 4, fz + 2, 11, 16, 16), '#7a4a2a');
    part('box', M(s * 7, fy + 10, fz + 1, 12, 4, 14), '#5a3420');
  }
  // Torso: shirt, vest, belt with pouch, neckerchief.
  part('box', M(0, 44, 0, 30, 34, 17), '#f6f2ea');
  part('box', M(-10, 46, 0.5, 11, 30, 18), '#6a7a3a');
  part('box', M(10, 46, 0.5, 11, 30, 18), '#6a7a3a');
  part('box', M(0, 46, -0.6, 31, 30, 16.5), '#6a7a3a');
  part('box', M(0, 42, 0, 32, 6, 19), '#6a4024');
  part('box', M(0, 43, 9.6, 6, 4, 1), '#ffc93a');
  part('box', M(14, 32, 4, 9, 11, 8), '#a87a4a');
  part('box', M(0, 74, 0, 22, 6, 18), '#ff8a2a');
  part('cone', M(0, 76, 9, 6, -14, 3), '#ff8a2a');
  // Arms: the back arm swings with the walk, the tool arm holds or swings the tool.
  const toolA = p.swing > 0 ? (-2.3 + (1 - p.swing) * 2.0) : (-0.55 - walk * 0.3 + Math.sin(S.time * 2) * 0.04);
  for (const s of [-1, 1]) {
    const a = s > 0 ? toolA : -walk * 0.8;
    part('cyl', M(s * 19, 74, 0, 4.8, -16, 4.8, 0, a, 0.1 * s), '#f6f2ea');
    const ey = 74 - Math.cos(a) * 16, ez = -Math.sin(a) * 16;
    part('cyl', M(s * 19 + s * 1.6, ey, ez, 4, -14, 4, 0, a, 0.1 * s), '#f6c9a4');
    part('ball', M(s * 19 + s * 3, 74 - Math.cos(a) * 31, -Math.sin(a) * 31, 4.6, 4.6, 4.6), '#f6c9a4');
  }
  const hand = m4mul(body, m4mul(M(22, 74, 0, 1, 1, 1, 0, toolA, 0), M(0, -31, 0, 1, 1, 1)));
  // At rest the can is held out to the side, so its spout and rose show in silhouette.
  const toolId = TOOLS[S.tool].id;
  const held = toolId === 'can' && p.swing <= 0 ? m4mul(hand, M(0, 0, 0, 1, 1, 1, Math.PI / 2)) : hand;
  drawTool3D(held, toolId, p.swing > 0 || S.screen === 'title' || p.pour);
  // Head: face, eyes, ears, then the messy brown hair.
  part('cyl6', M(0, 76, 0, 5, 8, 5), '#f6c9a4');
  part('sphere', M(0, 98, 0, 18, 19, 17), '#f6c9a4');
  for (const s of [-1, 1]) {
    part('ball', M(s * 17.5, 96, -1, 3.6, 5, 3), '#f6c9a4');
    part('sphere', M(s * 7, 95, 15.6, 3.2, 4.8, 1.6), '#4a2a14');
    part('ball', M(s * 7 + 1, 97, 16.8, 1.1, 1.4, 0.6), '#ffffff');
    part('ball', M(s * 11, 89.5, 14.4, 3.4, 1.8, 1), '#ffa8a0', 0.8);
  }
  part('box', M(0, 87, 16.4, 5, 1.4, 1), '#a0503a');
  const hair = '#6a3a22';
  part('sphere', M(0, 107, -3, 20.5, 17, 20.5), hair);
  part('sphere', M(0, 100, -9, 19, 16, 14), hair);
  for (const b of [[-10, 0.5], [-3, 0.2], [5, -0.2], [12, -0.5]]) part('cone', M(b[0], 112, 9, 6, -17, 4.5, 0, 0.55, b[1]), hair);
  for (const s of [-1, 1]) part('cone', M(s * 17, 106, 2, 5, -18, 5, 0, 0.15, 0.35 * s), hair);
  part('cone', M(3, 122, -2, 2.6, 16, 2.6, 0, -0.4, -0.5), hair);
}
