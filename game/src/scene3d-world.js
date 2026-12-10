// The farm in 3D: meadow, mountains, drifting clouds, the farmhouse, coop, red barn, windmill,
// shipping bin, market cart, pond, pasture, trees, beehives, hens and cows. Everything stands on
// the same footprints the 2D layout uses (farmstead.js), so walking and clicking line up.

function winterNow(S) { return seasonIndexOf(S.day) === 3; }

function drawTerrain3D(S) {
  const season = seasonOf(S);
  const winter = winterNow(S);
  drawMesh('box', M(640, -10, 200, 6000, 10, 4200), season.ground);
  // Rolling hills behind the farm.
  const hill = winter ? '#e4ecf4' : '#78b84e';
  for (const h of [[-200, -420, 520, 120], [420, -520, 640, 150], [1100, -460, 560, 130], [1700, -380, 520, 110], [760, -260, 420, 70]]) {
    drawMesh('sphere', M(h[0], -20, h[1], h[2], h[3], 220), hill);
  }
  // Mountains far away, grey stone with snowy tops.
  for (const m of [[-300, -2600, 700, 520], [480, -2900, 820, 640], [1240, -2700, 760, 560], [1900, -2500, 640, 460]]) {
    drawMesh('cone', M(m[0], -10, m[1], m[2], m[3], 420), '#8c8f98');
    drawMesh('cone', M(m[0], m[3] * 0.62 - 10, m[1], m[2] * 0.38, m[3] * 0.38, 420 * 0.38), winter ? '#ffffff' : '#d4d7de');
  }
  // Sun follows the clock; clouds drift.
  const ev = S.todayEvent ? S.todayEvent.type : 'calm';
  const stormy = ev === 'storm' || ev === 'rain';
  const f = (S.clock - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  if (!stormy && S.clock < 1140) drawMesh('sphere', M(-600 + f * 2600, 900 + Math.sin(f * Math.PI) * 500, -2600, 90, 90, 90), S.clock > 1000 ? '#ffb060' : '#fff4c0', 1, 1);
  // Moon and stars once the sun is down.
  if (!stormy && WORLD_MOOD.night > 0.4) {
    drawMesh('sphere', M(260, 1250, -2600, 70, 70, 70), '#f4f2e0', 1, 1);
    for (let i = 0; i < 40; i++) drawMesh('ball', M(-1400 + ((i * 397) % 4200), 900 + ((i * 211) % 900), -2900, 6, 6, 6), '#ffffff', 1, 1);
  }
  const drift = S.time * 8;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 520 + drift) % 3400) - 1100;
    const y = 640 + (i % 3) * 90, z = -1300 - (i % 2) * 300;
    const col = stormy ? '#5e6a7c' : mixColor('#ffffff', '#3a3f6a', WORLD_MOOD.night * 0.8);
    drawMesh('sphere', M(x, y, z, 150, 70, 90), col, 1, 0.75);
    drawMesh('sphere', M(x - 110, y - 20, z, 90, 55, 70), col, 1, 0.75);
    drawMesh('sphere', M(x + 120, y - 15, z, 100, 50, 70), col, 1, 0.75);
    drawMesh('sphere', M(x + 20, y + 40, z, 90, 60, 70), col, 1, 0.75);
  }
  // Farm road in front of the buildings and the step to the door.
  const dirt = winter ? '#d8d0cc' : '#d9a868';
  drawMesh('box', M(644, 0, 292, 716, 1.2, 36), dirt);
  drawMesh('box', M(HOUSE.door.x, 0, 276, 40, 1.2, 14), dirt);
  // Grass tufts and flowers scattered on the meadow (not on the field or paths).
  for (let i = 0; i < 90; i++) {
    const x = 200 + (i * 211) % 900, z = 160 + (i * 137) % 620;
    if (x > FIELD_X - 14 && x < FIELD_X + FIELD_COLS * TILE + 14 && z > FIELD_Y - 14 && z < FIELD_Y + FIELD_ROWS * TILE + 14) continue;
    if (z > 268 && z < 316) continue;
    drawMesh('cone', M(x, 0, z, 4, 12, 4), winter ? '#dfe6f0' : '#4f9f3a');
    if (!winter && i % 4 === 0) drawMesh('ball', M(x + 6, 7, z + 2, 3, 3, 3), i % 8 ? '#fff6a0' : '#ffffff', 1, 0.4);
  }
}

