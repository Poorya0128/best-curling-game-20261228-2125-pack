// Finds the broom position (and weight) that sends a lone stone where the skip wants it.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { releaseStone, tracePath, speedForStop, stopForSpeed } = YS.weights;

  function pathOf(shot, sweep) {
    return tracePath(releaseStone(0, 0, shot), sweep, 6);
  }

  /** y of a path where it crosses x, or of its end when it stops short. */
  function crossingAt(path, x) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      if (b.x >= x) {
        const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
        return a.y + (b.y - a.y) * t;
      }
    }
    return path[path.length - 1].y;
  }

  const broomLever = (x) => (x - SHEET.releaseX) / (SHEET.teeX - SHEET.releaseX);

  /** Shot that comes to rest on (x, y). */
  function solveDraw(x, y, handle) {
    const shot = { aimX: SHEET.teeX, aimY: y - handle * 1.1, speed: speedForStop(x), handle };
    let stop = x;
    for (let i = 0; i < 3; i++) {
      const path = pathOf(shot, 0);
      const end = path[path.length - 1];
      stop += x - end.x;
      shot.speed = speedForStop(stop);
      shot.aimY += (y - end.y) / broomLever(x);
    }
    return shot;
  }

  /** Shot that passes through (x, y) at the given release speed. */
  function solveHit(x, y, handle, speed) {
    const shot = { aimX: SHEET.teeX, aimY: y - handle * 0.5, speed, handle };
    for (let i = 0; i < 3; i++) {
      shot.aimY += (y - crossingAt(pathOf(shot, 0), x)) / broomLever(x);
    }
    return shot;
  }

  YS.solver = Object.freeze({ pathOf, crossingAt, solveDraw, solveHit, stopForSpeed });
})((globalThis.YS = globalThis.YS || {}));
