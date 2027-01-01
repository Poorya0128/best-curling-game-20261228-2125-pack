// Slow snow over the whole fair. Each flake's path is a function of time, so
// nothing needs to be stored or updated.
(function (YS) {
  'use strict';

  const FLAKES = 130;

  let flakes = null;

  function scatter() {
    const random = YS.random.createRandom(211);
    flakes = Array.from({ length: FLAKES }, () => ({
      x: random.next(),
      y: random.next(),
      size: random.range(0.9, 2.7),
      fall: random.range(0.012, 0.036),
      sway: random.range(6, 22),
      phase: random.range(0, 6.28),
    }));
  }

  function drawSnow(ctx, view, time, color, strength) {
    if (!flakes) scatter();
    ctx.save();
    for (const flake of flakes) {
      const x = flake.x * view.width + Math.sin(time * 0.6 + flake.phase) * flake.sway;
      const y = ((flake.y + time * flake.fall) % 1) * view.height;
      ctx.globalAlpha = (0.35 + flake.size * 0.2) * strength;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, flake.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  YS.snowfall = Object.freeze({ drawSnow });
})((globalThis.YS = globalThis.YS || {}));
