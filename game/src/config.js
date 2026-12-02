// Sunnyplot Garden — every number the rules use, in one place.
// Four crops on four different clocks, three seven-day seasons, one garden.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 60;

export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7fb069', bonusCrop: null, note: 'Mild days — everything grows steady.' },
  { id: 'summer', name: 'Summer', color: '#e9a13b', bonusCrop: 'tomato', note: 'Hot sun — Tomatoes pay +50% now.' },
  { id: 'autumn', name: 'Autumn', color: '#c96f4a', bonusCrop: 'pumpkin', note: 'Cool air — Pumpkins pay +50% now.' },
];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 21

export const WATER_PER_DAY = 10;
export const START_COINS = 20;
export const GOAL_COINS = 150;
export const MAX_FERTILITY = 3;

// id, name, seed price, days to mature, sell price, leaf colour, fruit colour
export const CROPS = [
  { id: 'radish', name: 'Radish', cost: 2, days: 2, sell: 5, leaf: '#4d9e4d', fruit: '#d6455b' },
  { id: 'lettuce', name: 'Lettuce', cost: 3, days: 3, sell: 8, leaf: '#6fbf5a', fruit: '#8ed081' },
  { id: 'tomato', name: 'Tomato', cost: 5, days: 4, sell: 14, leaf: '#3f8f3f', fruit: '#e14b32' },
  { id: 'pumpkin', name: 'Pumpkin', cost: 8, days: 6, sell: 26, leaf: '#2f7d32', fruit: '#ef8f2e' },
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const TOOLS = ['seed', 'water', 'harvest'];
export const TOOL_NAMES = { seed: 'Seeds', water: 'Watering Can', harvest: 'Harvest' };

// Garden bed grid (12 tiles), in view coordinates.
export const BEDS = { x: 300, y: 118, cols: 4, rows: 3, tile: 132, gap: 14 };
export const PANEL_LEFT = { x: 16, y: 108, w: 268, h: 596 };
export const PANEL_RIGHT = { x: 1000, y: 108, w: 264, h: 596 };
export const END_DAY = { x: 300, y: 640, w: 220, h: 56 };

// Palette — the garden's own warm, flat colours.
export const PALETTE = {
  sky: '#f7ead0',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2e1e',
  muted: '#8a7a5f',
  soil: '#6b4a2f',
  soilWet: '#4e3524',
  bed: '#7a5233',
  grass: '#8fbf6a',
  gold: '#e9a13b',
  water: '#4aa8dd',
  red: '#c0453e',
};
export const WEATHERS = ['Sunny', 'Cloudy', 'Rainy'];
