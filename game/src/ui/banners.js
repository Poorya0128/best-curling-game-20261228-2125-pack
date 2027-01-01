// Call-outs: the big sewn banner for a great shot and small shouts on the ice.
(function (YS) {
  'use strict';

  const { PALETTE, patch, polygon, roundedRect } = YS.felt;
  const { widthOf, write } = YS.stitchFont;

  /**
   * Where a headline ribbon hangs: across the upper rail, below the scoreboard
   * and clear of the house (the sewing table's hoop and clasp included), so the
   * whole house stays in view.
   */
  const headlineY = (view) => view.midY - 279;
  const HEADLINE_CELL = 3.7;

  function createBanners() {
    return { big: null, shouts: [] };
  }

  function announce(banners, text, color, seconds = 1.8) {
    banners.big = { text, color, age: 0, life: seconds };
  }

  /**
   * A short word that pops up at a point on the sheet (metres). A `loud` one is
   * bigger and sits on a felt starburst of that colour.
   */
  function shout(banners, text, x, y, color = PALETTE.snow, loud = null) {
    banners.shouts = banners.shouts.filter((item) => item.text !== text);
    banners.shouts.push({ text, x, y, color, loud, age: 0, life: loud ? 1.7 : 1.4 });
  }

  function updateBanners(banners, dt) {
    if (banners.big && (banners.big.age += dt) > banners.big.life) banners.big = null;
    for (const item of banners.shouts) item.age += dt;
    banners.shouts = banners.shouts.filter((item) => item.age < item.life);
  }

  /** A knitted ribbon with swallow tails carrying stitched words, centred at (x, y). */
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
      ]), '#6b2430', { shadow: 5, texture: 'knit' });
    }
    patch(ctx, (c) => roundedRect(c, x - width / 2, y - height / 2, width, height, 9), color, {
      shadow: 8,
      stitch: 'rgba(255,255,255,0.75)',
      texture: 'knit',
    });
    write(ctx, text, x, y - cell * 3.5, cell, PALETTE.snow, { align: 'center' });
  }

  function starburst(ctx, x, y, width, height, color) {
    const points = [];
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const spike = i % 2 ? 0.92 : 1.18;
      points.push([x + Math.cos(angle) * width * spike, y + Math.sin(angle) * height * spike]);
    }
    patch(ctx, (c) => polygon(c, points), color, { shadow: 6, stitch: 'rgba(255,255,255,0.45)', stitchWidth: 1 });
  }

  /** Where a shout is this frame: the centre of its words, their top, and the stitch size. */
  function shoutPlace(view, item) {
    return {
      x: YS.camera.screenX(view, item.x),
      y: YS.camera.screenY(view, item.y) - 30 - item.age * 16,
      cell: item.loud ? 6.6 * (0.65 + Math.min(1, item.age * 9) * 0.35) : 4.2,
    };
  }

  /**
   * The screen boxes the call-outs will cover for the rest of their lives: each
   * shout over the whole of its rise, starburst included, and the headline
   * ribbon with its tails. A label drawn now can keep clear of them.
   */
  function calloutBoxes(view, banners) {
    const boxes = banners.shouts.map((item) => {
      const { x, y } = shoutPlace(view, item);
      const cell = item.loud ? 6.6 : 4.2;
      const half = widthOf(item.text, cell) * (item.loud ? 0.85 : 0.5);
      const top = (item.loud ? y + cell * 3.5 - cell * 8.8 : y) - (item.life - item.age) * 16;
      const bottom = item.loud ? y + cell * 12.3 : y + cell * 7.5;
      return { x: x - half, y: top, width: half * 2, height: bottom - top };
    });
    if (banners.big) {
      const half = (widthOf(banners.big.text, HEADLINE_CELL) + HEADLINE_CELL * 28) / 2;
      const y = headlineY(view);
      // The swallow tails hang 12 px below the band, and their shadow 5 px more.
      boxes.push({ x: view.width / 2 - half, y: y - HEADLINE_CELL * 6.5, width: half * 2, height: HEADLINE_CELL * 13 + 18 });
    }
    return boxes;
  }

  /** Shouts sit on the ice, so they are drawn with the playfield. */
  function drawShouts(ctx, view, banners) {
    for (const item of banners.shouts) {
      ctx.globalAlpha = Math.min(1, (item.life - item.age) * 3);
      const { x, y, cell } = shoutPlace(view, item);
      if (item.loud) starburst(ctx, x, y + cell * 3.5, widthOf(item.text, cell) * 0.72, cell * 7.4, item.loud);
      write(ctx, item.text, x, y, cell, item.color, { align: 'center', shadow: '#1b2233' });
    }
    ctx.globalAlpha = 1;
  }


  /** The big banner hangs over the sheet and ignores the camera. */
  function drawHeadline(ctx, view, banners) {
    const big = banners.big;
    if (!big) return;
    const pop = Math.min(1, big.age * 7);
    ctx.save();
    ctx.translate(view.width / 2, headlineY(view));
    ctx.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4);
    ctx.globalAlpha = Math.min(1, (big.life - big.age) * 3);
    drawRibbon(ctx, big.text, 0, 0, HEADLINE_CELL, big.color);
    ctx.restore();
  }

  YS.banners = Object.freeze({ HEADLINE_CELL, createBanners, announce, shout, updateBanners, calloutBoxes, drawShouts, drawHeadline, drawRibbon, headlineY });
})((globalThis.YS = globalThis.YS || {}));
