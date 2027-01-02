// Boot and the frame loop.
(function (YS) {
  'use strict';

  function fit(app) {
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 800;
    YS.camera.resizeView(app.view, width, height, window.devicePixelRatio || 1);
    app.canvas.width = Math.round(app.view.width * app.view.ratio);
    app.canvas.height = Math.round(app.view.height * app.view.ratio);
    app.backdrop = null;
  }

  function update(app, actions, dt) {
    app.time += dt;
    app.cheer = Math.max(0, app.cheer - dt);
    for (const [key, left] of app.twangs) {
      if (left <= dt) app.twangs.delete(key);
      else app.twangs.set(key, left - dt);
    }
    YS.particles.updateParticles(app.particles, dt);
    YS.dramaCamera.updateDrama(app.drama, dt);
    YS.impact.updateImpact(app.impact, dt);
    YS.banners.updateBanners(app.banners, dt);
    // Cut mode ends if anything takes the turn away.
    if (app.cutting && (app.overlay || app.phase !== 'aim')) app.cutting = null;
    if (app.screen === 'match' && !app.overlay) {
      YS.controls.steerWithKeys(app, actions, dt);
      YS.turns.updateTurn(app, dt);
    }
    const following = app.phase === 'pan' || app.phase === 'slide';
    const stone = following ? YS.turns.deliveredStone(app) : null;
    YS.camera.follow(app.view, stone && stone.inPlay ? stone : null, dt);
    YS.musicBox.playMusic(app.music, app.synth, app.screen === 'title' ? 1 : 0.5);
  }

  function boot() {
    const canvas = document.getElementById('rink');
    const app = YS.state.createApp(canvas, Date.now() >>> 0);
    app.wear = YS.wearLayer.createWear();
    app.drama = YS.dramaCamera.createDrama();
    app.ladderWon = YS.ladder.loadProgress();
    fit(app);
    const actions = YS.controls.createActions(app);
    YS.controls.bindInput(app, actions);
    let pending = 0;
    window.addEventListener('resize', () => {
      clearTimeout(pending);
      pending = setTimeout(() => fit(app), 120);
    });

    YS.showcase.setAttract(app);
    YS.app = app;

    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!app.frozen) update(app, actions, dt);
      YS.scene.drawFrame(app, actions);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  boot();
})((globalThis.YS = globalThis.YS || {}));
