// Bloomvale's boot: build the world, wire input, run the fixed-step loop.
// With ?shot=cover|spring|harvest|winter&seed=1 the page stages that scene
// instead of the title screen, for screenshots.

import { FIELD, STEP } from './config.js';
import { createWorld, update } from './world.js';
import { createPlayer, updatePlayer } from './player.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Collected for the play-test harness: any uncaught page error lands here.
window.__errors = [];
window.addEventListener('error', (event) => {
  window.__errors.push(String((event && event.message) || 'unknown error'));
});

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam === null ? (Date.now() % 2147483647) : Number(seedParam) || 1;

const state = createWorld(seed);
const player = createPlayer();

const shot = params.get('shot');
if (shot) stageShot(shot, state, player);

attachInput(canvas, state, player, {
  restart() {
    const fresh = createWorld((Math.random() * 1000000000) | 0);
    // Keep the same object the input handlers close over.
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    state.screen = 'play';
  },
});

let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(state, STEP);
    updatePlayer(player, STEP);
    acc -= STEP;
  }
  render(ctx, state, player);
  requestAnimationFrame(frame);
}

render(ctx, state, player);
requestAnimationFrame(frame);
