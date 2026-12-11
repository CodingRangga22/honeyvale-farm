// 3D field, crops and the farmer at real scale (1 m = 64 units; one plot is 1 x 1 m).
// Crops grow through five shapes (seed mound, sprout, leafy and in flower, young fruit, ripe)
// at their real sizes: a ripe pumpkin is about 0.4 m across, sweet corn stands 2 m, wheat
// 0.9 m, a chili bush 0.6 m. No two plants are clones: each plot varies the size, turn and tint.
// The farmer, Juno, is 1.75 m tall with a head about 1/7 of her height: straw hat, white shirt,
// olive vest, orange neckerchief, dark trousers and brown boots.

function plotSeed(c, r) {
  const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// Ridged, crumbly soil: dark and glossy when watered, pale and cracked when dry.
function drawField3D(S) {
  const fw = FIELD_COLS * TILE, fh = FIELD_ROWS * TILE;
  const cx = FIELD_X + fw / 2, cz = FIELD_Y + fh / 2;
  drawMesh('box', M(cx, 0, cz, fw + 28, 10, fh + 28), '#a8a39a');
  for (let i = 0; i <= FIELD_COLS * 2; i++) {
    drawMesh('box', M(FIELD_X - 7 + i * (fw + 14) / (FIELD_COLS * 2), 0, FIELD_Y + fh + 10, 26, 13, 10), i % 2 ? '#bdb7ad' : '#9e988e');
  }
  const winter = winterNow(S);
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      const x = FIELD_X + c * TILE + TILE / 2, z = FIELD_Y + r * TILE + TILE / 2;
      const v = plotSeed(c, r);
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
      const wet = p.watered || WORLD_MOOD.storm;
      const soil = wet ? '#3c2414' : '#946238';
      const ridge = wet ? '#2e1a0c' : '#a8744a';
      drawMesh('box', M(x, 0, z, TILE - 3, 12, TILE - 3), soil);
      for (let k = -1; k <= 1; k++) drawMesh('box', M(x, 12, z + k * 19, TILE - 10, 3.5, 8, 0, 0, 0), ridge);
      // Clods and pebbles, a few per plot.
      for (let k = 0; k < 3; k++) {
        const a = v * 20 + k * 2.3;
        drawMesh('ball', M(x + Math.cos(a) * 22, 13, z + Math.sin(a) * 22, 2.4, 1.6, 2), k === 2 ? '#9a968e' : ridge);
      }
      if (wet) drawMesh('box', M(x, 12.3, z, TILE - 6, 0.6, TILE - 6), '#9ab8d8', 0.16, 0.6);
      else {
        // Dry cracks.
        for (let k = 0; k < 3; k++) drawMesh('box', M(x + (v - 0.5) * 30 + k * 8 - 8, 12.2, z + (k - 1) * 14, 16, 0.6, 1.2, v * 6 + k), '#5a3a1e');
      }
      if (p.bee) drawPlotFrame3D(c, r, PAL.honey, 0.25);
      if (p.scorch > 0) drawMesh('cyl', M(x, 13.5, z, 22, 0.5, 22), '#2a1a10', 0.5);
    }
  }
}

function leaf3D(x, y, z, len, ang, tilt, color, wide) {
  drawMesh('ball', M(x + Math.sin(ang) * len * 0.6, y, z + Math.cos(ang) * len * 0.6, len * (wide || 0.36), 1.4, len * 0.8, ang, tilt, 0), color);
}

// A pumpkin with ribs: a ring of overlapping lobes round a core, and a curled stem.
function pumpkin3D(x, y, z, r, color, rot) {
  drawMesh('sphere', M(x, y, z, r * 0.9, r * 0.72, r * 0.9, rot), color, 1, 0.12);
  for (let i = 0; i < 6; i++) {
    const a = rot + i * Math.PI / 3;
    drawMesh('sphere', M(x + Math.cos(a) * r * 0.42, y, z + Math.sin(a) * r * 0.42, r * 0.55, r * 0.74, r * 0.55, -a), i % 2 ? color : mixColor(color, '#a04000', 0.18), 1, 0.12);
  }
  drawMesh('cyl6', M(x, y + r * 0.6, z, r * 0.12, r * 0.42, r * 0.12, 0, 0.3, 0.2), '#5a6a2a');
}

