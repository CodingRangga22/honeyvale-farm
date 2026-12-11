// Nature around the farm at real scale (1 m = 64 units, one field plot is 1 x 1 m):
// GPU grass that sways in the wind, clover, pebbles, wildflowers, fallen leaves, worn dirt
// footpaths, the background in layers (hedgerow fields, forested hills, blue mountains in haze),
// soft layered clouds, birds, butterflies and leaves drifting down from the trees.

const MT = 64;

// Where the lawn is: not under the field, the road, a building, the pond, pasture or stream.
function onLawn(x, z) {
  const inR = function (x0, z0, x1, z1) { return x > x0 && x < x1 && z > z0 && z < z1; };
  if (inR(FIELD_X - 22, FIELD_Y - 22, FIELD_X + FIELD_COLS * TILE + 22, FIELD_Y + FIELD_ROWS * TILE + 22)) return false;
  if (inR(130, 268, 1110, 316)) return false;
  if (inR(130, -150, 490, 278)) return false;
  if (inR(480, 70, 630, 300)) return false;
  if (inR(636, 200, 734, 276)) return false;
  if (inR(724, -360, 1086, 278)) return false;
  if (inR(850, 324, 1030, 440)) return false;
  if (inR(866, 444, 1100, 650)) return false;
  if (inR(1070, -900, 1210, 1400)) return false;
  if (inR(322, 398, 378, 594)) return false;
  if (inR(560, -330, 720, -170)) return false;
  const px = (x - (POND.x + POND.w / 2)) / (POND.w / 2 + 16), pz = (z - (POND.y + POND.h / 2)) / (POND.h / 2 + 16);
  if (px * px + pz * pz < 1) return false;
  return true;
}

function grassColors(season) {
  return [
    [['#4f9f3a', '#6fbf48', '#8fd060', '#3f8a32'], 1],
    [['#3f8f30', '#5aa83a', '#7ab848', '#4a9a3a'], 1],
    [['#7a9a3a', '#b8a848', '#d0a850', '#8aa040', '#c89a3a'], 1],
    [['#a8b8a8', '#c8d0c8', '#90a898'], 0.35],
  ][season];
}

