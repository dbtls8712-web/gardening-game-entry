// A small seeded random number generator: the same seed always gives the same
// sequence, which is what makes the screenshot scenes repeatable.

/** Returns a function that yields a number in [0, 1) from the given seed. */
export function createRandom(seed) {
  let state = (seed | 0) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Picks one entry from a weighted table [{id, weight, ...}] using `random`. */
export function pickWeighted(random, table) {
  let total = 0;
  for (const entry of table) total += entry.weight;
  let roll = random() * total;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }
  return table[table.length - 1];
}

/** An integer in [min, max] inclusive. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
