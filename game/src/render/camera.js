// Maps metres on the sheet to a logical screen that is at least 1280 by 800,
// and follows a delivered stone down the ice.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { clamp } = YS.geometry;

  const SCALE = 108;
  // The resting camera leaves room past the back line for the grandstand.
  const HOUSE_X = -1.8;

  function createView() {
    return { width: 1280, height: 800, zoom: 1, ratio: 1, scale: SCALE, midY: 410, camX: HOUSE_X };
  }

  function resizeView(view, cssWidth, cssHeight, pixelRatio) {
    view.zoom = Math.min(cssWidth / 1280, cssHeight / 800);
    view.width = cssWidth / view.zoom;
    view.height = cssHeight / view.zoom;
    view.ratio = Math.min(2, view.zoom * pixelRatio);
    view.midY = view.height / 2 + 10;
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

  YS.camera = Object.freeze({ SCALE, HOUSE_X, createView, resizeView, screenX, screenY, worldX, worldY, follow });
})((globalThis.YS = globalThis.YS || {}));
