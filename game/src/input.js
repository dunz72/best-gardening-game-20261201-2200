// Sunnyplot Garden — mouse and keyboard, translated into world actions.
// Hit regions mirror render.js exactly: same panel offsets, same row steps.

import { BEDS, CROPS, END_DAY, PANEL_LEFT, VIEW_H, VIEW_W } from './config.js';
import {
  buySeed, endDay, harvest, plant, resetWorld, startPlaying, water,
} from './world.js';

const TOOL_Y0 = PANEL_LEFT.y + 60; // first tool row top (render: panel + 26 + 34)
const TOOL_H = 46;
const TOOL_STEP = 54;
const SEED_Y0 = PANEL_LEFT.y + 256; // first seed row top (render: tools + 6 + 28)
const SEED_STEP = 60;
const SEED_H = 52;

function inRect(x, y, rx, ry, rw, rh) {
  return x >= rx && x < rx + rw && y >= ry && y < ry + rh;
}

export function createInput(canvas, state) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function bedAt(x, y) {
    const col = Math.floor((x - BEDS.x) / (BEDS.tile + BEDS.gap));
    const row = Math.floor((y - BEDS.y) / (BEDS.tile + BEDS.gap));
    if (col < 0 || col >= BEDS.cols || row < 0 || row >= BEDS.rows) return null;
    const lx = (x - BEDS.x) % (BEDS.tile + BEDS.gap);
    const ly = (y - BEDS.y) % (BEDS.tile + BEDS.gap);
    if (lx >= BEDS.tile || ly >= BEDS.tile) return null;
    return { col, row };
  }

  function onClick(x, y) {
    if (state.screen === 'title') {
      if (inRect(x, y, 490, 480, 300, 56)) startPlaying(state);
      return;
    }
    if (state.screen === 'day') {
      if (inRect(x, y, 490, 460, 300, 52)) state.screen = 'play';
      return;
    }
    if (state.screen === 'over') {
      if (inRect(x, y, 490, 510, 300, 52)) {
        resetWorld(state);
        state.screen = 'title';
      }
      return;
    }
    // play screen
    const tools = ['seed', 'water', 'harvest'];
    for (let i = 0; i < tools.length; i += 1) {
      if (inRect(x, y, PANEL_LEFT.x + 12, TOOL_Y0 + i * TOOL_STEP, PANEL_LEFT.w - 24, TOOL_H)) {
        state.tool = tools[i];
        state.message = tools[i] === 'water' ? 'Can in hand — click a planted bed.' : tools[i] === 'harvest' ? 'Click a READY crop to pick it.' : 'Pick a seed below, then click an empty bed.';
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      const ry = SEED_Y0 + i * SEED_STEP;
      if (inRect(x, y, PANEL_LEFT.x + 196, ry + 10, 44, 32)) {
        buySeed(state, CROPS[i].id);
        return;
      }
      if (inRect(x, y, PANEL_LEFT.x + 12, ry, PANEL_LEFT.w - 24, SEED_H)) {
        state.selectedCrop = CROPS[i].id;
        state.tool = 'seed';
        state.message = `${CROPS[i].name} selected — click an empty bed to plant.`;
        return;
      }
    }
    if (inRect(x, y, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h)) {
      endDay(state);
      return;
    }
    const bed = bedAt(x, y);
    if (bed) {
      if (state.tool === 'seed') plant(state, bed.col, bed.row);
      else if (state.tool === 'water') water(state, bed.col, bed.row);
      else harvest(state, bed.col, bed.row);
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    state.mouse = toView(event);
  });
  canvas.addEventListener('click', (event) => {
    const p = toView(event);
    state.mouse = p;
    onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') {
      if ((event.key === ' ' || event.key === 'Enter') && state.screen === 'day') state.screen = 'play';
      if ((event.key === ' ' || event.key === 'Enter') && state.screen === 'title') startPlaying(state);
      return;
    }
    if (event.key === '1') state.tool = 'seed';
    else if (event.key === '2') state.tool = 'water';
    else if (event.key === '3') state.tool = 'harvest';
    else if (event.key === ' ' || event.key === 'Enter') endDay(state);
    else if (event.key >= '4' && event.key <= '7') {
      const crop = CROPS[Number(event.key) - 4];
      state.selectedCrop = crop.id;
      state.tool = 'seed';
      state.message = `${crop.name} selected — click an empty bed to plant.`;
    }
  });
  return {};
}
