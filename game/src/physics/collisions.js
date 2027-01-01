// Equal-mass stone on stone collisions.
(function (YS) {
  'use strict';

  const { STONE } = YS.config;

  /**
   * Separates two overlapping stones and exchanges momentum along the line of
   * centres. Returns the closing speed, or 0 when they did not collide.
   */
  function collideStones(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const reach = STONE.radius * 2;
    const distSq = dx * dx + dy * dy;
    if (distSq >= reach * reach || distSq === 0) return 0;
    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    const push = (reach - dist) / 2;
    a.x -= nx * push;
    a.y -= ny * push;
    b.x += nx * push;
    b.y += ny * push;
    const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (closing <= 0) return 0;
    const impulse = (closing * (1 + STONE.restitution)) / 2;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
    // A struck stone picks up a little of the other's rotation.
    const tangential = (a.vx - b.vx) * -ny + (a.vy - b.vy) * nx;
    a.spin += tangential * 0.5;
    b.spin += tangential * 0.5;
    a.touched = true;
    b.touched = true;
    return closing;
  }

  YS.collisions = Object.freeze({ collideStones });
})((globalThis.YS = globalThis.YS || {}));
