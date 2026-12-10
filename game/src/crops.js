// The 12 crops of Ashfall Acres. Seasons: 0 Bloom, 1 Blaze, 2 Ember, 3 Frost.
// days = watered days to ripen; yield = items per harvest (doubled on ash soil).

const CROPS = [
  { id: 'radish', name: 'Ember Radish', short: 'RADISH', cost: 8, price: 15, days: 2, yield: 1, seasons: [0, 2], shape: 'root', fruit: '#ff4f6a', leaf: '#7ccf4a' },
  { id: 'rosebean', name: 'Rose Bean', short: 'BEAN', cost: 10, price: 12, days: 3, yield: 2, seasons: [0], shape: 'bush', fruit: '#ff7fb0', leaf: '#5fbf5a' },
  { id: 'wheat', name: 'Ash Wheat', short: 'WHEAT', cost: 6, price: 7, days: 3, yield: 2, seasons: [0, 1, 2], shape: 'stalk', fruit: '#ffd35a', leaf: '#a8c94a' },
  { id: 'glowberry', name: 'Glowberry', short: 'BERRY', cost: 16, price: 18, days: 4, yield: 2, seasons: [0, 1], shape: 'bush', fruit: '#b05cff', leaf: '#4fae6a' },
  { id: 'sunpepper', name: 'Sunpepper', short: 'PEPPER', cost: 14, price: 28, days: 3, yield: 1, seasons: [1], shape: 'bush', fruit: '#ffb020', leaf: '#5aa84a' },
  { id: 'lavamelon', name: 'Lava Melon', short: 'MELON', cost: 30, price: 75, days: 5, yield: 1, seasons: [1], shape: 'vine', fruit: '#ff5a2a', leaf: '#4f9f3f' },
  { id: 'cindercorn', name: 'Cinder Corn', short: 'CORN', cost: 20, price: 40, days: 4, yield: 1, seasons: [1, 2], shape: 'stalk', fruit: '#ffe14a', leaf: '#6fbf3f' },
  { id: 'magmachili', name: 'Magma Chili', short: 'CHILI', cost: 18, price: 20, days: 4, yield: 2, seasons: [1, 2], shape: 'bush', fruit: '#e8202a', leaf: '#3f9f4a' },
  { id: 'smokepumpkin', name: 'Smoke Pumpkin', short: 'PUMPKIN', cost: 34, price: 85, days: 5, yield: 1, seasons: [2], shape: 'vine', fruit: '#ff8a1a', leaf: '#5f9f3a' },
  { id: 'basaltbeet', name: 'Basalt Beet', short: 'BEET', cost: 12, price: 25, days: 3, yield: 1, seasons: [2, 3], shape: 'root', fruit: '#9a1f5a', leaf: '#4f9f5a' },
  { id: 'frostleek', name: 'Frostleek', short: 'LEEK', cost: 12, price: 27, days: 3, yield: 1, seasons: [3], shape: 'leek', fruit: '#e6fbff', leaf: '#6fd0a0' },
  { id: 'snowturnip', name: 'Snowcap Turnip', short: 'TURNIP', cost: 10, price: 19, days: 2, yield: 1, seasons: [3, 0], shape: 'root', fruit: '#f2e8ff', leaf: '#7fcf8a' },
];

const CROP_BY_ID = {};
for (const c of CROPS) CROP_BY_ID[c.id] = c;

function cropInSeason(crop, seasonIndex) {
  return crop.seasons.indexOf(seasonIndex) !== -1;
}

function cropsForSeason(seasonIndex) {
  return CROPS.filter(function (c) { return cropInSeason(c, seasonIndex); });
}

// Growth stage 0..4: 0 seed, 1 sprout, 2 leafy, 3 budding, 4 ripe.
function growthStage(plant) {
  const crop = CROP_BY_ID[plant.id];
  if (plant.growth >= crop.days) return 4;
  if (plant.growth <= 0) return 0;
  return Math.min(3, 1 + Math.floor((plant.growth / crop.days) * 3));
}
