// Who gets tied to whom once the ice is still.
(function (YS) {
  'use strict';

  const { STONE, YARN } = YS.config;
  const { closestOnSegment, segmentsCross, distance } = YS.geometry;
  const { createYarn, pairKey } = YS.yarnPhysics;

  function tiesOn(world, id) {
    let count = 0;
    for (const yarn of world.yarns) if (yarn.a === id || yarn.b === id) count++;
    return count;
  }

  function isTied(world, idA, idB) {
    const key = pairKey(idA, idB);
    return world.yarns.some((yarn) => pairKey(yarn.a, yarn.b) === key);
  }

  /** A strand may not run through a third stone or across another strand. */
  function pathIsClear(world, a, b) {
    for (const stone of world.stones) {
      if (!stone.inPlay || stone === a || stone === b) continue;
      if (closestOnSegment(a.x, a.y, b.x, b.y, stone.x, stone.y).distance < STONE.radius * 1.15) return false;
    }
    const byId = new Map(world.stones.map((stone) => [stone.id, stone]));
    return !world.yarns.some((yarn) => {
      const c = byId.get(yarn.a);
      const d = byId.get(yarn.b);
      return segmentsCross(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y);
    });
  }

  /** Ties every eligible pair, shortest first, and returns the new yarns. */
  function tieNeighbours(world) {
    const candidates = [];
    const live = world.stones.filter((stone) => stone.inPlay);
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        if (a.team !== b.team) continue;
        const length = distance(a.x, a.y, b.x, b.y);
        if (length <= YARN.tieRange) candidates.push({ a, b, length });
      }
    }
    candidates.sort((p, q) => p.length - q.length);
    const tied = [];
    for (const { a, b } of candidates) {
      if (world.snapped[pairKey(a.id, b.id)] || isTied(world, a.id, b.id)) continue;
      if (tiesOn(world, a.id) >= YARN.tiesPerStone || tiesOn(world, b.id) >= YARN.tiesPerStone) continue;
      if (!pathIsClear(world, a, b)) continue;
      const yarn = createYarn(a, b, a.team);
      world.yarns.push(yarn);
      tied.push(yarn);
    }
    return tied;
  }

  YS.tying = Object.freeze({ tieNeighbours, tiesOn, isTied });
})((globalThis.YS = globalThis.YS || {}));
