// The light of each venue, laid over the fair and the ice: morning sun at the
// meadow; at the moonlit rink, live flames, their pools on the ice and a moon path.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { screenX, screenY } = YS.camera;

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

  /** Light on the ground and ice; drawn before the stones so they stay crisp. */
  function drawUnderlight(ctx, view, venue, time) {
    if (venue.id !== 'moonlit') return;
    const { BRAZIERS, brazierY } = YS.nightScenery;
    const map = { px: (x) => screenX(view, x), py: (y) => screenY(view, y) };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [index, spot] of BRAZIERS.entries()) {
      const x = map.px(spot.x);
      if (x < -220 || x > view.width + 220) continue;
      const flicker = 1 + Math.sin(time * 7 + index) * 0.06;
      glow(ctx, x, brazierY(map, spot.row) - 30 - spot.row * 56, 150 * flicker, '255,128,40,0.30');
    }
    // The moon's path across the ice.
    glow(ctx, screenX(view, -1.2), screenY(view, -SHEET.halfWidth * 0.55), 330, '150,180,255,0.16');
    ctx.restore();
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
    const map = { py: (y) => screenY(view, y) };
    for (const [index, spot] of BRAZIERS.entries()) {
      const x = screenX(view, spot.x);
      if (x > -40 && x < view.width + 40) flame(ctx, x, brazierY(map, spot.row) - 20, time, index * 1.7);
    }
  }

  YS.lighting = Object.freeze({ drawUnderlight, drawOverlight });
})((globalThis.YS = globalThis.YS || {}));
