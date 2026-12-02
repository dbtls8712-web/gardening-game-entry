// The gardener: where they stand, how they hold the watering can, and where
// the mouse is. The gardener is drawn at the garden's left edge, facing the
// beds, the can always in hand.

import { GRID } from './config.js';

/** The gardener stands left of the beds, feet on the garden's bottom row. */
export function createPlayer() {
  return {
    x: 52,
    y: GRID.y + GRID.rows * GRID.bedH + (GRID.rows - 1) * GRID.gapY,
    watering: 0,
    bob: 0,
    mouse: { x: -100, y: -100, inside: false },
    hoverBed: -1,
  };
}

/** Start the can-tilt animation after a successful watering. */
export function startWatering(player) {
  player.watering = 0.9;
}

/** Advance the idle bob and the watering animation. */
export function updatePlayer(player, dt) {
  player.bob += dt;
  if (player.watering > 0) player.watering = Math.max(0, player.watering - dt);
}
