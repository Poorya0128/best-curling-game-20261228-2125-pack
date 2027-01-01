// The two-player venue: a rink laid on a sewing table under one lamp, with
// standing spools, a tomato pincushion, thimbles, a tape measure and buttons.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { PALETTE, patch, polygon, circle, roundedRect, stitches, button } = YS.felt;

  const THREADS = ['#d8383f', '#f5b321', '#3e6f9e', '#2f6b52', '#b5476b', '#f6f0e2', '#6d3b67'];

  /** Honey-coloured planks with grain, where the outdoor venues have a quilt. */
  function ground(ctx, map, venue, random) {
    ctx.fillStyle = venue.ground;
    ctx.fillRect(0, 0, map.width, map.height);
    for (let y = -8; y < map.height; y += 44) {
      for (let x = -random.range(0, 320); x < map.width;) {
        const length = random.range(300, 640);
        patch(ctx, (c) => roundedRect(c, x, y, length - 5, 40, 5), random.pick(venue.quilt), { shadow: 2 });
        ctx.strokeStyle = 'rgba(70,38,16,0.28)';
        ctx.lineWidth = 1.3;
        for (let grain = 0; grain < 3; grain++) {
          const gy = y + 9 + grain * 11 + random.range(-2, 2);
          ctx.beginPath();
          ctx.moveTo(x + 8, gy);
          ctx.bezierCurveTo(x + length * 0.3, gy + random.range(-4, 4), x + length * 0.7, gy + random.range(-4, 4), x + length - 14, gy);
          ctx.stroke();
        }
        x += length;
      }
    }
  }

  /** A spool standing on its end: two wooden flanges and the wound thread. */
  function spool(ctx, x, foot, height, color) {
    const width = height * 0.62;
    patch(ctx, (c) => roundedRect(c, x - width * 0.42, foot - height + 8, width * 0.84, height - 16, 4), color, { shadow: 4 });
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    for (let y = foot - height + 14; y < foot - 10; y += 5) {
      ctx.beginPath();
      ctx.moveTo(x - width * 0.4, y);
      ctx.lineTo(x + width * 0.4, y + 2);
      ctx.stroke();
    }
    for (const y of [foot - height, foot - 9]) {
      patch(ctx, (c) => roundedRect(c, x - width / 2, y, width, 9, 4), PALETTE.walnutLight, { shadow: 3, stitch: 'rgba(255,230,190,0.6)', stitchWidth: 1 });
    }
  }

  /** The tomato pincushion, bristling with pins. */
  function pincushion(ctx, x, y, radius, random) {
    for (let i = 0; i < 7; i++) {
      const angle = -Math.PI * (0.15 + i * 0.1);
      const tipX = x + Math.cos(angle) * radius * 1.45;
      const tipY = y + Math.sin(angle) * radius * 1.45;
      stitches(ctx, [[x + Math.cos(angle) * radius * 0.6, y + Math.sin(angle) * radius * 0.6], [tipX, tipY]], '#c8ccd4', 2, []);
      circle(ctx, tipX, tipY, 4.5);
      ctx.fillStyle = random.pick(THREADS);
      ctx.fill();
    }
    patch(ctx, (c) => circle(c, x, y, radius), '#c8323a', { shadow: 5, stitch: 'rgba(255,220,210,0.7)' });
    for (const dx of [-0.45, 0, 0.45]) stitches(ctx, [[x + dx * radius, y - radius * 0.9], [x + dx * radius * 1.2, y + radius * 0.9]], 'rgba(90,10,20,0.45)', 2.5, []);
    patch(ctx, (c) => polygon(c, [[x - 10, y - radius + 4], [x, y - radius - 9], [x + 10, y - radius + 4], [x, y - radius + 9]]), '#3f8a4f', { shadow: 2 });
  }

  function thimble(ctx, x, foot, size) {
    patch(ctx, (c) => polygon(c, [[x - size * 0.5, foot], [x - size * 0.38, foot - size], [x + size * 0.38, foot - size], [x + size * 0.5, foot]]), '#b9c0c9', {
      shadow: 4,
      stitch: 'rgba(255,255,255,0.7)',
    });
    ctx.fillStyle = 'rgba(60,70,85,0.45)';
    for (let row = 0; row < 3; row++) {
      for (let column = -2; column <= 2; column++) {
        circle(ctx, x + column * size * 0.15, foot - size * (0.3 + row * 0.22), 1.6);
        ctx.fill();
      }
    }
  }

  function street(ctx, map, random) {
    const foot = map.py(-SHEET.halfWidth) - 40;
    let slot = 0;
    for (let x = 40; x < map.width; x += random.range(70, 110), slot++) {
      if (slot % 6 === 2) pincushion(ctx, x, foot - 26, 26, random);
      else if (slot % 6 === 4) thimble(ctx, x, foot, random.range(36, 46));
      else spool(ctx, x, foot + random.range(-4, 6), random.range(58, 86), random.pick(THREADS));
    }
  }

  /** A yellow tape measure running along the front of the table. */
  function tapeMeasure(ctx, map, y) {
    patch(ctx, (c) => roundedRect(c, -20, y, map.width + 40, 28, 4), '#f2c84b', { shadow: 4, stitch: 'rgba(120,80,10,0.6)', stitchWidth: 1 });
    ctx.strokeStyle = '#3b2a12';
    ctx.lineWidth = 1.5;
    for (let x = 0, mark = 0; x < map.width; x += 12, mark++) {
      const long = mark % 10 === 0;
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.lineTo(x, y + (long ? 14 : 8));
      ctx.stroke();
      if (long) YS.widgets.caption(ctx, String(mark / 10), x + 3, y + 20, { size: 11, color: '#3b2a12' });
    }
  }

  function foreground(ctx, map, random) {
    const bottom = map.py(SHEET.halfWidth);
    tapeMeasure(ctx, map, bottom + 30);
    for (let x = 30; x < map.width; x += random.range(60, 130)) {
      const y = bottom + random.range(80, 150);
      if (random.next() < 0.3) {
        // A spool lying on its side, seen end on.
        const radius = random.range(18, 26);
        patch(ctx, (c) => circle(c, x, y, radius), random.pick(THREADS), { shadow: 4 });
        circle(ctx, x, y, radius * 0.45);
        ctx.fillStyle = PALETTE.walnutLight;
        ctx.fill();
        circle(ctx, x, y, radius * 0.16);
        ctx.fillStyle = PALETTE.ink;
        ctx.fill();
      } else {
        button(ctx, x, y, random.range(7, 14), random.pick(THREADS));
      }
    }
  }

  YS.sewingScenery = Object.freeze({ ground, street, foreground });
})((globalThis.YS = globalThis.YS || {}));
