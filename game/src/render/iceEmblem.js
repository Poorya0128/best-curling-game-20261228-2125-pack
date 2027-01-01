// The fair's badge frozen under the ice: a cross-stitched eight-point star with
// a ring of little hearts of yarn, the way clubs set their crest into a sheet.
(function (YS) {
  'use strict';

  const CELL = 8;
  const REACH = 12;

  /** Colour of the stitch at grid square (column, row), or null for bare ice. */
  function stitchAt(column, row) {
    const x = Math.abs(column);
    const y = Math.abs(row);
    const long = Math.max(x, y);
    const short = Math.min(x, y);
    if (long <= 1) return '#b4313c';
    // Axis points of the star, then the diagonal ones.
    if (short <= Math.floor((9 - long) / 2) && long <= 9) return long > 5 ? '#2b5287' : '#3d8a84';
    if (long - short <= 1 && long >= 3 && long <= 6) return '#b4313c';
    const radius = Math.hypot(column, row);
    if (radius > REACH - 0.6 && radius <= REACH + 0.5) return (x + y) % 3 === 0 ? '#b4313c' : '#2b5287';
    return null;
  }

  function paintEmblem(ctx, cx, cy) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.34;
    for (let row = -REACH - 1; row <= REACH + 1; row++) {
      for (let column = -REACH - 1; column <= REACH + 1; column++) {
        const color = stitchAt(column, row);
        if (!color) continue;
        const x = cx + column * CELL;
        const y = cy + row * CELL;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - 2.8, y - 2.8);
        ctx.lineTo(x + 2.8, y + 2.8);
        ctx.moveTo(x + 2.8, y - 2.8);
        ctx.lineTo(x - 2.8, y + 2.8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  YS.iceEmblem = Object.freeze({ paintEmblem });
})((globalThis.YS = globalThis.YS || {}));
