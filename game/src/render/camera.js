// Maps metres on the sheet to a logical screen that is at least 1280 by 800,
// and follows a delivered stone down the ice.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { clamp } = YS.geometry;

  // Close enough that the house and stones read at thumbnail size, far enough
  // that the guard zone and the grandstand beyond the back line stay in view.
  const SCALE = 120;
  const HOUSE_X = -1.65;

  function createView() {
    return { width: 1280, height: 800, zoom: 1, ratio: 1, scale: SCALE, midY: 412, camX: HOUSE_X };
  }

  function resizeView(view, cssWidth, cssHeight, pixelRatio) {
    view.zoom = Math.min(cssWidth / 1280, cssHeight / 800);
    view.width = cssWidth / view.zoom;
    view.height = cssHeight / view.zoom;
    view.ratio = Math.min(2, view.zoom * pixelRatio);
    view.midY = view.height / 2 + 12;
  }

  const screenX = (view, x) => (x - view.camX) * view.scale + view.width / 2;
  const screenY = (view, y) => view.midY + y * view.scale;
  const worldX = (view, px) => (px - view.width / 2) / view.scale + view.camX;
  const worldY = (view, py) => (py - view.midY) / view.scale;

  /** Eases the camera toward the house, or ahead of the stone it is following. */
  function follow(view, stone, dt) {
    let target = HOUSE_X;
    if (stone) {
      const lead = (view.width / 2 / view.scale) * 0.42;
      target = clamp(stone.x + lead, SHEET.releaseX + 3.5, HOUSE_X);
    }
    view.camX += (target - view.camX) * (1 - Math.exp(-dt * 6));
  }

  YS.camera = Object.freeze({ HOUSE_X, createView, resizeView, screenX, screenY, worldX, worldY, follow });
})((globalThis.YS = globalThis.YS || {}));
