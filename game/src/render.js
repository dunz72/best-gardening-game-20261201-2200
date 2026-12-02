// Sunnyplot Garden — every pixel, drawn on one canvas.
// The cover frame must read at a glance: beds at several growth stages, the watering
// can in hand, seed and harvest inventories, and the season calendar on screen.

import {
  BEDS, CROPS, CROP_BY_ID, DAYS_PER_SEASON, END_DAY, GOAL_COINS, MAX_FERTILITY,
  PALETTE, PANEL_LEFT, PANEL_RIGHT, SEASONS, TOTAL_DAYS, VIEW_H, VIEW_W, WATER_PER_DAY,
} from './config.js';
import { seasonOf, stageOf, sellPrice } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DAY = 'day';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop plant, drawn by type and growth stage (0 just planted → 3 ripe). */
function drawCrop(ctx, crop, stage, cx, baseY, s) {
  const leafColor = crop.leaf;
  if (stage === 0) {
    ctx.fillStyle = '#8a6a44';
    ctx.beginPath();
    ctx.ellipse(cx, baseY, 16 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, cx - 4 * s, baseY - 4 * s, 10 * s, -0.6, leafColor);
    leaf(ctx, cx + 4 * s, baseY - 4 * s, 10 * s, 0.6, leafColor);
    return;
  }
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = '#3f7d33';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - h * s);
  ctx.stroke();
  leaf(ctx, cx, baseY - h * 0.45 * s, 20 * s, -0.9, leafColor);
  leaf(ctx, cx, baseY - h * 0.6 * s, 20 * s, 0.9, leafColor);
  leaf(ctx, cx, baseY - h * 0.9 * s, 14 * s, -0.3, leafColor);
  if (stage === 2) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx - 8 * s, baseY - h * 0.55 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 9 * s, baseY - h * 0.75 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    if (crop.id === 'pumpkin') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 14 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a1e';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 28 * s);
      ctx.quadraticCurveTo(cx - 4 * s, baseY - 10 * s, cx, baseY + 1 * s);
      ctx.stroke();
    } else if (crop.id === 'lettuce') {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-10, -14, 11], [8, -18, 12], [0, -6, 12], [-2, -22, 9]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-11, -16, 8], [10, -22, 8], [2, -10, 8], [12, -8, 6]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx - 13 * s, baseY - 19 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The watering can, drawn where the hand is (mouse, or a staged spot). */
function drawCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#4aa8dd';
  rr(ctx, -22, -14, 34, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#3a8cc0';
  ctx.beginPath();
  ctx.moveTo(12, -8);
  ctx.lineTo(30, -20);
  ctx.lineTo(34, -14);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4aa8dd';
  ctx.beginPath();
  ctx.arc(33, -18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a8cc0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-24, -4, 9, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7cc4ec';
  for (const [dx, dy] of [[36, -8], [40, -2], [33, 2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const season = seasonOf(state.day);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 16, 14, VIEW_W - 32, 76, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '☀ Sunnyplot Garden', 34, 52, 30, PALETTE.ink, 'bold');
  text(ctx, `Day ${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 400, 44, 22, PALETTE.ink);
  ctx.fillStyle = season.color;
  rr(ctx, 540, 28, 150, 34, 17);
  ctx.fill();
  text(ctx, `${season.name} • ${state.weather}`, 615, 46, 17, '#ffffff', 'bold', 'center');
  text(ctx, `💰 ${state.coins} coins`, 730, 44, 22, '#8a6410');
  text(ctx, `Goal ${GOAL_COINS}c`, 900, 44, 16, PALETTE.muted);
  const gw = 150;
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, 990, 34, gw, 18, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 990, 34, Math.min(gw, (gw * state.earned) / GOAL_COINS), 18, 9);
  ctx.fill();
  text(ctx, `${state.earned}c earned`, 1065, 66, 13, PALETTE.muted, 'bold', 'center');
}

function drawLeftPanel(ctx, state) {
  const p = PANEL_LEFT;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = p.y + 26;
  text(ctx, 'TOOLS  (keys 1-3)', p.x + 16, y, 15, PALETTE.muted);
  y += 34;
  const tools = [
    { id: 'seed', label: '🌱 Seeds', hint: 'plant' },
    { id: 'water', label: '🚿 Watering Can', hint: `water left ${state.waterLeft}/${WATER_PER_DAY}` },
    { id: 'harvest', label: '🧺 Harvest', hint: 'pick ripe crops' },
  ];
  for (const t of tools) {
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#ffe9b0' : '#f3ead2';
    rr(ctx, p.x + 12, y, p.w - 24, 46, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, t.label, p.x + 26, y + 16, 17, PALETTE.ink);
    text(ctx, t.hint, p.x + 26, y + 34, 12, PALETTE.muted, 'normal');
    y += 54;
  }
  y += 6;
  text(ctx, 'SEED BOX — click to pick, + to buy', p.x + 16, y, 14, PALETTE.muted);
  y += 28;
  for (const crop of CROPS) {
    const selected = state.tool === 'seed' && state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#e2f2d5' : '#f7f1de';
    rr(ctx, p.x + 12, y, p.w - 24, 52, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#5da24a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 32, y + 26, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, p.x + 50, y + 16, 16, PALETTE.ink);
    text(ctx, `${crop.days}d • sells ${crop.sell}c${seasonOf(state.day).bonusCrop === crop.id ? ' (+50% now!)' : ''}`, p.x + 50, y + 36, 12, PALETTE.muted, 'normal');
    text(ctx, `×${state.seeds[crop.id]}`, p.x + 168, y + 26, 16, PALETTE.ink, 'bold');
    ctx.fillStyle = '#5da24a';
    rr(ctx, p.x + 196, y + 10, 44, 32, 8);
    ctx.fill();
    text(ctx, `+${crop.cost}c`, p.x + 218, y + 27, 13, '#ffffff', 'bold', 'center');
    y += 60;
  }
  y += 4;
  text(ctx, 'Tip: rain waters beds free.', p.x + 16, y, 13, PALETTE.muted, 'normal');
  text(ctx, 'Empty watered beds rest +1 fertility.', p.x + 16, y + 20, 13, PALETTE.muted, 'normal');
}

function drawBeds(ctx, state) {
  const { x, y, cols, tile, gap } = BEDS;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const t = state.tiles[row * cols + col];
      const tx = x + col * (tile + gap);
      const ty = y + row * (tile + gap);
      const hover = state.mouse && state.mouse.x >= tx && state.mouse.x < tx + tile
        && state.mouse.y >= ty && state.mouse.y < ty + tile;
      ctx.fillStyle = t.watered ? '#5d3d24' : '#7a5233';
      rr(ctx, tx, ty, tile, tile, 10);
      ctx.fill();
      if (hover) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // soil furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (const fy of [ty + 44, ty + 88]) {
        ctx.beginPath();
        ctx.moveTo(tx + 10, fy);
        ctx.lineTo(tx + tile - 10, fy);
        ctx.stroke();
      }
      if (t.crop) {
        const crop = CROP_BY_ID[t.crop];
        drawCrop(ctx, crop, stageOf(t), tx + tile / 2, ty + tile - 26, 1.15);
        if (stageOf(t) === 3) {
          ctx.fillStyle = '#2e7d32';
          rr(ctx, tx + tile / 2 - 34, ty + 8, 68, 22, 11);
          ctx.fill();
          text(ctx, 'READY', tx + tile / 2, ty + 20, 13, '#ffffff', 'bold', 'center');
        }
      } else {
        text(ctx, 'empty', tx + tile / 2, ty + tile / 2 - 8, 15, 'rgba(255,255,255,0.55)', 'bold', 'center');
        text(ctx, t.fertility < MAX_FERTILITY ? 'resting…' : 'ready to plant', tx + tile / 2, ty + tile / 2 + 12, 12, 'rgba(255,255,255,0.45)', 'normal', 'center');
      }
      if (t.watered) {
        ctx.fillStyle = '#7cc4ec';
        ctx.beginPath();
        ctx.arc(tx + tile - 18, ty + 18, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tx + tile - 20, ty + 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // fertility dots
      for (let f = 0; f < MAX_FERTILITY; f += 1) {
        ctx.fillStyle = f < t.fertility ? '#a5d68f' : 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.arc(tx + 16 + f * 12, ty + tile - 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // watering can in hand, following the mouse when the can is the tool
  if (state.tool === 'water' && state.mouse) drawCan(ctx, state.mouse.x + 26, state.mouse.y - 6, 0.9);
}

function drawRightPanel(ctx, state) {
  const p = PANEL_RIGHT;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = p.y + 26;
  text(ctx, 'SEASON CALENDAR', p.x + 16, y, 15, PALETTE.muted);
  y += 30;
  const cell = 24;
  const startX = p.x + 16;
  SEASONS.forEach((season, si) => {
    text(ctx, season.name, startX, y + 13, 14, season.color);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = si * DAYS_PER_SEASON + d + 1;
      const cx = startX + 62 + d * (cell + 2);
      const current = day === state.day;
      ctx.fillStyle = current ? PALETTE.gold : day < state.day ? '#d8e8c8' : '#f3ead2';
      rr(ctx, cx, y, cell, 26, 6);
      ctx.fill();
      if (current) {
        ctx.strokeStyle = '#8a6410';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(ctx, String(day), cx + cell / 2, y + 14, 13, current ? '#ffffff' : PALETTE.ink, 'bold', 'center');
    }
    y += 36;
  });
  y += 8;
  const season = seasonOf(state.day);
  text(ctx, season.note, p.x + 16, y, 13, PALETTE.muted, 'normal');
  y += 34;
  text(ctx, 'HARVEST BASKET', p.x + 16, y, 15, PALETTE.muted);
  y += 28;
  for (const crop of CROPS) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 28, y + 10, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, p.x + 46, y + 11, 15, PALETTE.ink);
    text(ctx, `×${state.harvest[crop.id]}`, p.x + p.w - 20, y + 11, 15, PALETTE.ink, 'bold', 'right');
    y += 30;
  }
  y += 6;
  text(ctx, `Total harvested: ${state.harvested}`, p.x + 16, y, 14, PALETTE.ink);
  y += 26;
  text(ctx, 'HOW TO PLAY', p.x + 16, y, 15, PALETTE.muted);
  y += 26;
  const lines = ['1. Pick a seed, click a bed.', '2. Water it before End Day.', '3. Harvest when READY.', '4. Rain waters free —', '    save your can for dry days.'];
  for (const line of lines) {
    text(ctx, line, p.x + 16, y, 13, PALETTE.ink, 'normal');
    y += 20;
  }
}

function drawBottomBar(ctx, state) {
  const b = END_DAY;
  ctx.fillStyle = '#5da24a';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#3f7d33';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌙  End Day  (Space)', b.x + b.w / 2, b.y + 29, 19, '#ffffff', 'bold', 'center');
  text(ctx, state.message, 540, b.y + 29, 16, PALETTE.ink, 'normal');
  // coin floats
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 20, f.color, 'bold', 'center');
    ctx.globalAlpha = 1;
  }
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(40, 30, 15, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitle(ctx, state) {
  overlay(ctx);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 130, 700, 460, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '☀ Sunnyplot Garden', 640, 190, 44, PALETTE.ink, 'bold', 'center');
  text(ctx, 'A pocket garden in three seasons', 640, 232, 20, PALETTE.muted, 'normal', 'center');
  const lines = [
    'Plant seeds in the beds, water them, and harvest',
    'when they are ripe. Rain waters beds for free.',
    'Crops pay on different clocks — Radish is fast,',
    'Pumpkin is slow and rich. Tomatoes love Summer,',
    'Pumpkins love Autumn. Earn 150 coins by Day 21',
    'to become a Master Gardener.',
  ];
  let y = 290;
  for (const line of lines) {
    text(ctx, line, 640, y, 18, PALETTE.ink, 'normal', 'center');
    y += 28;
  }
  ctx.fillStyle = '#5da24a';
  rr(ctx, 490, 480, 300, 56, 12);
  ctx.fill();
  text(ctx, '▶  Start Gardening', 640, 509, 22, '#ffffff', 'bold', 'center');
  text(ctx, 'Mouse to plant, water and harvest — keys 1-3 pick tools', 640, 560, 14, PALETTE.muted, 'normal', 'center');
}

function drawDaySummary(ctx, state) {
  overlay(ctx);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 340, 150, 600, 380, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `Day ${state.day} — ${seasonOf(state.day).name}`, 640, 200, 32, PALETTE.ink, 'bold', 'center');
  text(ctx, state.weather, 640, 238, 18, PALETTE.muted, 'normal', 'center');
  let y = 300;
  for (const event of state.dayEvents) {
    text(ctx, `• ${event}`, 640, y, 18, PALETTE.ink, 'normal', 'center');
    y += 32;
  }
  text(ctx, `${state.coins} coins • ${state.earned} earned • ${state.harvested} harvested`, 640, 420, 17, PALETTE.ink, 'normal', 'center');
  ctx.fillStyle = '#5da24a';
  rr(ctx, 490, 460, 300, 52, 12);
  ctx.fill();
  text(ctx, 'Start the Day', 640, 487, 20, '#ffffff', 'bold', 'center');
}

function drawGameOver(ctx, state) {
  overlay(ctx);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 120, 700, 480, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  const master = state.earned >= GOAL_COINS;
  text(ctx, master ? '🏆 Master Gardener!' : '🌻 Season Complete', 640, 180, 36, PALETTE.ink, 'bold', 'center');
  text(ctx, `${TOTAL_DAYS} days of sun, rain and mud`, 640, 222, 18, PALETTE.muted, 'normal', 'center');
  const rows = [
    [`Coins earned`, `${state.earned}  (goal ${GOAL_COINS})`],
    [`Crops harvested`, `${state.harvested}`],
    ...CROPS.map((c) => [`${c.name} picked`, `×${state.harvest[c.id]}`]),
    [`Coins in pocket`, `${state.coins}`],
  ];
  let y = 290;
  for (const [label, value] of rows) {
    text(ctx, label, 400, y, 19, PALETTE.ink, 'normal');
    text(ctx, value, 880, y, 19, PALETTE.ink, 'bold', 'right');
    y += 34;
  }
  ctx.fillStyle = '#5da24a';
  rr(ctx, 490, 510, 300, 52, 12);
  ctx.fill();
  text(ctx, '↻  Play Again', 640, 537, 20, '#ffffff', 'bold', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state) {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 100, VIEW_W, VIEW_H - 100);
    drawTopBar(ctx, state);
    drawLeftPanel(ctx, state);
    drawBeds(ctx, state);
    drawRightPanel(ctx, state);
    drawBottomBar(ctx, state);
    if (state.screen === SCREEN_TITLE) drawTitle(ctx, state);
    else if (state.screen === SCREEN_DAY) drawDaySummary(ctx, state);
    else if (state.screen === SCREEN_OVER) drawGameOver(ctx, state);
  }
  return { draw };
}
