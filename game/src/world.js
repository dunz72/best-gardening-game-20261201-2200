// Sunnyplot Garden — the rules, no drawing, no input.
// One garden, 12 tiles, 21 days in three seasons. Water and soil carry between days:
// a crop only grows overnight when its bed was watered, and harvesting spends one fertility,
// which an empty watered bed slowly regains.

import {
  BEDS, CROPS, CROP_BY_ID, DAYS_PER_SEASON, GOAL_COINS, MAX_FERTILITY,
  SEASONS, START_COINS, TOTAL_DAYS, WATER_PER_DAY, WEATHERS,
} from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DAY = 'day';
export const SCREEN_OVER = 'over';

export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

/** Weather is a pure function of (seed, day): the same day always brings the same sky. */
export function weatherForDay(seed, day) {
  const roll = createRandom(seed * 31 + day * 7 + 3)();
  if (roll < 0.18) return 'Rainy';
  if (roll < 0.42) return 'Cloudy';
  return 'Sunny';
}

export function sellPrice(cropId, season) {
  const crop = CROP_BY_ID[cropId];
  if (season.bonusCrop === cropId) return Math.round(crop.sell * 1.5);
  return crop.sell;
}

/** Visual growth stage: 0 just planted, 1 sprout, 2 growing, 3 mature and ready. */
export function stageOf(tile) {
  if (!tile.crop) return 0;
  const crop = CROP_BY_ID[tile.crop];
  if (tile.progress >= crop.days) return 3;
  if (tile.progress >= Math.ceil(crop.days / 2)) return 2;
  if (tile.progress >= 1) return 1;
  return 0;
}

export function createWorld(seed) {
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvested: 0,
    waterLeft: WATER_PER_DAY,
    tool: 'water',
    selectedCrop: 'radish',
    weather: weatherForDay(seed, 1),
    screen: SCREEN_TITLE,
    message: 'Pick a seed, plant it, water it — then End Day.',
    dayEvents: [],
    floats: [],
    seeds: { radish: 4, lettuce: 3, tomato: 2, pumpkin: 1 },
    harvest: { radish: 0, lettuce: 0, tomato: 0, pumpkin: 0 },
    tiles: [],
  };
  for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) {
    state.tiles.push({ crop: null, progress: 0, watered: false, fertility: MAX_FERTILITY });
  }
  return state;
}

export function tileAt(state, col, row) {
  if (col < 0 || col >= BEDS.cols || row < 0 || row >= BEDS.rows) return null;
  return state.tiles[row * BEDS.cols + col];
}

function float(state, col, row, text, color) {
  const x = BEDS.x + col * (BEDS.tile + BEDS.gap) + BEDS.tile / 2;
  const y = BEDS.y + row * (BEDS.tile + BEDS.gap) + 8;
  state.floats.push({ x, y, text, color, life: 1 });
}

export function plant(state, col, row) {
  const tile = tileAt(state, col, row);
  const crop = CROP_BY_ID[state.selectedCrop];
  if (!tile || tile.crop) return false;
  if (tile.fertility < 1) { state.message = 'This bed is worn out — water it empty for a day to rest it.'; return false; }
  if (state.seeds[crop.id] <= 0) { state.message = `No ${crop.name} seeds left — buy more in the seed box.`; return false; }
  if (state.coins < crop.cost) { state.message = `Not enough coins for ${crop.name} seeds (${crop.cost}c).`; return false; }
  state.seeds[crop.id] -= 1;
  state.coins -= crop.cost;
  tile.crop = crop.id;
  tile.progress = 0;
  tile.watered = false;
  state.message = `${crop.name} planted — water it before the day ends.`;
  return true;
}

export function water(state, col, row) {
  const tile = tileAt(state, col, row);
  if (!tile || !tile.crop) return false;
  if (tile.watered) { state.message = 'Already watered today.'; return false; }
  if (state.waterLeft <= 0) { state.message = 'The can is empty until tomorrow.'; return false; }
  tile.watered = true;
  state.waterLeft -= 1;
  state.message = 'Splish — this bed will grow tonight.';
  return true;
}

export function harvest(state, col, row) {
  const tile = tileAt(state, col, row);
  if (!tile || !tile.crop) return false;
  const crop = CROP_BY_ID[tile.crop];
  if (tile.progress < crop.days) { state.message = `${crop.name} is not ripe yet.`; return false; }
  const price = sellPrice(tile.crop, seasonOf(state.day));
  state.harvest[tile.crop] += 1;
  state.harvested += 1;
  state.earned += price;
  state.coins += price;
  tile.crop = null;
  tile.progress = 0;
  tile.watered = false;
  tile.fertility = Math.max(0, tile.fertility - 1);
  float(state, col, row, `+${price}c`, '#c98a1b');
  state.message = `Harvested ${crop.name} for ${price} coins.`;
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.cost) { state.message = `Not enough coins for ${crop.name} seeds (${crop.cost}c).`; return false; }
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  state.message = `Bought 1 ${crop.name} seed.`;
  return true;
}

/** Close the day: watered crops grow, empty beds rest, rain waters everything free. */
export function endDay(state) {
  const season = seasonOf(state.day);
  const rainy = state.weather === 'Rainy';
  const events = [];
  let grew = 0;
  let ripened = 0;
  for (let i = 0; i < state.tiles.length; i += 1) {
    const tile = state.tiles[i];
    if (tile.crop) {
      const crop = CROP_BY_ID[tile.crop];
      const wasMature = tile.progress >= crop.days;
      if (tile.watered || rainy) {
        tile.progress = Math.min(crop.days, tile.progress + 1);
        grew += 1;
        if (!wasMature && tile.progress >= crop.days) ripened += 1;
      }
      tile.watered = false;
    } else if (tile.watered || rainy) {
      if (tile.fertility < MAX_FERTILITY) {
        tile.fertility += 1;
        tile.watered = false;
      }
    }
  }
  if (grew > 0) events.push(`${grew} crop${grew > 1 ? 's' : ''} grew overnight.`);
  if (ripened > 0) events.push(`${ripened} ripened — harvest them!`);
  if (rainy) events.push('Rain watered every bed for free.');
  if (events.length === 0) events.push('A quiet night — nothing grew. Water your beds!');
  state.dayEvents = events;
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.screen = SCREEN_OVER;
    state.message = state.earned >= GOAL_COINS
      ? `Master Gardener! ${state.earned} coins earned.`
      : `Season over — ${state.earned} coins earned (goal ${GOAL_COINS}).`;
    return;
  }
  state.weather = weatherForDay(state.seed, state.day);
  state.waterLeft = WATER_PER_DAY;
  const next = seasonOf(state.day);
  if (next.id !== season.id) events.push(`${next.name} begins — ${next.note}`);
  state.screen = SCREEN_DAY;
  state.message = `Day ${state.day} of ${TOTAL_DAYS} — ${next.name}.`;
}

export function startPlaying(state) {
  state.screen = SCREEN_PLAY;
  state.message = 'Pick a seed, plant it, water it — then End Day.';
}

export function resetWorld(state) {
  const fresh = createWorld(state.seed);
  Object.assign(state, fresh);
}

export function cropList() {
  return CROPS;
}
