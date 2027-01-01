// Weight and line: turning a skip's call into a release speed, and tracing the
// path a lone stone would take.
(function (YS) {
  'use strict';

  const { SHEET, ICE, DT } = YS.config;
  const { createStone, glide, speedOf } = YS.stones;
  const { lerp, clamp } = YS.geometry;

  // The gauge runs from 0 to 1. Each knot pairs a gauge position with the spot,
  // measured along x, where an unswept stone of that weight would stop.
  const KNOTS = [
    [0, -6.0],
    [0.2, -3.2],
    [0.45, -0.9],
    [0.62, 1.2],
    [0.72, 3.5],
    [0.86, 11],
    [1, 24],
  ];

  const ZONES = [
    { to: 0.3, name: 'Guard' },
    { to: 0.64, name: 'Draw' },
    { to: 0.76, name: 'Tap' },
    { to: 0.9, name: 'Hit' },
    { to: 1.01, name: 'Peel' },
  ];

  // Where an unswept stone of a given weight comes to rest, in skip's words.
  const RESTS = [
    [-4, 'long guard'],
    [-2.1, 'guard'],
    [-0.7, 'top of the house'],
    [0.5, 'the button'],
    [1.85, 'back of the house'],
    [6, 'taps one back'],
    [15, 'clears one stone'],
    [Infinity, 'clears everything'],
  ];

  function interpolate(table, value, from, to) {
    for (let i = 1; i < table.length; i++) {
      const low = table[i - 1];
      const high = table[i];
      if (value <= high[from] || i === table.length - 1) {
        return lerp(low[to], high[to], (value - low[from]) / (high[from] - low[from]));
      }
    }
    return table[0][to];
  }

  const stopForGauge = (gauge) => interpolate(KNOTS, clamp(gauge, 0, 1), 0, 1);
  const gaugeForStop = (stopX) => clamp(interpolate(KNOTS, stopX, 1, 0), 0, 1);
  const speedForStop = (stopX) => Math.sqrt(2 * ICE.friction * Math.max(0.5, stopX - SHEET.releaseX));
  const stopForSpeed = (speed) => SHEET.releaseX + (speed * speed) / (2 * ICE.friction);
  const zoneName = (gauge) => ZONES.find((zone) => gauge < zone.to).name;
  const restName = (gauge) => RESTS.find(([limit]) => stopForGauge(gauge) < limit)[1];

  /** A stone released at the near hog line toward the broom at (aimX, aimY). */
  function releaseStone(id, team, shot) {
    const stone = createStone(id, team, SHEET.releaseX, 0);
    const dx = shot.aimX - SHEET.releaseX;
    const length = Math.hypot(dx, shot.aimY);
    stone.vx = (dx / length) * shot.speed;
    stone.vy = (shot.aimY / length) * shot.speed;
    stone.handle = shot.handle;
    stone.spin = shot.handle * 2.4;
    stone.angle = -shot.handle * 0.6;
    return stone;
  }

  /** Path of a lone stone, sampled every `every` steps, ignoring everything else. */
  function tracePath(stone, sweep = 0, every = 12) {
    const probe = Object.assign({}, stone, { sweep });
    const points = [{ x: probe.x, y: probe.y, speed: speedOf(probe) }];
    for (let i = 1; i < 12000 && speedOf(probe) > 0; i++) {
      glide(probe, DT);
      if (i % every === 0) points.push({ x: probe.x, y: probe.y, speed: speedOf(probe) });
    }
    points.push({ x: probe.x, y: probe.y, speed: 0 });
    return points;
  }

  YS.weights = Object.freeze({
    ZONES,
    stopForGauge,
    gaugeForStop,
    speedForStop,
    stopForSpeed,
    zoneName,
    restName,
    releaseStone,
    tracePath,
  });
})((globalThis.YS = globalThis.YS || {}));
