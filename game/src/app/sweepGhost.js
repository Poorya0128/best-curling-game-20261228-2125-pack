// What the brooms did. At the first stroke of a throw, the path the stone would
// have taken unswept is worked out; it is drawn beside the real track as the
// stone gets there, and once the stone rests the distance gained is called out
// while the ghost fades before the next stone.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;

  /** Call every step of a throw, after the brooms have been set for that step. */
  function watchSweep(app, stone) {
    const ghost = app.ghost;
    if (!ghost) {
      if (stone.sweep > 0.05 && !stone.touched && !stone.touchedYarn) {
        app.ghost = { team: stone.team, points: YS.weights.tracePath(Object.assign({}, stone), 0, 6), stopX: Infinity, gain: 0, done: false };
      }
      return;
    }
    // Once the stone meets a stone or a strand the two paths no longer compare.
    if ((stone.touched || stone.touchedYarn) && ghost.stopX === Infinity) ghost.stopX = stone.x;
  }

  /** The stone has stopped: note how far the brooms carried it. */
  function settleGhost(app, stone) {
    const ghost = app.ghost;
    if (!ghost || ghost.done) return;
    ghost.done = true;
    ghost.doneAt = app.time;
    if (!stone || !stone.inPlay || ghost.stopX !== Infinity) return;
    ghost.gain = stone.x - ghost.points[ghost.points.length - 1].x;
    if (ghost.gain > 0.15) {
      YS.banners.shout(app.banners, `+${ghost.gain.toFixed(1)} M SWEPT`, stone.x, stone.y + 0.9, TEAMS[stone.team].light);
    }
  }

  YS.sweepGhost = Object.freeze({ watchSweep, settleGhost });
})((globalThis.YS = globalThis.YS || {}));
