// Hog line and free guard zone rulings, applied once the stones stop.
(function (YS) {
  'use strict';

  const { SHEET, STONE, RULES } = YS.config;
  const { isInHouse } = YS.scoring;
  const { removeStone } = YS.world;

  const isPastHogLine = (stone) => stone.x - STONE.radius > SHEET.hogX;

  /**
   * Removes stones that came to rest short of the far hog line. A delivered
   * stone that struck another stone is allowed to stay.
   */
  function enforceHogLine(world, deliveredId, events) {
    for (const stone of world.stones) {
      if (!stone.inPlay || isPastHogLine(stone)) continue;
      if (stone.id === deliveredId && stone.touched) continue;
      removeStone(stone, 'hog', events);
    }
  }

  /** Between the hog line and the tee line, outside the house. */
  function isFreeGuard(stone) {
    return stone.inPlay && isPastHogLine(stone) && stone.x < SHEET.teeX && !isInHouse(stone);
  }

  /**
   * True when this throw removed an opponent's free guard while the rule still
   * protects it.
   */
  function breaksFreeGuard(before, after, team, throwIndex) {
    if (throwIndex >= RULES.freeGuardThrows) return false;
    const now = new Map(after.stones.map((stone) => [stone.id, stone]));
    return before.stones.some((stone) => stone.team !== team && isFreeGuard(stone) && !now.get(stone.id).inPlay);
  }

  YS.boundaries = Object.freeze({ isPastHogLine, isFreeGuard, enforceHogLine, breaksFreeGuard });
})((globalThis.YS = globalThis.YS || {}));
