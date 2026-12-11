// The farmstead in 3D at real scale (1 m = 64 units): a cottage with 3 m walls and a 6 m roof
// ridge, a coop, a red barn with an 8 m ridge, an 11 m windmill, a shipping bin, a market stall,
// the pond, the pasture with its cows, hens, Langstroth beehives, trees 6 to 14 m tall, the
// stream and its bridge. Each building's front stands on the footprint of the 2D layout
// (farmstead.js), so walking and clicking line up; the rest of the building runs back behind it.

function winterNow(S) { return seasonIndexOf(S.day) === 3; }

function windowLight() { return WORLD_MOOD.night > 0.25 || WORLD_MOOD.storm; }

// A window: frame, glass that mirrors the sky by day and glows warm at night, cross bars.
function drawWindow3D(x, y, z, w, h, facing) {
  const lit = windowLight();
  const ry = facing || 0;
  const off = ry ? 0 : 1;
  drawMesh('box', M(x, y - 4, z, w + 10, h + 8, 3, ry), '#f4ead8');
  drawMesh('box', M(x, y, z + off * 1.5, w, h, 3, ry), lit ? '#ffcf6a' : '#8ab8d8', 1, lit ? 0.95 : 0.25);
  drawMesh('box', M(x, y + h / 2 - 1.5, z + off * 3, w, 3, 2, ry), '#f4ead8');
  drawMesh('box', M(x, y, z + off * 3, 3, h, 2, ry), '#f4ead8');
}

function drawTerrain3D(S) {
  const season = seasonOf(S);
  const winter = winterNow(S);
  drawMesh('box', M(640, -10, -1600, 16000, 10, 9000), season.ground);
  // Far scenery and the sky cast no shadow on the farm, so the shadow pass skips them.
  if (GL3D.pass === 'color') { drawBackdrop3D(S); setBend3D(false); drawSkyObjects3D(S); setBend3D(true); }
  // Farm road in front of the buildings, with a stone step up to the cottage door.
  const dirt = winter ? '#d8d0cc' : '#d2a066';
  drawMesh('box', M(620, 0, 292, 960, 1.2, 38), dirt);
  drawMesh('box', M(HOUSE.door.x, 0, 280, 80, 6, 18), '#a8a39a');
  // Puddles darken the road and lawn in a storm.
  if (WORLD_MOOD.storm) {
    for (const p of [[330, 296, 40, 10], [560, 300, 54, 12], [780, 290, 46, 10], [960, 298, 30, 9], [250, 700, 50, 20], [760, 700, 60, 18]]) {
      drawMesh('cyl', M(p[0], 1.3, p[1], p[2], 0.3, p[3]), '#5a6a80', 0.55, 0.2);
    }
  }
}

// [x, z, height in metres] of the leafy trees; pines ring the back of the valley.
const FARM_TREES = [[1290, 560, 7.5], [-420, 560, 8.5], [1500, -200, 8], [-700, 100, 9]];

function drawTree3D(x, z, h, color, i) {
  const s = h * MT;
  drawShadow(x + 10, z + 6, s * 0.28, s * 0.2);
  const bark = i % 2 ? '#6a4228' : '#7a5034';
  drawMesh('cyl', M(x, 0, z, s * 0.04, s * 0.5, s * 0.04), bark);
  drawMesh('cyl', M(x + s * 0.02, s * 0.32, z, s * 0.022, s * 0.22, s * 0.022, 0, 0, -0.6), bark);
  drawMesh('cyl', M(x - s * 0.02, s * 0.36, z, s * 0.02, s * 0.2, s * 0.02, 0, 0, 0.7), bark);
  // Layered leaf clusters: a darker inner mass, then lighter clumps around it.
  const dark = mixColor(color, '#1a2a10', 0.25), light = mixColor(color, '#ffffff', 0.12);
  drawMesh('sphere', M(x, s * 0.66, z, s * 0.26, s * 0.24, s * 0.26), dark);
  const clumps = [[-0.2, 0.58, 0.05, 0.16], [0.2, 0.6, -0.04, 0.17], [0, 0.82, 0, 0.18], [-0.12, 0.74, 0.16, 0.14], [0.14, 0.76, 0.14, 0.15], [0.02, 0.6, 0.2, 0.14], [-0.08, 0.9, -0.08, 0.12]];
  for (let k = 0; k < clumps.length; k++) {
    const c = clumps[k];
    drawMesh('sphere', M(x + c[0] * s, c[1] * s, z + c[2] * s, c[3] * s, c[3] * s * 0.9, c[3] * s), k % 2 ? light : color);
  }
}

