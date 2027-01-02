// Everything that never moves, painted once into a long canvas that the camera
// then slides across.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;

  const FROM_X = SHEET.releaseX - 6;
  const TO_X = 10;

  function buildBackdrop(view, venue) {
    const width = (TO_X - FROM_X) * view.scale;
    // A little denser than the screen so the drama camera stays sharp; very
    // long canvases are limited in area, so the density is capped.
    const ratio = Math.min(view.ratio * 1.2, 2, Math.sqrt(9e7 / (width * view.height)));
    const canvas = YS.felt.makeCanvas(width * ratio, view.height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const map = {
      s: view.scale,
      from: FROM_X,
      width,
      height: view.height,
      px: (x) => (x - FROM_X) * view.scale,
      py: (y) => view.midY + y * view.scale,
    };
    YS.villageLayer.paintVillage(ctx, map, venue);
    YS.sheetLayer.paintSheet(ctx, map, venue);
    YS.lighting.paintPools(ctx, map, venue);
    YS.lighting.paintStage(ctx, map, venue);
    return { canvas, ratio, venue: venue.id };
  }

  /** The app's backdrop, sewn again only when the venue or the screen changes. */
  function ensureBackdrop(app, venue) {
    if (!app.backdrop || app.backdrop.venue !== venue.id) app.backdrop = buildBackdrop(app.view, venue);
    return app.backdrop;
  }

  /** Copies the strip under the camera onto the screen. */
  function drawBackdrop(ctx, view, backdrop) {
    const { canvas, ratio } = backdrop;
    const left = (view.camX - FROM_X) * view.scale - view.width / 2;
    ctx.drawImage(canvas, left * ratio, 0, view.width * ratio, view.height * ratio, 0, 0, view.width, view.height);
  }

  YS.backdrop = Object.freeze({ ensureBackdrop, drawBackdrop });
})((globalThis.YS = globalThis.YS || {}));
