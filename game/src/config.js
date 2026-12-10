// Honeyvale Farm - shared constants: screen size, layout boxes, palette, seasons and tools.
// Every layout box is measured in canvas pixels on the fixed 1280x800 canvas.

const SCREEN_W = 1280;
const SCREEN_H = 800;

const TILE = 64;
const FIELD_COLS = 7;
const FIELD_ROWS = 5;
const FIELD_START_ROWS = 4;
const FIELD_X = 416;
const FIELD_Y = 316;
const CROP_SCALE = 0.95;
const WALK_SPEED = 230;

const DAYS_PER_SEASON = 7;
const SEASON_COUNT = 4;
const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
const DAY_START_MIN = 6 * 60;
const DAY_END_MIN = 22 * 60;
const MINUTES_PER_SECOND = 10;
const MAX_ENERGY = 100;
const START_COINS = 120;
const BEE_YIELD_MULT = 2;
const SURGE_MULT = 3;
const MAX_HENS = 4;
const EXPAND_COST = 450;
const CAN_UPGRADE_COST = 300;
const HEN_COST = 140;
const BEE_JAR_COST = 15;
const HIVE_COST = 160;
const MAX_HIVES = 3;
const EGG_PRICE = 18;
const MILK_PRICE = 45;
const COW_COST = 320;
const MAX_COWS = 2;
const MILK_ENERGY = 2;
const NOON_MIN = 12 * 60;

// Layout: a slim top bar, a small controls card on the left and a bottom bar, so the 3D farm
// fills the middle. Blocks are 16px apart; the top-right corner stays clear sky.
const LAYOUT = {
  dayPanel: { x: 16, y: 16, w: 300, h: 76 },
  coinPanel: { x: 332, y: 16, w: 236, h: 76 },
  eventPanel: { x: 584, y: 16, w: 300, h: 76 },
  keysPanel: { x: 16, y: 108, w: 184, h: 306 },
  helpChip: { x: 16, y: 108, w: 128, h: 40 },
  toolbar: { x: 16, y: 692, slot: 84, gap: 10 },
  seedPanel: { x: 502, y: 684, w: 300, h: 100 },
  harvestPanel: { x: 818, y: 684, w: 300, h: 100 },
  marketButton: { x: 1134, y: 684, w: 130, h: 46 },
  sleepButton: { x: 1134, y: 738, w: 130, h: 46 },
  toast: { y: 108, h: 40 },
};

// Bright countryside palette: clear blue sky, sunny meadow, red roofs, honey gold, rich soil.
// HUD panels are dark walnut wood with honey-gold edges so every label stays readable.
const PAL = {
  ink: '#2a1a10',
  panel: 'rgba(66, 38, 22, 0.93)',
  panelEdge: '#ffc93a',
  panelEdgeDim: '#b8844a',
  text: '#fff6e0',
  textDim: '#f3d4a8',
  gold: '#ffc93a',
  coin: '#ffb627',
  honey: '#ffb21e',
  bee: '#ffd23a',
  storm: '#7a8aa8',
  pollen: '#fff07a',
  soilDry: '#8a5230',
  soilWet: '#5a3018',
  soilRow: '#6e3c20',
  ground: '#8cc95a',
  groundDark: '#6aa844',
  rock: '#8a8a8a',
  water: '#4fc3e8',
  leaf: '#6fcf4a',
  leafDark: '#3f8f3a',
  energy: '#5be07a',
  energyLow: '#ff5a4a',
  good: '#8dff8a',
  bad: '#ff7a6a',
  frost: '#e8f6ff',
};

const SEASONS = [
  { id: 'spring', name: 'SPRING', color: '#ff9cc8', sky: ['#5ab4f0', '#8fd0f8', '#d8f0ff'], ground: '#8fd05e', tree: '#ffb0d4', note: 'Blossom rain waters the field' },
  { id: 'summer', name: 'SUMMER', color: '#ffd23a', sky: ['#3aa0f0', '#78c8fa', '#c8ecff'], ground: '#7cc44e', tree: '#4fae4a', note: 'Heat waves dry the soil' },
  { id: 'fall', name: 'FALL', color: '#ff8a3a', sky: ['#4a9ce0', '#8cc4ec', '#f0e0c0'], ground: '#c8b45a', tree: '#ff8a3a', note: 'Big bee swarms before winter' },
  { id: 'winter', name: 'WINTER', color: '#9fe3ff', sky: ['#7aa8d8', '#b0d0ec', '#eef6ff'], ground: '#e8eef6', tree: '#f4f8ff', note: 'Only cold crops grow' },
];

const TOOLS = [
  { id: 'hoe', name: 'HOE', key: '1', energy: 4 },
  { id: 'can', name: 'WATER', key: '2', energy: 2 },
  { id: 'seed', name: 'SEED', key: '3', energy: 1 },
  { id: 'sickle', name: 'SICKLE', key: '4', energy: 1 },
  { id: 'bees', name: 'BEES', key: '5', energy: 2 },
];

const FONT = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';
