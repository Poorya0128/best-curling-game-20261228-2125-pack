// Held moments used for the screenshots. Inject this into the open game and call
// YS.scenes.stage(YS.app, name). Each moment is reached by playing real throws
// through the real rules (replayed computer matches, plus a scripted third end
// for the bowstring), so every pictured position is one a player can reach.
(function (YS) {
  'use strict';

  const rules = YS.match;
  const weights = YS.weights;

  const draw = (x, y, handle, sweepFrom) => Object.assign(YS.solver.solveDraw(x, y, handle), { sweepFrom });

  // The third end, in throwing order. Cherry leads; Marigold strings a wall
  // across the centre lane and both houses fill up behind it.
  const THIRD_END = [
    () => draw(0.15, 0.2, 1),
    () => draw(-2.7, -0.74, 1),
    () => draw(0.6, 1.0, -1),
    () => draw(-2.7, 0.7, -1),
    () => draw(0.3, -1.25, 1),
    () => draw(-0.15, 0.85, -1),
    () => draw(-0.6, -1.2, 1),
    () => draw(0.2, 1.35, -1),
    () => draw(1.0, -1.05, 1, -12),
    () => draw(-0.55, 1.3, -1, -10),
  ];

  /** Starts a throw and steps it until `stop` says so, brushing as it goes. */
  function runThrow(app, shot, stop) {
    const delivery = rules.startThrow(app.match, shot);
    app.delivery = delivery;
    app.aim.handle = shot.handle;
    app.events = [];
    app.eventCursor = 0;
    app.trail = YS.trailLayer.createTrail();
    app.ghost = null;
    const stone = delivery.world.stones.find((item) => item.id === delivery.id);
    for (let i = 0; i < 6000; i++) {
      const brushing = shot.sweepFrom !== undefined && stone.x > shot.sweepFrom && !stone.touched && !stone.touchedYarn;
      stone.sweep = brushing && stone.inPlay ? 1 : 0;
      if (stone.inPlay) YS.sweepGhost.watchSweep(app, stone);
      YS.world.step(delivery.world, app.events);
      if (stone.inPlay) YS.trailLayer.extendTrail(app.trail, stone);
      if (i % 3 === 0) YS.wearLayer.markWear(app.wear, delivery.world.stones);
      if (stop && stop(stone, delivery.world)) return stone;
      if (i % 6 === 0 && YS.world.isAtRest(delivery.world)) break;
    }
    return stone;
  }

  function settle(app, shot) {
    const stone = runThrow(app, shot);
    YS.sweepGhost.settleGhost(app, stone);
    rules.completeThrow(app.match, app.delivery, app.events);
    app.delivery = null;
  }

  /** Two quick computer ends, then the first `count` throws of the third. */
  function buildEnd(app, count) {
    YS.showcase.replayMatch(app, 1, 32, { skip: 'bobbin' });
    rules.completeEnd(app.match);
    rules.startNextEnd(app.match);
    YS.wearLayer.clearWear(app.wear);
    app.lint = [];
    for (const shot of THIRD_END.slice(0, count)) settle(app, shot());
  }

  /** Stops with the stone in flight and the sweepers at full stretch. */
  function holdThrow(app, shot, stop) {
    const stone = runThrow(app, shot, stop);
    app.effort = stone.touched || stone.touchedYarn ? 0 : 1;
    // A moment of spray and shouts, as the live loop would have made them.
    const speed = YS.stones.speedOf(stone) || 1;
    for (let i = 0; i < 40 && app.effort; i++) {
      const side = app.random.range(-0.25, 0.25);
      const ahead = app.random.range(0.25, 0.7);
      YS.particles.frost(app.particles, stone.x + (stone.vx / speed) * ahead - (stone.vy / speed) * side, stone.y + (stone.vy / speed) * ahead + (stone.vx / speed) * side, 0.5);
      YS.particles.updateParticles(app.particles, 0.012);
    }
    YS.throwEvents.reactToEvents(app);
    YS.state.setPhase(app, 'slide');
  }

  const SCENES = {
    // A draw drawn back like a bowstring, at the Bobbin Fair.
    twang(app) {
      app.options.skip = 'bobbin';
      buildEnd(app, 10);
      let deepest = 0;
      const shot = { aimX: 0, aimY: -0.58, speed: weights.speedForStop(weights.stopForGauge(0.64)), handle: 1, sweepFrom: -12 };
      // Hold the instant the strand is drawn back furthest.
      holdThrow(app, shot, (stone, world) => {
        let depth = 0;
        for (const yarn of world.yarns) if (yarn.contacts[stone.id]) depth = Math.max(depth, yarn.contacts[stone.id].depth);
        const turned = depth > 0.25 && depth < deepest;
        deepest = Math.max(deepest, depth);
        return turned;
      });
      // Let the burst and the fibres open out, then lean in as play would.
      for (let i = 0; i < 8; i++) {
        YS.particles.updateParticles(app.particles, 0.016);
        YS.impact.updateImpact(app.impact, 0.016);
      }
      app.impact.shake = 0;
      app.drama.zoom = YS.dramaCamera.ZOOM;
    },
    // Sweeping under the moon at Dame Purl's rink: held just after the swept
    // stone has carried past the spot where it would have died unswept.
    night(app) {
      app.options.skip = 'purl';
      YS.showcase.replayMatch(app, 10, 21, { skip: 'bobbin', stones: 6 });
      holdThrow(app, draw(-2.6, -1.1, -1, -20), (stone) => {
        const ghost = app.ghost;
        return Boolean(ghost) && stone.x > ghost.points[ghost.points.length - 1].x + 0.9;
      });
    },
    // Four counters measured at Tuft's meadow.
    four(app) {
      app.options.skip = 'tuft';
      YS.showcase.replayMatch(app, 2, 27, { skip: 'bobbin', stones: 8 });
      const random = YS.random.createRandom(4);
      const skip = YS.skips.skipById('bobbin');
      while (app.match.throwIndex < rules.throwsPerEnd(app.match) - 1) YS.showcase.playOne(app, skip, random);
      // Cherry's last stone, swept all the way in.
      settle(app, draw(-1, 0.2, 1, -29));
      app.banners.shouts = [];
      app.reveal = { result: YS.scoring.scoreEnd(app.match.world.stones), age: 30, applied: true };
      rules.completeEnd(app.match);
      YS.state.setPhase(app, 'reveal');
    },
    // Two players at the sewing table, last stone of the last end: one down,
    // Marigold lying shot.
    final(app) {
      app.options.mode = 'duo';
      YS.showcase.replayMatch(app, 9, 46, { skip: 'bobbin', stones: 6 });
      // Marigold's swept takeout leaves them lying shot.
      const takeout = YS.solver.solveHit(-0.5055, -0.1788, 1, weights.speedForStop(weights.stopForGauge(0.8)));
      settle(app, Object.assign(takeout, { sweepFrom: -20 }));
      const shot = YS.solver.solveDraw(-0.15, 0.05, 1);
      app.aim = { x: shot.aimX, y: shot.aimY, handle: 1, gauge: weights.gaugeForStop(weights.stopForSpeed(shot.speed)) };
      YS.state.setPhase(app, 'aim');
      // The call the game makes as the last stone comes up, fully popped in.
      YS.banners.announce(app.banners, 'LAST STONE - CHERRY DOWN 1', YS.config.TEAMS[0].dark, 2.6);
      app.banners.big.age = 0.5;
    },
  };

  /** Builds the named moment and holds it still. */
  function stage(app, name) {
    app.frozen = true;
    app.screen = 'match';
    app.overlay = null;
    app.tutorial = null;
    app.delivery = null;
    app.reveal = null;
    app.options.mode = 'cpu';
    app.random = YS.random.createRandom(8);
    app.ghost = null;
    app.particles = YS.particles.createParticles();
    app.drama = YS.dramaCamera.createDrama();
    app.impact = YS.impact.createImpact();
    app.cutting = null;
    app.ladderRung = null;
    app.banners = YS.banners.createBanners();
    app.twangs.clear();
    YS.wearLayer.clearWear(app.wear);
    SCENES[name](app);
    app.view.camX = YS.camera.HOUSE_X;
    app.time = 12;
  }

  YS.scenes = Object.freeze({ stage });
})((globalThis.YS = globalThis.YS || {}));
