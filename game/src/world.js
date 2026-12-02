// Bloomvale's rules: the garden state, planting, watering, harvest, days,
// weather, seasons and season goals. No drawing and no DOM here, only rules.

import {
  CROP_BY_ID, CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  SEASON_GOALS, GOAL_BONUS, WEATHER, GRID, START_COINS, START_SEEDS,
  BEST_KEY,
} from './config.js';
import { createRandom, pickWeighted } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';

/** Season index (0-3) for a day number (1-28). */
export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Day within its season (1-7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Watered days a crop needs to be ready, on the given day. */
export function effectiveDays(crop, day) {
  if (crop.season !== -1 && crop.season === seasonOf(day)) return Math.max(1, crop.days - 1);
  return crop.days;
}

/** Coins one harvested crop sells for, on the given day. */
export function sellPrice(crop, day) {
  return crop.sell + (crop.season !== -1 && crop.season === seasonOf(day) ? 2 : 0);
}

/** Growth stage 0-4 of a bed: 0 seed, 1 sprout, 2 growing, 3 flowering, 4 ready. */
export function bedStage(bed, day) {
  if (!bed.crop) return -1;
  const crop = CROP_BY_ID[bed.crop];
  const days = effectiveDays(crop, day);
  if (bed.progress <= 0) return 0;
  if (bed.progress >= days) return 4;
  return 1 + Math.floor((bed.progress / days) * 3);
}

/** Pixel rect of bed `index` (0-23), row-major, 6 across. */
export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.bedW + GRID.gapX),
    y: GRID.y + row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

/** A fresh game. `seed` drives the weather rolls. */
export function createWorld(seed) {
  const rng = createRandom(seed);
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = START_SEEDS;
    harvest[crop.id] = 0;
  }
  const beds = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) beds.push({ crop: null, progress: 0, watered: false });
  const state = {
    screen: SCREEN_TITLE,
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    totalEarned: 0,
    earnedThisSeason: 0,
    goalsMet: [false, false, false, false],
    seeds,
    harvest,
    beds,
    weather: 'sunny',
    selectedCrop: 'carrot',
    tool: TOOL_PLANT,
    message: 'Pick a seed below, then click an empty bed to plant it.',
    time: 0,
    particles: [],
    best: 0,
  };
  state.weather = rollWeather(state);
  if (state.weather === 'rain') waterAll(state);
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(BEST_KEY) : null;
    state.best = saved === null ? 0 : Number(saved) || 0;
  } catch {
    state.best = 0;
  }
  return state;
}

export function rollWeather(state) {
  return pickWeighted(state.rng, WEATHER).id;
}

export function waterAll(state) {
  for (const bed of state.beds) if (bed.crop) bed.watered = true;
}

export function setMessage(state, text) {
  state.message = text;
}

/** Little water droplets arcing from the can (x, y) toward (tx, ty). */
export function addDroplets(state, x, y, tx, ty) {
  for (let i = 0; i < 10; i += 1) {
    const t = i / 10;
    state.particles.push({
      kind: 'drop',
      x: x + (tx - x) * t + (state.rng() - 0.5) * 14,
      y: y + (ty - y) * t - 14 * t * (1 - t) * 4 + (state.rng() - 0.5) * 8,
      vx: (state.rng() - 0.5) * 20,
      vy: 40 + state.rng() * 40,
      life: 0.5 + state.rng() * 0.3,
      maxLife: 0.8,
    });
  }
}

/** Golden sparkles on a harvest. */
export function addSparkles(state, x, y) {
  for (let i = 0; i < 8; i += 1) {
    state.particles.push({
      kind: 'spark',
      x: x + (state.rng() - 0.5) * 60,
      y: y + (state.rng() - 0.5) * 30,
      vx: (state.rng() - 0.5) * 30,
      vy: -30 - state.rng() * 30,
      life: 0.6 + state.rng() * 0.3,
      maxLife: 0.9,
    });
  }
}

