// Paints the sheet itself once: ice tone, the painted house and lines, pebble
// grain, reflections and the lashed rails, in the venue's colours.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { PALETTE, fibres, circle, patch, button, roundedRect } = YS.felt;

  const ICE_END = 2.72;
  /** How thick the boards round the ice are, in pixels. */
  const RAIL = 17;

  function paintIce(ctx, map, venue, random) {
    const left = map.px(map.from);
    const width = map.px(ICE_END) - left;
    const top = map.py(-SHEET.halfWidth);
    const height = map.py(SHEET.halfWidth) - top;
    const tone = ctx.createLinearGradient(0, top, 0, top + height);
    [0, 0.18, 0.5, 0.82, 1].forEach((stop, index) => tone.addColorStop(stop, venue.ice[index]));
    ctx.fillStyle = tone;
    ctx.fillRect(left, top, width, height);
    // Cloudy depth inside the ice.
    for (let i = 0; i < 260; i++) {
      const x = random.range(left, left + width);
      const y = random.range(top, top + height);
      const radius = random.range(30, 130);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      const tint = random.next() < 0.5 ? '255,255,255' : venue.iceShade;
      glow.addColorStop(0, `rgba(${tint},0.13)`);
      glow.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  function paintHouse(ctx, map, venue) {
    const x = map.px(SHEET.teeX);
    const y = map.py(0);
    const ring = (radius, color) => {
      circle(ctx, x, y, radius * map.s);
      ctx.fillStyle = color;
      ctx.fill();
    };
    ring(SHEET.houseRadius, venue.rings.outer);
    ring(SHEET.ringEight, venue.rings.middle);
    ring(SHEET.ringFour, venue.rings.inner);
    ring(SHEET.buttonRadius, venue.rings.button);
    if (venue.hoop) paintHoop(ctx, map, x, y);
    // The paint is felt: fibres show through it.
    ctx.save();
    circle(ctx, x, y, SHEET.houseRadius * map.s);
    ctx.clip();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = ctx.createPattern(fibres(), 'repeat');
    ctx.fillRect(x - 260, y - 260, 520, 520);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(246,240,226,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    for (const radius of [SHEET.houseRadius - 0.07, SHEET.ringFour - 0.07]) {
      circle(ctx, x, y, radius * map.s);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The sewing table's house is stretched in a wooden embroidery hoop. */
  function paintHoop(ctx, map, x, y) {
    const radius = (SHEET.houseRadius + 0.05) * map.s;
    ctx.save();
    ctx.lineWidth = 0.11 * map.s;
    ctx.strokeStyle = '#9a6a3a';
    circle(ctx, x, y, radius);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,228,186,0.75)';
    circle(ctx, x, y, radius - 0.03 * map.s);
    ctx.stroke();
    ctx.restore();
    patch(ctx, (c) => roundedRect(c, x - 16, y - radius - 17, 32, 22, 6), '#c9a441', { shadow: 3, stitch: 'rgba(255,255,255,0.6)', stitchWidth: 1 });
    button(ctx, x, y - radius - 6, 5.5, '#8a6a2a');
  }

  function paintLines(ctx, map, venue) {
    const top = map.py(-SHEET.halfWidth);
    const bottom = map.py(SHEET.halfWidth);
    const line = (x1, y1, x2, y2, width, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    const thin = venue.lines;
    line(map.px(map.from), map.py(0), map.px(ICE_END), map.py(0), 2, thin);
    line(map.px(SHEET.teeX), top, map.px(SHEET.teeX), bottom, 2, thin);
    line(map.px(SHEET.backX), top, map.px(SHEET.backX), bottom, 3, thin);
    line(map.px(SHEET.hogX), top, map.px(SHEET.hogX), bottom, 11, '#b4313c');
    line(map.px(SHEET.releaseX + 6.4), top, map.px(SHEET.releaseX + 6.4), bottom, 11, '#b4313c');
    for (const side of [-0.2, 0.2]) {
      patch(ctx, (c) => roundedRect(c, map.px(SHEET.releaseX - 1.4), map.py(side) - 10, 34, 20, 5), PALETTE.ink, { shadow: 2 });
    }
  }

  function paintPebble(ctx, map, venue, random) {
    const left = map.px(map.from);
    const width = map.px(ICE_END) - left;
    const top = map.py(-SHEET.halfWidth);
    const height = map.py(SHEET.halfWidth) - top;
    const count = Math.floor((width * height) / 120);
    for (const [color, radius, share] of [
      ['rgba(255,255,255,0.85)', 1.15, 0.55],
      ['rgba(255,255,255,0.45)', 1.9, 0.2],
      ['rgba(62,112,150,0.20)', 1.1, 0.45],
    ]) {
      ctx.fillStyle = color;
      ctx.globalAlpha = venue.pebble;
      ctx.beginPath();
      for (let i = 0; i < count * share; i++) {
        const x = left + random.next() * width;
        const y = top + random.next() * height;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** Window light slanting across the ice and soft colour off the crowd at the edges. */
  function paintReflections(ctx, map, random) {
    const top = map.py(-SHEET.halfWidth);
    const bottom = map.py(SHEET.halfWidth);
    ctx.save();
    ctx.beginPath();
    ctx.rect(map.px(map.from), top, map.px(ICE_END) - map.px(map.from), bottom - top);
    ctx.clip();
    for (let x = map.px(map.from); x < map.px(ICE_END) + 300; x += random.range(190, 330)) {
      const width = random.range(20, 80);
      const slant = (bottom - top) * 0.55;
      const beam = ctx.createLinearGradient(x, top, x + width, top + width * 0.55);
      beam.addColorStop(0, 'rgba(255,255,255,0)');
      beam.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + width, top);
      ctx.lineTo(x + width - slant, bottom);
      ctx.lineTo(x - slant, bottom);
      ctx.fill();
    }
    const tints = ['216,56,63', '245,179,33', '240,138,60', '24,59,60', '109,59,103'];
    for (let x = map.px(map.from); x < map.px(ICE_END); x += random.range(28, 70)) {
      for (const [edge, direction] of [[top, 1], [bottom, -1]]) {
        const length = random.range(18, 58);
        const smear = ctx.createLinearGradient(0, edge, 0, edge + direction * length);
        const tint = random.pick(tints);
        smear.addColorStop(0, `rgba(${tint},0.17)`);
        smear.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = smear;
        ctx.fillRect(x, Math.min(edge, edge + direction * length), random.range(7, 20), length);
      }
    }
    ctx.restore();
  }

  /** Boards lashed with twine. */
  function paintRails(ctx, map, venue) {
    const left = map.px(map.from);
    const end = map.px(ICE_END);
    const top = map.py(-SHEET.halfWidth);
    const bottom = map.py(SHEET.halfWidth);
    const thick = RAIL;
    const rail = (x, y, width, height) => {
      patch(ctx, (c) => roundedRect(c, x, y, width, height, 7), venue.rail, { shadow: 7 });
      ctx.fillStyle = 'rgba(255,220,180,0.22)';
      ctx.fillRect(x + 4, y + 2, width - 8, 2);
    };
    rail(left, top - thick, end - left + thick, thick);
    rail(left, bottom, end - left + thick, thick);
    rail(end, top - thick, thick, bottom - top + thick * 2);
    // Each lashing is a cross of wool: its shadow, the thread, a glint on top.
    const lashing = new Path2D();
    for (let x = left + 20; x < end - 10; x += 46) {
      for (const y of [top - thick, bottom]) {
        lashing.moveTo(x, y + 2);
        lashing.lineTo(x + 9, y + thick - 2);
        lashing.moveTo(x + 9, y + 2);
        lashing.lineTo(x, y + thick - 2);
      }
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (const [dx, dy, width, color] of [[1, 1.6, 4.2, 'rgba(40,20,8,0.45)'], [0, 0, 3.4, '#efe6d2'], [-0.5, -0.6, 1.1, 'rgba(255,255,255,0.7)']]) {
      ctx.translate(dx, dy);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke(lashing);
      ctx.translate(-dx, -dy);
    }
    ctx.restore();
    for (const y of [top - thick / 2, bottom + thick / 2]) {
      for (let x = left + 140; x < end; x += 276) button(ctx, x, y, 7, venue.railTrim);
      button(ctx, end + thick / 2, y, 11, venue.railTrim);
    }
    // A shadow the upper rail drops onto the ice.
    const shade = ctx.createLinearGradient(0, top, 0, top + 14);
    shade.addColorStop(0, 'rgba(10,40,60,0.30)');
    shade.addColorStop(1, 'rgba(10,40,60,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(left, top, end - left, 14);
  }

  function paintSheet(ctx, map, venue) {
    const random = YS.random.createRandom(7);
    paintIce(ctx, map, venue, random);
    YS.iceEmblem.paintEmblem(ctx, map.px(-4.4), map.py(0), venue.crest);
    paintHouse(ctx, map, venue);
    paintLines(ctx, map, venue);
    paintReflections(ctx, map, random);
    paintPebble(ctx, map, venue, random);
    paintRails(ctx, map, venue);
  }

  YS.sheetLayer = Object.freeze({ paintSheet, ICE_END, RAIL });
})((globalThis.YS = globalThis.YS || {}));