// Bright, saturated ripe colours: orange pumpkins, red chilies, yellow corn, golden wheat.
const RIPE_COLOR = { pumpkin: '#ff7a12', chili: '#ff1e1e', corn: '#ffd21a', wheat: '#ffd04a', melon: '#ffe24a', radish: '#ff2f6a', beet: '#c8186a' };

function drawCrop3D(plant, x, z, t, v) {
  const crop = CROP_BY_ID[plant.id];
  const st = growthStage(plant);
  const g = 12.5;
  v = v === undefined ? 0.5 : v;
  const k = 0.85 + v * 0.3;
  const rot = v * 6.28;
  const leaf = mixColor(crop.leaf, v > 0.5 ? '#ffffff' : '#10200a', Math.abs(v - 0.5) * 0.3);
  // Leaves sway in the breeze and lean hard into a storm's wind.
  const sway = WORLD_MOOD.storm ? 0.38 + Math.sin(t * 5 + x * 0.05) * 0.12 : Math.sin(t * 1.6 + x * 0.05) * 0.07;
  if (plant.dead) {
    drawMesh('cyl6', M(x, g, z, 1.4, 12, 1.4, 0, 0.5, 0.3), '#6a4a2a');
    leaf3D(x, g + 3, z, 12, 0.8, 0.9, '#8a6a3a');
    leaf3D(x, g + 3, z, 12, 3.6, 0.9, '#7a5a30');
    return;
  }
  if (st === 0) {
    drawMesh('ball', M(x, g, z, 12, 4, 9, rot), '#5a3018');
    drawMesh('ball', M(x - 3, g + 3, z + 2, 1.8, 1.8, 1.8), '#f0d090');
    drawMesh('ball', M(x + 3, g + 3, z - 1, 1.8, 1.8, 1.8), '#f0d090');
    return;
  }
  if (st === 1) {
    drawMesh('cyl6', M(x, g, z, 1, 7 * k, 1), '#8fd85a');
    leaf3D(x, g + 7 * k, z, 7, rot + sway, -0.35, '#8fd85a');
    leaf3D(x, g + 7 * k, z, 7, rot + 3.1 + sway, -0.35, '#8fd85a');
    return;
  }
  const tall = crop.shape === 'stalk' ? (crop.id === 'corn' ? 2.2 : 1.4) : 1;
  if (st === 2) {
    // Leafy and in flower: white and pink blossoms with a gold heart, what the bees come for.
    const h = 20 * k * tall;
    drawMesh('cyl6', M(x, g, z, 1.6, h, 1.6, 0, sway * 0.5, 0), leaf);
    for (let i = 0; i < 6; i++) leaf3D(x, g + h * (0.3 + (i % 3) * 0.2), z, 13 * k, rot + i * 1.05 + sway, -0.25, leaf);
    for (let i = 0; i < 3; i++) {
      const a = rot + i * 2.1;
      const fx = x + Math.cos(a) * 8, fz = z + Math.sin(a) * 7, fy = g + h + (i % 2) * 4;
      drawMesh('ball', M(fx, fy, fz, 5, 1.8, 5), i === 1 ? '#ffb0d8' : '#ffffff', 1, 0.35);
      drawMesh('ball', M(fx, fy + 1.6, fz, 2, 1.8, 2), '#ffc81a', 1, 0.5);
    }
    return;
  }
  const ripe = st === 4;
  // Ripe fruit is drawn big, bright and glossy so it reads at thumbnail size.
  const fruit = ripe ? (RIPE_COLOR[crop.id] || crop.fruit) : '#9fd07a';
  const glow = ripe ? 0.3 : 0;
  if (crop.shape === 'root') {
    // Leafy top 0.25 m with the root's shoulder showing above the soil.
    for (let i = 0; i < 7; i++) leaf3D(x, g + 4, z, (ripe ? 17 : 13) * k, rot + i * 0.9 + sway, -0.75, leaf);
    for (let i = 0; i < 3; i++) drawMesh('cyl6', M(x, g, z, 0.8, 14 * k, 0.8, rot + i * 2, 0.4 + sway, 0), leaf);
    const rr = (ripe ? 11 : 5) * k;
    const long = crop.id === 'radish' ? 1.25 : 1;
    drawMesh('sphere', M(x, g + rr * 0.2, z, rr, rr * long, rr), fruit, 1, glow);
  } else if (crop.shape === 'bush') {
    // A bush 0.6 m tall; chilies hang glossy red under green caps, peppers and beans likewise.
    const h = 38 * k;
    drawMesh('cyl6', M(x, g, z, 1.6, h * 0.5, 1.6), '#4a6a2a');
    for (const b of [[0, 0.55, 0, 13], [-7, 0.7, 4, 11], [7, 0.72, -3, 11], [0, 0.88, 2, 10]]) {
      drawMesh('sphere', M(x + b[0] + sway * 6, g + h * b[1], z + b[2], b[3] * k, b[3] * k * 0.85, b[3] * k), leaf);
    }
    const n = ripe ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2;
      const fx = x + Math.cos(a) * 12 * k, fz = z + Math.sin(a) * 11 * k + 3, fy = g + h * (0.5 + (i % 3) * 0.14);
      if (crop.id === 'chili' || crop.id === 'rosebean') {
        const len = (ripe ? 16 : 7) * (crop.id === 'rosebean' ? 1.2 : 1);
        drawMesh('cone', M(fx, fy, fz, ripe ? 3.8 : 1.8, -len, ripe ? 3.8 : 1.8, 0, 0.25 * Math.cos(a), 0.25 * Math.sin(a)), fruit, 1, glow);
        drawMesh('cyl6', M(fx, fy - 0.5, fz, 2, 2, 2), '#2f7a2a');
      } else {
        const rr = (ripe ? (crop.id === 'glowberry' ? 4.8 : 6.8) : 2.8);
        drawMesh('sphere', M(fx, fy - rr, fz, rr, rr * 1.15, rr), fruit, 1, glow);
        if (crop.id === 'glowberry') drawMesh('sphere', M(fx + 3, fy - rr - 2, fz + 1, rr * 0.9, rr, rr * 0.9), fruit, 1, glow);
      }
    }
  } else if (crop.shape === 'stalk' && crop.id === 'corn') {
    // Sweet corn 2 m tall: leaves arching out, ears in green husks with gold tips, tassels.
    const h = (ripe ? 128 : 96) * k;
    for (const o of [[-9, -6], [9, -3], [0, 10]]) {
      const sx = x + o[0], sz = z + o[1];
      drawMesh('cyl6', M(sx, g, sz, 1.8, h, 1.8, 0, sway * 0.6, 0), mixColor(leaf, '#d8c870', ripe ? 0.3 : 0));
      for (let i = 0; i < 4; i++) leaf3D(sx, g + h * (0.25 + i * 0.16), sz + sway * h * (0.25 + i * 0.16) * 0.6, 30 * k, rot + i * 1.7 + o[0], 0.45 + sway, leaf, 0.12);
      const ey = g + h * 0.55, ez = sz + sway * h * 0.33;
      drawMesh('sphere', M(sx + 3, ey, ez + 2, 3.4, ripe ? 10 : 7, 3.4, 0, 0.3, -0.25), '#8ab84a');
      // A ripe ear opens its husk: a fat yellow cob shows.
      if (ripe) drawMesh('sphere', M(sx + 6, ey + 2, ez + 7, 4.6, 13, 4.6, 0, 0.45, -0.3), fruit, 1, glow);
      for (let i = 0; i < 3; i++) drawMesh('cone', M(sx, g + h, sz + sway * h * 0.6, 0.8, 12, 0.8, i * 2.1, 0.5 + sway, 0), ripe ? '#e8c060' : '#b8c870');
    }
  } else if (crop.shape === 'stalk') {
    // Wheat 0.9 m: a clump of stems with golden heads that nod in the wind.
    const h = (ripe ? 58 : 44) * k;
    for (let i = 0; i < 9; i++) {
      const a = rot + i * 0.7, rr = 3 + (i % 3) * 5;
      const sx = x + Math.cos(a) * rr, sz = z + Math.sin(a) * rr;
      const lean = sway + Math.sin(i) * 0.08;
      drawMesh('cyl6', M(sx, g, sz, 0.9, h, 0.9, 0, lean, 0), ripe ? '#f0c848' : leaf);
      drawMesh('sphere', M(sx, g + h * Math.cos(lean), sz + h * Math.sin(lean), 2.8, 9, 2.8, 0, lean, 0), ripe ? fruit : '#b8d070', 1, glow);
    }
  } else if (crop.shape === 'vine') {
    // Sprawling vine leaves round the fruit: a ribbed pumpkin 0.4 m across or a melon.
    for (let i = 0; i < 6; i++) leaf3D(x, g + 3, z, 20 * k, rot + i * 1.05 + sway * 0.5, -0.12, leaf);
    if (crop.id === 'pumpkin') {
      const r = (ripe ? 21 : 8) * k;
      pumpkin3D(x + 2, g + r * 0.6, z + 4, r, ripe ? fruit : '#7ab04a', rot);
    } else {
      const r = (ripe ? 16 : 7) * k;
      drawMesh('sphere', M(x + 2, g + r * 0.75, z + 4, r * 1.1, r * 0.9, r, rot), fruit, 1, glow);
      for (let i = 0; i < 4; i++) drawMesh('box', M(x + 2, g + r * 0.75, z + 4, 0.6, r * 1.8, r * 2.02, rot + i * 0.8, 0, 0), mixColor(fruit, '#6a8a2a', 0.4));
    }
  } else {
    // Leek: white shafts with a fan of blue-green leaves 0.5 m high.
    for (let i = 0; i < 3; i++) {
      const sx = x + (i - 1) * 9, sz = z + (i % 2) * 6;
      drawMesh('cyl', M(sx, g, sz, (ripe ? 3.4 : 2.2) * k, 18 * k, (ripe ? 3.4 : 2.2) * k), fruit, 1, glow);
      for (let j = 0; j < 3; j++) drawMesh('cone', M(sx, g + 16 * k, sz, 1.6, 22 * k, 1.6, rot + j * 2.1, 0.25 + sway, 0), leaf);
    }
  }
}

