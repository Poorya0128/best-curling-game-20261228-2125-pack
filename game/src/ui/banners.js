// Call-outs: the big sewn banner for a great shot and small shouts on the ice.
(function (YS) {
  'use strict';

  const { PALETTE, patch, polygon, roundedRect } = YS.felt;
  const { widthOf, write } = YS.stitchFont;

  function createBanners() {
    return { big: null, shouts: [] };
  }

  function announce(banners, text, color, seconds = 1.8) {
    banners.big = { text, color, age: 0, life: seconds };
  }

  /** A short word that pops up at a point on the sheet (metres). */
  function shout(banners, text, x, y, color = PALETTE.snow) {
    banners.shouts = banners.shouts.filter((item) => item.text !== text);
    banners.shouts.push({ text, x, y, color, age: 0, life: 1.4 });
  }

  function updateBanners(banners, dt) {
    if (banners.big && (banners.big.age += dt) > banners.big.life) banners.big = null;
    for (const item of banners.shouts) item.age += dt;
    banners.shouts = banners.shouts.filter((item) => item.age < item.life);
  }

  /** A ribbon with swallow tails carrying stitched words, centred at (x, y). */
  function drawRibbon(ctx, text, x, y, cell, color) {
    const width = widthOf(text, cell) + cell * 10;
    const height = cell * 13;
    for (const side of [-1, 1]) {
      const edge = x + (side * width) / 2;
      patch(ctx, (c) => polygon(c, [
        [edge - side * 20, y - height / 2 + 12],
        [edge + side * cell * 9, y - height / 2 + 12],
        [edge + side * cell * 5, y + 12],
        [edge + side * cell * 9, y + height / 2 + 12],
        [edge - side * 20, y + height / 2 + 12],
      ]), '#6b2430', { shadow: 5 });
    }
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height / 2, width, height, 9), color, {
      shadow: 8,
      stitch: 'rgba(255,255,255,0.75)',
    });
    write(ctx, text, x, y - cell * 3.5, cell, PALETTE.snow, { align: 'center' });
  }

  /** Shouts sit on the ice, so they are drawn with the playfield. */
  function drawShouts(ctx, view, banners) {
    const { screenX, screenY } = YS.camera;
    for (const item of banners.shouts) {
      ctx.globalAlpha = Math.min(1, (item.life - item.age) * 3);
      write(ctx, item.text, screenX(view, item.x), screenY(view, item.y) - 30 - item.age * 16, 4.2, item.color, {
        align: 'center',
        shadow: '#1b2233',
      });
    }
    ctx.globalAlpha = 1;
  }

  /** The big banner hangs over the sheet and ignores the camera. */
  function drawHeadline(ctx, view, banners) {
    const big = banners.big;
    if (!big) return;
    const pop = Math.min(1, big.age * 7);
    ctx.save();
    ctx.translate(view.width / 2, view.midY - 190);
    ctx.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4);
    ctx.globalAlpha = Math.min(1, (big.life - big.age) * 3);
    drawRibbon(ctx, big.text, 0, 0, 5, big.color);
    ctx.restore();
  }

  YS.banners = Object.freeze({ createBanners, announce, shout, updateBanners, drawShouts, drawHeadline, drawRibbon });
})((globalThis.YS = globalThis.YS || {}));
