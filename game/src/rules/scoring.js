// Measuring the house and counting an end.
(function (YS) {
  'use strict';

  const { SHEET, STONE } = YS.config;

  const distanceToButton = (stone) => Math.hypot(stone.x - SHEET.teeX, stone.y);
  const isInHouse = (stone) => stone.inPlay && distanceToButton(stone) <= SHEET.houseRadius + STONE.radius;

  /** Stones touching the house, nearest the button first. */
  function rankHouse(stones) {
    return stones
      .filter(isInHouse)
      .map((stone) => ({ stone, distance: distanceToButton(stone) }))
      .sort((a, b) => a.distance - b.distance);
  }

  /**
   * The team with the stone nearest the button scores one point for every stone
   * it has closer than the other team's best. An empty house is a blank end.
   */
  function scoreEnd(stones) {
    const ranked = rankHouse(stones);
    if (!ranked.length) return { team: null, points: 0, counting: [], ranked };
    const team = ranked[0].stone.team;
    const counting = [];
    for (const entry of ranked) {
      if (entry.stone.team !== team) break;
      counting.push(entry.stone.id);
    }
    return { team, points: counting.length, counting, ranked };
  }

  YS.scoring = Object.freeze({ distanceToButton, isInHouse, rankHouse, scoreEnd });
})((globalThis.YS = globalThis.YS || {}));
