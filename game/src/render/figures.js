// The curlers on the ice, seen from above: two sweepers with brooms and the
// skip who holds the broom to aim at.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { patch, circle, roundedRect, PALETTE } = YS.felt;

  const CURLER_SIZE = 1.22;

  function line(ctx, x1, y1, x2, y2, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  /**
   * One curler at (x, y) whose broom head rests at (bx, by). `facing` is the
   * direction from the body to the broom.
   */
  function drawCurler(ctx, x, y, bx, by, team) {
    const { color, dark, light } = TEAMS[team];
    const facing = Math.atan2(by - y, bx - x);
    ctx.save();
    // Grow the whole curler about the broom head so it still marks the same spot.
    ctx.translate(bx, by);
    ctx.scale(CURLER_SIZE, CURLER_SIZE);
    ctx.translate(-bx, -by);
    ctx.fillStyle = 'rgba(12,38,58,0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 12, 24, 17, facing, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(x, y);
    ctx.rotate(facing);
    for (const side of [-9, 9]) {
      patch(ctx, (c) => roundedRect(c, -25, side - 5, 17, 10, 5), PALETTE.ink, { shadow: 1, texture: false });
    }
    patch(ctx, (c) => {
      c.beginPath();
      c.ellipse(0, 0, 14, 20, 0, 0, Math.PI * 2);
    }, color, { shadow: 3, stitch: 'rgba(255,255,255,0.7)', stitchWidth: 1 });
    ctx.restore();

    // Broom, then the arms that hold it.
    const hx = x + Math.cos(facing) * 25;
    const hy = y + Math.sin(facing) * 25;
    line(ctx, x - Math.cos(facing) * 2, y - Math.sin(facing) * 2, bx, by, 5, PALETTE.walnut);
    line(ctx, x - Math.cos(facing) * 2, y - Math.sin(facing) * 2, bx, by, 1.6, '#c99b6d');
    for (const side of [-1, 1]) {
      const sx = x + Math.cos(facing + (side * Math.PI) / 2) * 16;
      const sy = y + Math.sin(facing + (side * Math.PI) / 2) * 16;
      line(ctx, sx, sy, hx, hy, 8, dark);
      line(ctx, sx, sy, hx, hy, 5, color);
    }
    circle(ctx, hx, hy, 5);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(facing);
    patch(ctx, (c) => roundedRect(c, -8, -18, 16, 36, 6), PALETTE.snow, { shadow: 3, stitch: dark });
    ctx.fillStyle = color;
    ctx.fillRect(-2.5, -15, 5, 30);
    ctx.restore();

    // Knitted hat with its pom-pom, over the shoulders.
    patch(ctx, (c) => circle(c, x + Math.cos(facing) * 5, y + Math.sin(facing) * 5, 11), dark, {
      shadow: 3,
      stitch: light,
      stitchWidth: 1,
    });
    circle(ctx, x + Math.cos(facing) * 5, y + Math.sin(facing) * 5, 4.6);
    ctx.fillStyle = PALETTE.snow;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Two sweepers ahead of a moving stone at screen (x, y) heading along (ux, uy).
   * `phase` drives the scrubbing; `effort` is 0 when they only escort the stone.
   */
  function drawSweepers(ctx, x, y, ux, uy, team, effort, phase) {
    const nx = -uy;
    const ny = ux;
    for (const [side, ahead, offset] of [[-1, 30, 0], [1, 56, Math.PI]]) {
      const scrub = Math.sin(phase + offset) * 17 * effort;
      const reach = effort > 0.05 ? 0 : 20;
      const bx = x + ux * (ahead + 6) + nx * (scrub + side * reach);
      const by = y + uy * (ahead + 6) + ny * (scrub + side * reach);
      const cx = x + ux * (ahead - 14) + nx * side * 56;
      const cy = y + uy * (ahead - 14) + ny * side * 56;
      drawCurler(ctx, cx, cy, bx, by, team);
    }
  }

  /** Both sweepers pulled up behind the stone, brooms held across. */
  function drawOnlookers(ctx, x, y, team) {
    for (const side of [-1, 1]) {
      drawCurler(ctx, x - 118, y + side * 88, x - 88, y + side * 62, team);
    }
  }

  /** The skip stands beyond the target, broom head marking the line to throw at. */
  function drawSkip(ctx, x, y, team, time) {
    drawCurler(ctx, x + 50, y + 22 + Math.sin(time * 2) * 1.5, x, y, team);
  }

  YS.figures = Object.freeze({ drawCurler, drawSweepers, drawOnlookers, drawSkip });
})((globalThis.YS = globalThis.YS || {}));
