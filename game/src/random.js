// Seeded randomness for Gobble Escape!: the same seed always deals the same
// run, so the screenshot scenes are reproducible and the game is fair to
// test. mulberry32 is small, fast and good enough for spawning.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max] from the seeded stream. */
export function rangeInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** A float in [min, max) from the seeded stream. */
export function rangeFloat(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one entry of `items` from the seeded stream. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