/** Plant the selected seed in bed `index`. Returns true when it worked. */
export function plantAt(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  if (bed.crop) {
    setMessage(state, 'Something is already growing here. Water it or wait for it to ripen.');
    return false;
  }
  const crop = CROP_BY_ID[state.selectedCrop];
  if (state.seeds[crop.id] <= 0) {
    setMessage(state, `No ${crop.name} seeds left — click the + on its seed packet to buy one for ${crop.price} coins.`);
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.progress = 0;
  bed.watered = false;
  setMessage(state, `${crop.name} planted. Water it so it grows by tomorrow.`);
  return true;
}

/** Water bed `index`. Returns true when it worked. */
export function waterAt(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  if (!bed.crop) {
    setMessage(state, 'Nothing to water here — plant a seed first.');
    return false;
  }
  if (bed.watered) {
    setMessage(state, 'This bed is already watered for today.');
    return false;
  }
  bed.watered = true;
  const rect = bedRect(index);
  addDroplets(state, 96, 470, rect.x + rect.w / 2, rect.y + rect.h / 2);
  setMessage(state, 'Watered! This crop will grow overnight.');
  return true;
}

/** Harvest a ready crop from bed `index`. Returns true when it worked. */
export function harvestAt(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return false;
  if (bedStage(bed, state.day) !== 4) {
    setMessage(state, 'Not ripe yet — keep watering it and it will be ready soon.');
    return false;
  }
  const crop = CROP_BY_ID[bed.crop];
  state.harvest[crop.id] += 1;
  const rect = bedRect(index);
  addSparkles(state, rect.x + rect.w / 2, rect.y + rect.h / 2);
  bed.crop = null;
  bed.progress = 0;
  bed.watered = false;
  setMessage(state, `${crop.name} harvested! Sell it from the harvest basket (S) for ${sellPrice(crop, state.day)} coins.`);
  return true;
}

/** Buy one seed of `cropId`. Returns true when it worked. */
export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return false;
  if (state.coins < crop.price) {
    setMessage(state, `Not enough coins for ${crop.name} seeds — sell some harvest first.`);
    return false;
  }
  state.coins -= crop.price;
  state.seeds[cropId] += 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.price} coins.`);
  return true;
}

/** Sell everything in the harvest basket. Returns the coins earned. */
export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n > 0) {
      total += n * sellPrice(crop, state.day);
      count += n;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) {
    setMessage(state, 'The harvest basket is empty — pick ripe crops first.');
    return 0;
  }
  state.coins += total;
  state.totalEarned += total;
  state.earnedThisSeason += total;
  setMessage(state, `Sold ${count} crops for ${total} coins.`);
  checkSeasonGoal(state);
  return total;
}

/** Pay the season-goal bonus once when the season's earnings target is met. */
export function checkSeasonGoal(state) {
  const s = seasonOf(state.day);
  if (!state.goalsMet[s] && state.earnedThisSeason >= SEASON_GOALS[s]) {
    state.goalsMet[s] = true;
    state.coins += GOAL_BONUS;
    setMessage(state, `${SEASONS[s].name} goal met — ${SEASON_GOALS[s]} coins earned! Bonus +${GOAL_BONUS} coins.`);
  }
}

/** Advance one day: watered crops grow, the season may turn, weather rolls. */
export function endDay(state) {
  const rainy = state.weather === 'rain';
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROP_BY_ID[bed.crop];
    if (bed.watered || rainy) bed.progress = Math.min(effectiveDays(crop, state.day), bed.progress + 1);
    bed.watered = false;
  }
  const oldSeason = seasonOf(state.day);
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.screen = SCREEN_SUMMARY;
    if (state.totalEarned > state.best) {
      state.best = state.totalEarned;
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(BEST_KEY, String(state.best));
      } catch {
        // Best score is a nicety; a blocked store must not break the game.
      }
    }
    setMessage(state, 'The year is over — see how your garden did!');
    return;
  }
  const newSeason = seasonOf(state.day);
  if (newSeason !== oldSeason) {
    checkSeasonGoal(state);
    state.earnedThisSeason = 0;
  }
  state.weather = rollWeather(state);
  if (state.weather === 'rain') waterAll(state);
  setMessage(
    state,
    state.weather === 'rain'
      ? `Day ${state.day} — rain! Every bed is watered for free today.`
      : `Day ${state.day} of ${TOTAL_DAYS} — ${SEASONS[newSeason].name}, ${state.weather}. Water your crops!`,
  );
}

/** Advance animation time and particles. */
export function update(state, dt) {
  state.time += dt;
  const alive = [];
  for (const p of state.particles) {
    p.life -= dt;
    if (p.life <= 0) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'drop') p.vy += 260 * dt;
    alive.push(p);
  }
  state.particles = alive;
}
