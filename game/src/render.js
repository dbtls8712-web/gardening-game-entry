// Bloomvale's drawing: every pixel on the canvas, from the sky and the beds
// to the gardener, the inventories and the calendar. No game rules here.

import {
  FIELD, CROPS, CROP_BY_ID, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  SEASON_GOALS, GRID, LAYOUT, PALETTE, FONT,
} from './config.js';
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_SUMMARY, TOOL_WATER,
  seasonOf, dayInSeason, sellPrice, bedStage, bedRect,
} from './world.js';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || ''} ${size}px ${FONT}`.trim();
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 3;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

/** Draw one crop at growth `stage` (0-4), rooted at (cx, baseY), `size` tall. */
export function drawCrop(ctx, crop, stage, cx, baseY, size) {
  const s = size / 80;
  const leafC = crop.leaf;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a22';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    leaf(ctx, cx, baseY - 4 * s, 16 * s, -0.7, leafC);
    leaf(ctx, cx, baseY - 4 * s, 16 * s, -2.4, leafC);
    stem(ctx, cx, baseY, baseY - 10 * s, '#3f7a33', 2.5 * s);
    return;
  }
  if (stage === 2) {
    stem(ctx, cx, baseY, baseY - 30 * s, '#3f7a33', 3 * s);
    leaf(ctx, cx, baseY - 12 * s, 20 * s, -0.6, leafC);
    leaf(ctx, cx, baseY - 18 * s, 20 * s, -2.5, leafC);
    leaf(ctx, cx, baseY - 26 * s, 16 * s, -1.2, leafC);
    return;
  }
  if (stage === 3) {
    stem(ctx, cx, baseY, baseY - 44 * s, '#3f7a33', 3 * s);
    leaf(ctx, cx, baseY - 14 * s, 22 * s, -0.6, leafC);
    leaf(ctx, cx, baseY - 22 * s, 22 * s, -2.5, leafC);
    leaf(ctx, cx, baseY - 32 * s, 18 * s, -1.1, leafC);
    ctx.fillStyle = crop.flower;
    for (const [dx, dy] of [[-10, -44], [8, -48], [0, -38]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stage 4: ripe, drawn per crop so each is recognisable at a glance.
  if (crop.id === 'carrot') {
    leaf(ctx, cx - 6 * s, baseY - 8 * s, 26 * s, -0.5, leafC);
    leaf(ctx, cx + 6 * s, baseY - 8 * s, 26 * s, -2.6, leafC);
    leaf(ctx, cx, baseY - 10 * s, 24 * s, -1.6, leafC);
    ctx.fillStyle = crop.fruit;
    for (const dx of [-14, 10]) {
      ctx.beginPath();
      ctx.moveTo(cx + (dx - 7) * s, baseY - 6 * s);
      ctx.lineTo(cx + (dx + 7) * s, baseY - 6 * s);
      ctx.lineTo(cx + dx * s, baseY + 12 * s);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
  if (crop.id === 'strawberry') {
    leaf(ctx, cx - 14 * s, baseY - 6 * s, 24 * s, -0.5, leafC);
    leaf(ctx, cx + 14 * s, baseY - 6 * s, 24 * s, -2.6, leafC);
    leaf(ctx, cx, baseY - 8 * s, 26 * s, -1.6, leafC);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-14, -6], [12, -8], [0, 0], [-4, -14]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (crop.id === 'tomato') {
    stem(ctx, cx, baseY, baseY - 46 * s, '#3f7a33', 3.5 * s);
    leaf(ctx, cx, baseY - 16 * s, 22 * s, -0.6, leafC);
    leaf(ctx, cx, baseY - 28 * s, 22 * s, -2.5, leafC);
    leaf(ctx, cx, baseY - 40 * s, 18 * s, -1.2, leafC);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-12, -18], [12, -26], [0, -36]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7fb069';
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + (dy - 7) * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
    return;
  }
  if (crop.id === 'pumpkin') {
    leaf(ctx, cx - 22 * s, baseY - 4 * s, 24 * s, -0.5, leafC);
    leaf(ctx, cx + 22 * s, baseY - 4 * s, 24 * s, -2.6, leafC);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 16 * s, 30 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85f14';
    ctx.lineWidth = 2 * s;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, baseY - 16 * s, 7 * s, 20 * s, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    stem(ctx, cx, baseY - 36 * s, baseY - 44 * s, '#3f7a33', 3 * s);
    return;
  }
  // Sunflower.
  stem(ctx, cx, baseY, baseY - 62 * s, '#3f7a33', 3.5 * s);
  leaf(ctx, cx, baseY - 20 * s, 22 * s, -0.6, leafC);
  leaf(ctx, cx, baseY - 34 * s, 22 * s, -2.5, leafC);
  ctx.fillStyle = crop.fruit;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 15 * s, baseY - 62 * s + Math.sin(a) * 15 * s, 9 * s, 4.5 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.arc(cx, baseY - 62 * s, 11 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawDroplet(ctx, x, y, size) {
  ctx.fillStyle = PALETTE.waterBlue;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.8, y, x, y + size * 0.7);
  ctx.quadraticCurveTo(x - size * 0.8, y, x, y - size);
  ctx.fill();
}

/** The gardener, standing at (player.x, player.y) with feet on the ground. */
function drawGardener(ctx, player, state) {
  const x = player.x;
  const feetY = player.y;
  const bob = Math.sin(player.bob * 2) * 1.5;
  const tilt = player.watering > 0 ? -0.5 : -0.15;
  // Legs and boots.
  ctx.fillStyle = '#5b4a35';
  ctx.fillRect(x - 12, feetY - 34 + bob, 9, 34);
  ctx.fillRect(x + 3, feetY - 34 + bob, 9, 34);
  ctx.fillStyle = '#3a2e20';
  ctx.fillRect(x - 14, feetY - 6, 13, 6);
  ctx.fillRect(x + 1, feetY - 6, 13, 6);
  // Body: green apron over a shirt.
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x - 16, feetY - 78 + bob, 32, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#4d8f3e';
  rr(ctx, x - 14, feetY - 62 + bob, 28, 32, 6);
  ctx.fill();
  // Arm holding the can, out toward the beds.
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 8, feetY - 66 + bob);
  ctx.lineTo(x + 26, feetY - 58 + bob);
  ctx.stroke();
  // Watering can in hand.
  ctx.save();
  ctx.translate(x + 34, feetY - 60 + bob);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f8fd2';
  rr(ctx, -12, -10, 24, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ctx.fillRect(-14, -12, 6, 4);
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -14);
  ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.arc(27, -15, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, feetY - 88 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(x, feetY - 96 + bob, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, feetY - 100 + bob, 11, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e2a22';
  ctx.beginPath();
  ctx.arc(x + 5, feetY - 90 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawTopBar(ctx, state) {
  const season = SEASONS[seasonOf(state.day)];
  ctx.fillStyle = PALETTE.topBar;
  ctx.fillRect(0, 0, FIELD.width, LAYOUT.topBar.h);
  text(ctx, '🌱 Bloomvale', 16, 38, 26, PALETTE.topBarText, 'bold');
  text(ctx, `🪙 ${state.coins}`, 300, 37, 22, '#ffd94d', 'bold');
  text(ctx, `Day ${state.day} / ${TOTAL_DAYS} · ${season.name}`, 470, 37, 20, PALETTE.topBarText, 'bold');
  const weatherIcon = state.weather === 'rain' ? '🌧 Rain' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  text(ctx, weatherIcon, 680, 37, 20, PALETTE.topBarText);
  const goal = SEASON_GOALS[seasonOf(state.day)];
  const done = state.goalsMet[seasonOf(state.day)];
  text(ctx, `${season.name} goal: ${Math.min(state.earnedThisSeason, goal)}/${goal}${done ? ' ★' : ''}`, 800, 30, 15, PALETTE.topBarText);
  ctx.fillStyle = '#1e3a22';
  rr(ctx, 800, 36, 180, 8, 4);
  ctx.fill();
  ctx.fillStyle = done ? '#ffd94d' : PALETTE.gold;
  rr(ctx, 800, 36, 180 * Math.min(1, state.earnedThisSeason / goal), 8, 4);
  ctx.fill();
  // Sound toggle.
  ctx.fillStyle = '#1e3a22';
  rr(ctx, LAYOUT.sound.x, LAYOUT.sound.y, LAYOUT.sound.w, LAYOUT.sound.h, 8);
  ctx.fill();
  text(ctx, '🔊', LAYOUT.sound.x + 18, LAYOUT.sound.y + 27, 18, PALETTE.topBarText, '', 'center');
  // End Day button.
  ctx.fillStyle = PALETTE.button;
  rr(ctx, LAYOUT.endDay.x, LAYOUT.endDay.y, LAYOUT.endDay.w, LAYOUT.endDay.h, 10);
  ctx.fill();
  text(ctx, 'End Day ⏭', LAYOUT.endDay.x + 74, LAYOUT.endDay.y + 26, 18, PALETTE.buttonText, 'bold', 'center');
}

function drawCalendar(ctx, state) {
  text(ctx, 'Season calendar', LAYOUT.calendarLabel.x, 80, 15, PALETTE.text, 'bold');
  text(ctx, `Day ${state.day} of ${TOTAL_DAYS}`, LAYOUT.calendarLabel.x, 100, 13, PALETTE.muted);
  const cell = LAYOUT.calendar;
  for (let s = 0; s < 4; s += 1) {
    const gx = cell.x + s * 7 * (cell.w + cell.gap);
    text(ctx, SEASONS[s].name, gx, 78, 13, PALETTE.muted, 'bold');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const x = gx + d * (cell.w + cell.gap);
      ctx.fillStyle = SEASONS[s].color;
      ctx.globalAlpha = day < state.day ? 0.35 : 1;
      rr(ctx, x, cell.y, cell.w, cell.h, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
      text(ctx, String(day), x + cell.w / 2, cell.y + 18, 13, '#ffffff', 'bold', 'center');
      if (day === state.day) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        rr(ctx, x - 1.5, cell.y - 1.5, cell.w + 3, cell.h + 3, 7);
        ctx.stroke();
      }
      if (state.goalsMet[s] && d === DAYS_PER_SEASON - 1) {
        text(ctx, '★', x + cell.w - 4, cell.y + 4, 12, '#ffd94d', 'bold', 'right');
      }
    }
  }
}

function drawBeds(ctx, state, player) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const stage = bedStage(bed, state.day);
    // Wooden frame.
    ctx.fillStyle = PALETTE.bedFrame;
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.fill();
    // Soil, darker when wet.
    ctx.fillStyle = bed.watered ? PALETTE.soilWet : PALETTE.soilTop;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    rr(ctx, r.x, r.y + r.h - 14, r.w, 14, 8);
    ctx.fill();
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop];
      if (stage === 4) {
        const pulse = 0.25 + 0.15 * Math.sin(state.time * 3);
        ctx.fillStyle = `rgba(255, 224, 102, ${pulse})`;
        rr(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fill();
      }
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 12, 78);
      if (bed.watered) drawDroplet(ctx, r.x + 16, r.y + 16, 7);
      if (stage === 4) {
        ctx.fillStyle = PALETTE.buttonGreen;
        ctx.beginPath();
        ctx.arc(r.x + r.w - 16, r.y + 16, 11, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, '✓', r.x + r.w - 16, r.y + 20, 13, '#ffffff', 'bold', 'center');
      }
    } else {
      text(ctx, 'empty', r.x + r.w / 2, r.y + r.h / 2 + 5, 13, 'rgba(255,255,255,0.35)', '', 'center');
    }
    if (player.hoverBed === i && state.screen === SCREEN_PLAY) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
      ctx.stroke();
    }
  }
}

function drawSeedSlot(ctx, state, index, crop) {
  const s = LAYOUT.seedSlot;
  const x = s.x + index * (s.w + s.gap);
  const y = s.y;
  const selected = state.selectedCrop === crop.id && state.tool !== TOOL_WATER;
  ctx.fillStyle = '#fffdf4';
  rr(ctx, x, y, s.w, s.h, 10);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    rr(ctx, x, y, s.w, s.h, 10);
    ctx.stroke();
  }
  // Seed packet with a sprout.
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x + 28, y + 10, 60, 46, 6);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  rr(ctx, x + 28, y + 10, 60, 10, 6);
  ctx.fill();
  drawCrop(ctx, crop, 1, x + s.w / 2, y + 52, 44);
  text(ctx, crop.name, x + s.w / 2, y + 76, 15, PALETTE.text, 'bold', 'center');
  text(ctx, `${crop.price} 🪙 / seed`, x + s.w / 2, y + 95, 12, PALETTE.muted, '', 'center');
  text(ctx, `own ×${state.seeds[crop.id]}`, x + s.w / 2, y + 112, 13, PALETTE.text, 'bold', 'center');
  text(ctx, `sell ${sellPrice(crop, state.day)} 🪙`, x + s.w / 2, y + 129, 12, PALETTE.muted, '', 'center');
  // Key badge and buy badge.
  ctx.fillStyle = '#d8cdb2';
  ctx.beginPath();
  ctx.arc(x + 12, y + 12, 10, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, crop.key, x + 12, y + 16, 12, PALETTE.text, 'bold', 'center');
  ctx.fillStyle = PALETTE.buttonGreen;
  ctx.beginPath();
  ctx.arc(x + s.w - 17, y + 17, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '+', x + s.w - 17, y + 22, 17, '#ffffff', 'bold', 'center');
}

function drawHarvestSlot(ctx, state, index, crop) {
  const s = LAYOUT.harvestSlot;
  const x = s.x + index * (s.w + s.gap);
  const y = s.y;
  ctx.fillStyle = '#fffdf4';
  rr(ctx, x, y, s.w, s.h, 10);
  ctx.fill();
  drawCrop(ctx, crop, 4, x + s.w / 2, y + 66, 62);
  text(ctx, crop.name, x + s.w / 2, y + 88, 14, PALETTE.text, 'bold', 'center');
  text(ctx, `×${state.harvest[crop.id]}`, x + s.w / 2, y + 110, 18, PALETTE.text, 'bold', 'center');
  text(ctx, `${sellPrice(crop, state.day)} 🪙 each`, x + s.w / 2, y + 129, 12, PALETTE.muted, '', 'center');
}

function drawBottom(ctx, state) {
  // Seeds panel.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, LAYOUT.seedsPanel.x, LAYOUT.seedsPanel.y, LAYOUT.seedsPanel.w, LAYOUT.seedsPanel.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, LAYOUT.seedsPanel.x, LAYOUT.seedsPanel.y, LAYOUT.seedsPanel.w, LAYOUT.seedsPanel.h, 12);
  ctx.stroke();
  text(ctx, '🌱 Seeds — click to select, + to buy', LAYOUT.seedsPanel.x + 12, LAYOUT.seedsPanel.y + 20, 15, PALETTE.panelTitle, 'bold');
  const wt = LAYOUT.waterTool;
  ctx.fillStyle = state.tool === TOOL_WATER ? PALETTE.waterBlue : '#d8cdb2';
  rr(ctx, wt.x, wt.y, wt.w, wt.h, 8);
  ctx.fill();
  text(ctx, '💧 Watering Can (W)', wt.x + wt.w / 2, wt.y + 18, 13, state.tool === TOOL_WATER ? '#ffffff' : PALETTE.text, 'bold', 'center');
  for (let i = 0; i < CROPS.length; i += 1) drawSeedSlot(ctx, state, i, CROPS[i]);

  // Harvest panel.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, LAYOUT.harvestPanel.x, LAYOUT.harvestPanel.y, LAYOUT.harvestPanel.w, LAYOUT.harvestPanel.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  rr(ctx, LAYOUT.harvestPanel.x, LAYOUT.harvestPanel.y, LAYOUT.harvestPanel.w, LAYOUT.harvestPanel.h, 12);
  ctx.stroke();
  let worth = 0;
  for (const crop of CROPS) worth += state.harvest[crop.id] * sellPrice(crop, state.day);
  text(ctx, `🧺 Harvest Basket — worth ${worth} 🪙`, LAYOUT.harvestPanel.x + 12, LAYOUT.harvestPanel.y + 20, 15, PALETTE.panelTitle, 'bold');
  const sa = LAYOUT.sellAll;
  ctx.fillStyle = worth > 0 ? PALETTE.buttonGreen : '#b9ac8f';
  rr(ctx, sa.x, sa.y, sa.w, sa.h, 8);
  ctx.fill();
  text(ctx, 'Sell All (S)', sa.x + sa.w / 2, sa.y + 18, 13, '#ffffff', 'bold', 'center');
  for (let i = 0; i < CROPS.length; i += 1) drawHarvestSlot(ctx, state, i, CROPS[i]);

  // Message line.
  text(ctx, state.message, LAYOUT.message.x, LAYOUT.message.y + 22, 16, PALETTE.text);
  text(ctx, 'Keys: 1-5 seeds · W watering can · Space end day · S sell · M sound', LAYOUT.message.x, LAYOUT.message.y + 44, 13, PALETTE.muted);
}

function drawWeatherFx(ctx, state) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120, 170, 220, 0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 42; i += 1) {
      const x = (i * 137 + state.time * 320) % 1320 - 20;
      const y = 112 + ((i * 89 + state.time * 520) % 440);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 20);
      ctx.stroke();
    }
  }
  if (seasonOf(state.day) === 3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 211 + state.time * 24) % 1300 - 10;
      const y = 112 + ((i * 131 + state.time * 44) % 440);
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.weather === 'sunny') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(1236, 150, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
    ctx.beginPath();
    ctx.arc(1236, 150, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.weather === 'cloudy') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (const [cx, cy, w] of [[300, 150, 90], [760, 140, 110]]) {
      const x = ((cx + state.time * 8) % 1500) - 110;
      ctx.beginPath();
      ctx.ellipse(x, cy, w / 2, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(63, 143, 210, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(242, 177, 52, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCursor(ctx, state, player) {
  if (!player.mouse.inside || state.screen !== SCREEN_PLAY) return;
  const { x, y } = player.mouse;
  ctx.save();
  ctx.translate(x, y);
  if (state.tool === TOOL_WATER) {
    ctx.rotate(-0.4);
    ctx.fillStyle = '#3f8fd2';
    rr(ctx, -12, -10, 24, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#2f6da3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(26, -14);
    ctx.stroke();
  } else {
    const crop = CROP_BY_ID[state.selectedCrop];
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, -11, -14, 22, 28, 4);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    rr(ctx, -11, -14, 22, 6, 4);
    ctx.fill();
    drawCrop(ctx, crop, 1, 0, 10, 26);
  }
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(24, 40, 24, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const p = LAYOUT.titlePanel;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.stroke();
  text(ctx, '🌱 Bloomvale', p.x + p.w / 2, p.y + 64, 40, PALETTE.panelTitle, 'bold', 'center');
  text(ctx, 'Grow a garden through four seasons', p.x + p.w / 2, p.y + 100, 18, PALETTE.muted, '', 'center');
  const lines = [
    '1. Pick a seed, click a bed to plant it.',
    '2. Water it with the can — crops grow overnight.',
    '3. Harvest ripe crops, sell them, buy more seeds.',
    '4. Each season has a coin goal. Rain waters free!',
    'Carrots love spring, tomatoes love summer,',
    'pumpkins love autumn — and sunflowers pay big.',
  ];
  lines.forEach((line, i) => text(ctx, line, p.x + p.w / 2, p.y + 150 + i * 28, 16, PALETTE.text, '', 'center'));
  if (state.best > 0) text(ctx, `Best year so far: ${state.best} coins earned`, p.x + p.w / 2, p.y + 356, 15, PALETTE.muted, 'bold', 'center');
  const b = LAYOUT.titleStart;
  ctx.fillStyle = PALETTE.buttonGreen;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'Start Gardening', b.x + b.w / 2, b.y + 37, 20, '#ffffff', 'bold', 'center');
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(24, 40, 24, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const p = LAYOUT.summaryPanel;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.stroke();
  text(ctx, '🌻 Year Complete!', p.x + p.w / 2, p.y + 64, 36, PALETTE.panelTitle, 'bold', 'center');
  const goals = state.goalsMet.filter(Boolean).length;
  const lines = [
    `Coins earned this year: ${state.totalEarned} 🪙`,
    `Season goals met: ${goals} of 4`,
    `Coins in pocket: ${state.coins} 🪙`,
    `Best year: ${state.best} 🪙`,
    goals === 4 ? 'A perfect year — every season goal met! ★' : 'Tip: plant the season’s favourite crop for faster growth.',
  ];
  lines.forEach((line, i) => text(ctx, line, p.x + p.w / 2, p.y + 140 + i * 36, 18, PALETTE.text, i === 4 ? 'bold' : '', 'center'));
  const b = LAYOUT.summaryRestart;
  ctx.fillStyle = PALETTE.buttonGreen;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'Play Again', b.x + b.w / 2, b.y + 37, 20, '#ffffff', 'bold', 'center');
}

/** Draw the whole game for the current state. */
export function render(ctx, state, player) {
  const season = SEASONS[seasonOf(state.day)];
  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 112, FIELD.width, 432);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 8; i += 1) ctx.fillRect(0, 112 + i * 54, FIELD.width, 6);
  drawWeatherFx(ctx, state);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawBeds(ctx, state, player);
  drawGardener(ctx, player, state);
  drawParticles(ctx, state);
  drawBottom(ctx, state);
  drawCursor(ctx, state, player);
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state);
  else if (state.screen === SCREEN_SUMMARY) drawSummary(ctx, state);
}
