// The screenshot scenes behind ?shot=cover|spring|harvest|winter. Each one
// plays the real rules forward from a fresh world, planting and watering on a
// fixed schedule, so the frame is what a real game looks like at that moment
// and the same seed always gives the same frame.

import { SCREEN_PLAY, TOOL_WATER, plantAt, waterAt, endDay, setMessage, bedRect } from './world.js';

/** Plant and water on a fixed day-by-day schedule up to `targetDay`. */
function runSchedule(state, schedule, targetDay) {
  state.seeds = { carrot: 30, strawberry: 30, tomato: 30, pumpkin: 30, sunflower: 30 };
  for (let day = 1; day < targetDay; day += 1) {
    const entry = schedule.find((s) => s.day === day);
    if (entry) {
      for (const [bed, crop] of entry.plant) {
        state.selectedCrop = crop;
        plantAt(state, bed);
      }
    }
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      if (bed.crop && !bed.watered) waterAt(state, i);
    }
    endDay(state);
  }
  const entry = schedule.find((s) => s.day === targetDay);
  if (entry) {
    for (const [bed, crop] of entry.plant) {
      state.selectedCrop = crop;
      plantAt(state, bed);
    }
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      if (bed.crop && !bed.watered) waterAt(state, i);
    }
  }
}

function finishScene(state, player, opts) {
  state.screen = SCREEN_PLAY;
  state.time = 0.6;
  state.coins = opts.coins;
  state.harvest = opts.harvest;
  state.seeds = opts.seeds;
  state.earnedThisSeason = opts.earned;
  state.goalsMet = opts.goals;
  state.weather = opts.weather;
  state.tool = TOOL_WATER;
  state.selectedCrop = opts.selectedCrop;
  setMessage(state, opts.message);
  const rect = bedRect(opts.mouseBed);
  player.mouse.x = rect.x + rect.w / 2;
  player.mouse.y = rect.y + rect.h / 2;
  player.mouse.inside = true;
  player.hoverBed = opts.mouseBed;
}

const SCENES = {
  // Summer day 10: every growth stage on screen at once — the cover.
  cover: {
    targetDay: 10,
    schedule: [
      { day: 3, plant: [[20, 'sunflower'], [21, 'sunflower']] },
      { day: 7, plant: [[18, 'pumpkin'], [19, 'pumpkin'], [6, 'strawberry'], [7, 'strawberry']] },
      { day: 8, plant: [[0, 'carrot'], [1, 'carrot'], [22, 'pumpkin'], [23, 'pumpkin'], [12, 'tomato'], [13, 'tomato']] },
      { day: 9, plant: [[2, 'carrot'], [3, 'carrot'], [8, 'strawberry'], [9, 'strawberry'], [14, 'tomato'], [15, 'tomato']] },
      { day: 10, plant: [[4, 'carrot'], [5, 'carrot'], [10, 'strawberry'], [11, 'strawberry'], [16, 'tomato'], [17, 'tomato']] },
    ],
    opts: {
      coins: 214,
      harvest: { carrot: 6, strawberry: 4, tomato: 5, pumpkin: 2, sunflower: 1 },
      seeds: { carrot: 3, strawberry: 2, tomato: 4, pumpkin: 2, sunflower: 1 },
      earned: 132,
      goals: [true, false, false, false],
      weather: 'sunny',
      selectedCrop: 'tomato',
      mouseBed: 14,
      message: 'Watered! This crop will grow overnight.',
    },
  },
  // Spring day 3: fresh planting in the rain.
  spring: {
    targetDay: 3,
    schedule: [
      { day: 1, plant: [[6, 'strawberry'], [7, 'strawberry'], [8, 'strawberry'], [12, 'tomato'], [13, 'tomato'], [14, 'tomato'], [18, 'pumpkin'], [19, 'pumpkin']] },
      { day: 2, plant: [[0, 'carrot'], [1, 'carrot'], [2, 'carrot']] },
      { day: 3, plant: [[3, 'carrot'], [4, 'carrot'], [5, 'carrot'], [9, 'strawberry'], [10, 'strawberry'], [11, 'strawberry']] },
    ],
    opts: {
      coins: 52,
      harvest: { carrot: 1, strawberry: 0, tomato: 0, pumpkin: 0, sunflower: 0 },
      seeds: { carrot: 2, strawberry: 3, tomato: 2, pumpkin: 3, sunflower: 4 },
      earned: 18,
      goals: [false, false, false, false],
      weather: 'rain',
      selectedCrop: 'carrot',
      mouseBed: 7,
      message: 'Day 3 — rain! Every bed is watered for free today.',
    },
  },
  // Autumn day 18: the harvest is piling up.
  harvest: {
    targetDay: 18,
    schedule: [
      { day: 10, plant: [[21, 'sunflower'], [22, 'sunflower'], [23, 'sunflower']] },
      { day: 13, plant: [[18, 'pumpkin'], [19, 'pumpkin'], [20, 'pumpkin']] },
      { day: 15, plant: [[6, 'strawberry'], [7, 'strawberry'], [8, 'strawberry'], [12, 'tomato'], [13, 'tomato'], [14, 'tomato']] },
      { day: 16, plant: [[0, 'carrot'], [1, 'carrot'], [2, 'carrot'], [15, 'tomato'], [16, 'tomato'], [17, 'tomato']] },
      { day: 17, plant: [[3, 'carrot'], [4, 'carrot'], [5, 'carrot'], [9, 'strawberry'], [10, 'strawberry'], [11, 'strawberry']] },
    ],
    opts: {
      coins: 386,
      harvest: { carrot: 6, strawberry: 4, tomato: 8, pumpkin: 5, sunflower: 3 },
      seeds: { carrot: 2, strawberry: 2, tomato: 3, pumpkin: 1, sunflower: 2 },
      earned: 188,
      goals: [true, true, false, false],
      weather: 'sunny',
      selectedCrop: 'pumpkin',
      mouseBed: 18,
      message: 'Pumpkins are ripe — click one to harvest it!',
    },
  },
  // Winter day 24: the year is nearly done, snow on the grass.
  winter: {
    targetDay: 24,
    schedule: [
      { day: 18, plant: [[18, 'sunflower'], [19, 'sunflower'], [20, 'sunflower']] },
      { day: 20, plant: [[21, 'pumpkin'], [22, 'pumpkin'], [23, 'pumpkin']] },
      { day: 21, plant: [[0, 'carrot'], [1, 'carrot'], [2, 'carrot']] },
      { day: 22, plant: [[6, 'tomato'], [7, 'tomato'], [8, 'tomato']] },
      { day: 23, plant: [[12, 'strawberry'], [13, 'strawberry'], [3, 'carrot'], [4, 'carrot']] },
      { day: 24, plant: [[9, 'sunflower'], [10, 'sunflower']] },
    ],
    opts: {
      coins: 512,
      harvest: { carrot: 3, strawberry: 1, tomato: 2, pumpkin: 4, sunflower: 2 },
      seeds: { carrot: 1, strawberry: 2, tomato: 1, pumpkin: 2, sunflower: 0 },
      earned: 240,
      goals: [true, true, true, false],
      weather: 'cloudy',
      selectedCrop: 'sunflower',
      mouseBed: 18,
      message: 'Winter is here — sunflowers still pay best. Four days left!',
    },
  },
};

/** Set `state` to the named scene and return the screen to draw. */
export function stageShot(name, state, player) {
  const scene = SCENES[name] || SCENES.cover;
  runSchedule(state, scene.schedule, scene.targetDay);
  finishScene(state, player, scene.opts);
  return { screen: SCREEN_PLAY };
}