function drawCrops3D(S) {
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      if (!p.plant) continue;
      const x = FIELD_X + c * TILE + TILE / 2, z = FIELD_Y + r * TILE + TILE / 2;
      drawCrop3D(p.plant, x, z, S.time, plotSeed(c, r));
      if (p.bee && !p.plant.dead) {
        // Pollinated plots: a bee or two at work and gold pollen sparkles rising.
        const a = S.time * 2.4 + c * 1.7 + r;
        drawBee3D(x + Math.cos(a) * 16, 34 + Math.sin(a * 1.4) * 6, z + Math.sin(a) * 12, 1, S.time);
        if ((c + r) % 2 === 0) drawBee3D(x - Math.cos(a * 1.3) * 12, 40, z + Math.cos(a) * 10, 1, S.time + 1);
        for (let k = 0; k < 6; k++) {
          const ph = (S.time * 0.5 + k / 6 + c * 0.13 + r * 0.29) % 1;
          const ang = k * 1.05 + c;
          const sz = 2.2 * (1 - ph) + 0.6;
          drawMesh('ball', M(x + Math.cos(ang) * 14 * (1 + ph * 0.5), 18 + ph * 40, z + Math.sin(ang) * 12 * (1 + ph * 0.5), sz, sz, sz), k % 2 ? '#fff6a0' : '#ffd23a', 1, 1);
        }
      }
    }
  }
}