function drawTree3D(x, z, s, color) {
  drawShadow(x + 6, z + 4, 34 * s, 22 * s);
  drawMesh('cyl', M(x, 0, z, 7 * s, 48 * s, 7 * s), '#7a4a2a');
  drawMesh('sphere', M(x - 14 * s, 60 * s, z, 28 * s, 26 * s, 28 * s), color);
  drawMesh('sphere', M(x + 16 * s, 64 * s, z + 4, 26 * s, 24 * s, 26 * s), color);
  drawMesh('sphere', M(x, 86 * s, z - 2, 30 * s, 28 * s, 30 * s), color);
}

function drawTrees3D(S) {
  const c = seasonOf(S).tree;
  for (const t of [[230, 250, 1.3], [250, 450, 1.1], [1040, 300, 1.2], [1030, 560, 1.1], [1020, 720, 1.0], [210, 700, 1.0], [700, 120, 1.1], [600, 110, 0.9], [1080, 160, 1.3], [180, 150, 1.4]]) {
    drawTree3D(t[0], t[1], t[2], c);
  }
  // A dark pine wood rings the back of the valley.
  const pine = winterNow(S) ? '#5a7a6a' : '#2f7a4a';
  for (let i = 0; i < 22; i++) {
    const x = -260 + i * 82 + (i % 3) * 14, z = -60 - (i % 4) * 46;
    drawPine3D(x, z, 1.1 + (i % 5) * 0.16, pine, winterNow(S));
  }
  for (const t of [[120, 380, 1.2], [1180, 420, 1.3], [1210, 250, 1.1], [90, 560, 1.0]]) drawPine3D(t[0], t[1], t[2], pine, winterNow(S));
}

// Three stacked cones on a stub trunk; snow caps the tiers in winter.
function drawPine3D(x, z, s, color, snow) {
  drawMesh('cyl', M(x, 0, z, 6 * s, 26 * s, 6 * s), '#6a4024');
  for (let k = 0; k < 3; k++) {
    const w = (38 - k * 10) * s;
    drawMesh('cone', M(x, (18 + k * 30) * s, z, w, 46 * s, w), color);
    if (snow) drawMesh('cone', M(x, (40 + k * 30) * s, z, w * 0.5, 24 * s, w * 0.5), '#ffffff');
  }
}

// A stream runs down the right side of the farm under a small plank bridge.
function drawStream3D(S) {
  const water = winterNow(S) ? '#cfe6f6' : '#4aa8e0';
  const pts = [[1150, -200], [1130, 0], [1160, 180], [1120, 360], [1150, 520], [1110, 700], [1140, 900]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    drawMesh('box', M(mx, 0, mz, 74, 1.6, len + 30, ry), '#c9b48a');
    drawMesh('box', M(mx, 0.4, mz, 56, 1.8, len + 30, ry), water);
  }
  for (let i = 0; i < 14; i++) {
    const p = pts[i % pts.length];
    drawMesh('ball', M(p[0] + (i % 2 ? 34 : -34), 2, p[1] + i * 9, 9, 5, 8), '#9a9aa0');
  }
  // Plank bridge with rails where the farm road crosses.
  const bz = 292, bx = 1132;
  drawMesh('box', M(bx, 4, bz, 110, 6, 48), '#a86a3a');
  for (let k = -2; k <= 2; k++) drawMesh('box', M(bx + k * 20, 10, bz, 3, 0.8, 48), '#7a4a26');
  for (const side of [-1, 1]) {
    drawMesh('box', M(bx, 10, bz + side * 22, 110, 4, 4), '#7a4a26');
    for (const k of [-50, 0, 50]) drawMesh('box', M(bx + k, 10, bz + side * 22, 5, 26, 5), '#7a4a26');
    drawMesh('box', M(bx, 34, bz + side * 22, 112, 5, 5), '#8a5530');
  }
}