function buildNatureBatch(season) {
  const b = newBatch();
  const rnd = seededRandom(1234 + season);
  const hex = function (h) { return hexColor(h); };
  const gc = grassColors(season);
  const cols = gc[0].map(hex);
  const blade = function (x, z, h, w, col) {
    const a = rnd() * Math.PI;
    const dx = Math.cos(a) * w, dz = Math.sin(a) * w;
    const lean = (rnd() - 0.5) * h * 0.4;
    b.tri([x - dx, 0.5, z - dz], [x + dx, 0.5, z + dz], [x + lean, h, z + lean * 0.5], col, 0, 0, h / 26);
    b.tri([x - dz, 0.5, z + dx], [x + dz, 0.5, z - dx], [x - lean * 0.5, h * 0.9, z + lean], col, 0, 0, h / 26);
  };
  // Grass: denser close to the camera and along the edges of the paths.
  const n = Math.round(15000 * gc[1]);
  for (let i = 0; i < n; i++) {
    const x = -700 + rnd() * 2600, z = -200 + rnd() * 1300;
    if (z < 300 && rnd() < 0.55) continue;
    if (!onLawn(x, z)) continue;
    const c = cols[(rnd() * cols.length) | 0];
    const shade = 0.85 + rnd() * 0.3;
    blade(x, z, 12 + rnd() * 16, 2 + rnd() * 1.5, [c[0] * shade, c[1] * shade, c[2] * shade]);
  }
  for (let i = 0; i < 2400 * gc[1]; i++) {
    const x = 140 + rnd() * 960;
    const z = rnd() < 0.5 ? 316 + rnd() * 14 : 258 + rnd() * 12;
    if (!onLawn(x, z)) continue;
    blade(x, z, 14 + rnd() * 14, 2.2, cols[(rnd() * cols.length) | 0]);
  }
  // Clover patches with white heads, small pebbles and (out of winter) wildflowers.
  const clover = hex('#3f8a3a'), cloverFlower = hex('#f4f4e8');
  for (let i = 0; i < 90; i++) {
    const cx = -300 + rnd() * 1800, cz = 320 + rnd() * 700;
    if (!onLawn(cx, cz) || season === 3) continue;
    for (let k = 0; k < 14; k++) {
      const x = cx + (rnd() - 0.5) * 50, z = cz + (rnd() - 0.5) * 36;
      if (!onLawn(x, z)) continue;
      b.tri([x - 4, 1, z], [x + 4, 1, z - 2], [x, 3, z + 4], clover, 0, 0, 0.2);
      if (k % 4 === 0) b.tri([x - 2, 6, z], [x + 2, 6, z], [x, 9, z + 1], cloverFlower, 0.3, 0.3, 0.4);
    }
  }
  const stone = ['#8c8a86', '#a8a49c', '#76746e'].map(hex);
  for (let i = 0; i < 260; i++) {
    const x = -300 + rnd() * 1800, z = 0 + rnd() * 1000;
    if (!onLawn(x, z) && !(z > 272 && z < 312 && rnd() < 0.5)) continue;
    const r = 2 + rnd() * 5, c = stone[(rnd() * 3) | 0];
    const top = [x, r * 0.9, z];
    const ring = [[x - r, 0.5, z - r * 0.6], [x + r, 0.5, z - r * 0.7], [x + r * 0.8, 0.5, z + r * 0.8], [x - r * 0.9, 0.5, z + r * 0.6]];
    for (let k = 0; k < 4; k++) b.tri(ring[k], ring[(k + 1) % 4], top, c.map(function (v) { return v * (0.8 + k * 0.08); }));
  }
  if (season < 3) {
    const petals = ['#ff6a8a', '#ffd23a', '#ffffff', '#b07aff', '#ff9a3a', '#7ac8ff'].map(hex);
    const stem = hex('#3f8a2a');
    for (let i = 0; i < 520; i++) {
      const x = -300 + rnd() * 1800, z = 320 + rnd() * 700;
      if (!onLawn(x, z)) continue;
      const h = 16 + rnd() * 14;
      b.tri([x - 0.8, 0.5, z], [x + 0.8, 0.5, z], [x, h, z], stem, 0, 0, h / 26);
      const c = petals[(rnd() * petals.length) | 0], s = 3 + rnd() * 1.5;
      b.tri([x - s, h, z], [x + s, h, z], [x, h + s, z + 1], c, h / 26, h / 26, h / 26);
      b.tri([x - s, h, z], [x + s, h, z], [x, h - s, z + 1], c, h / 26, h / 26, h / 26);
    }
  }
  // Fall: leaves on the ground, gold, rust and red.
  if (season === 2) {
    const leaves = ['#e86a1a', '#c8401a', '#f0a020', '#b05a20', '#ffb83a'].map(hex);
    for (let i = 0; i < 1300; i++) {
      const x = -300 + rnd() * 1800, z = 0 + rnd() * 1000;
      if (!onLawn(x, z) && !(z > 270 && z < 314)) continue;
      const a = rnd() * 6.28, s = 4 + rnd() * 3;
      const c = leaves[(rnd() * leaves.length) | 0];
      b.tri([x + Math.cos(a) * s, 1.2, z + Math.sin(a) * s], [x + Math.cos(a + 2.4) * s * 0.6, 1.2, z + Math.sin(a + 2.4) * s * 0.6], [x + Math.cos(a - 2.4) * s * 0.6, 1.6, z + Math.sin(a - 2.4) * s * 0.6], c, 0, 0, 0.1);
    }
  }
  // Reeds around the pond.
  const reed = hex(season === 3 ? '#b8b090' : '#6a8a3a'), cat = hex('#6a4020');
  const pcx = POND.x + POND.w / 2, pcz = POND.y + POND.h / 2;
  for (let i = 0; i < 70; i++) {
    const a = rnd() * 6.28;
    if (Math.cos(a) > 0.6) continue;
    const x = pcx + Math.cos(a) * (POND.w / 2 + 4 + rnd() * 10), z = pcz + Math.sin(a) * (POND.h / 2 + 4 + rnd() * 10);
    const h = 40 + rnd() * 40;
    b.tri([x - 1.2, 0, z], [x + 1.2, 0, z], [x + (rnd() - 0.5) * 8, h, z], reed, 0, 0, h / 30);
    if (i % 5 === 0) b.tri([x - 2, h * 0.8, z], [x + 2, h * 0.8, z], [x, h * 0.98, z], cat, h / 34, h / 34, h / 30);
  }
  // Worn dirt footpaths from the road to the pond, the hives, the pasture gate and the bridge.
  const dirt = ['#c89a60', '#b8874e', '#d6aa70'].map(hex);
  const path = function (x0, z0, x1, z1, w) {
    const len = Math.hypot(x1 - x0, z1 - z0), steps = Math.ceil(len / 10);
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      for (let j = 0; j < 3; j++) {
        const ox = (rnd() - 0.5) * w, oz = (rnd() - 0.5) * 10, r = 6 + rnd() * 8;
        const c = dirt[(rnd() * 3) | 0];
        b.tri([x + ox - r, 0.9, z + oz], [x + ox + r, 0.9, z + oz - r * 0.5], [x + ox, 0.9, z + oz + r], c);
      }
    }
  };
  path(360, 312, 352, 438, 26);
  path(392, 312, 404, 612, 18);
  path(1000, 312, 1000, 444, 22);
  path(1010, 292, 1080, 292, 34);
  return b;
}

