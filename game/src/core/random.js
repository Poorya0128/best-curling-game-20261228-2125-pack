// Seeded random numbers, so a match, a skip's errors and the scenery all replay.
(function (YS) {
  'use strict';

  function createRandom(seed) {
    let state = seed >>> 0 || 1;

    function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    return {
      next,
      range: (low, high) => low + next() * (high - low),
      int: (low, high) => Math.floor(low + next() * (high - low + 1)),
      pick: (list) => list[Math.floor(next() * list.length)],
      gaussian() {
        const u = Math.max(next(), 1e-9);
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next());
      },
    };
  }

  YS.random = Object.freeze({ createRandom });
})((globalThis.YS = globalThis.YS || {}));
