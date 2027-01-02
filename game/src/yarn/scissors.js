// The second half of the yarn game: each side owns one pair of scissors for the
// whole match and may cut any strand before throwing.
(function (YS) {
  'use strict';

  const { closestOnSegment } = YS.geometry;
  const { pairKey } = YS.yarnPhysics;

  function endsOf(world, yarn) {
    return [world.stones.find((stone) => stone.id === yarn.a), world.stones.find((stone) => stone.id === yarn.b)];
  }

  const keyOf = (yarn) => pairKey(yarn.a, yarn.b);

  /** Key of the strand nearest (x, y) and within `reach` metres, or null. */
  function strandNear(world, x, y, reach = 0.45) {
    let found = null;
    let closest = reach;
    for (const yarn of world.yarns) {
      const [a, b] = endsOf(world, yarn);
      const { distance } = closestOnSegment(a.x, a.y, b.x, b.y, x, y);
      if (distance < closest) {
        closest = distance;
        found = keyOf(yarn);
      }
    }
    return found;
  }

  /** Where the blades would close on the strand with this key, or null. */
  function cutPoint(world, key) {
    const yarn = world.yarns.find((item) => keyOf(item) === key);
    if (!yarn) return null;
    const [a, b] = endsOf(world, yarn);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ax: a.x, ay: a.y, bx: b.x, by: b.y, team: yarn.team };
  }

  const hasScissors = (match, team) => match.scissors[team] > 0;

  const canCut = (match) =>
    !YS.match.isEndOver(match) && hasScissors(match, YS.match.teamToThrow(match)) && match.world.yarns.length > 0;

  /**
   * Cuts one strand for the team about to throw. The pair cannot be tied again
   * this end. Returns where it was cut, or null when the cut is not allowed.
   * The match gets new objects, so shallow copies of it are left untouched.
   */
  function cut(match, key) {
    if (!canCut(match)) return null;
    const team = YS.match.teamToThrow(match);
    const point = cutPoint(match.world, key);
    if (!point) return null;
    const world = YS.world.cloneWorld(match.world);
    world.yarns = world.yarns.filter((yarn) => keyOf(yarn) !== key);
    world.snapped[key] = true;
    match.world = world;
    match.scissors = match.scissors.map((left, side) => (side === team ? left - 1 : left));
    match.stats = Object.assign({}, match.stats, { cuts: match.stats.cuts + 1 });
    return point;
  }

  YS.scissors = Object.freeze({ keyOf, strandNear, cutPoint, hasScissors, canCut, cut });
})((globalThis.YS = globalThis.YS || {}));