function drawPine3D(x, z, h, color, snow) {
  const s = h * MT;
  drawMesh('cyl', M(x, 0, z, s * 0.03, s * 0.25, s * 0.03), '#5a3a22');
  for (let k = 0; k < 4; k++) {
    const w = s * (0.22 - k * 0.04);
    drawMesh('cone', M(x, s * (0.14 + k * 0.19), z, w, s * 0.34, w), k % 2 ? color : mixColor(color, '#0a1a10', 0.2));
    if (snow) drawMesh('cone', M(x, s * (0.3 + k * 0.19), z, w * 0.5, s * 0.17, w * 0.5), '#ffffff');
  }
}

function drawTrees3D(S) {
  const c = seasonOf(S).tree;
  for (let i = 0; i < FARM_TREES.length; i++) drawTree3D(FARM_TREES[i][0], FARM_TREES[i][1], FARM_TREES[i][2], c, i);
  const pine = winterNow(S) ? '#5a7a6a' : '#2f6a42';
  for (let i = 0; i < 26; i++) {
    const x = -1500 + i * 170 + (i % 3) * 40, z = -1000 - (i % 4) * 90;
    drawPine3D(x, z, 9 + (i % 5) * 1.3, pine, winterNow(S));
  }
  for (const t of [[-560, 300, 10], [1560, 400, 10], [1700, 0, 11]]) drawPine3D(t[0], t[1], t[2], pine, winterNow(S));
}

// A stream down the right side of the farm under a plank bridge 1.8 m wide.
function drawStream3D(S) {
  const winter = winterNow(S);
  const water = winter ? '#cfe6f6' : mixColor('#3a98d0', skyTint(), 0.3);
  const pts = [[1150, -900], [1130, -300], [1160, 0], [1130, 292], [1150, 520], [1110, 760], [1140, 1100]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    drawMesh('box', M(mx, 0, mz, 110, 1.6, len + 40, ry), '#b8a47a');
    drawMesh('box', M(mx, 0.4, mz, 88, 1.8, len + 40, ry), water, 1, 0.2);
  }
  for (let i = 0; i < 18; i++) {
    const p = pts[1 + i % 5];
    drawMesh('ball', M(p[0] + (i % 2 ? 52 : -52), 2, p[1] + i * 14 - 100, 10, 6, 9), '#9a9aa0');
  }
  // Moving glints on the water.
  for (let i = 0; i < 10; i++) {
    const z = ((S.time * 60 + i * 190) % 1700) - 500;
    drawMesh('box', M(1140 + Math.sin(z * 0.01) * 14, 2.4, z, 14, 0.3, 3), '#e8f6ff', 0.7, 0.8);
  }
  const bz = 292, bx = 1135;
  drawMesh('box', M(bx, 6, bz, 150, 8, 115), '#a86a3a');
  for (let k = -3; k <= 3; k++) drawMesh('box', M(bx + k * 21, 14, bz, 3, 0.8, 115), '#7a4a26');
  for (const side of [-1, 1]) {
    for (const k of [-70, -23, 23, 70]) drawMesh('box', M(bx + k, 14, bz + side * 55, 6, 64, 6), '#7a4a26');
    drawMesh('box', M(bx, 74, bz + side * 55, 152, 6, 6), '#8a5530');
    drawMesh('box', M(bx, 46, bz + side * 55, 150, 4, 4), '#8a5530');
  }
}

// Festival string lights on 2.6 m poles in front of the buildings, glowing warm.
function drawStringLights3D(S) {
  const poles = [[160, 266], [470, 266], [640, 266], [800, 266]];
  const bulbs = ['#ffd23a', '#ff6a5a', '#7ad8ff', '#9aff7a', '#ffb0e0'];
  const on = WORLD_MOOD.night > 0.15 || WORLD_MOOD.storm || S.clock > 1020;
  for (const p of poles) drawMesh('cyl', M(p[0], 0, p[1], 3.5, 166, 3.5), '#6a4024');
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    const n = Math.round((b[0] - a[0]) / 22);
    const sag = function (t) { return 160 - Math.sin(t * Math.PI) * 30; };
    for (let k = 1; k < n; k++) {
      const t = k / n;
      drawMesh('ball', M(a[0] + (b[0] - a[0]) * t, sag(t) - 5, a[1], 3.6, 4.6, 3.6), bulbs[(i * 8 + k) % bulbs.length], 1, on ? 1 : 0.4);
    }
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n;
      const x0 = a[0] + (b[0] - a[0]) * t0, x1 = a[0] + (b[0] - a[0]) * t1;
      const y0 = sag(t0), y1 = sag(t1);
      drawMesh('box', M((x0 + x1) / 2, (y0 + y1) / 2, a[1], x1 - x0 + 1, 0.8, 0.8, 0, 0, Math.atan2(y1 - y0, x1 - x0)), '#3a2a1a');
    }
  }
}

