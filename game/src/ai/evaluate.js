// How good the ice looks for one team after a throw.
(function (YS) {
  'use strict';

  const { SHEET, STONE } = YS.config;
  const { scoreEnd, distanceToButton, isInHouse } = YS.scoring;
  const { throwsPerEnd } = YS.match;
  const { isFreeGuard } = YS.boundaries;

  /** True when a stone or a strand of yarn stands between the thrower and `stone`. */
  function isSheltered(world, stone) {
    const live = world.stones.filter((other) => other.inPlay && other !== stone);
    const guarded = live.some((other) => other.x < stone.x - 0.5 && Math.abs(other.y - stone.y) < STONE.radius * 1.6);
    if (guarded) return true;
    const byId = new Map(live.map((other) => [other.id, other]));
    return world.yarns.some((yarn) => {
      const a = byId.get(yarn.a);
      const b = byId.get(yarn.b);
      if (!a || !b || (a.x + b.x) / 2 >= stone.x - 0.3) return false;
      return (a.y - stone.y) * (b.y - stone.y) <= 0;
    });
  }

  /** `match` is the position after the candidate throw has been ruled on. */
  function evaluatePosition(match, team) {
    const world = match.world;
    const progress = match.throwIndex / throwsPerEnd(match);
    const result = scoreEnd(world.stones);
    const points = result.team === null ? 0 : result.team === team ? result.points : -result.points;

    if (match.throwIndex >= throwsPerEnd(match)) {
      // Last stone: taking a single with the hammer is worth less than keeping it.
      const forced = match.hammer === team && match.end < match.ends;
      if (forced && points === 1) return 4;
      if (forced && points === 0) return 7;
      return points * 12;
    }

    let value = points * (3 + 9 * progress);
    const early = Math.max(0, 1 - progress * 1.6);
    for (const stone of world.stones) {
      if (!stone.inPlay) continue;
      const sign = stone.team === team ? 1 : -1;
      const closeness = Math.max(0, 1 - distanceToButton(stone) / (SHEET.houseRadius * 1.6));
      value += sign * closeness * 2.2;
      if (isInHouse(stone) && isSheltered(world, stone)) value += sign * 1.4;
      // Early guards are worth building on, most of all without the hammer.
      if (isFreeGuard(stone)) {
        const lane = Math.abs(stone.y) < 1 ? 3.6 : 2;
        value += sign * early * lane * (stone.team === match.hammer ? 0.6 : 1);
      }
    }
    const byId = new Map(world.stones.map((stone) => [stone.id, stone]));
    for (const yarn of world.yarns) {
      const a = byId.get(yarn.a);
      const b = byId.get(yarn.b);
      // A strand strung across the middle lane in front of the house is a wall.
      const isWall = (a.x + b.x) / 2 < -1.5 && Math.min(a.y, b.y) < 0.5 && Math.max(a.y, b.y) > -0.5;
      value += (yarn.team === team ? 1 : -1) * (1.6 - progress * 0.6 + (isWall ? 3.5 * (1 - progress) : 0));
    }
    return value;
  }

  YS.evaluate = Object.freeze({ evaluatePosition, isSheltered });
})((globalThis.YS = globalThis.YS || {}));
