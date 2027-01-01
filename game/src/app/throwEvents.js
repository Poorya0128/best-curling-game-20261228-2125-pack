// Gives every physical event its sound, spray, scratch and shout.
(function (YS) {
  'use strict';

  const effects = YS.effects;
  const particles = YS.particles;
  const { shout } = YS.banners;

  function leaveLint(app, event) {
    for (const [x, y] of [[event.ax, event.ay], [event.bx, event.by]]) {
      const length = Math.hypot(event.x - x, event.y - y) || 1;
      app.lint.push({
        x,
        y,
        dx: (event.x - x) / length,
        dy: (event.y - y) / length,
        length: Math.min(length, 1.1) * 0.75,
        team: event.team,
        seed: app.random.range(0, 6),
      });
    }
  }

  const REACTIONS = {
    hit(app, event) {
      effects.clack(app.synth, event.speed);
      particles.chips(app.particles, event.x, event.y, event.speed);
      YS.wearLayer.markImpact(app.wear, event.x, event.y, event.speed);
      if (event.speed > 2) {
        app.cheer = Math.max(app.cheer, 0.8);
        shout(app.banners, 'CRACK!', event.x, event.y, '#ffe08a');
      }
    },
    twang(app, event) {
      effects.twang(app.synth, event.speed);
      app.twangs.set(event.key, 0.7);
      shout(app.banners, 'TWANG!', event.x + 0.35, event.y - 0.55, YS.config.TEAMS[event.team].light);
      if (event.speed > 0.9) YS.dramaCamera.lean(app.drama, event.x, event.y);
    },
    snap(app, event) {
      effects.snap(app.synth);
      particles.fibres(app.particles, event.x, event.y, event.team);
      leaveLint(app, event);
      app.cheer = Math.max(app.cheer, 1.2);
      shout(app.banners, 'SNAP!', event.x + 0.35, event.y - 0.55, '#ffffff');
      YS.dramaCamera.lean(app.drama, event.x, event.y);
    },
    out(app, event) {
      effects.thud(app.synth);
      particles.chips(app.particles, event.x, event.y, 0.4);
      if (event.reason === 'hog') YS.banners.announce(app.banners, 'SHORT OF THE HOG LINE', '#3e6f9e');
    },
  };

  /** Reacts to the events that have appeared since the last call. */
  function reactToEvents(app) {
    for (; app.eventCursor < app.events.length; app.eventCursor++) {
      const event = app.events[app.eventCursor];
      REACTIONS[event.type](app, event);
    }
  }

  YS.throwEvents = Object.freeze({ reactToEvents });
})((globalThis.YS = globalThis.YS || {}));
