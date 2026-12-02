// Mouse and keyboard: hit-testing every button, bed and seed packet, and
// turning clicks and keys into the world's actions.

import { FIELD, CROPS, LAYOUT } from './config.js';
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_SUMMARY, TOOL_PLANT, TOOL_WATER,
  bedRect, plantAt, waterAt, harvestAt, buySeed, sellAll, endDay,
  bedStage, setMessage,
} from './world.js';
import { startWatering } from './player.js';
import {
  ensureAudio, setMuted, isMuted,
  playClick, playPlant, playWater, playHarvest, playCoin, playDay, playError,
} from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (FIELD.width / rect.width),
    y: (event.clientY - rect.top) * (FIELD.height / rect.height),
  };
}

function seedSlotRect(index) {
  const s = LAYOUT.seedSlot;
  return { x: s.x + index * (s.w + s.gap), y: s.y, w: s.w, h: s.h };
}

function buyBadgeRect(index) {
  const s = seedSlotRect(index);
  return { x: s.x + s.w - 30, y: s.y + 4, w: 26, h: 26 };
}

function harvestSlotRect(index) {
  const s = LAYOUT.harvestSlot;
  return { x: s.x + index * (s.w + s.gap), y: s.y, w: s.w, h: s.h };
}

function bedAt(x, y) {
  for (let i = 0; i < 24; i += 1) {
    if (inside(x, y, bedRect(i))) return i;
  }
  return -1;
}

function doEndDay(state) {
  endDay(state);
  playDay();
}

function doSellAll(state) {
  const earned = sellAll(state);
  if (earned > 0) playCoin();
  else playError();
}

/**
 * Wire the canvas and the keyboard to `state`. `hooks.restart` rebuilds the
 * world after the year ends; everything else is handled here.
 */
export function attachInput(canvas, state, player, hooks) {
  function clickAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      if (inside(x, y, LAYOUT.titleStart)) {
        state.screen = SCREEN_PLAY;
        ensureAudio();
        playClick();
        setMessage(state, 'Pick a seed below, then click an empty bed to plant it.');
      }
      return;
    }
    if (state.screen === SCREEN_SUMMARY) {
      if (inside(x, y, LAYOUT.summaryRestart)) {
        playClick();
        hooks.restart();
      }
      return;
    }

    if (inside(x, y, LAYOUT.endDay)) {
      doEndDay(state);
      return;
    }
    if (inside(x, y, LAYOUT.sound)) {
      setMuted(!isMuted());
      playClick();
      return;
    }
    if (inside(x, y, LAYOUT.sellAll)) {
      doSellAll(state);
      return;
    }
    if (inside(x, y, LAYOUT.waterTool)) {
      state.tool = state.tool === TOOL_WATER ? TOOL_PLANT : TOOL_WATER;
      setMessage(
        state,
        state.tool === TOOL_WATER
          ? 'Watering can in hand — click a planted bed to water it.'
          : 'Planting mode — pick a seed, then click an empty bed.',
      );
      playClick();
      return;
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(x, y, buyBadgeRect(i))) {
        if (buySeed(state, CROPS[i].id)) playCoin();
        else playError();
        return;
      }
      if (inside(x, y, seedSlotRect(i))) {
        state.selectedCrop = CROPS[i].id;
        state.tool = TOOL_PLANT;
        setMessage(state, `${CROPS[i].name} selected — click an empty bed to plant it (${CROPS[i].price} coins a seed).`);
        playClick();
        return;
      }
    }
    const bed = bedAt(x, y);
    if (bed >= 0) {
      const b = state.beds[bed];
      if (b.crop && bedStage(b, state.day) === 4) {
        if (harvestAt(state, bed)) playHarvest();
        return;
      }
      if (state.tool === TOOL_WATER) {
        if (waterAt(state, bed)) {
          playWater();
          startWatering(player);
        } else playError();
        return;
      }
      if (plantAt(state, bed)) playPlant();
      else playError();
      return;
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    player.mouse.x = p.x;
    player.mouse.y = p.y;
    player.mouse.inside = true;
    player.hoverBed = bedAt(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    player.mouse.inside = false;
    player.hoverBed = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const p = toLogical(canvas, event);
    player.mouse.x = p.x;
    player.mouse.y = p.y;
    player.mouse.inside = true;
    clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen !== SCREEN_PLAY) {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        if (state.screen === SCREEN_TITLE) {
          state.screen = SCREEN_PLAY;
          ensureAudio();
          playClick();
        } else if (state.screen === SCREEN_SUMMARY) {
          hooks.restart();
        }
      }
      return;
    }
    if (event.code === 'Space') {
      event.preventDefault();
      doEndDay(state);
      return;
    }
    const digit = Number(event.key);
    if (digit >= 1 && digit <= CROPS.length) {
      state.selectedCrop = CROPS[digit - 1].id;
      state.tool = TOOL_PLANT;
      playClick();
      return;
    }
    if (event.key === 'w' || event.key === 'W') {
      state.tool = state.tool === TOOL_WATER ? TOOL_PLANT : TOOL_WATER;
      playClick();
      return;
    }
    if (event.key === 's' || event.key === 'S') {
      doSellAll(state);
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      setMuted(!isMuted());
      playClick();
    }
  });
}
