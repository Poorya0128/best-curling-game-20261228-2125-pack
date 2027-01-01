// A pair of felt-handled tailor's scissors, and the dashed line they will cut.
(function (YS) {
  'use strict';

  const { circle } = YS.felt;

  /**
   * Scissors with the pivot at (x, y), pointing along `angle`. `open` runs from
   * 0 (shut) to 1 (wide).
   */
  function drawScissors(ctx, x, y, angle, open, size = 1, handle = '#b4313c') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * open * 0.5);
      // Blade, then the arm and its loop behind the pivot.
      ctx.fillStyle = '#e4e8ee';
      ctx.strokeStyle = '#1b2233';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, side * 5);
      ctx.lineTo(30, side * 1.5);
      ctx.lineTo(-3, -side * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const [width, color] of [[9, '#1b2233'], [5.5, handle]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(-2, side * 2);
        ctx.lineTo(-14, side * 7);
        ctx.stroke();
        circle(ctx, -22, side * 11, 8);
        ctx.stroke();
      }
      ctx.restore();
    }
    circle(ctx, 0, 0, 3.2);
    ctx.fillStyle = '#d9a441';
    ctx.fill();
    ctx.restore();
  }

  /** The cut about to be made: a dashed line across the strand, blades poised. */
  function drawSnipMark(ctx, view, point, time) {
    const { screenX, screenY } = YS.camera;
    const x = screenX(view, point.x);
    const y = screenY(view, point.y);
    const along = Math.atan2(point.by - point.ay, point.bx - point.ax);
    const across = along + Math.PI / 2;
    const dx = Math.cos(across);
    const dy = Math.sin(across);
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -time * 24;
    for (const [width, color] of [[8, '#1b2233'], [4, '#ffffff']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x - dx * 44, y - dy * 44);
      ctx.lineTo(x + dx * 44, y + dy * 44);
      ctx.stroke();
    }
    ctx.restore();
    drawScissors(ctx, x - dx * 62, y - dy * 62, across, 0.55 + Math.sin(time * 7) * 0.35, 1.5);
  }

  /** The cut itself: the blades drive in and close over `age` seconds. */
  function drawSnipping(ctx, view, point, age) {
    const { screenX, screenY } = YS.camera;
    const across = Math.atan2(point.by - point.ay, point.bx - point.ax) + Math.PI / 2;
    const reach = 46 - Math.min(1, age / 0.4) * 34;
    const open = age < 0.4 ? 1 : Math.max(0, 1 - (age - 0.4) * 9);
    drawScissors(ctx, screenX(view, point.x) - Math.cos(across) * reach, screenY(view, point.y) - Math.sin(across) * reach, across, open, 1.9);
  }

  YS.scissorsArt = Object.freeze({ drawScissors, drawSnipMark, drawSnipping });
})((globalThis.YS = globalThis.YS || {}));
