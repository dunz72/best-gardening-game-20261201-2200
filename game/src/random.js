// A tiny seeded generator (mulberry32) so a screenshot scene replays exactly.
// Interactive play seeds it from the clock; staged shots pass a fixed seed.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `items` using `random`; deterministic for a fixed seed. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}
