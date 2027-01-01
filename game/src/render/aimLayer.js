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

  /** Which side of its mark each call's words took: chosen once, kept for the whole call. */
  const callSides = new WeakMap();
  const CALL_CELL = 2.8;
  const CALL_HEIGHT = CALL_CELL * 7.5;
  const callRadius = (view) => STONE.radius * view.scale * 1.5;

  /**
   * The top of a call's words: above its mark, or below it when a shout still
   * rising there (`avoid`, screen boxes) or the upper rail is in the way.
   */
  function callTop(view, intent, avoid = []) {
    const { screenX, screenY } = YS.camera;
    const x = screenX(view, intent.x);
    const y = screenY(view, intent.y);
    const spots = [y - callRadius(view) - 30, y + callRadius(view) + 12];
    if (!callSides.has(intent)) {
      const half = YS.stitchFont.widthOf(YS.candidates.callOf(intent), CALL_CELL) / 2;
      const clear = (top) =>
        top >= screenY(view, -SHEET.halfWidth) &&
        top + CALL_HEIGHT <= screenY(view, SHEET.halfWidth) &&
        !avoid.some((box) => box.x < x + half && x - half < box.x + box.width && box.y < top + CALL_HEIGHT && top < box.y + box.height);
      callSides.set(intent, !clear(spots[0]) && clear(spots[1]) ? 1 : 0);
    }
    return spots[callSides.get(intent)];
  }

  /** The computer skip's call: a ring where it wants the stone, or sights on its target. */
  function drawCall(ctx, view, intent, team, time, avoid = []) {
    const { screenX, screenY } = YS.camera;
    const x = screenX(view, intent.x);
    const y = screenY(view, intent.y);
    const radius = callRadius(view);
    const { light } = YS.config.TEAMS[team];
    ctx.save();
    ctx.lineDashOffset = -time * 20;
    ctx.setLineDash([7, 6]);
    for (const [width, color] of [[6, '#1b2233'], [3, light]]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      YS.felt.circle(ctx, x, y, radius);
      ctx.stroke();
      if (YS.candidates.isHit(intent)) {
        ctx.beginPath();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          ctx.moveTo(x + dx * radius * 0.6, y + dy * radius * 0.6);
          ctx.lineTo(x + dx * radius * 1.35, y + dy * radius * 1.35);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    const top = callTop(view, intent, avoid);
    YS.stitchFont.write(ctx, YS.candidates.callOf(intent), x, top, CALL_CELL, light, { align: 'center', shadow: '#1b2233' });
  }

  YS.aimLayer = Object.freeze({ guidePath, drawGuide, callTop, drawCall });
})((globalThis.YS = globalThis.YS || {}));
