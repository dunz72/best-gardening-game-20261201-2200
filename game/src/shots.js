// The screenshot scenes behind ?shot=cover|plant|harvest|season.
// Each one plays the real rules forward from a fresh world with a fixed seed —
// plant, water, harvest, end days — so the frame is what a short game really
// looks like, and the same seed always gives the same frame.

import { BEDS, CROP_BY_ID } from './config.js';
import {
  SCREEN_OVER, SCREEN_PLAY, endDay, harvest, plant, water,
} from './world.js';

function setSeed(state, cropId) {
  state.selectedCrop = cropId;
  state.tool = 'seed';
}

function plantRow(state, day, plan) {
  for (const [col, row, cropId] of plan) {
    setSeed(state, cropId);
    plant(state, col, row);
  }
}

function waterAll(state) {
  state.tool = 'water';
  for (let row = 0; row < BEDS.rows; row += 1) {
    for (let col = 0; col < BEDS.cols; col += 1) {
      water(state, col, row);
    }
  }
}

function harvestRipe(state) {
  state.tool = 'harvest';
  for (let row = 0; row < BEDS.rows; row += 1) {
    for (let col = 0; col < BEDS.cols; col += 1) {
      const tile = state.tiles[row * BEDS.cols + col];
      if (tile.crop && tile.progress >= CROP_BY_ID[tile.crop].days) harvest(state, col, row);
    }
  }
}

function closeDay(state) {
  endDay(state);
  if (state.screen !== SCREEN_OVER) state.screen = SCREEN_PLAY;
}

function bedCentre(col, row) {
  return {
    x: BEDS.x + col * (BEDS.tile + BEDS.gap) + BEDS.tile / 2,
    y: BEDS.y + row * (BEDS.tile + BEDS.gap) + BEDS.tile / 2,
  };
}

/** Day 6 of Spring: beds at every stage, the can in hand, full HUD. */
function stageCover(state) {
  state.screen = SCREEN_PLAY;
  // Day 1 — one of each crop (18 of the starting 20 coins).
  plantRow(state, 1, [[0, 0, 'radish'], [1, 0, 'lettuce'], [2, 0, 'tomato'], [3, 0, 'pumpkin']]);
  waterAll(state);
  closeDay(state);
  // Day 2 — one more radish with the last 2 coins.
  plantRow(state, 2, [[0, 1, 'radish']]);
  waterAll(state);
  closeDay(state);
  // Day 3 — pick the ripe radish, plant two more beds with the coins.
  harvestRipe(state);
  plantRow(state, 3, [[1, 1, 'lettuce'], [2, 1, 'radish']]);
  waterAll(state);
  closeDay(state);
  // Day 4 — pick the ripe lettuce and radish, plant a tomato.
  harvestRipe(state);
  plantRow(state, 4, [[3, 1, 'tomato']]);
  waterAll(state);
  closeDay(state);
  // Day 5 — pick the ripe tomato and radish, plant the bottom row.
  harvestRipe(state);
  plantRow(state, 5, [[0, 2, 'lettuce'], [1, 2, 'radish']]);
  waterAll(state);
  closeDay(state);
  // Day 6 morning — two fresh seedlings bought with the harvest coins, one
  // tomato seed kept in the box, the can in hand over the ripe lettuce.
  // (No harvest today: the ripe lettuce stays READY for the cover.)
  state.coins -= 2;
  state.seeds.radish += 1;
  plantRow(state, 6, [[2, 2, 'radish']]);
  state.coins -= 3;
  state.seeds.lettuce += 1;
  plantRow(state, 6, [[3, 2, 'lettuce']]);
  state.coins -= 5;
  state.seeds.tomato += 1;
  state.tool = 'water';
  state.mouse = bedCentre(1, 1);
  state.floats = [];
  state.message = 'Day 6 — water the beds, harvest what is READY.';
  return { screen: SCREEN_PLAY };
}

/** Day 2: the garden just starting, seeds in hand. */
function stagePlant(state) {
  state.screen = SCREEN_PLAY;
  plantRow(state, 1, [[0, 0, 'radish'], [1, 0, 'lettuce'], [2, 0, 'tomato']]);
  waterAll(state);
  closeDay(state);
  plantRow(state, 2, [[3, 0, 'pumpkin'], [0, 1, 'radish']]);
  setSeed(state, 'tomato');
  state.mouse = bedCentre(2, 1);
  state.floats = [];
  state.message = 'Day 2 — plant the beds before the sun gets high.';
  return { screen: SCREEN_PLAY };
}

/** Day 8 of Summer: ripe crops, the harvest in full swing, coins popping. */
function stageHarvest(state) {
  state.screen = SCREEN_PLAY;
  plantRow(state, 1, [[0, 0, 'radish'], [1, 0, 'lettuce'], [2, 0, 'tomato'], [3, 0, 'pumpkin']]);
  waterAll(state);
  closeDay(state);
  plantRow(state, 2, [[1, 1, 'radish']]);
  waterAll(state);
  closeDay(state);
  for (let d = 3; d <= 7; d += 1) {
    waterAll(state);
    closeDay(state);
  }
  // Day 8 (Summer) — pick the ripe row, leave the pumpkins growing.
  state.tool = 'harvest';
  harvest(state, 0, 0);
  harvest(state, 1, 0);
  harvest(state, 2, 0);
  state.mouse = bedCentre(3, 0);
  state.message = 'Summer Day 8 — tomatoes pay +50% this season!';
  return { screen: SCREEN_PLAY };
}

/** The whole season played out: the end-of-season summary. */
function stageSeason(state) {
  state.screen = SCREEN_PLAY;
  const order = ['radish', 'lettuce', 'tomato', 'pumpkin'];
  let pick = 0;
  while (state.screen !== SCREEN_OVER && state.day <= 21) {
    // Plant whatever the pocket affords, richest crop the season favours first.
    for (let row = 0; row < BEDS.rows; row += 1) {
      for (let col = 0; col < BEDS.cols; col += 1) {
        const tile = state.tiles[row * BEDS.cols + col];
        if (tile.crop) continue;
        for (let k = 0; k < order.length; k += 1) {
          const cropId = order[(pick + k) % order.length];
          if (state.seeds[cropId] > 0 && state.coins >= CROP_BY_ID[cropId].cost) {
            setSeed(state, cropId);
            plant(state, col, row);
            pick += 1;
            break;
          }
        }
      }
    }
    harvestRipe(state);
    waterAll(state);
    // Buy one seed of whatever is cheapest and missing, if the pocket allows.
    for (const cropId of order) {
      if (state.seeds[cropId] === 0 && state.coins >= CROP_BY_ID[cropId].cost + 2) {
        state.coins -= CROP_BY_ID[cropId].cost;
        state.seeds[cropId] += 1;
        break;
      }
    }
    closeDay(state);
  }
  return { screen: SCREEN_OVER };
}

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * Any other name is the cover.
 */
export function stageShot(name, state) {
  if (name === 'plant') return stagePlant(state);
  if (name === 'harvest') return stageHarvest(state);
  if (name === 'season') return stageSeason(state);
  return stageCover(state);
}