// Festival string lights on poles along the farm road, glowing warm.
function drawStringLights3D(S) {
  const poles = [[300, 300], [470, 300], [640, 300], [800, 300]];
  const bulbs = ['#ffd23a', '#ff6a5a', '#7ad8ff', '#9aff7a', '#ffb0e0'];
  for (const p of poles) {
    drawMesh('cyl', M(p[0], 0, p[1], 4, 92, 4), '#6a4024');
    drawMesh('ball', M(p[0], 92, p[1], 6, 6, 6), '#6a4024');
  }
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    for (let k = 1; k < 9; k++) {
      const t = k / 9;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = 90 - Math.sin(t * Math.PI) * 22;
      drawMesh('ball', M(x, y, a[1], 4.5, 5.5, 4.5), bulbs[(i * 8 + k) % bulbs.length], 1, 0.9);
      drawMesh('box', M(x, y, a[1], 170 / 9, 0.8, 0.8), '#3a2a1a');
    }
  }
}

// Flower beds along the house front.
function drawFlowerBeds3D(S) {
  if (winterNow(S)) return;
  const petals = ['#ff6a8a', '#ffd23a', '#ffffff', '#c07aff'];
  for (let i = 0; i < 12; i++) {
    const x = 300 + i * 13, z = 284 + (i % 2) * 6;
    drawMesh('cyl', M(x, 0, z, 1.4, 9, 1.4), '#3a8a2a');
    drawMesh('ball', M(x, 11, z, 4.5, 4, 4.5), petals[i % petals.length], 1, 0.3);
  }
}

function drawHouse3D(S) {
  const cx = HOUSE.x + HOUSE.w / 2, cz = 225;
  const winter = winterNow(S);
  drawShadow(cx + 14, cz + 10, 100, 62);
  drawMesh('box', M(cx, 0, cz, 166, 12, 96), '#a8643a');
  drawMesh('box', M(cx, 0, cz, 160, 88, 90), '#f3e6cc');
  for (const bx of [-78, 78]) drawMesh('box', M(cx + bx, 0, cz + 45, 8, 88, 4), '#8a5230');
  drawMesh('box', M(cx, 84, cz + 45, 164, 6, 4), '#8a5230');
  drawMesh('prism', M(cx, 88, cz, 192, 62, 116), winter ? '#f4f8ff' : '#d9a24a');
  drawMesh('box', M(cx + 50, 104, cz - 14, 18, 62, 18), '#8a4a32');
  drawMesh('box', M(HOUSE.door.x, 0, cz + 46, 30, 54, 4), '#6a3420');
  drawMesh('ball', M(HOUSE.door.x + 9, 26, cz + 49, 3, 3, 3), '#ffc93a', 1, 0.8);
  for (const wx of [cx - 52, cx + 52]) {
    drawMesh('box', M(wx, 34, cz + 46, 34, 30, 3), '#8a5230');
    drawMesh('box', M(wx, 37, cz + 47, 28, 24, 3), '#ffd77a', 1, 0.7);
  }
  // Chimney smoke puffs.
  for (let i = 0; i < 3; i++) {
    const k = (S.time * 0.4 + i / 3) % 1;
    drawMesh('ball', M(cx + 50 + k * 20, 175 + k * 70, cz - 14, 8 + k * 10, 8 + k * 10, 8 + k * 10), '#ffffff', 0.7 - k * 0.6, 0.6);
  }
}