function drawFlowerBeds3D(S) {
  if (winterNow(S)) return;
  const petals = ['#ff6a8a', '#ffd23a', '#ffffff', '#c07aff'];
  drawMesh('box', M(250, 0, 278, 190, 6, 10), '#8a5a3a');
  for (let i = 0; i < 18; i++) {
    const x = 160 + i * 10.5, z = 277 + (i % 2) * 3;
    drawMesh('cyl6', M(x, 4, z, 1, 14, 1), '#3a8a2a');
    drawMesh('ball', M(x, 19, z, 3.6, 3, 3.6), petals[i % petals.length], 1, 0.3);
  }
}

// Cottage: 5.3 x 6 m, walls 3 m, roof ridge 6 m, door 2.1 m, windows 1.2 m tall, a dormer,
// a chimney with smoke, a porch roof and a washing line that flaps in the wind.
function drawHouse3D(S) {
  const x0 = 150, x1 = 486, front = 272, depth = 384;
  const cx = (x0 + x1) / 2, cz = front - depth / 2, w = x1 - x0;
  const winter = winterNow(S);
  drawShadow(cx + 20, cz + 30, w * 0.6, depth * 0.55);
  drawMesh('box', M(cx, 0, cz, w + 8, 16, depth + 8), '#9a948a');
  drawMesh('box', M(cx, 0, cz, w, 192, depth), '#f3e6cc');
  for (const bx of [x0 + 4, x1 - 4]) drawMesh('box', M(bx, 0, front, 10, 192, 6), '#8a5230');
  drawMesh('box', M(cx, 186, front + 1, w + 4, 8, 6), '#8a5230');
  const roof = winter ? '#f4f8ff' : '#b8602a';
  drawMesh('prism', M(cx, 192, cz, w + 44, 192, depth + 44), roof);
  // Dormer window in the roof front.
  drawMesh('box', M(cx - 60, 222, front - 80, 84, 84, 60), '#f3e6cc');
  drawMesh('prism', M(cx - 60, 304, front - 80, 100, 44, 72, Math.PI / 2), roof);
  drawWindow3D(cx - 60, 258, front - 49, 44, 44);
  // Door 2.1 m with a porch roof on two posts.
  drawMesh('box', M(HOUSE.door.x, 16, front + 1, 70, 134, 4), '#6a3420');
  drawMesh('box', M(HOUSE.door.x, 16 + 134, front + 2, 78, 6, 4), '#4a2414');
  drawMesh('ball', M(HOUSE.door.x + 24, 80, front + 5, 3, 3, 3), '#ffc93a', 1, 0.8);
  drawMesh('box', M(HOUSE.door.x, 168, front + 28, 116, 5, 64, 0, 0.25, 0), roof);
  for (const s of [-1, 1]) drawMesh('cyl', M(HOUSE.door.x + s * 52, 0, front + 54, 3, 172, 3), '#8a5230');
  for (const wx of [196, 268, 446]) drawWindow3D(wx, 98, front + 1, 52, 74);
  drawWindow3D(x1 + 1, 98, cz + 60, 60, 70, Math.PI / 2);
  // Chimney and smoke.
  const chx = 210, chz = cz - 30;
  drawMesh('box', M(chx, 250, chz, 40, 210, 40), '#8a4a32');
  drawMesh('box', M(chx, 458, chz, 46, 8, 46), '#6a3424');
  for (let i = 0; i < 5; i++) {
    const k = (S.time * 0.25 + i / 5) % 1;
    const r = 14 + k * 30;
    const lean = WORLD_MOOD.storm ? 160 : 50;
    drawMesh('ball', M(chx + k * lean, 470 + k * 200, chz, r, r, r), WORLD_MOOD.storm ? '#9aa0aa' : '#f4f4f4', 0.75 - k * 0.65, 0.5);
  }
  // Washing line on the lawn beside the cottage.
  for (const px of [20, 128]) drawMesh('cyl', M(px, 0, 240, 2.5, 118, 2.5), '#8a5230');
  drawMesh('box', M(74, 114, 240, 108, 0.8, 0.8), '#e8e0d0');
  const cloth = ['#ffffff', '#ff8a6a', '#7ab8ff', '#ffd23a'];
  const gust = WORLD_MOOD.storm ? 0.9 : 0.25;
  for (let i = 0; i < 4; i++) {
    const sw = Math.sin(S.time * 3 + i) * gust;
    drawMesh('box', M(34 + i * 26, 86, 240, 20, 28, 1.5, 0, sw, 0), cloth[i]);
  }
}

