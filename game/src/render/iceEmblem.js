// Each venue's crest frozen under the ice in cross-stitch, the way clubs set
// their badge into a sheet: Tuft's daisy, Bobbin's star, Dame Purl's crown and
// the sewing table's four-hole button.
(function (YS) {
  'use strict';

  const CELL = 8;
  const REACH = 12;

  const ring = (column, row, x, y, inner, outer) => {
    const radius = Math.hypot(column, row);
    return radius > REACH - 0.6 && radius <= REACH + 0.5 ? ((x + y) % 3 === 0 ? inner : outer) : null;
  };

  /** Stitch colour at grid square (column, row) for each crest, or null. */
  const CRESTS = {
    star(column, row) {
      const x = Math.abs(column);
      const y = Math.abs(row);
      const long = Math.max(x, y);
      const short = Math.min(x, y);
      if (long <= 1) return '#b4313c';
      // Axis points of the star, then the diagonal ones.
      if (short <= Math.floor((9 - long) / 2) && long <= 9) return long > 5 ? '#2b5287' : '#3d8a84';
      if (long - short <= 1 && long >= 3 && long <= 6) return '#b4313c';
      return ring(column, row, x, y, '#b4313c', '#2b5287');
    },
    daisy(column, row) {
      const radius = Math.hypot(column, row);
      if (radius <= 2.4) return '#e8930c';
      // Eight rounded petals.
      const petal = Math.abs(Math.cos(4 * Math.atan2(row, column)));
      if (radius <= 3.5 + 6 * petal ** 0.5) return radius > 6.5 ? '#e0608a' : '#f08aa8';
      return ring(column, row, Math.abs(column), Math.abs(row), '#e8930c', '#3f9c6a');
    },
    button(column, row) {
      const radius = Math.hypot(column, row);
      const hole = [-3, 3].some((hx) => [-3, 3].some((hy) => Math.hypot(column - hx, row - hy) <= 1.2));
      if (hole) return null;
      // Red thread crossing between the holes.
      if (Math.abs(column) === Math.abs(row) && Math.abs(column) <= 3) return '#b4313c';
      if (radius <= 6.6) return '#3e6f9e';
      if (radius <= 8.2) return '#2b5287';
      return ring(column, row, Math.abs(column), Math.abs(row), '#a8743f', '#2e6b52');
    },
    crown(column, row) {
      const x = Math.abs(column);
      if (row >= 3 && row <= 5 && x <= 7) return row === 4 && x % 3 === 0 ? '#1f8c93' : '#c9901f';
      // Three points: a tall one in the middle and one at each side.
      if (row < 3 && row >= -5 && (x <= (row + 5) / 2.6 || (x <= 7 && x >= 7 - (row + 3) / 2.2 && row >= -3))) return '#e0ac2e';
      if ((row === -7 && x <= 1) || (row === -5 && x >= 6 && x <= 8)) return '#b4315c';
      return ring(column, row, x, Math.abs(row), '#e0ac2e', '#33256f');
    },
  };

  function paintEmblem(ctx, cx, cy, crest) {
    const stitchAt = CRESTS[crest];
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = crest === 'crown' ? 0.62 : 0.42;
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