function drawCoop3D(S) {
  const cx = COOP.x + COOP.w / 2, cz = 227;
  drawShadow(cx + 10, cz + 8, 74, 50);
  drawMesh('box', M(cx, 0, cz, 116, 60, 78), '#c0803f');
  for (let x = -48; x <= 48; x += 16) drawMesh('box', M(cx + x, 0, cz + 39.5, 3, 60, 2), '#8a5028');
  drawMesh('prism', M(cx, 60, cz, 134, 44, 96), winterNow(S) ? '#f4f8ff' : '#2f8f8a');
  drawMesh('box', M(COOP.door.x, 0, cz + 40, 28, 40, 3), '#3a1a14');
  drawMesh('cyl', M(cx, 46, cz + 40, 8, 2, 8, 0, Math.PI / 2, 0), '#ffd77a', 1, 0.7);
  // Hen yard fence.
  for (let x = HEN_YARD.x; x <= HEN_YARD.x + HEN_YARD.w; x += 18) drawMesh('box', M(x, 0, 302, 5, 20, 5), '#f0d4a0');
  drawMesh('box', M(HEN_YARD.x + HEN_YARD.w / 2, 12, 302, HEN_YARD.w, 4, 3), '#f0d4a0');
}

function drawBarn3D(S) {
  const cx = BARN.door.x, cz = 222;
  const winter = winterNow(S);
  drawShadow(cx + 16, cz + 10, 112, 66);
  drawMesh('box', M(cx, 0, cz, 172, 108, 100), '#c0392f');
  for (const bx of [-86, 86]) drawMesh('box', M(cx + bx, 0, cz + 50, 8, 108, 6), '#fff6e0');
  drawMesh('box', M(cx, 104, cz + 50, 176, 6, 6), '#fff6e0');
  // Gable end facing the farm: red triangle under a teal roof.
  drawMesh('prism', M(cx, 108, cz, 104, 66, 176, Math.PI / 2), '#c0392f');
  drawMesh('prism', M(cx, 106, cz, 96, 76, 198, Math.PI / 2), winter ? '#f4f8ff' : '#2f8f8a');
  drawMesh('box', M(cx, 0, cz + 51, 72, 76, 3), '#a8302a');
  drawMesh('box', M(cx, 0, cz + 52, 76, 5, 3), '#fff6e0');
  drawMesh('box', M(cx, 72, cz + 52, 76, 5, 3), '#fff6e0');
  for (const bx of [-36, 36]) drawMesh('box', M(cx + bx, 0, cz + 52, 5, 76, 3), '#fff6e0');
  drawMesh('box', M(cx - 33, 37, cz + 54, 90, 5, 2, 0, 0, 0.86), '#fff6e0');
  drawMesh('box', M(cx + 33, 37, cz + 54, 90, 5, 2, 0, 0, -0.86), '#fff6e0');
  drawMesh('box', M(cx, 126, cz + 52, 30, 26, 3), '#3a1a14');
  // Weathervane with a little rooster.
  drawMesh('cyl', M(cx, 180, cz - 30, 1.5, 34, 1.5), '#2a1a10');
  drawMesh('ball', M(cx + 3, 216, cz - 30, 9, 6, 3), '#2a1a10');
  drawMesh('ball', M(cx + 11, 222, cz - 30, 4, 4, 3), '#2a1a10');
}

function drawWindmill3D(S) {
  const x = 762, z = 170;
  drawShadow(x + 10, z + 6, 30, 22);
  drawMesh('frustum', M(x, 0, z, 26, 150, 26), '#f3e6cc');
  drawMesh('cone', M(x, 150, z, 22, 36, 22), '#2f8f8a');
  drawMesh('box', M(x, 0, z + 22, 14, 26, 6), '#6a3420');
  const a = S.time * 0.8;
  drawMesh('ball', M(x, 140, z + 24, 7, 7, 7), '#6a3420');
  for (let i = 0; i < 4; i++) {
    const ang = a + i * Math.PI / 2;
    drawMesh('box', M(x, 140, z + 26, 14, 76, 2, 0, 0, ang), '#fff6e0');
    drawMesh('box', M(x, 140, z + 27, 3, 78, 2, 0, 0, ang), '#b8844a');
  }
}