// Gold frame on the plot the tool will hit; white frame on the plot under the mouse.
function drawPlotFrame3D(col, row, color, glow) {
  const x = FIELD_X + col * TILE + TILE / 2, z = FIELD_Y + row * TILE + TILE / 2, h = 14.5, k = TILE / 2 - 3;
  drawMesh('box', M(x, h, z - k, TILE - 4, 2.5, 3), color, 1, glow);
  drawMesh('box', M(x, h, z + k, TILE - 4, 2.5, 3), color, 1, glow);
  drawMesh('box', M(x - k, h, z, 3, 2.5, TILE - 4), color, 1, glow);
  drawMesh('box', M(x + k, h, z, 3, 2.5, TILE - 4), color, 1, glow);
}

function drawCursor3D(S) {
  if (S.screen !== 'play') return;
  const t = frontTile(S);
  if (plotAt(S, t.col, t.row) && !nearestInteractable(S, 64)) drawPlotFrame3D(t.col, t.row, '#ffd23a', 0.6 + Math.sin(S.time * 6) * 0.3);
  if (S.hoverTile) drawPlotFrame3D(S.hoverTile.col, S.hoverTile.row, '#ffffff', 0.7);
}

const FACING_RY = { down: 0, up: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 };

function xformPoint(m, x, y, z) {
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
}