function drawNature3D(S) {
  const season = seasonIndexOf(S.day);
  const wind = WORLD_MOOD.storm ? 9 : 2.6;
  drawBatch('nature' + season, function () { return buildNatureBatch(season); }, S.time, wind);
}

// Background in layers: hedgerow fields, forested hills, then distant mountains in blue haze.
function drawBackdrop3D(S) {
  const season = seasonIndexOf(S.day);
  const winter = season === 3;
  const patch = winter ? ['#e6ecf2', '#dde4ec', '#eef2f6'] : season === 2 ? ['#c8a050', '#9aa848', '#d8b860', '#a88a40'] : ['#7ab850', '#a8c860', '#5fa040', '#c8c070'];
  for (let i = 0; i < 12; i++) {
    const x = -900 + (i % 6) * 520, z = -820 - Math.floor(i / 6) * 360;
    drawMesh('box', M(x + (i % 2) * 60, 0, z, 480, 2 + (i % 3), 320), patch[i % patch.length]);
    // Hedgerows edge each field.
    drawMesh('box', M(x + 250, 0, z, 18, 34, 320), winter ? '#9ab0a0' : '#3f7a3a');
    drawMesh('box', M(x, 0, z - 170, 500, 30, 16), winter ? '#9ab0a0' : '#3f7a3a');
  }
  // Forested hills.
  const hill = winter ? '#dfe8f0' : season === 2 ? '#8a9a48' : '#5f9f48';
  const pine = winter ? '#6a8a80' : '#2f6a40';
  const hills = [[-1300, -2100, 1100, 420], [-100, -2400, 1300, 520], [1300, -2200, 1200, 460], [2500, -2000, 900, 380]];
  for (const h of hills) {
    drawMesh('sphere', M(h[0], -60, h[1], h[2], h[3], 600), hill);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16 - 0.5) * 2.4;
      const x = h[0] + Math.sin(a) * h[2] * 0.8, z = h[1] + 300 - Math.abs(Math.sin(a * 2)) * 120;
      const y = h[3] * Math.cos(a * 0.9) * 0.85 - 60;
      drawMesh('cone', M(x, y, z, 70, 230, 70), season === 2 && k % 3 === 0 ? '#c8601a' : pine);
    }
  }
  // Distant blue mountains with snowy peaks; the haze turns them toward the sky colour.
  for (const m of [[-1600, -4600, 1500, 1400], [-200, -5000, 1800, 1800], [1400, -4800, 1600, 1550], [2900, -4500, 1300, 1200]]) {
    drawMesh('cone', M(m[0], -40, m[1], m[2], m[3], 900), '#5a6e94');
    drawMesh('cone', M(m[0], m[3] * 0.6 - 40, m[1], m[2] * 0.4, m[3] * 0.4, 360), '#f0f4fa');
  }
}