function drawShipBin3D(S) {
  const cx = SHIP_BIN.x + SHIP_BIN.w / 2, cz = SHIP_BIN.y + SHIP_BIN.h / 2;
  drawShadow(cx + 6, cz + 6, 40, 30);
  drawMesh('box', M(cx, 0, cz, 64, 32, 46), '#9a5a2a');
  drawMesh('box', M(cx - 16, 4, cz + 23.5, 4, 24, 1), '#6a3a1a');
  drawMesh('box', M(cx + 16, 4, cz + 23.5, 4, 24, 1), '#6a3a1a');
  drawMesh('box', M(cx, 32, cz - 2, 70, 7, 52, 0, -0.12, 0), '#d08a44');
  if (binValue(S) > 0) {
    drawMesh('ball', M(cx - 12, 40, cz, 9, 9, 9), '#ff4f6a');
    drawMesh('ball', M(cx + 8, 42, cz - 4, 10, 9, 10), '#ffd23a');
  }
}

function drawCart3D(S) {
  const cx = CART.x + CART.w / 2, cz = CART.y + CART.h / 2;
  drawShadow(cx + 8, cz + 10, 64, 46);
  drawMesh('box', M(cx, 22, cz, 104, 26, 70), '#9a5a2a');
  for (const wx of [cx - 36, cx + 36]) {
    drawMesh('cyl', M(wx, 18, cz + 36, 17, 6, 17, 0, Math.PI / 2, 0), '#5a3020');
    drawMesh('cyl', M(wx, 18, cz + 38, 5, 6, 5, 0, Math.PI / 2, 0), '#c49a5a');
  }
  for (const px of [cx - 48, cx + 48]) for (const pz of [cz - 30, cz + 30]) drawMesh('box', M(px, 22, pz, 5, 70, 5), '#6a3a1a');
  for (let i = 0; i < 6; i++) drawMesh('box', M(cx - 52 + 8.7 + i * 17.3, 90, cz, 17.3, 7, 84, 0, 0.18, 0), i % 2 ? '#fff3dc' : '#ff6a2b');
  const fruits = ['#ff5a2a', '#ffd35a', '#8a5cff', '#e8202a', '#a8e05a'];
  for (let i = 0; i < 5; i++) drawMesh('ball', M(cx - 40 + i * 20, 54, cz + 10 - (i % 2) * 18, 9, 9, 9), fruits[i]);
}

function drawPond3D(S) {
  const cx = POND.x + POND.w / 2, cz = POND.y + POND.h / 2;
  const winter = winterNow(S);
  drawMesh('cyl', M(cx, 0, cz, POND.w / 2 + 8, 3, POND.h / 2 + 8), '#a89a8a');
  drawMesh('cyl', M(cx, 0, cz, POND.w / 2, 3.6, POND.h / 2), winter ? '#d8f0ff' : '#3fa8d8', 1, 0.25);
  if (!winter) {
    drawMesh('cyl', M(cx + 16, 3.8, cz + 30, 10, 0.6, 10), '#6fbf5a');
    drawMesh('cyl', M(cx - 18, 3.8, cz - 26, 8, 0.6, 8), '#6fbf5a');
    drawMesh('ball', M(cx - 18, 6, cz - 26, 4, 3, 4), '#ff8fc0');
  }
  for (const r of [[cx - 50, cz + 60], [cx + 48, cz - 50], [cx + 52, cz + 40]]) drawMesh('ball', M(r[0], 3, r[1], 12, 8, 10), '#9a9aa2');
}