// Coop: 2.1 x 3 m, ridge 2.8 m, a hen door with a ramp and a 1 m picket fence round the yard.
function drawCoop3D(S) {
  const x0 = 490, x1 = 622, front = 272, depth = 192;
  const cx = (x0 + x1) / 2, cz = front - depth / 2, w = x1 - x0;
  drawShadow(cx + 12, cz + 20, w * 0.6, depth * 0.55);
  drawMesh('box', M(cx, 0, cz, w, 112, depth), '#c0803f');
  for (let x = -w / 2 + 8; x <= w / 2 - 8; x += 15) drawMesh('box', M(cx + x, 0, front + 0.5, 3, 112, 2), '#8a5028');
  drawMesh('prism', M(cx, 112, cz, w + 26, 67, depth + 20), winterNow(S) ? '#f4f8ff' : '#2f8f8a');
  drawMesh('box', M(COOP.door.x - 30, 0, front + 1, 54, 96, 3), '#5a2a18');
  drawMesh('box', M(COOP.door.x + 34, 6, front + 1, 26, 26, 3), '#2a140c');
  drawMesh('box', M(COOP.door.x + 34, 0, front + 18, 22, 3, 40, 0, -0.35, 0), '#a86a3a');
  drawWindow3D(cx + 30, 64, front + 1, 30, 26);
  for (let x = HEN_YARD.x; x <= HEN_YARD.x + HEN_YARD.w; x += 12) drawMesh('box', M(x, 0, 304, 5, 60, 3), '#f4e2c0');
  for (const h of [18, 46]) drawMesh('box', M(HEN_YARD.x + HEN_YARD.w / 2, h, 303, HEN_YARD.w, 5, 3), '#f0d4a0');
}

// Barn: 5.3 m across the front and 8 m deep, walls 4 m, ridge 8 m, double doors 3.4 m.
function drawBarn3D(S) {
  const x0 = 735, x1 = 1075, front = 272, depth = 520;
  const cx = (x0 + x1) / 2, cz = front - depth / 2, w = x1 - x0;
  const winter = winterNow(S);
  drawShadow(cx + 24, cz + 40, w * 0.62, depth * 0.55);
  drawMesh('box', M(cx, 0, cz, w + 8, 14, depth + 8), '#8a847a');
  drawMesh('box', M(cx, 0, cz, w, 256, depth), '#b83a2e');
  for (let x = x0 + 14; x < x1; x += 22) drawMesh('box', M(x, 14, front + 0.5, 2, 242, 1.5), '#9a2e24');
  for (const bx of [x0 + 5, x1 - 5]) drawMesh('box', M(bx, 0, front + 1, 10, 256, 6), '#fff6e0');
  drawMesh('box', M(cx, 250, front + 1, w + 6, 8, 6), '#fff6e0');
  drawMesh('prism', M(cx, 256, cz, depth, 256, w, Math.PI / 2), '#b83a2e');
  drawMesh('prism', M(cx, 252, cz, depth + 30, 270, w + 40, Math.PI / 2), winter ? '#f4f8ff' : '#3a6a7a');
  // Big double doors with white cross braces.
  const dw = 150, dh = 218;
  drawMesh('box', M(cx, 14, front + 2, dw, dh, 3), '#a8302a');
  drawMesh('box', M(cx, 14 + dh, front + 3, dw + 10, 7, 3), '#fff6e0');
  for (const bx of [-dw / 2, 0, dw / 2]) drawMesh('box', M(cx + bx, 14, front + 3, 6, dh, 3), '#fff6e0');
  for (const s of [-1, 1]) {
    drawMesh('box', M(cx + s * dw / 4, 14 + dh / 2, front + 4, Math.hypot(dw / 2, dh) - 6, 5, 2, 0, 0, s * Math.atan2(dh, dw / 2)), '#fff6e0');
  }
  // Hay loft door, a window either side, and a lamp over the loft.
  drawMesh('box', M(cx, 300, front + 2, 70, 70, 3), '#3a1a14');
  drawMesh('box', M(cx, 296, front + 3, 80, 5, 3), '#fff6e0');
  for (const s of [-1, 1]) drawWindow3D(cx + s * 120, 120, front + 2, 34, 40);
  drawMesh('ball', M(cx, 410, front + 6, 9, 9, 3), '#ffcf6a', 1, windowLight() ? 1 : 0.5);
  drawMesh('cyl', M(cx, 500, cz + 40, 2, 70, 2), '#2a1a10');
  drawMesh('box', M(cx, 560, cz + 40, 50, 3, 3, Math.sin(S.time * 0.3) * 0.6), '#2a1a10');
  drawMesh('ball', M(cx + 6, 578, cz + 40, 14, 9, 4), '#2a1a10');
}

