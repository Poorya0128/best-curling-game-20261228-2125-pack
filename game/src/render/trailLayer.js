// What a delivered stone leaves behind: its running edge, and brush strokes that
// show where and how hard the sweepers worked.
(function (YS) {
  'use strict';

  function createTrail() {
    return { points: [], team: 0 };
  }

  function extendTrail(trail, stone) {
    const last = trail.points[trail.points.length - 1];
    if (last && Math.hypot(stone.x - last.x, stone.y - last.y) < 0.075) return;
    trail.points.push({ x: stone.x, y: stone.y, sweep: stone.sweep });
  }

  function drawRibbon(ctx, points, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }

  function drawTrail(ctx, view, trail, strength = 1) {
    if (trail.points.length < 2) return;
    const { screenX, screenY } = YS.camera;
    const first = Math.max(0, trail.points.findIndex((point) => screenX(view, point.x) > -80) - 1);
    const points = trail.points.slice(first).map((point) => [screenX(view, point.x), screenY(view, point.y), point.sweep]);
    if (points.length < 2) return;
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawRibbon(ctx, points, 34, 'rgba(92,158,204,0.20)');
    drawRibbon(ctx, points, 20, 'rgba(255,255,255,0.62)');
    for (const side of [-15, 15]) {
      drawRibbon(ctx, points.map(([x, y]) => [x, y + side]), 2, 'rgba(47,104,150,0.42)');
    }
    const random = YS.random.createRandom(17 + first);
    for (let i = 1; i < points.length; i++) {
      const [x, y, sweep] = points[i];
      if (sweep <= 0.05) continue;
      const [px, py] = points[i - 1];
      const length = Math.hypot(x - px, y - py) || 1;
      const tx = (x - px) / length;
      const ty = (y - py) / length;
      const reach = 10 + sweep * 16 + random.range(-3, 3);
      // Slanted broom strokes from alternate sides, as the two sweepers take
      // turns; deeper blue and longer where the work was harder.
      const side = i % 2 ? 1 : -1;
      const nx = -ty * side;
      const ny = tx * side;
      ctx.strokeStyle = `rgba(30,108,176,${0.2 + sweep * (0.5 + random.range(0, 0.25))})`;
      ctx.lineWidth = 1.8 + sweep * 2.4;
      ctx.beginPath();
      ctx.moveTo(x + nx * reach - tx * 12, y + ny * reach - ty * 12);
      ctx.quadraticCurveTo(x + tx * 5, y + ty * 5, x - nx * reach * 0.55 + tx * 3, y - ny * reach * 0.55 + ty * 3);
      ctx.stroke();
      if (random.next() < sweep * 0.5) {
        const sx = x + random.range(-26, 26);
        const sy = y + random.range(-30, 30);
        const size = random.range(3, 7);
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx - size, sy);
        ctx.lineTo(sx + size, sy);
        ctx.moveTo(sx, sy - size);
        ctx.lineTo(sx, sy + size);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  YS.trailLayer = Object.freeze({ createTrail, extendTrail, drawTrail });
})((globalThis.YS = globalThis.YS || {}));
