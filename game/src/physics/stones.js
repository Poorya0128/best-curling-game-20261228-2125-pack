// A stone's state and how the ice moves it: friction, rotation, curl and brushing.
(function (YS) {
  'use strict';

  const { ICE } = YS.config;

  function createStone(id, team, x, y) {
    return {
      id,
      team,
      x,
      y,
      vx: 0,
      vy: 0,
      handle: 1,
      angle: 0,
      spin: 0,
      sweep: 0,
      inPlay: true,
      touched: false,
    };
  }

  function cloneStone(stone) {
    return Object.assign({}, stone);
  }

  function speedOf(stone) {
    return Math.hypot(stone.vx, stone.vy);
  }

  /** Sideways pull of a turning stone. It grows as the stone slows down. */
  function curlAcceleration(speed, sweep) {
    return (ICE.curl / (1 + speed * 1.1)) * (1 - ICE.sweepStraighten * sweep);
  }

  /** Advances one stone over the ice for dt seconds. */
  function glide(stone, dt) {
    const speed = speedOf(stone);
    if (speed <= 0) return;
    const ux = stone.vx / speed;
    const uy = stone.vy / speed;
    const friction = ICE.friction * (1 - ICE.sweepGlide * stone.sweep);
    const slowed = speed - friction * dt;
    if (slowed <= 0) {
      stone.vx = 0;
      stone.vy = 0;
      stone.spin = 0;
      return;
    }
    // Curl turns the velocity without adding energy.
    const turn = (stone.handle * curlAcceleration(speed, stone.sweep) * dt) / speed;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    stone.vx = (ux * cos - uy * sin) * slowed;
    stone.vy = (ux * sin + uy * cos) * slowed;
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    stone.angle += stone.spin * dt;
  }

  YS.stones = Object.freeze({ createStone, cloneStone, speedOf, curlAcceleration, glide });
})((globalThis.YS = globalThis.YS || {}));