function drawPasture3D(S) {
  const p = PASTURE;
  drawMesh('box', M(p.x + p.w / 2, 0, p.y + p.h / 2, p.w, 0.8, p.h), winterNow(S) ? '#eef2f8' : '#9ad06a');
  const wood = '#f0d4a0';
  for (let z = p.y; z <= p.y + p.h; z += 30) {
    for (const x of [p.x, p.x + p.w]) drawMesh('box', M(x, 0, z, 6, 24, 6), wood);
  }
  for (let x = p.x; x <= p.x + p.w; x += 29.5) {
    for (const z of [p.y, p.y + p.h]) drawMesh('box', M(x, 0, z, 6, 24, 6), wood);
  }
  for (const h of [9, 18]) {
    for (const x of [p.x, p.x + p.w]) drawMesh('box', M(x, h, p.y + p.h / 2, 3, 4, p.h), wood);
    for (const z of [p.y, p.y + p.h]) drawMesh('box', M(p.x + p.w / 2, h, z, p.w, 4, 3), wood);
  }
  for (let i = 0; i < S.cows; i++) {
    const c = cowSpot(i, S.time);
    drawCow3D(c.x, c.y, c.face);
  }
}

// Cream cows with brown patches, pink nose and little horns.
function drawCow3D(x, z, face) {
  drawShadow(x, z + 4, 36, 18);
  const ry = face > 0 ? 0 : Math.PI;
  const at = function (lx, ly, lz) { return [x + Math.cos(ry) * lx + Math.sin(ry) * lz, ly, z - Math.sin(ry) * lx + Math.cos(ry) * lz]; };
  for (const l of [[-18, -9], [-18, 9], [16, -9], [16, 9]]) {
    const p = at(l[0], 0, l[1]);
    drawMesh('cyl', M(p[0], 0, p[2], 4.5, 24, 4.5), '#fbf4e8');
    drawMesh('cyl', M(p[0], 0, p[2], 4.8, 5, 4.8), '#4a3020');
  }
  let p = at(0, 34, 0);
  drawMesh('sphere', M(p[0], p[1], p[2], 30, 16, 17, ry), '#fbf4e8');
  for (const s of [[-10, 40, 10, 10, 8], [10, 36, -12, 8, 7], [-4, 46, -2, 9, 5]]) {
    p = at(s[0], s[1], s[2]);
    drawMesh('sphere', M(p[0], p[1], p[2], s[3], s[4], s[3], ry), '#8a5230');
  }
  p = at(32, 42, 0);
  drawMesh('sphere', M(p[0], p[1], p[2], 11, 11, 11, ry), '#fbf4e8');
  p = at(41, 37, 0);
  drawMesh('sphere', M(p[0], p[1], p[2], 6, 6, 8, ry), '#f2b0a8');
  for (const s of [-7, 7]) {
    p = at(30, 50, s);
    drawMesh('cone', M(p[0], p[1], p[2], 2.4, 9, 2.4, 0, 0, face > 0 ? -0.3 : 0.3), '#fff3dc');
    p = at(36, 45, s * 0.9);
    drawMesh('ball', M(p[0], p[1], p[2], 1.8, 1.8, 1.8), '#2a1a10');
  }
}

function drawHen3D(x, z, face, t) {
  drawShadow(x, z + 2, 12, 7);
  const ry = face > 0 ? 0 : Math.PI;
  const hop = Math.abs(Math.sin(t)) * 2;
  const at = function (lx, ly) { return [x + Math.cos(ry) * lx, ly + hop, z - Math.sin(ry) * lx]; };
  let p = at(0, 12);
  drawMesh('sphere', M(p[0], p[1], p[2], 13, 11, 10, ry), '#ff9a3a');
  p = at(-10, 16);
  drawMesh('ball', M(p[0], p[1], p[2], 6, 7, 6, ry), '#c8501a');
  p = at(9, 23);
  drawMesh('sphere', M(p[0], p[1], p[2], 7, 7, 7), '#ff9a3a');
  p = at(9, 31);
  drawMesh('ball', M(p[0], p[1], p[2], 3, 3.5, 2, ry), '#e8202a');
  p = at(15, 22);
  drawMesh('cone', M(p[0], p[1], p[2], 2.5, 6, 2.5, 0, 0, face > 0 ? -1.57 : 1.57), '#ffc93a');
}