// Tools at real size in the hand's frame (the arm runs along -Y, forward is +Z).
function drawTool3D(base, id, pour, t) {
  const part = function (mesh, m, color, alpha, glow) { drawMesh(mesh, m4mul(base, m), color, alpha, glow); };
  if (id === 'hoe') {
    // 1.4 m ash handle, steel blade.
    part('cyl6', M(0, 0, -26, 1.4, 90, 1.4, 0, Math.PI / 2, 0), '#b07a3a');
    part('box', M(0, -9, 62, 10, 10, 2), '#c9ccd6', 1, 0.15);
  } else if (id === 'can') {
    // Watering can about 0.4 m long: tank, long spout with a sprinkler rose, top handle.
    part('cyl', M(0, -15, 0, 7, 13, 6.5), '#2f9fe0');
    part('cyl', M(0, -2.5, 0, 7.4, 1.6, 7), '#1f6fa8');
    part('cyl6', M(0, -12, 6, 1.4, 19, 1.4, 0, 1.05, 0), '#2f9fe0');
    part('cyl', M(0, -3.3, 22.5, 3.2, 2, 3.2, 0, 1.05, 0), '#1f6fa8');
    part('box', M(0, 1.5, 0, 2, 2, 14), '#1f6fa8');
    for (const kz of [-6, 6]) part('box', M(0, -2, kz, 2, 4, 2), '#1f6fa8');
    if (pour) {
      // A spray of water from the rose down to the soil.
      const rose = xformPoint(m4mul(base, M(0, -3.3, 22.5, 1, 1, 1, 0, 1.05, 0)), 0, 2, 0);
      for (let i = 0; i < 9; i++) {
        const f = ((t || 0) * 3 + i / 9) % 1;
        const y = rose[1] - f * (rose[1] - 13);
        for (const o of [-3, 0, 3]) drawMesh('ball', M(rose[0] + o * (0.4 + f), y, rose[2] + 3 + f * 6 + o * 0.3, 0.9, 2.2, 0.9), '#9ad8ff', 0.85, 0.7);
      }
    }
  } else if (id === 'seed') {
    part('sphere', M(0, -8, 3, 6, 7, 6), '#e9cf9a');
    part('cyl6', M(0, -1.5, 3, 2.4, 3, 2.4), '#a8743a');
  } else if (id === 'sickle') {
    // 20 cm handle and a 30 cm curved blade.
    part('cyl6', M(0, 0, -4, 1.5, 14, 1.5, 0, Math.PI / 2, 0), '#8a5a2a');
    for (let i = 0; i < 6; i++) {
      const a = i * 0.5;
      part('box', M(0, Math.sin(a) * 10, 10 + Math.cos(a) * 10 - 10 + 10, 1.2, 1.8, 4.6, 0, -a, 0), '#e2e6f0', 1, 0.3);
    }
  } else if (id === 'bees') {
    // A honey-amber glass jar with bees inside; the lid swings open when she lets them out.
    part('cyl', M(0, -20, 4, 8, 19, 8), '#ffb43a', 0.62, 0.45);
    for (let i = 0; i < 3; i++) part('ball', M(Math.sin(i * 2.1 + (t || 0) * 3) * 2.4, -9 - i * 3, 3 + Math.cos(i * 2.1) * 2.4, 1.6, 1.2, 1.2), i % 2 ? '#1e140c' : '#ffc81a', 1, 0.3);
    if (pour) part('cyl', M(0, 4, 14, 8.6, 2, 8.6, 0, 1.2, 0), PAL.honey);
    else part('cyl', M(0, -1.4, 4, 8.6, 2.4, 8.6), PAL.honey);
  }
}

