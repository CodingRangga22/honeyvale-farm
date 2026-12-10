// The farmstead: where the house, coop, shipping bin, barn, merchant cart, pond and pasture
// stand, what blocks the farmer's feet, and which place the farmer can talk to or use.

const HOUSE = { x: 290, y: 120, w: 176, h: 150, door: { x: 382, y: 290 } };
const COOP = { x: 490, y: 148, w: 128, h: 118, door: { x: 556, y: 286 } };
const SHIP_BIN = { x: 652, y: 222, w: 64, h: 46 };
const BARN = { x: 810, y: 112, w: 188, h: 160, door: { x: 904, y: 292 } };
const CART = { x: 882, y: 336, w: 112, h: 92 };
const POND = { x: 292, y: 452, w: 108, h: 150 };
const PASTURE = { x: 880, y: 456, w: 118, h: 180 };
const HEN_YARD = { x: 478, y: 270, w: 150, h: 34 };
const WALK_BOUNDS = { x0: 300, y0: 290, x1: 990, y1: 668 };

// Rectangles the farmer's feet cannot enter: the lower walls of buildings and the props.
const BLOCKERS = [
  { x: HOUSE.x, y: HOUSE.y + 60, w: HOUSE.w, h: HOUSE.h - 60 },
  { x: COOP.x, y: COOP.y + 40, w: COOP.w, h: COOP.h - 40 },
  { x: BARN.x, y: BARN.y + 60, w: BARN.w, h: BARN.h - 60 },
  SHIP_BIN, CART, POND, PASTURE,
];

function feetBlocked(x, y) {
  if (x < WALK_BOUNDS.x0 || x > WALK_BOUNDS.x1 || y < WALK_BOUNDS.y0 || y > WALK_BOUNDS.y1) return true;
  for (const b of BLOCKERS) {
    if (x > b.x - 14 && x < b.x + b.w + 14 && y > b.y - 6 && y < b.y + b.h + 10) return true;
  }
  return false;
}

// Hens peck in the coop yard and cows graze in the pasture; their spots are a function of time,
// so a staged screenshot and live play place them the same way.
function henSpot(i, t) {
  const bx = HEN_YARD.x + 18 + ((i * 41) % (HEN_YARD.w - 36));
  return { x: bx + Math.sin(t * 0.6 + i * 1.7) * 14, y: HEN_YARD.y + 18 + Math.cos(t * 0.5 + i) * 6, face: Math.cos(t * 0.6 + i * 1.7) > 0 ? 1 : -1 };
}

function cowSpot(i, t) {
  const by = PASTURE.y + 50 + i * 82;
  return { x: PASTURE.x + 58 + Math.sin(t * 0.3 + i * 2.1) * 18, y: by + Math.cos(t * 0.25 + i) * 6, face: Math.cos(t * 0.3 + i * 2.1) > 0 ? 1 : -1 };
}

// The places SPACE (or a click) can use, each with the spot the farmer walks to.
function interactables(S) {
  const list = [
    { kind: 'bin', label: 'SHIP', x: SHIP_BIN.x + SHIP_BIN.w / 2, y: SHIP_BIN.y + SHIP_BIN.h + 22, box: SHIP_BIN },
    { kind: 'cart', label: 'MARKET', x: CART.x - 20, y: CART.y + CART.h / 2 + 20, box: CART },
    { kind: 'house', label: 'SLEEP', x: HOUSE.door.x, y: HOUSE.door.y, box: HOUSE },
  ];
  for (let i = 0; i < S.cows; i++) {
    const c = cowSpot(i, S.time);
    list.push({ kind: 'cow', index: i, label: 'MILK', x: PASTURE.x - 20, y: c.y + 14, box: { x: c.x - 40, y: c.y - 40, w: 80, h: 60 } });
  }
  return list;
}

function nearestInteractable(S, range) {
  const p = S.player;
  let best = null, bestD = range || 72;
  for (const it of interactables(S)) {
    const d = Math.hypot(it.x - p.x, it.y - p.y);
    if (d < bestD) { best = it; bestD = d; }
  }
  return best;
}

function interactableAt(S, x, y) {
  for (const it of interactables(S)) if (pointIn(it.box, x, y)) return it;
  return null;
}

function interact(S, it) {
  if (it.kind === 'bin') return shipAll(S);
  if (it.kind === 'cart') { openMarket(S); return true; }
  if (it.kind === 'house') { endDay(S, 'sleep'); return true; }
  if (it.kind === 'cow') return milkCow(S, it.index);
  return false;
}

function milkCow(S, i) {
  if (S.cowMilked[i]) { showToast(S, 'This cow was milked today', PAL.textDim); return false; }
  if (S.energy < MILK_ENERGY) { showToast(S, 'Too tired! Press Z to sleep', PAL.bad); playSound('deny'); return false; }
  S.cowMilked[i] = true;
  S.energy -= MILK_ENERGY;
  addCount(S.harvest, 'milk', 1);
  S.log.milk++;
  logYear(S, 'milk', 1);
  const c = cowSpot(i, S.time);
  S.particles.push({ x: c.x, y: c.y - 50, gx: c.x, gz: c.y, ix: c.x, iy: c.y - 100, vx: 0, vy: -40, life: 1.2, max: 1.2, color: '#ff8fb0', text: '+1 MILK' });
  playSound('harvest');
  return true;
}