// Sun, moon, stars and soft layered clouds; a storm drags heavy dark cloud low over the valley.
function drawSkyObjects3D(S) {
  const stormy = WORLD_MOOD.storm;
  const f = (S.clock - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  if (!stormy && S.clock < 1150) {
    const low = S.clock > 990;
    const sx = -1800 + f * 6400, sy = 300 + Math.sin(Math.min(1, f * 1.15) * Math.PI) * 2600;
    drawMesh('sphere', M(sx, sy, -7000, low ? 300 : 220, low ? 300 : 220, 60), low ? '#ffb050' : '#fff6c8', 1, 1);
  }
  if (!stormy && WORLD_MOOD.night > 0.4) {
    drawMesh('sphere', M(-600, 2600, -7000, 160, 160, 40), '#f6f2e0', 1, 1);
    for (let i = 0; i < 70; i++) drawMesh('ball', M(-5000 + ((i * 977) % 11000), 1400 + ((i * 431) % 3600), -7500, 14, 14, 14), '#ffffff', 1, 1);
  }
  const drift = S.time * 14;
  const night = WORLD_MOOD.night;
  const top = stormy ? '#6a7488' : mixColor('#ffffff', '#4a4f7a', night * 0.85);
  const under = stormy ? '#3a4254' : mixColor('#c8d4e8', '#2a2f52', night * 0.85);
  const count = stormy ? 12 : 7;
  for (let i = 0; i < count; i++) {
    const x = ((i * 900 + drift) % 7200) - 3000;
    const y = stormy ? 1100 + (i % 3) * 160 : 1700 + (i % 3) * 260;
    const z = stormy ? -1800 - (i % 4) * 500 : -3400 - (i % 3) * 600;
    const s = stormy ? 1.6 : 1 + (i % 3) * 0.25;
    // Each cloud is a cluster of puffs: bright domes on top, a flat greyer base below.
    drawMesh('sphere', M(x, y - 60 * s, z, 420 * s, 70 * s, 180 * s), under, 1, 0.7);
    for (let k = 0; k < 7; k++) {
      const ox = (k - 3) * 110 * s, oy = (3 - Math.abs(k - 3)) * 40 * s, r = (150 - Math.abs(k - 3) * 22) * s;
      drawMesh('sphere', M(x + ox, y + oy, z + (k % 2) * 40, r, r * 0.82, r * 0.7), k % 2 ? top : mixColor(top, under, 0.25), 1, 0.7);
    }
  }
  // A few birds flap across the sky on fair days.
  if (!stormy && night < 0.5) {
    for (let i = 0; i < 5; i++) {
      const x = ((S.time * 40 + i * 260) % 3600) - 1200, y = 900 + i * 50 + Math.sin(S.time + i) * 20, z = -700 - i * 80;
      const flap = Math.sin(S.time * 8 + i) * 0.5;
      drawMesh('box', M(x - 9, y, z, 20, 2.5, 4, 0, 0, 0.4 + flap), '#2a2a34');
      drawMesh('box', M(x + 9, y, z, 20, 2.5, 4, 0, 0, -0.4 - flap), '#2a2a34');
    }
  }
}

// Butterflies over the meadow by day, and leaves drifting down from the trees in Fall.
function drawLife3D(S) {
  const season = seasonIndexOf(S.day);
  const t = S.time;
  if (!WORLD_MOOD.storm && WORLD_MOOD.night < 0.4 && season < 3) {
    const wings = ['#ffd23a', '#ff8ad0', '#ffffff', '#7ac8ff'];
    for (let i = 0; i < 6; i++) {
      const x = 200 + i * 170 + Math.sin(t * 0.7 + i * 2) * 60, z = 700 + Math.cos(t * 0.5 + i) * 60 + (i % 2) * 120;
      const y = 40 + Math.sin(t * 2 + i) * 14;
      const flap = Math.abs(Math.sin(t * 14 + i)) * 1.2;
      for (const s of [-1, 1]) drawMesh('box', M(x + s * 4, y, z, 8, 0.6, 7, 0, 0, s * flap), wings[i % 4], 1, 0.3);
    }
  }
  if (season === 2) {
    const cols = ['#e86a1a', '#f0a020', '#c8401a'];
    for (let i = 0; i < 26; i++) {
      const tree = FARM_TREES[i % FARM_TREES.length];
      const ph = (t * 0.12 + i * 0.137) % 1;
      const wind = WORLD_MOOD.storm ? 260 : 60;
      const x = tree[0] + Math.sin(i * 3.1) * 90 + ph * wind, z = tree[1] + Math.cos(i * 1.7) * 60;
      const y = tree[2] * 6.4 * (1 - ph);
      drawMesh('box', M(x, y, z, 7, 0.8, 5, t * 3 + i, Math.sin(t * 4 + i), 0), cols[i % 3]);
    }
  }
}