function drawFarmer3D(S) {
  const p = S.player;
  const ry = FACING_RY[p.dir] || 0;
  const bob = p.moving ? Math.abs(Math.sin(p.walkT)) * 1.6 : 0;
  const body = M(p.x, bob, p.y, 1, 1, 1, ry);
  const part = function (mesh, m, color, alpha) { drawMesh(mesh, m4mul(body, m), color, alpha); };
  drawShadow(p.x, p.y, 16, 11);
  // A warm rim light makes her stand out from the crops behind her.
  setRim3D(0.85);
  const walk = p.moving ? Math.sin(p.walkT) * 0.5 : 0;
  const breathe = 1 + Math.sin(S.time * 2.2) * 0.012;
  const trousers = '#3e3a48', shirt = '#f6f2ea', vest = '#6a7a3a', skin = '#f0c4a0';
  // Legs 0.75 m and boots.
  for (const s of [-1, 1]) {
    const a = walk * s;
    part('cyl', M(s * 5.4, 52, 0, 3.8, -46, 3.8, 0, a, 0), trousers);
    const fz = -Math.sin(a) * 46, fy = 52 - Math.cos(a) * 46;
    part('box', M(s * 5.4, fy - 6, fz + 2, 8, 13, 13), '#6a3e22');
    part('box', M(s * 5.4, fy + 6, fz + 1, 8.6, 3, 9), '#4a2a16');
  }
  // Hips, belt, shirt and vest; the chest rises and falls a little at rest.
  part('box', M(0, 44, 0, 21, 13, 12), trousers);
  part('box', M(0, 55, 0, 22, 4, 12.6), '#5a3820');
  part('box', M(0, 55.5, 6.4, 4, 3, 0.8), '#ffc93a');
  part('box', M(0, 58, 0, 23, 30 * breathe, 12), shirt);
  part('box', M(-6.6, 59, 0.5, 9.5, 27 * breathe, 12.4), vest);
  part('box', M(6.6, 59, 0.5, 9.5, 27 * breathe, 12.4), vest);
  part('box', M(0, 59, -0.5, 23.4, 27 * breathe, 11.6), vest);
  part('box', M(9, 45, 4, 6, 8, 5), '#a87a4a');
  part('box', M(0, 85, 0, 14, 4, 11), '#ff8a2a');
  part('cone', M(0, 86, 5.5, 4, -9, 2), '#ff8a2a');
  // Arms: the free arm swings with the walk; the tool arm holds or swings the tool.
  const id = TOOLS[S.tool].id;
  const sw = p.swing > 0 ? 1 - p.swing : -1;
  let toolA = -0.45 - walk * 0.3 + Math.sin(S.time * 2) * 0.03;
  if (sw >= 0) {
    if (id === 'hoe') toolA = -2.7 + sw * 2.4;
    else if (id === 'sickle') toolA = -1.25;
    else if (id === 'can') toolA = -0.9;
    else toolA = -1.0 - Math.sin(sw * Math.PI) * 0.4;
  }
  if (id === 'bees' && (p.pour || S.screen === 'title')) toolA = -1.25;
  for (const s of [-1, 1]) {
    const a = s > 0 ? toolA : -walk * 0.8;
    part('cyl', M(s * 14.5, 86, 0, 3.2, -16, 3.2, 0, a, 0.08 * s), shirt);
    const ey = 86 - Math.cos(a) * 16, ez = -Math.sin(a) * 16;
    part('cyl', M(s * 15.4, ey, ez, 2.6, -15, 2.6, 0, a, 0.08 * s), skin);
    part('ball', M(s * 16.4, 86 - Math.cos(a) * 32, -Math.sin(a) * 32, 3, 3, 3), skin);
  }
  let hand = m4mul(body, m4mul(M(16.4, 86, 0, 1, 1, 1, 0, toolA, 0), M(0, -32, 0, 1, 1, 1)));
  if (id === 'sickle' && sw >= 0) hand = m4mul(hand, M(0, 0, 0, 1, 1, 1, (sw - 0.5) * 2.6));
  if (id === 'can') hand = m4mul(hand, M(0, 0, 0, 1, 1, 1, sw >= 0 || p.pour ? 0 : Math.PI / 2, sw >= 0 || p.pour ? 0.7 : 0));
  if (id === 'bees') hand = m4mul(hand, M(0, 0, 0, 1, 1, 1, 0, -toolA, 0));
  drawTool3D(hand, id, sw >= 0 || S.screen === 'title' || p.pour, S.time);
  // Neck and head (about 1/7 of her height), face, ears.
  part('cyl6', M(0, 86, 0, 3.4, 8, 3.4), skin);
  part('sphere', M(0, 102.5, 0.4, 7.4, 8.4, 7.8), skin);
  for (const s of [-1, 1]) {
    part('ball', M(s * 7.2, 102, 0, 1.6, 2.4, 1.4), skin);
    part('ball', M(s * 2.7, 103.5, 7.4, 1.1, 1.4, 0.6), '#2a180c');
    part('box', M(s * 2.8, 106, 7.2, 3, 0.8, 0.8), '#4a2a14');
    part('ball', M(s * 4.4, 100.4, 6.8, 1.6, 0.9, 0.5), '#f4a090', 0.8);
  }
  part('ball', M(0, 101.5, 8.2, 1, 1.4, 1), '#e4a888');
  part('box', M(0, 98.4, 7.6, 3, 0.7, 0.6), '#a04a3a');
  // Brown hair under a wide straw hat with a red band.
  const hair = '#6a3a22';
  part('sphere', M(0, 105, -1.6, 8.2, 7.6, 8.2), hair);
  part('sphere', M(0, 99, -4.6, 7.4, 8, 5), hair);
  for (const s of [-1, 1]) part('cone', M(s * 6.4, 104, 4, 2.2, -7, 2.2, 0, 0.1, 0.2 * s), hair);
  part('cyl', M(0, 109.5, 0, 14, 1.2, 14, 0, -0.08, 0), '#e8c878');
  part('cyl', M(0, 110, 0, 8.4, 7, 8.4, 0, -0.08, 0), '#e0bc68');
  part('cyl', M(0, 110.8, 0, 8.7, 2, 8.7, 0, -0.08, 0), '#b8402a');
  setRim3D(0);
}
