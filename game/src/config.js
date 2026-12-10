// Ashfall Acres - shared constants: screen size, layout boxes, palette, seasons and tools.
// Every layout box is measured in canvas pixels on the fixed 1280x800 canvas.

const SCREEN_W = 1280;
const SCREEN_H = 800;

const TILE = 80;
const FIELD_COLS = 7;
const FIELD_ROWS = 5;
const FIELD_START_ROWS = 4;
const FIELD_X = 360;
const FIELD_Y = 232;

const DAYS_PER_SEASON = 7;
const SEASON_COUNT = 4;
const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
const DAY_START_MIN = 6 * 60;
const DAY_END_MIN = 22 * 60;
const MINUTES_PER_SECOND = 10;
const MAX_ENERGY = 100;
const START_COINS = 120;
const ASH_YIELD_MULT = 2;
const SURGE_MULT = 3;
const MAX_HENS = 4;
const EXPAND_COST = 450;
const CAN_UPGRADE_COST = 300;
const HEN_COST = 140;
const ASH_SACK_COST = 15;
const EGG_PRICE = 18;
const NOON_MIN = 12 * 60;

// Layout: left column, centre field, right column, each block 16px or more apart.
const LAYOUT = {
  dayPanel: { x: 16, y: 16, w: 256, h: 112 },
  coinPanel: { x: 16, y: 144, w: 256, h: 120 },
  seedPanel: { x: 16, y: 280, w: 256, h: 244 },
  harvestPanel: { x: 16, y: 540, w: 256, h: 244 },
  eventPanel: { x: 1008, y: 144, w: 256, h: 104 },
  marketButton: { x: 1008, y: 264, w: 120, h: 60 },
  sleepButton: { x: 1144, y: 264, w: 120, h: 60 },
  coopPanel: { x: 1008, y: 340, w: 256, h: 120 },
  keysPanel: { x: 1008, y: 476, w: 256, h: 308 },
  toolbar: { x: 396, y: 680, slot: 88, gap: 12 },
  toast: { y: 176, h: 40 },
};

// Warm dusk palette: plum sky, ember orange, ochre ground, umber soil, jade only on leaves.
const PAL = {
  ink: '#1b0f18',
  panel: 'rgba(38, 20, 34, 0.92)',
  panelEdge: '#ffcf5a',
  panelEdgeDim: '#a8743a',
  text: '#fff3dc',
  textDim: '#f0c9a0',
  gold: '#ffcf5a',
  coin: '#ffb627',
  ember: '#ff6a2b',
  lava: '#ff3d1f',
  ash: '#8d8590',
  ashLight: '#c9c1c9',
  soilDry: '#7a3a24',
  soilWet: '#4a2018',
  soilRow: '#5c2a1b',
  ground: '#d99a52',
  groundDark: '#b8763a',
  rock: '#5b4049',
  water: '#4fc3e8',
  leaf: '#7ccf4a',
  leafDark: '#3f8f3a',
  energy: '#5be07a',
  energyLow: '#ff5a4a',
  good: '#8dff8a',
  bad: '#ff7a6a',
  frost: '#d8f2ff',
};

const SEASONS = [
  { id: 'bloom', name: 'BLOOM', color: '#ff8fc0', sky: ['#4a2547', '#c75b7a', '#ffb27a'], ground: '#dfa25e', tree: '#ff9ccc', note: 'Blossom rains: seeds sprout fast' },
  { id: 'blaze', name: 'BLAZE', color: '#ffc83a', sky: ['#5a1f2c', '#e0663e', '#ffd27a'], ground: '#e6ad5a', tree: '#f7c948', note: 'Heat waves dry the soil' },
  { id: 'ember', name: 'EMBER', color: '#ff7a3a', sky: ['#3a1730', '#b8442e', '#f59a4a'], ground: '#c98448', tree: '#ff6a2b', note: 'The mountain wakes: big eruptions' },
  { id: 'frost', name: 'FROST', color: '#9fe3ff', sky: ['#1f1d3f', '#5a5a9a', '#c9b8d8'], ground: '#cfc3c9', tree: '#e8f6ff', note: 'Only cold crops grow' },
];

const TOOLS = [
  { id: 'hoe', name: 'HOE', key: '1', energy: 4 },
  { id: 'can', name: 'WATER', key: '2', energy: 2 },
  { id: 'seed', name: 'SEED', key: '3', energy: 1 },
  { id: 'sickle', name: 'SICKLE', key: '4', energy: 1 },
  { id: 'ash', name: 'ASH', key: '5', energy: 3 },
];

const FONT = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';
