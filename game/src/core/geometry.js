// Small 2D helpers shared by physics, rules, AI and drawing.
(function (YS) {
  'use strict';

  function clamp(value, low, high) {
    return value < low ? low : value > high ? high : value;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function distance(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  /** Closest point to (px, py) on the segment a-b, with its position t in 0..1. */
  function closestOnSegment(ax, ay, bx, by, px, py) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1) : 0;
    const x = ax + dx * t;
    const y = ay + dy * t;
    return { x, y, t, distance: Math.hypot(px - x, py - y) };
  }

  /** True when segments p-q and r-s properly cross each other. */
  function segmentsCross(px, py, qx, qy, rx, ry, sx, sy) {
    const side = (ax, ay, bx, by, cx, cy) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
    return (
      side(px, py, qx, qy, rx, ry) * side(px, py, qx, qy, sx, sy) < 0 &&
      side(rx, ry, sx, sy, px, py) * side(rx, ry, sx, sy, qx, qy) < 0
    );
  }

  YS.geometry = Object.freeze({ clamp, lerp, distance, closestOnSegment, segmentsCross });
})((globalThis.YS = globalThis.YS || {}));
