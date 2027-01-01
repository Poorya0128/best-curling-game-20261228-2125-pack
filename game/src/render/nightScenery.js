// Dame Purl's home: a midnight gala with a button moon, sewn stars, a manor of
// lit windows, clipped yews and iron braziers whose flames move.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { patch, polygon, roundedRect, stitches, button } = YS.felt;

  function star(ctx, x, y, size, color) {
    stitches(ctx, [[x - size, y], [x + size, y]], color, 2, []);
    stitches(ctx, [[x, y - size], [x, y + size]], color, 2, []);
    stitches(ctx, [[x - size * 0.5, y - size * 0.5], [x + size * 0.5, y + size * 0.5]], color, 1.4, []);
    stitches(ctx, [[x + size * 0.5, y - size * 0.5], [x - size * 0.5, y + size * 0.5]], color, 1.4, []);
  }

  function moon(ctx, x, y, radius) {
    const halo = ctx.createRadialGradient(x, y, radius, x, y, radius * 4);
    halo.addColorStop(0, 'rgba(225,232,255,0.45)');
    halo.addColorStop(1, 'rgba(225,232,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - radius * 4, y - radius * 4, radius * 8, radius * 8);
    button(ctx, x, y, radius, '#f3efd9');
  }

  function window_(ctx, x, y, width, height) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, width * 2.4);
    glow.addColorStop(0, 'rgba(255,190,90,0.5)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - width * 2.4, y - width * 2.4, width * 4.8, width * 4.8);
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height / 2, width, height, [width / 2, width / 2, 2, 2]), '#ffcf6e', { shadow: 2, texture: false });
    stitches(ctx, [[x, y - height / 2], [x, y + height / 2]], '#6b3d2a', 2, []);
  }

  function manor(ctx, x, y, width) {
    const height = width * 0.5;
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height, width, height, 4), '#3c2a63', { shadow: 7, stitch: 'rgba(205,190,255,0.55)' });
    for (const side of [-0.38, 0.38]) {
      const tx = x + width * side;
      patch(ctx, (c) => roundedRect(c, tx - width * 0.1, y - height * 1.4, width * 0.2, height * 1.4, 3), '#4a3375', { shadow: 5, stitch: 'rgba(205,190,255,0.55)' });
      patch(ctx, (c) => polygon(c, [[tx - width * 0.14, y - height * 1.4], [tx, y - height * 2], [tx + width * 0.14, y - height * 1.4]]), '#1d1440', { shadow: 4, stitch: '#d9a441' });
      window_(ctx, tx, y - height * 1.08, width * 0.075, width * 0.12);
    }
    patch(ctx, (c) => polygon(c, [[x - width * 0.27, y - height], [x, y - height * 1.5], [x + width * 0.27, y - height]]), '#1d1440', { shadow: 5, stitch: '#d9a441' });
    for (const dx of [-0.2, 0, 0.2]) window_(ctx, x + width * dx, y - height * 0.52, width * 0.09, width * 0.16);
  }

  function yew(ctx, x, y, size) {
    patch(ctx, (c) => polygon(c, [[x - size * 0.26, y], [x - size * 0.1, y - size * 0.85], [x, y - size], [x + size * 0.1, y - size * 0.85], [x + size * 0.26, y]]), '#14333f', {
      shadow: 5,
      stitch: 'rgba(170,205,255,0.5)',
    });
    for (const [dx, dy] of [[-0.08, -0.62], [0.07, -0.4], [-0.02, -0.2]]) button(ctx, x + dx * size, y + dy * size, size * 0.045, '#d9a441');
  }

  /** The iron bowl; its flame is drawn each frame by the lighting. */
  function brazier(ctx, x, y) {
    for (const side of [-10, 10]) stitches(ctx, [[x + side, y - 18], [x + side * 1.5, y]], '#0d0a1c', 5, []);
    patch(ctx, (c) => {
      c.beginPath();
      c.arc(x, y - 22, 17, 0, Math.PI);
      c.closePath();
    }, '#2b2140', { shadow: 4, stitch: '#d9a441' });
  }

  /** Where the braziers stand, in metres along the sheet and which rail. */
  const BRAZIERS = Object.freeze(
    [-27, -22.5, -18, -13.5, -9, -6.2, -3.1, 0.2, 2.5].map((x, index) => Object.freeze({ x, row: index % 2 ? 1 : -1 })),
  );

  const brazierY = (map, row) => (row < 0 ? map.py(-SHEET.halfWidth) - 30 : map.py(SHEET.halfWidth) + 62);

  function street(ctx, map, random) {
    const top = map.py(-SHEET.halfWidth);
    const foot = top - 44;
    for (let i = 0; i < map.width / 16; i++) {
      star(ctx, random.range(0, map.width), random.range(4, top - 70), random.range(2, 6), random.next() < 0.3 ? '#ffd98a' : '#cfd8ff');
    }
    let slot = 0;
    for (let x = 60; x < map.width; x += random.range(104, 140), slot++) {
      if (slot % 3 === 1) manor(ctx, x, foot, 112);
      else {
        yew(ctx, x - 16, foot, random.range(60, 92));
        yew(ctx, x + 20, foot + 8, random.range(38, 56));
      }
      if (slot % 8 === 5) moon(ctx, x + 44, 40, 19);
    }
    for (const spot of BRAZIERS) if (spot.row < 0) brazier(ctx, map.px(spot.x), brazierY(map, spot.row));
  }

  function foreground(ctx, map, random) {
    const bottom = map.py(SHEET.halfWidth);
    for (let x = 80; x < map.width; x += random.range(150, 210)) {
      yew(ctx, x, bottom + 112 + random.range(-6, 10), random.range(52, 74));
    }
    for (let i = 0; i < map.width / 24; i++) {
      star(ctx, random.range(0, map.width), random.range(bottom + 50, map.height), random.range(2, 4), '#b9c4ff');
    }
    for (const spot of BRAZIERS) if (spot.row > 0) brazier(ctx, map.px(spot.x), brazierY(map, spot.row));
  }

  YS.nightScenery = Object.freeze({ street, foreground, BRAZIERS, brazierY });
})((globalThis.YS = globalThis.YS || {}));
