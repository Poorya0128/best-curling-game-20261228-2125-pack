// The moment a strand is drawn back or breaks, time slows and the view leans in
// on it, keeping the house in frame.
(function (YS) {
  'use strict';

  const { lerp } = YS.geometry;

  const ZOOM = 1.13;
  const SLOW_MOTION = 0.4;

  function createDrama() {
    return { zoom: 1, hold: 0, x: 0, y: 0 };
  }

  /** Leans in on a point of the sheet (metres) for `seconds` of real time. */
  function lean(drama, x, y, seconds = 1.1) {
    drama.hold = seconds;
    // Look between the action and the button so the house stays on screen.
    drama.x = lerp(x, 0, 0.45);
    drama.y = y * 0.4;
  }

  function updateDrama(drama, dt) {
    drama.hold = Math.max(0, drama.hold - dt);
    const target = drama.hold > 0 ? ZOOM : 1;
    drama.zoom += (target - drama.zoom) * (1 - Math.exp(-dt * 7));
  }

  const timeScale = (drama) => (drama.hold > 0 ? SLOW_MOTION : 1);

  /** Applies the lean to the context; everything drawn next is magnified. */
  function applyDrama(ctx, view, drama) {
    if (drama.zoom < 1.002) return;
    const fx = YS.camera.screenX(view, drama.x);
    const fy = YS.camera.screenY(view, drama.y);
    ctx.translate(fx, fy);
    ctx.scale(drama.zoom, drama.zoom);
    ctx.translate(-fx, -fy);
  }

  YS.dramaCamera = Object.freeze({ ZOOM, createDrama, lean, updateDrama, timeScale, applyDrama });
})((globalThis.YS = globalThis.YS || {}));
