// The delivery guide: a stitched line that shows how a stone will set off and
// begin to bend, without showing where everything ends up.
(function (YS) {
  'use strict';

  const { SHEET, STONE } = YS.config;
  const { releaseStone, tracePath } = YS.weights;
  const { closestOnSegment } = YS.geometry;

  /**
   * The part of the path a player may see: it ends a fraction of the way from the
   * hog line to the broom, or at the first stone or yarn in the way.
   */
  function guidePath(world, shot, reach) {
    const path = tracePath(releaseStone(0, 0, shot), 0, 5);
    const limit = SHEET.hogX + (shot.aimX - SHEET.hogX) * reach;
    const live = world.stones.filter((stone) => stone.inPlay);
    const byId = new Map(live.map((stone) => [stone.id, stone]));
    const shown = [];
    let blocked = null;
    for (const point of path) {
      if (point.x > limit) break;
      shown.push(point);
      if (live.some((stone) => Math.hypot(stone.x - point.x, stone.y - point.y) < STONE.radius * 2)) blocked = 'stone';
      else {
        const meets = world.yarns.some((yarn) => {
          const a = byId.get(yarn.a);
          const b = byId.get(yarn.b);
          return a && b && closestOnSegment(a.x, a.y, b.x, b.y, point.x, point.y).distance < STONE.radius;
        });
        if (meets) blocked = 'yarn';
      }
      if (blocked) break;
    }
    return { points: shown, blocked };
  }

  function drawGuide(ctx, view, guide, team, time) {
    const { screenX, screenY } = YS.camera;
    const points = guide.points.map((point) => [screenX(view, point.x), screenY(view, point.y)]);
    if (points.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineDashOffset = -time * 26;
    for (const [width, color] of [[7, 'rgba(16,44,66,0.55)'], [3.5, YS.config.TEAMS[team].light]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash([12, 11]);
      ctx.beginPath();
      points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const [x, y] = points[points.length - 1];
    if (guide.blocked) {
      const size = 9 + Math.sin(time * 7) * 2;
      ctx.strokeStyle = '#1b2233';
      ctx.lineWidth = 7;
      for (const pass of [7, 3]) {
        ctx.lineWidth = pass;
        ctx.strokeStyle = pass === 7 ? '#1b2233' : '#f6f0e2';
        ctx.beginPath();
        ctx.moveTo(x - size, y - size);
        ctx.lineTo(x + size, y + size);
        ctx.moveTo(x + size, y - size);
        ctx.lineTo(x - size, y + size);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  YS.aimLayer = Object.freeze({ guidePath, drawGuide });
})((globalThis.YS = globalThis.YS || {}));
