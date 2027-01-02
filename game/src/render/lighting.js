// The light of each venue: the house is lit and the far ice falls into shade;
// morning sun at the meadow, a lamp over the sewing table, and at the moonlit
// rink pools of firelight and a moon path, with live flames above them.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;

  function glow(ctx, x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(${color})`);
    light.addColorStop(1, `rgba(${color.slice(0, color.lastIndexOf(','))},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function flame(ctx, x, y, time, seed) {
    for (const [scale, color] of [[1, '#ff7a2f'], [0.66, '#ffb13d'], [0.36, '#fff0a8']]) {
      const lick = Math.sin(time * 9 * scale + seed) * 4 * scale;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 13 * scale, y);
      ctx.quadraticCurveTo(x - 14 * scale, y - 17 * scale, x + lick, y - (34 + Math.sin(time * 13 + seed) * 5) * scale);
      ctx.quadraticCurveTo(x + 14 * scale, y - 17 * scale, x + 13 * scale, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  /**
   * Firelight and moonlight never move, so they are painted into the backdrop
   * once, under the stones, instead of being blended every frame.
   */
  function paintPools(ctx, map, venue) {
    if (venue.id !== 'moonlit') return;
    const { BRAZIERS, brazierY } = YS.nightScenery;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const spot of BRAZIERS) {
      glow(ctx, map.px(spot.x), brazierY(map, spot.row) - 30 - spot.row * 56, 150, '255,128,40,0.30');
    }
    // The moon's path across the ice.
    glow(ctx, map.px(-1.2), map.py(-SHEET.halfWidth * 0.55), 330, '150,180,255,0.16');
    ctx.restore();
  }

  /** The venue's light on the house, painted once into the backdrop. */
  function paintStage(ctx, map, venue) {
    const { shade, dim, glow: warm } = venue.stage;
    const x = map.px(SHEET.teeX);
    const y = map.py(0);
    const dark = ctx.createRadialGradient(x, y, 2.4 * map.s, x, y, 9 * map.s);
    dark.addColorStop(0, `rgba(${shade},0)`);
    dark.addColorStop(1, `rgba(${shade},${dim})`);
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, map.width, map.height);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x - 0.5 * map.s, y - 0.4 * map.s, 3.6 * map.s, warm);
    ctx.restore();
  }

  /** Darkens the corners of the frame so the eye settles on the ice. */
  function drawVignette(ctx, view, venue) {
    const reach = Math.hypot(view.width, view.height) / 2;
    const shadow = ctx.createRadialGradient(view.width / 2, view.midY, reach * 0.5, view.width / 2, view.midY, reach);
    shadow.addColorStop(0, `rgba(${venue.stage.shade},0)`);
    shadow.addColorStop(1, `rgba(${venue.stage.shade},${venue.stage.vignette})`);
    ctx.fillStyle = shadow;
    ctx.fillRect(0, 0, view.width, view.height);
  }

  /** Flames and the morning's warmth, drawn over the scenery. */
  function drawOverlight(ctx, view, venue, time) {
    if (venue.light) {
      const sun = ctx.createLinearGradient(0, 0, view.width * 0.7, view.height);
      sun.addColorStop(0, venue.light);
      sun.addColorStop(0.6, 'rgba(255,196,110,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, view.width, view.height);
    }
    if (venue.id !== 'moonlit') return;
    const { BRAZIERS, brazierY } = YS.nightScenery;
    const map = { py: (y) => YS.camera.screenY(view, y) };
    for (const [index, spot] of BRAZIERS.entries()) {
      const x = YS.camera.screenX(view, spot.x);
      if (x > -40 && x < view.width + 40) flame(ctx, x, brazierY(map, spot.row) - 20, time, index * 1.7);
    }
  }

  YS.lighting = Object.freeze({ paintPools, paintStage, drawVignette, drawOverlight });
})((globalThis.YS = globalThis.YS || {}));