function drawHens3D(S) {
  for (let i = 0; i < S.hens; i++) {
    const h = henSpot(i, S.time);
    drawHen3D(h.x, h.y, h.face, S.time * 3 + i);
  }
}

function drawBeehives3D(S) {
  for (let i = 0; i < S.hives; i++) {
    const x = 316 + i * 38, z = 652;
    drawShadow(x + 4, z + 3, 18, 12);
    drawMesh('box', M(x, 0, z, 30, 8, 26), '#8a5230');
    for (let k = 0; k < 3; k++) drawMesh('cyl', M(x, 8 + k * 11, z, 14 - k * 2.5, 11, 12 - k * 2), PAL.honey);
    drawMesh('box', M(x, 10, z + 11, 6, 4, 2), '#2a1a10');
    for (let b = 0; b < 2; b++) {
      const a = S.time * (2 + b) + i * 2 + b * 3;
      drawBee3D(x + Math.cos(a) * 26, 50 + Math.sin(a * 1.3) * 6, z + Math.sin(a) * 18, 2, S.time);
    }
  }
}

// A honeybee big enough to read at a glance: striped gold body, dark head, two glassy wings.
function drawBee3D(x, y, z, s, t) {
  s = s || 2.4;
  const flap = Math.sin((t || 0) * 40 + x) * 0.5;
  drawMesh('ball', M(x, y, z, 5 * s, 3.8 * s, 3.8 * s), '#ffc81a', 1, 0.35);
  for (const k of [-1.4, 1.4]) drawMesh('box', M(x + k * s, y - 3.9 * s, z, 1.3 * s, 7.8 * s, 7.8 * s), '#1e140c');
  drawMesh('ball', M(x + 5.2 * s, y + 0.6 * s, z, 2.6 * s, 2.6 * s, 2.6 * s), '#1e140c');
  for (const side of [-1, 1]) {
    drawMesh('ball', M(x - 0.5 * s, y + 4.2 * s, z + side * 3.4 * s, 3.4 * s, 1 * s, 2.4 * s, 0, side * (0.5 + flap), 0), '#f4fbff', 0.85, 0.8);
  }
}

function beeFlight(i, t) {
  const a = t * (0.35 + (i % 4) * 0.07) + i * 2.1;
  const x = FIELD_X + FIELD_COLS * TILE / 2 + Math.cos(a) * (FIELD_COLS * TILE * 0.48) + Math.sin(a * 2.3 + i) * 30;
  const z = FIELD_Y + 150 + Math.sin(a * 1.3 + i) * 130;
  return [x, 78 + Math.sin(a * 3 + i) * 14 + (i % 3) * 12, z];
}

// Bees from the hives drift across the field all day, more of them for every hive.
function drawBeeTrail3D(S) {
  const n = 2 + S.hives * 2;
  for (let i = 0; i < n; i++) {
    const p = beeFlight(i, S.time);
    drawBee3D(p[0], p[1], p[2], 2.1, S.time);
    // A dotted gold trail shows the loop each bee flies over the field.
    for (let k = 1; k <= 7; k++) {
      const q = beeFlight(i, S.time - k * 0.16);
      const r = 2.6 - k * 0.25;
      drawMesh('ball', M(q[0], q[1], q[2], r, r, r), '#ffe680', 1, 1);
    }
  }
}

function drawFarmstead3D(S) {
  drawTerrain3D(S);
  drawTrees3D(S);
  drawStream3D(S);
  drawStringLights3D(S);
  drawFlowerBeds3D(S);
  drawHouse3D(S);
  drawCoop3D(S);
  drawHens3D(S);
  drawWindmill3D(S);
  drawShipBin3D(S);
  drawBarn3D(S);
  drawPond3D(S);
  drawPasture3D(S);
  drawCart3D(S);
  drawBeehives3D(S);
}
