// Tuft's home: a sunny village green with birches, snowmen, a red barn,
// picnic cloths and a felt sun.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { PALETTE, patch, polygon, circle, roundedRect, stitches, button } = YS.felt;

  function birch(ctx, x, y, size, random) {
    patch(ctx, (c) => roundedRect(c, x - size * 0.07, y - size * 0.8, size * 0.14, size * 0.8, 4), '#f4f0e6', { shadow: 4 });
    for (let i = 0; i < 5; i++) {
      const at = y - size * (0.12 + i * 0.12);
      stitches(ctx, [[x - size * 0.06, at], [x - size * (i % 2 ? 0.01 : 0.03), at + 2]], '#4a4a55', 3, []);
    }
    const crowns = ['#ffd45c', '#f7a8bd', '#9fd08a', '#ffb25c'];
    const color = random.pick(crowns);
    for (const [dx, dy, r] of [[-0.2, -0.86, 0.22], [0.2, -0.9, 0.2], [0, -1.08, 0.25]]) {
      patch(ctx, (c) => circle(c, x + dx * size, y + dy * size, r * size), color, { shadow: 4, stitch: 'rgba(255,255,255,0.75)' });
    }
  }

  function snowman(ctx, x, y, size, scarf) {
    for (const [dy, r] of [[-0.24, 0.3], [-0.68, 0.22], [-1.0, 0.16]]) {
      patch(ctx, (c) => circle(c, x, y + dy * size, r * size), '#fbfbf6', { shadow: 4, stitch: 'rgba(110,140,160,0.5)' });
    }
    patch(ctx, (c) => roundedRect(c, x - size * 0.19, y - size * 0.89, size * 0.38, size * 0.09, 4), scarf, { shadow: 2 });
    patch(ctx, (c) => polygon(c, [[x, y - size * 1.0], [x + size * 0.24, y - size * 0.96], [x, y - size * 0.93]]), '#ff8a3c', { shadow: 1 });
    ctx.fillStyle = PALETTE.ink;
    for (const dx of [-0.06, 0.06]) {
      circle(ctx, x + dx * size, y - size * 1.05, size * 0.022);
      ctx.fill();
    }
    button(ctx, x, y - size * 0.68, size * 0.04);
    button(ctx, x, y - size * 0.55, size * 0.04);
  }

  function barn(ctx, x, y, width) {
    const height = width * 0.55;
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height, width, height, 4), '#d65a52', { shadow: 6, stitch: 'rgba(255,240,225,0.8)' });
    patch(ctx, (c) => polygon(c, [
      [x - width * 0.6, y - height + 3],
      [x - width * 0.34, y - height - width * 0.26],
      [x, y - height - width * 0.36],
      [x + width * 0.34, y - height - width * 0.26],
      [x + width * 0.6, y - height + 3],
    ]), '#8d4a63', { shadow: 5, stitch: 'rgba(255,240,225,0.7)' });
    patch(ctx, (c) => roundedRect(c, x - width * 0.16, y - height * 0.66, width * 0.32, height * 0.66, 3), '#f4ead8', { shadow: 2 });
    stitches(ctx, [[x - width * 0.16, y - height * 0.66], [x + width * 0.16, y]], '#d65a52', 3, []);
    stitches(ctx, [[x + width * 0.16, y - height * 0.66], [x - width * 0.16, y]], '#d65a52', 3, []);
    patch(ctx, (c) => circle(c, x, y - height - width * 0.14, width * 0.08), '#ffe9a8', { shadow: 2 });
  }

  /** A gingham cloth with cups and a loaf. */
  function picnic(ctx, x, y, width, color) {
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - width * 0.28, width, width * 0.56, 5), '#fdf6ea', { shadow: 5, stitch: color });
    ctx.fillStyle = `${color}66`;
    for (let i = 0; i < 4; i++) ctx.fillRect(x - width / 2 + (i * width) / 4 + 4, y - width * 0.28, width / 9, width * 0.56);
    for (let i = 0; i < 2; i++) ctx.fillRect(x - width / 2, y - width * 0.18 + i * width * 0.26, width, width / 9);
    patch(ctx, (c) => roundedRect(c, x - 20, y - 7, 26, 15, 8), '#d99a55', { shadow: 3 });
    patch(ctx, (c) => roundedRect(c, x + 12, y - 10, 12, 14, 3), '#63c7b2', { shadow: 2 });
  }

  function sun(ctx, x, y, radius) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      stitches(ctx, [
        [x + Math.cos(angle) * radius * 1.25, y + Math.sin(angle) * radius * 1.25],
        [x + Math.cos(angle) * radius * 1.75, y + Math.sin(angle) * radius * 1.75],
      ], '#f5a623', 5, []);
    }
    patch(ctx, (c) => circle(c, x, y, radius), '#ffd45c', { shadow: 5, stitch: 'rgba(200,110,20,0.8)' });
  }

  function street(ctx, map, random) {
    const foot = map.py(-SHEET.halfWidth) - 44;
    let slot = 0;
    for (let x = 30; x < map.width; x += random.range(82, 118), slot++) {
      if (slot % 5 === 1) barn(ctx, x, foot, 86);
      else if (slot % 5 === 3) snowman(ctx, x, foot + 6, random.range(58, 72), random.pick(['#d8383f', '#3f86c9', '#7cbf8a']));
      else {
        birch(ctx, x - 16, foot + 4, random.range(62, 88), random);
        if (slot % 2) birch(ctx, x + 24, foot + 12, random.range(40, 56), random);
      }
      if (slot % 9 === 4) sun(ctx, x + 40, 34, 20);
    }
  }

  function foreground(ctx, map, random) {
    const bottom = map.py(SHEET.halfWidth);
    let slot = 0;
    for (let x = 60; x < map.width; x += random.range(140, 200), slot++) {
      const y = bottom + 70 + random.range(-4, 12);
      if (slot % 3 === 0) picnic(ctx, x, y + 6, 92, random.pick(['#d8383f', '#3f86c9', '#e8758a']));
      else if (slot % 3 === 1) snowman(ctx, x, y + 36, random.range(52, 66), '#e8758a');
      else birch(ctx, x, y + 44, random.range(58, 76), random);
    }
    // Daisies poking through the thin snow.
    for (let i = 0; i < map.width / 30; i++) {
      const x = random.range(0, map.width);
      const y = random.range(bottom + 44, map.height);
      for (let p = 0; p < 5; p++) {
        circle(ctx, x + Math.cos(p * 1.26) * 4, y + Math.sin(p * 1.26) * 4, 2.8);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      circle(ctx, x, y, 2.4);
      ctx.fillStyle = '#f5a623';
      ctx.fill();
    }
  }

  YS.meadowScenery = Object.freeze({ street, foreground });
})((globalThis.YS = globalThis.YS || {}));
