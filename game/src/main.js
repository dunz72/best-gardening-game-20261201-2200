// Boot and the one loop: input is read every frame, coin floats fade, and the
// renderer paints what is there. The game moves between four screens: title,
// play, day summary and season over.
//
// ?seed=N fixes the weather pattern. ?shot=cover|plant|harvest|season (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { VIEW_H, VIEW_W } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const status = document.getElementById('status');
const state = createWorld(seed);
state.mouse = { x: 640, y: 360 };
const renderer = createRenderer(canvas);

function announce() {
  const ripe = state.tiles.filter((t) => t.crop && t.progress >= 4).length;
  status.textContent = `Sunnyplot Garden. Day ${state.day} of 21, ${state.coins} coins, ${state.waterLeft} water left. ${state.message}`;
  void ripe;
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  void scene;
}

function runGame() {
  createInput(canvas, state);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    for (let i = state.floats.length - 1; i >= 0; i -= 1) {
      const f = state.floats[i];
      f.life -= dt * 0.6;
      f.y -= dt * 24;
      if (f.life <= 0) state.floats.splice(i, 1);
    }
    renderer.draw(state);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