// Windmill: an 11 m tower behind the coop, four 5 m sails turning slowly.
function drawWindmill3D(S) {
  const x = 640, z = -250;
  drawShadow(x + 20, z + 20, 110, 90);
  drawMesh('frustum', M(x, 0, z, 78, 640, 78), '#f3e6cc');
  for (let k = 1; k < 4; k++) drawMesh('cyl', M(x, k * 160, z, 78 - k * 9, 6, 78 - k * 9), '#d8c8a8');
  drawMesh('cone', M(x, 640, z, 62, 110, 62), '#2f8f8a');
  drawMesh('box', M(x, 0, z + 74, 50, 110, 10), '#6a3420');
  drawWindow3D(x, 360, z + 64, 30, 40);
  const a = S.time * (WORLD_MOOD.storm ? 1.4 : 0.35);
  const hub = [x, 640, z + 78];
  drawMesh('ball', M(hub[0], hub[1], hub[2], 16, 16, 16), '#6a3420');
  for (let i = 0; i < 4; i++) {
    const ang = a + i * Math.PI / 2;
    // A box rotated about Z grows along its rotated Y axis from the hub outward.
    drawMesh('box', M(hub[0], hub[1], hub[2] + 4, 6, 320, 4, 0, 0, ang), '#7a4a2a');
    const ox = -Math.sin(ang) * 0, oy = 0;
    drawMesh('box', M(hub[0] + Math.cos(ang) * 26 + ox, hub[1] + Math.sin(ang) * 26 + oy, hub[2] + 6, 46, 300, 2, 0, 0, ang), '#fff6e0', 1, 0.1);
  }
}

// Shipping bin: 1.2 x 0.8 x 0.9 m with a slanted lid.
function drawShipBin3D(S) {
  const cx = SHIP_BIN.x + SHIP_BIN.w / 2, cz = SHIP_BIN.y + SHIP_BIN.h / 2;
  drawShadow(cx + 6, cz + 6, 48, 34);
  drawMesh('box', M(cx, 0, cz, 77, 54, 51), '#9a5a2a');
  for (const k of [-24, 0, 24]) drawMesh('box', M(cx + k, 4, cz + 26, 4, 46, 1.5), '#6a3a1a');
  drawMesh('box', M(cx, 54, cz - 2, 82, 6, 56, 0, -0.14, 0), '#d08a44');
  if (binValue(S) > 0) {
    drawMesh('ball', M(cx - 14, 60, cz + 4, 8, 8, 8), '#ff4f6a');
    drawMesh('ball', M(cx + 8, 62, cz, 9, 8, 9), '#ffd23a');
  }
}

// Market stall: 2.2 m counter, awning 2.4 m high, crates of produce and two cart wheels.
function drawCart3D(S) {
  const cx = CART.x + CART.w / 2 + 6, cz = CART.y + CART.h / 2;
  drawShadow(cx + 8, cz + 10, 80, 56);
  drawMesh('box', M(cx, 20, cz, 140, 38, 80), '#9a5a2a');
  for (const wx of [cx - 50, cx + 50]) {
    drawMesh('cyl', M(wx, 24, cz + 42, 24, 6, 24, 0, Math.PI / 2, 0), '#5a3020');
    drawMesh('cyl', M(wx, 24, cz + 45, 6, 6, 6, 0, Math.PI / 2, 0), '#c49a5a');
  }
  for (const px of [cx - 66, cx + 66]) for (const pz of [cz - 36, cz + 36]) drawMesh('box', M(px, 20, pz, 5, 134, 5), '#6a3a1a');
  for (let i = 0; i < 7; i++) drawMesh('box', M(cx - 60 + i * 20, 150, cz + 4, 20, 6, 96, 0, 0.22, 0), i % 2 ? '#fff3dc' : '#ff6a2b');
  const fruits = ['#ff5a2a', '#ffd35a', '#8a5cff', '#e8202a', '#a8e05a', '#ff8a1a'];
  for (let i = 0; i < 6; i++) {
    const fx = cx - 50 + i * 20;
    drawMesh('box', M(fx, 58, cz + 14, 18, 8, 26), '#c08a50');
    for (let k = 0; k < 3; k++) drawMesh('ball', M(fx - 4 + k * 4, 66 + (k % 2) * 3, cz + 10 + k * 4, 5, 5, 5), fruits[i]);
  }
}

// Pond: water that mirrors the sky, lily pads, rings that spread (many more in the rain).
function drawPond3D(S) {
  const cx = POND.x + POND.w / 2, cz = POND.y + POND.h / 2;
  const winter = winterNow(S);
  drawMesh('cyl', M(cx, 0, cz, POND.w / 2 + 10, 3, POND.h / 2 + 10), '#a89a7a');
  drawMesh('cyl', M(cx, 0, cz, POND.w / 2, 3.6, POND.h / 2), winter ? '#d8f0ff' : mixColor('#2f88c0', skyTint(), 0.4), 1, 0.3);
  drawMesh('cyl', M(cx - 12, 3.7, cz - 20, POND.w / 4, 0.2, POND.h / 5), '#ffffff', 0.18, 0.8);
  if (winter) return;
  for (const l of [[16, 30, 10], [-18, -26, 8], [6, -50, 7], [-20, 40, 9]]) drawMesh('cyl', M(cx + l[0], 3.9, cz + l[1], l[2], 0.6, l[2] * 0.9), '#5fa84a');
  drawMesh('ball', M(cx - 18, 6, cz - 26, 4, 3, 4), '#ff8fc0', 1, 0.3);
  const n = WORLD_MOOD.storm ? 12 : 3;
  for (let i = 0; i < n; i++) {
    const k = (S.time * (WORLD_MOOD.storm ? 1.2 : 0.4) + i / n) % 1;
    const rx = cx + Math.sin(i * 7.3) * 30, rz = cz + Math.cos(i * 4.1) * 50;
    drawMesh('cyl', M(rx, 4 + i * 0.01, rz, 3 + k * 16, 0.2, 3 + k * 16), '#e8f4ff', 0.45 * (1 - k), 0.6);
  }
}

