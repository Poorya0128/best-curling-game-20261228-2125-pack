// What a delivered stone leaves behind: its running edge, and brush strokes that
// show where and how hard the sweepers worked.
(function (YS) {
  'use strict';

  /** Seconds after the stone rests until the unswept ghost is gone, and how long it takes to fade. */
  const GHOST_GONE = 2.2;
  const GHOST_FADE = 0.8;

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

  /** The polished track, its width swelling wherever the brooms worked. */
  function drawTrack(ctx, points) {
    const half = (sweep) => 12 + sweep * 11;
    const edge = (side) =>
      points.map(([x, y, sweep], i) => {
        const [ax, ay] = points[Math.max(0, i - 1)];
        const [bx, by] = points[Math.min(points.length - 1, i + 1)];
        const length = Math.hypot(bx - ax, by - ay) || 1;
        return [x - ((by - ay) / length) * half(sweep) * side, y + ((bx - ax) / length) * half(sweep) * side];
      });
    const left = edge(1);
    const right = edge(-1).reverse();
    const start = points[0][0];
    const finish = points[points.length - 1][0] + 1;
    const fade = ctx.createLinearGradient(start, 0, finish, 0);
    fade.addColorStop(0, 'rgba(120,182,224,0.18)');
    fade.addColorStop(1, 'rgba(70,150,210,0.52)');
    ctx.fillStyle = fade;
    ctx.beginPath();
    [...left, ...right].forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    drawRibbon(ctx, left, 2.2, 'rgba(38,96,150,0.5)');
    drawRibbon(ctx, right, 2.2, 'rgba(38,96,150,0.5)');
    drawRibbon(ctx, points, 9, 'rgba(255,255,255,0.75)');
  }

  /**
   * One broom stroke, slanting in from alternate edges as the two sweepers take
   * turns. Harder work leaves longer, deeper-coloured strokes.
   */
  function drawStroke(ctx, x, y, tx, ty, side, sweep, random) {
    const reach = 10 + sweep * 13 + random.range(-2, 2);
    const nx = -ty * side;
    const ny = tx * side;
    const back = 13 + sweep * 5;
    ctx.strokeStyle = `rgba(${Math.round(70 - sweep * 46)},${Math.round(140 - sweep * 50)},${Math.round(200 - sweep * 40)},${0.3 + sweep * 0.5 + random.range(-0.08, 0.08)})`;
    ctx.lineWidth = 2 + sweep * 1.8;
    ctx.beginPath();
    ctx.moveTo(x + nx * reach - tx * back, y + ny * reach - ty * back);
    ctx.quadraticCurveTo(x + nx * reach * 0.35, y + ny * reach * 0.35, x + tx * 3 - nx * 2, y + ty * 3 - ny * 2);
    ctx.stroke();
  }

  function drawSparkle(ctx, x, y, size) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size);
    ctx.lineTo(x, y + size);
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
    drawTrack(ctx, points);
    // Each stroke is seeded by its place on the ice, so it stays put as the
    // camera moves.
    for (let i = 1; i < points.length; i++) {
      const [x, y, sweep] = points[i];
      const [px, py] = points[i - 1];
      const length = Math.hypot(x - px, y - py) || 1;
      const dice = YS.random.createRandom((first + i) * 7919);
      if (sweep <= 0.05) continue;
      drawStroke(ctx, x, y, (x - px) / length, (y - py) / length, (first + i) % 2 ? 1 : -1, sweep, dice);
      if (dice.next() < sweep * 0.28) drawSparkle(ctx, x + dice.range(-22, 22), y + dice.range(-30, 30), dice.range(3, 7));
    }
    ctx.restore();
  }

  /**
   * The unswept path beside the real one: dashed, as far as the real stone has
   * got, with a hollow stone where it would have stopped once the real one has
   * carried past that spot or come to rest.
   */
  /** The unswept path up to the stone; after the stone rests it lingers a moment, then fades. */
  function drawGhost(ctx, view, ghost, stone, time) {
    // After a hit the two paths no longer compare, so the ghost goes.
    if (!ghost || (ghost.done && ghost.stopX !== Infinity)) return;
    const fade = ghost.done ? Math.min(1, (GHOST_GONE - (time - ghost.doneAt)) / GHOST_FADE) : 1;
    if (!(fade > 0)) return;
    const { screenX, screenY } = YS.camera;
    const reach = ghost.done ? ghost.stopX : Math.min(ghost.stopX, stone ? stone.x : -Infinity);
    const points = ghost.points.filter((point) => point.x <= reach).map((point) => [screenX(view, point.x), screenY(view, point.y)]);
    if (points.length < 2) return;
    const { light, dark } = YS.config.TEAMS[ghost.team];
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.setLineDash([10, 9]);
    for (const [width, color] of [[7, 'rgba(27,34,51,0.55)'], [3.5, light]]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    const end = ghost.points[ghost.points.length - 1];
    const passed = ghost.done || (stone && stone.x > end.x + 0.3);
    if (passed && ghost.stopX === Infinity && points.length === ghost.points.length) {
      const [x, y] = points[points.length - 1];
      for (const [width, color] of [[6, dark], [2.5, light]]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        YS.felt.circle(ctx, x, y, YS.config.STONE.radius * view.scale);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      YS.stitchFont.write(ctx, 'NO BROOMS', x, y + 27, 2.2, light, { align: 'center', shadow: '#1b2233' });
    }
    ctx.restore();
  }

  YS.trailLayer = Object.freeze({
    drawGhost, createTrail, extendTrail, drawTrail });
})((globalThis.YS = globalThis.YS || {}));
