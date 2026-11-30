// Ember Clash — a tiny seeded RNG so staged screenshots and replays are exact.
// One clear job: deterministic numbers; gameplay never reads Math.random.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function pickRng(rng, min, max) {
  return min + rng() * (max - min);
}