// The pasture is drawn wider than its 2D footprint (to the right, outside the walkable area),
// so cows at real size (1.4 m at the shoulder) fit inside the 1.1 m fence.
const PASTURE_VIS = { x0: 876, x1: 1096, z0: 446, z1: 646 };
const COW_DX = 64;

function drawPasture3D(S) {
  const p = PASTURE_VIS;
  drawMesh('box', M((p.x0 + p.x1) / 2, 0, (p.z0 + p.z1) / 2, p.x1 - p.x0, 0.8, p.z1 - p.z0), winterNow(S) ? '#eef2f8' : '#8ac85a');
  const wood = '#e8cc98';
  const post = function (x, z) { drawMesh('box', M(x, 0, z, 6, 70, 6), wood); };
  for (let z = p.z0; z <= p.z1; z += 40) { post(p.x0, z); post(p.x1, z); }
  for (let x = p.x0; x <= p.x1; x += 44) { post(x, p.z0); post(x, p.z1); }
  for (const h of [30, 60]) {
    for (const x of [p.x0, p.x1]) drawMesh('box', M(x, h, (p.z0 + p.z1) / 2, 3, 5, p.z1 - p.z0), wood);
    for (const z of [p.z0, p.z1]) drawMesh('box', M((p.x0 + p.x1) / 2, h, z, p.x1 - p.x0, 5, 3), wood);
  }
  drawMesh('box', M(p.x0 + 30, 0, p.z1 - 30, 40, 14, 22), '#8a6a4a');
  drawMesh('box', M(p.x0 + 30, 14, p.z1 - 30, 36, 2, 18), '#4a8ad0', 0.9, 0.2);
  for (let i = 0; i < S.cows; i++) {
    const c = cowSpot(i, S.time);
    drawCow3D(c.x + COW_DX, c.y, c.face, S.time + i * 2.3);
  }
}

// Cows at real size: 1.4 m to the shoulder, about 2.2 m long. Every so often a cow lowers
// her head to graze.
function drawCow3D(x, z, face, t) {
  drawShadow(x, z + 4, 76, 34);
  const body = M(x, 0, z, 1, 1, 1, face > 0 ? Math.PI / 2 : -Math.PI / 2);
  const part = function (mesh, m, color) { drawMesh(mesh, m4mul(body, m), color); };
  const white = '#fbf4e8', patch = '#7a4a2a';
  for (const l of [[-14, -44], [14, -44], [-14, 42], [14, 42]]) {
    part('cyl', M(l[0], 0, l[1], 6, 56, 6), white);
    part('cyl', M(l[0], 0, l[1], 6.4, 8, 6.4), '#3a2a1a');
  }
  part('sphere', M(0, 72, 0, 26, 24, 62), white);
  for (const s of [[16, 80, 14, 12, 14, 20], [-18, 68, -20, 10, 12, 18], [6, 90, -32, 14, 8, 14]]) part('sphere', M(s[0], s[1], s[2], s[3], s[4], s[5]), patch);
  part('sphere', M(0, 52, -40, 12, 10, 10), '#f2c0b8');
  const graze = Math.max(0, Math.sin(t * 0.5));
  const hy = 86 - graze * 50, hz = 68 + graze * 10;
  part('cyl', M(0, 74, 54, 12, 22, 12, 0, 0.9 + graze * 0.9, 0), white);
  part('sphere', M(0, hy, hz, 14, 15, 20), white);
  part('sphere', M(0, hy - 6, hz + 18, 11, 9, 9), '#f2b0a8');
  for (const s of [-1, 1]) {
    part('cone', M(s * 10, hy + 12, hz - 4, 2.6, 12, 2.6, 0, -0.3, s * 0.5), '#fff3dc');
    part('sphere', M(s * 15, hy + 6, hz - 6, 7, 3, 4), white);
    part('ball', M(s * 9, hy + 4, hz + 12, 2.2, 2.2, 2.2), '#1a1008');
  }
  part('cyl', M(0, 82, -60, 1.6, -40, 1.6, 0, -0.3 + Math.sin(t * 2) * 0.2, 0), white);
}

