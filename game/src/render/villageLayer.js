// The world around the sheet, sewn once: quilted ground, snow banks and the
// grandstand of every venue, and the dusk fair's cottages, stalls and yarn.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { PALETTE, patch, polygon, circle, roundedRect, stitches, button } = YS.felt;

  const STAND = Object.freeze({ from: 3.08, to: 4.42, rows: Object.freeze([3.46, 4.04]) });
  const STAND_CLOTH = Object.freeze({ meadow: '#6fa8a0', fair: '#5b3a4e', moonlit: '#2a1c4d', sewing: '#6b3f2a' });

  function paintGround(ctx, map, venue, random) {
    ctx.fillStyle = venue.ground;
    ctx.fillRect(0, 0, map.width, map.height);
    // Irregular quilt squares, each sewn to its neighbour.
    const cell = 96;
    for (let row = -1; row * cell < map.height + cell; row++) {
      for (let x = (row % 2) * 48 - cell; x < map.width; x += cell) {
        const jitter = () => random.range(-9, 9);
        const y = row * cell;
        const corners = [
          [x + jitter(), y + jitter()],
          [x + cell + jitter(), y + jitter()],
          [x + cell + jitter(), y + cell + jitter()],
          [x + jitter(), y + cell + jitter()],
        ];
        patch(ctx, (c) => polygon(c, corners), random.pick(venue.quilt), { shadow: 2 });
        stitches(ctx, [corners[0], corners[1], corners[2]], venue.quiltStitch, 1.5);
      }
    }
  }

  /** A scalloped snow bank along one rail; direction points away from the ice. */
  function paintDrift(ctx, map, edge, direction, color, random) {
    const base = edge + direction * 14;
    const crest = [[-40, base]];
    for (let x = -40; x < map.width + 60; x += random.range(38, 74)) {
      crest.push([x, base + direction * random.range(8, 30)]);
    }
    crest.push([map.width + 60, base]);
    const trace = (c) => {
      c.beginPath();
      c.moveTo(crest[0][0], crest[0][1]);
      for (let i = 1; i < crest.length - 1; i++) {
        const [x, y] = crest[i];
        const [nx, ny] = crest[i + 1];
        c.quadraticCurveTo(x, y + direction * 8, (x + nx) / 2, (y + ny) / 2);
      }
      c.lineTo(crest[crest.length - 1][0], base);
      c.closePath();
    };
    patch(ctx, trace, color, { shadow: 5, stitch: 'rgba(90,120,140,0.55)' });
  }

  function paintPine(ctx, x, y, size, color) {
    patch(ctx, (c) => roundedRect(c, x - size * 0.07, y - size * 0.18, size * 0.14, size * 0.22, 3), PALETTE.walnut, { shadow: 3 });
    for (let tier = 0; tier < 3; tier++) {
      const base = y - size * (0.14 + tier * 0.25);
      const half = size * (0.4 - tier * 0.085);
      const tip = base - size * 0.4;
      patch(ctx, (c) => polygon(c, [[x - half, base], [x, tip], [x + half, base]]), color, {
        shadow: 4,
        stitch: 'rgba(246,240,226,0.5)',
        stitchWidth: 1.1,
      });
      patch(ctx, (c) => polygon(c, [[x - half * 0.36, tip + size * 0.15], [x, tip], [x + half * 0.36, tip + size * 0.15], [x, tip + size * 0.11]]), PALETTE.snow, { shadow: 0 });
    }
  }

  function paintWindow(ctx, x, y, size) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, size * 1.9);
    glow.addColorStop(0, 'rgba(255,196,96,0.55)');
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - size * 2, y - size * 2, size * 4, size * 4);
    patch(ctx, (c) => roundedRect(c, x - size / 2, y - size / 2, size, size, 3), '#ffc964', { shadow: 2, texture: false });
    stitches(ctx, [[x, y - size / 2], [x, y + size / 2]], PALETTE.walnut, 2.5, []);
    stitches(ctx, [[x - size / 2, y], [x + size / 2, y]], PALETTE.walnut, 2.5, []);
  }

  /** A cottage standing with its doorstep at (x, y). */
  function paintCottage(ctx, x, y, width, wall, roof) {
    const height = width * 0.5;
    patch(ctx, (c) => roundedRect(c, x + width * 0.18, y - height - width * 0.34, width * 0.12, width * 0.24, 3), PALETTE.walnut, { shadow: 3 });
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height, width, height, 5), wall, { shadow: 6, stitch: 'rgba(246,240,226,0.65)' });
    patch(ctx, (c) => polygon(c, [[x - width * 0.62, y - height + 3], [x, y - height - width * 0.36], [x + width * 0.62, y - height + 3]]), roof, {
      shadow: 5,
      stitch: 'rgba(246,240,226,0.5)',
    });
    patch(ctx, (c) => polygon(c, [
      [x - width * 0.3, y - height - width * 0.18],
      [x, y - height - width * 0.37],
      [x + width * 0.3, y - height - width * 0.18],
      [x + width * 0.14, y - height - width * 0.21],
      [x, y - height - width * 0.16],
      [x - width * 0.14, y - height - width * 0.21],
    ]), PALETTE.snow, { shadow: 2 });
    paintWindow(ctx, x - width * 0.26, y - height * 0.55, width * 0.17);
    paintWindow(ctx, x + width * 0.26, y - height * 0.55, width * 0.17);
    patch(ctx, (c) => roundedRect(c, x - width * 0.09, y - height * 0.62, width * 0.18, height * 0.62, [9, 9, 0, 0]), PALETTE.walnut, { shadow: 2 });
    button(ctx, x + width * 0.04, y - height * 0.3, 3, PALETTE.ember);
  }

  /** A striped stall with mugs on the counter. */
  function paintStall(ctx, x, y, width) {
    for (const side of [-0.45, 0.45]) {
      patch(ctx, (c) => roundedRect(c, x + width * side - 3, y - width * 0.6, 6, width * 0.6, 2), PALETTE.walnut, { shadow: 3 });
    }
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - width * 0.26, width, width * 0.26, 4), PALETTE.walnutLight, {
      shadow: 5,
      stitch: 'rgba(246,240,226,0.5)',
    });
    const stripe = width / 5;
    for (let i = 0; i < 5; i++) {
      const left = x - width / 2 + i * stripe;
      patch(ctx, (c) => {
        c.beginPath();
        c.moveTo(left, y - width * 0.72);
        c.lineTo(left + stripe, y - width * 0.72);
        c.lineTo(left + stripe, y - width * 0.54);
        c.arc(left + stripe / 2, y - width * 0.54, stripe / 2, 0, Math.PI);
        c.closePath();
      }, i % 2 ? PALETTE.snow : PALETTE.crimson, { shadow: 3 });
    }
    for (let i = -1; i <= 1; i++) {
      patch(ctx, (c) => roundedRect(c, x + i * width * 0.24 - 6, y - width * 0.37, 12, 13, 3), [PALETTE.denim, PALETTE.snow, PALETTE.moss][i + 1], { shadow: 2 });
    }
  }

  /** A ball of yarn with two knitting needles through it. */
  function paintYarnBall(ctx, x, y, radius, color, random) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + radius * 0.6, y + radius * 0.7);
    ctx.bezierCurveTo(x + radius * 2.4, y + radius * 1.4, x + radius * 2, y - radius * 0.2, x + radius * 3.6, y + radius * 0.5);
    ctx.stroke();
    ctx.restore();
    patch(ctx, (c) => circle(c, x, y, radius), color, { shadow: radius * 0.35, texture: false });
    ctx.save();
    circle(ctx, x, y, radius);
    ctx.clip();
    for (let i = 0; i < 16; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + random.range(-radius, radius) * 0.5, y + random.range(-radius, radius) * 0.5, radius * 1.1, radius * random.range(0.2, 0.6), random.range(0, Math.PI), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    for (const angle of [-0.75, -2.25]) {
      const dx = Math.cos(angle) * radius * 2;
      const dy = Math.sin(angle) * radius * 2;
      stitches(ctx, [[x, y], [x + dx, y + dy]], '#d9c7a0', 3.5, []);
      button(ctx, x + dx, y + dy, 4.5, PALETTE.ember);
    }
  }

  /** Swags of stitched pennants. */
  function paintBunting(ctx, map, y) {
    const colors = [PALETTE.crimson, '#f5b321', PALETTE.snow, '#4fa6a0', PALETTE.plum];
    const span = 210;
    let flag = 0;
    for (let x = 0; x < map.width; x += span) {
      const sag = (t) => [x + span * t, y + Math.sin(Math.PI * t) * 17];
      stitches(ctx, [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(sag), '#d9c7a0', 2, []);
      for (let i = 1; i < 8; i++) {
        const [fx, fy] = sag(i / 8);
        patch(ctx, (c) => polygon(c, [[fx - 10, fy], [fx + 10, fy], [fx, fy + 20]]), colors[flag++ % colors.length], { shadow: 3 });
      }
      button(ctx, x, y - 1, 6);
    }
  }

  /** Felt benches behind the far end board, where the keenest watch from. */
  function paintGrandstand(ctx, map, venue) {
    const left = map.px(STAND.from);
    const top = map.py(-SHEET.halfWidth) - 16;
    const height = map.py(SHEET.halfWidth) + 16 - top;
    const width = (STAND.to - STAND.from) * map.s;
    patch(ctx, (c) => roundedRect(c, left, top, width, height, 12), STAND_CLOTH[venue.id], { shadow: 8, stitch: 'rgba(246,240,226,0.6)' });
    for (const x of STAND.rows) {
      patch(ctx, (c) => roundedRect(c, map.px(x) - 20, top + 10, 40, height - 20, 7), venue.rail, { shadow: 4 });
      for (let y = top + 44; y < top + height - 12; y += 52) {
        stitches(ctx, [[map.px(x) - 17, y], [map.px(x) + 17, y]], 'rgba(255,220,180,0.4)', 2);
      }
    }
    // A scalloped awning along the outer edge.
    const edge = map.px(STAND.to);
    for (let y = top, i = 0; y < top + height - 4; y += 34, i++) {
      patch(ctx, (c) => {
        c.beginPath();
        c.moveTo(edge + 40, y);
        c.lineTo(edge, y);
        c.arc(edge, y + 17, 17, -Math.PI / 2, Math.PI / 2, true);
        c.lineTo(edge + 40, y + 34);
        c.closePath();
      }, i % 2 ? PALETTE.snow : venue.railTrim, { shadow: 4 });
    }
  }

  /** The dusk fair: a street of cottages, stalls and pines under bunting. */
  function fairStreet(ctx, map, random) {
    const top = map.py(-SHEET.halfWidth);
    const greens = [PALETTE.moss, '#3a7a58', '#285c52', '#41705f'];
    const walls = [PALETTE.crimson, PALETTE.plum, PALETTE.denim, '#c9742f'];
    const roofs = [PALETTE.ink, '#7a3a2c', '#33466b'];
    let slot = 0;
    for (let x = 40; x < map.width; x += random.range(92, 128), slot++) {
      const foot = top - 44;
      if (slot % 4 === 1) paintCottage(ctx, x, foot, random.range(76, 92), random.pick(walls), random.pick(roofs));
      else if (slot % 4 === 3) paintStall(ctx, x, foot, 78);
      else {
        paintPine(ctx, x - 18, foot - 4, random.range(62, 104), random.pick(greens));
        paintPine(ctx, x + 22, foot + 6, random.range(40, 66), random.pick(greens));
      }
    }
  }

  /** In front of the lower rail: pines, yarn baskets and needles. */
  function fairForeground(ctx, map, random) {
    const bottom = map.py(SHEET.halfWidth);
    const greens = [PALETTE.moss, '#3a7a58', '#285c52', '#41705f'];
    let slot = 0;
    for (let x = 70; x < map.width; x += random.range(150, 230), slot++) {
      const y = bottom + 68 + random.range(-6, 16);
      if (slot % 2) {
        paintYarnBall(ctx, x, y, random.range(16, 24), random.pick(['#d8383f', '#f5b321', '#4fa6a0', '#9b5a96']), random);
      } else {
        paintPine(ctx, x, y + 40, random.range(64, 92), random.pick(greens));
        paintPine(ctx, x + 38, y + 48, random.range(38, 56), random.pick(greens));
      }
    }
  }

  const DRIFT = Object.freeze({ meadow: '#ffffff', fair: '#e9e6da', moonlit: '#aebbe0', sewing: '#f3ead8' });

  function paintVillage(ctx, map, venue) {
    const random = YS.random.createRandom(23);
    const top = map.py(-SHEET.halfWidth);
    const bottom = map.py(SHEET.halfWidth);
    const scenery = { meadow: YS.meadowScenery, moonlit: YS.nightScenery, sewing: YS.sewingScenery }[venue.id] || { street: fairStreet, foreground: fairForeground };
    (scenery.ground || paintGround)(ctx, map, venue, random);
    scenery.street(ctx, map, random);
    paintDrift(ctx, map, top - 17, -1, DRIFT[venue.id], random);
    if (venue.id !== 'moonlit') paintBunting(ctx, map, 6);
    paintDrift(ctx, map, bottom + 17, 1, DRIFT[venue.id], random);
    scenery.foreground(ctx, map, random);
    paintGrandstand(ctx, map, venue);
    for (let i = 0; i < map.width / 14; i++) {
      const y = random.next() < 0.5 ? random.range(0, top - 30) : random.range(bottom + 30, map.height);
      circle(ctx, random.range(0, map.width), y, random.range(0.8, 2.4));
      ctx.fillStyle = 'rgba(246,240,226,0.55)';
      ctx.fill();
    }
  }

  YS.villageLayer = Object.freeze({ STAND, paintVillage, paintPine });
})((globalThis.YS = globalThis.YS || {}));
