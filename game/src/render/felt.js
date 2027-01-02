// The material everything around the ice is made of: felt with fibres, knitted
// wool, cut edges, running stitches and soft shadows.
(function (YS) {
  'use strict';

  const PALETTE = Object.freeze({
    spruce: '#183b3c',
    loden: '#102a2e',
    snow: '#f6f0e2',
    glacier: '#ddedf3',
    indigo: '#2b5287',
    teal: '#4e9c98',
    walnut: '#6e4530',
    walnutLight: '#9a6a47',
    ember: '#f08a3c',
    ink: '#1b2233',
    crimson: '#b4313c',
    moss: '#2f6a52',
    plum: '#6d3b67',
    denim: '#3e6f9e',
    skin: '#f1c7a2',
  });

  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width));
    canvas.height = Math.max(1, Math.ceil(height));
    return canvas;
  }

  let fibreTile = null;

  /** A seamless tile of short light and dark fibres, laid over flat colour. */
  function fibres() {
    if (fibreTile) return fibreTile;
    const size = 192;
    fibreTile = makeCanvas(size, size);
    const ctx = fibreTile.getContext('2d');
    const random = YS.random.createRandom(91);
    ctx.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = random.range(0, size);
      const y = random.range(0, size);
      const angle = random.range(0, Math.PI * 2);
      const length = random.range(2, 7);
      ctx.strokeStyle = random.next() < 0.5 ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.11)';
      ctx.lineWidth = random.range(0.5, 1.2);
      // Draw each fibre on all wrapping neighbours so the tile has no seams.
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          ctx.beginPath();
          ctx.moveTo(x + ox, y + oy);
          ctx.lineTo(x + ox + Math.cos(angle) * length, y + oy + Math.sin(angle) * length);
          ctx.stroke();
        }
      }
    }
    return fibreTile;
  }

  let knitTile = null;

  /** Stockinette: columns of V-shaped loops lit from above, laid over flat colour. */
  function knit() {
    if (knitTile) return knitTile;
    const w = 8;
    const h = 7;
    knitTile = makeCanvas(w * 4, h * 4);
    const ctx = knitTile.getContext('2d');
    ctx.lineCap = 'round';
    // The valley between two columns of loops.
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let col = 0; col < 4; col++) ctx.fillRect(col * w - 0.6, 0, 1.2, h * 4);
    for (const [dy, width, color] of [[0.9, 3.4, 'rgba(0,0,0,0.3)'], [0, 2.2, 'rgba(255,255,255,0.22)']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      // One loop beyond each edge, so the tile has no seams.
      for (let row = -1; row <= 4; row++) {
        for (let col = -1; col <= 4; col++) {
          const x = col * w;
          const y = row * h + dy;
          ctx.moveTo(x + 1.2, y + 0.8);
          ctx.quadraticCurveTo(x + 1.5, y + 5, x + w / 2, y + h);
          ctx.moveTo(x + w - 1.2, y + 0.8);
          ctx.quadraticCurveTo(x + w - 1.5, y + 5, x + w / 2, y + h);
        }
      }
      ctx.stroke();
    }
    return knitTile;
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function polygon(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }

  function circle(ctx, x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  }

  /**
   * Cuts a piece of felt in the shape `trace` draws. Options: shadow (px offset),
   * stitch (colour of the running stitch), texture ('knit' for knitted wool,
   * false to skip the fibres), knit (how strongly the knitting shows, 0 to 1).
   */
  function patch(ctx, trace, color, options = {}) {
    const { shadow = 5, stitch = null, texture = true, stitchWidth = 1.6, knit: knitted = texture === 'knit' ? 1 : 0 } = options;
    ctx.save();
    if (shadow) {
      ctx.save();
      ctx.translate(shadow * 0.7, shadow);
      trace(ctx);
      ctx.fillStyle = 'rgba(4,14,18,0.32)';
      ctx.fill();
      ctx.restore();
    }
    trace(ctx);
    ctx.fillStyle = color;
    ctx.fill();
    if (knitted) {
      ctx.save();
      ctx.globalAlpha *= knitted;
      ctx.fillStyle = ctx.createPattern(knit(), 'repeat');
      ctx.fill();
      ctx.restore();
    }
    if (texture) {
      ctx.fillStyle = ctx.createPattern(fibres(), 'repeat');
      ctx.fill();
    }
    if (stitch) {
      trace(ctx);
      ctx.clip();
      // Half of this wide dashed line is clipped away; what is left looks sewn.
      // Each stitch first presses a dent into the cloth, then the thread lies in it.
      ctx.lineWidth = stitchWidth * 5;
      ctx.setLineDash([stitchWidth, stitchWidth * 3.4]);
      ctx.save();
      ctx.translate(0.6, 0.9);
      trace(ctx);
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.stroke();
      ctx.restore();
      trace(ctx);
      ctx.strokeStyle = stitch;
      ctx.stroke();
    }
    ctx.restore();
  }

  function stitches(ctx, points, color, width = 2, dash = [7, 5]) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }

  /** A four-holed wooden button. */
  function button(ctx, x, y, radius, color = PALETTE.walnut) {
    patch(ctx, (c) => circle(c, x, y, radius), color, { shadow: radius * 0.3, texture: false });
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = Math.max(1, radius * 0.14);
    circle(ctx, x, y, radius * 0.7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      circle(ctx, x + dx * radius * 0.24, y + dy * radius * 0.24, radius * 0.12);
      ctx.fill();
    }
    ctx.restore();
  }

  YS.felt = Object.freeze({ PALETTE, makeCanvas, fibres, roundedRect, polygon, circle, patch, stitches, button });
})((globalThis.YS = globalThis.YS || {}));