// Hens at 0.4 m that peck at the ground now and then.
function drawHen3D(x, z, face, t) {
  drawShadow(x, z + 2, 12, 8);
  const body = M(x, 0, z, 1, 1, 1, face > 0 ? Math.PI / 2 : -Math.PI / 2);
  const part = function (mesh, m, color) { drawMesh(mesh, m4mul(body, m), color); };
  const peck = Math.max(0, Math.sin(t * 1.7));
  part('cyl', M(-3, 0, 0, 1, 8, 1), '#e8a020');
  part('cyl', M(3, 0, 0, 1, 8, 1), '#e8a020');
  part('sphere', M(0, 15, 0, 9, 8, 11), '#ff9a3a');
  part('ball', M(0, 19, -10, 5, 7, 4), '#c8501a');
  const hy = 26 - peck * 14, hz = 9 + peck * 4;
  part('sphere', M(0, hy, hz, 5, 5.5, 5), '#ff9a3a');
  part('ball', M(0, hy + 6, hz, 1.6, 3, 2.6), '#e8202a');
  part('cone', M(0, hy, hz + 4, 1.8, 5, 1.8, 0, Math.PI / 2, 0), '#ffc93a');
}

function drawHens3D(S) {
  for (let i = 0; i < S.hens; i++) {
    const h = henSpot(i, S.time);
    drawHen3D(h.x, h.y, h.face, S.time * 3 + i);
  }
}

// Langstroth hives on stands: stacked painted boxes, a lid, and an entrance slot with bees.
const HIVE_SPOTS = [[350, 420], [350, 470], [350, 520], [350, 570]];

function hiveSpot(i) { return HIVE_SPOTS[i % HIVE_SPOTS.length]; }

function drawBeehives3D(S) {
  const boxes = ['#fff6e0', PAL.honey, '#9ad0c8'];
  for (let i = 0; i < S.hives; i++) {
    const h = hiveSpot(i), x = h[0], z = h[1];
    drawShadow(x + 3, z + 3, 20, 16);
    for (const lx of [-11, 11]) for (const lz of [-9, 9]) drawMesh('box', M(x + lx, 0, z + lz, 3, 22, 3), '#6a4024');
    drawMesh('box', M(x, 22, z, 32, 3, 28), '#8a5a30');
    drawMesh('box', M(x, 25, z, 30, 15, 26), boxes[i % 3]);
    drawMesh('box', M(x, 40.5, z, 30, 15, 26), boxes[(i + 1) % 3]);
    drawMesh('box', M(x, 40, z + 13.2, 30, 1, 1), '#c8b898');
    drawMesh('box', M(x, 55.5, z, 34, 4, 30), '#c8c0b0');
    drawMesh('box', M(x, 26, z + 13.4, 14, 2.4, 1), '#1e140c');
    drawMesh('box', M(x, 22, z + 18, 18, 1.5, 10), '#8a5a30');
    for (let b = 0; b < 4; b++) {
      const a = S.time * (2.4 + b * 0.5) + i * 2 + b * 1.6;
      drawBee3D(x + Math.cos(a) * 16, 30 + Math.sin(a * 1.7) * 7, z + 20 + Math.sin(a) * 10, 0.9, S.time + b);
    }
  }
}

// A honeybee: fuzzy gold body with dark bands, dark head, two glassy wings beating fast.
// Scale 1 is a stylised 6 cm bee, a little larger than life so it still reads.
function drawBee3D(x, y, z, s, t) {
  s = s || 1;
  const flap = Math.sin((t || 0) * 60 + x * 0.3) * 0.7;
  drawMesh('ball', M(x, y, z, 3 * s, 2.3 * s, 2.3 * s), '#ffc81a', 1, 0.4);
  drawMesh('box', M(x - 0.9 * s, y - 2.3 * s, z, 0.8 * s, 4.6 * s, 4.7 * s), '#1e140c');
  drawMesh('box', M(x + 0.8 * s, y - 2.3 * s, z, 0.8 * s, 4.6 * s, 4.7 * s), '#1e140c');
  drawMesh('ball', M(x + 3.1 * s, y + 0.3 * s, z, 1.6 * s, 1.6 * s, 1.6 * s), '#1e140c');
  for (const side of [-1, 1]) {
    drawMesh('ball', M(x - 0.4 * s, y + 2.4 * s, z + side * 2.1 * s, 2.2 * s, 0.5 * s, 1.5 * s, 0, side * (0.4 + flap), 0), '#eef8ff', 0.6, 0.8);
  }
}

// Bees fly in small swarms from the hives out to flowering crops and back, each swarm leaving
// a thin glowing ribbon of pollen behind it.
function flowerTargets(S) {
  const out = [];
  for (let r = 0; r < S.unlockedRows; r++) for (let c = 0; c < FIELD_COLS; c++) {
    const p = plotAt(S, c, r);
    if (p.plant && !p.plant.dead && growthStage(p.plant) >= 2 && growthStage(p.plant) <= 3) out.push([c, r]);
  }
  return out;
}

function swarmPoint(S, i, t, target) {
  const h = hiveSpot(i % Math.max(1, S.hives));
  const tx = FIELD_X + target[0] * TILE + TILE / 2, tz = FIELD_Y + target[1] * TILE + TILE / 2;
  const ph = (t * 0.16 + i * 0.37) % 1;
  // 0 to 0.5 flies out to the flowers, 0.5 to 1 flies home.
  const u = ph < 0.5 ? ph * 2 : 2 - ph * 2;
  const e = u * u * (3 - 2 * u);
  const x = h[0] + (tx - h[0]) * e + Math.sin(u * Math.PI) * 40 * (i % 2 ? 1 : -1);
  const z = h[1] - 8 + (tz - h[1] + 8) * e;
  return [x, 40 + Math.sin(u * Math.PI) * 90, z];
}

// When Juno opens a bee jar a swarm pours out of it toward the nearest flowers.
function drawJarSwarm3D(S) {
  const p = S.player;
  if (TOOLS[S.tool].id !== 'bees' || !p.pour) return;
  const targets = flowerTargets(S).concat(beePlots(S));
  targets.sort(function (a, b) { return plotDist(p, a) - plotDist(p, b); });
  for (let i = 0; i < Math.min(3, targets.length); i++) {
    const t = targets[i];
    const tx = FIELD_X + t[0] * TILE + TILE / 2, tz = FIELD_Y + t[1] * TILE + TILE / 2;
    const at = function (u) {
      const e = u * u * (3 - 2 * u);
      return [p.x + 12 + (tx - p.x - 12) * e + Math.sin(u * Math.PI) * 20 * (i - 1), 70 + Math.sin(u * Math.PI) * 40 - e * 30, p.y + 14 + (tz - p.y - 14) * e];
    };
    const u = (S.time * 0.35 + i * 0.3) % 1;
    const q = at(u);
    for (let b = 0; b < 4 + i; b++) {
      const a = S.time * 6 + b * 1.7 + i;
      drawBee3D(q[0] + Math.cos(a) * (5 + b * 2), q[1] + Math.sin(a) * 4, q[2] + Math.sin(a) * (5 + b * 2), 1.2, S.time + b);
    }
    for (let k = 1; k <= 16; k++) {
      const w = u - k * 0.03;
      if (w < 0) break;
      const r = at(w), s = 2.6 - k * 0.12;
      drawMesh('ball', M(r[0], r[1], r[2], s, s, s), k % 3 ? '#ffe680' : '#fff6c0', 1, 1);
    }
  }
}

function beePlots(S) {
  const out = [];
  for (let r = 0; r < S.unlockedRows; r++) for (let c = 0; c < FIELD_COLS; c++) if (plotAt(S, c, r).bee) out.push([c, r]);
  return out;
}

function plotDist(p, t) { return Math.hypot(FIELD_X + t[0] * TILE + TILE / 2 - p.x, FIELD_Y + t[1] * TILE + TILE / 2 - p.y); }

function drawBeeTrail3D(S) {
  drawJarSwarm3D(S);
  if (S.hives < 1) return;
  const targets = flowerTargets(S);
  if (!targets.length) return;
  const n = Math.min(targets.length, 2 + S.hives * 2);
  for (let i = 0; i < n; i++) {
    const target = targets[(i * 5 + 3) % targets.length];
    const p = swarmPoint(S, i, S.time, target);
    const size = 3 + (i % 4);
    for (let b = 0; b < size; b++) {
      const a = S.time * 5 + b * 2.1 + i;
      drawBee3D(p[0] + Math.cos(a) * (6 + b * 2), p[1] + Math.sin(a * 1.3) * 5, p[2] + Math.sin(a) * (6 + b * 2), 1, S.time + b);
    }
    for (let k = 1; k <= 14; k++) {
      const q = swarmPoint(S, i, S.time - k * 0.09, target);
      const r = 2.4 - k * 0.12;
      drawMesh('ball', M(q[0], q[1], q[2], r, r, r), k % 3 ? '#ffe680' : '#fff6c0', 1, 1);
    }
  }
}

// Water shares the sky's horizon colour, a cheap reflection.
function skyTint() { return WORLD_MOOD.skyLow || '#c8e0f0'; }

function drawFarmstead3D(S) {
  drawTerrain3D(S);
  drawNature3D(S);
  drawTrees3D(S);
  drawStream3D(S);
  drawWindmill3D(S);
  drawHouse3D(S);
  drawCoop3D(S);
  drawHens3D(S);
  drawShipBin3D(S);
  drawBarn3D(S);
  drawStringLights3D(S);
  drawFlowerBeds3D(S);
  drawPond3D(S);
  drawPasture3D(S);
  drawCart3D(S);
  drawBeehives3D(S);
  drawLife3D(S);
}
