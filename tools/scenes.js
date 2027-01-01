// Held moments used for the screenshots. Inject this into the open game and call
// YS.scenes.stage(YS.app, name). Each moment is reached by playing real throws
// through the real rules: two computer ends for the scoreboard, then a scripted
// third end, so every pictured position is one a player can reach.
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
    app.events = [];
    app.eventCursor = 0;
    app.trail = YS.trailLayer.createTrail();
    const stone = delivery.world.stones.find((item) => item.id === delivery.id);
    for (let i = 0; i < 6000; i++) {
      const brushing = shot.sweepFrom !== undefined && stone.x > shot.sweepFrom && !stone.touched && !stone.touchedYarn;
      stone.sweep = brushing && stone.inPlay ? 1 : 0;
      YS.world.step(delivery.world, app.events);
      if (stone.inPlay) YS.trailLayer.extendTrail(app.trail, stone);
      if (i % 3 === 0) YS.wearLayer.markWear(app.wear, delivery.world.stones);
      if (stop && stop(stone, delivery.world)) return stone;
      if (i % 6 === 0 && YS.world.isAtRest(delivery.world)) break;
    }
    return stone;
  }

  function settle(app, shot) {
    runThrow(app, shot);
    rules.completeThrow(app.match, app.delivery, app.events);
    app.delivery = null;
  }

  /** Two quick computer ends, then the first `count` throws of the third. */
  function buildEnd(app, count) {
    app.options.skip = 'purl';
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
    sweep(app) {
      // A computer match, second end: Cherry sweeps a draw up toward the guards.
      YS.showcase.replayMatch(app, 9, 26, { skip: 'bobbin' });
      holdThrow(app, draw(0.4, -0.3, 1, -16), (stone) => stone.x > -4.5);
    },
    house(app) {
      // Late in a second end, with both webs crowding the rings.
      YS.showcase.replayMatch(app, 5, 29, { skip: 'bobbin' });
      app.aim = { x: 1.3, y: 1.35, handle: -1, gauge: 0.56 };
      YS.state.setPhase(app, 'aim');
    },
    twang(app) {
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
      const twang = app.events.find((event) => event.type === 'twang');
      YS.dramaCamera.lean(app.drama, twang.x, twang.y);
      app.drama.zoom = YS.dramaCamera.ZOOM;
    },
    score(app) {
      buildEnd(app, 10);
      app.random = YS.random.createRandom(20);
      for (let i = 10; i < 16; i++) YS.showcase.playOne(app, YS.skips.skipById('bobbin'), app.random);
      app.reveal = { result: YS.scoring.scoreEnd(app.match.world.stones), age: 30, applied: true };
      rules.completeEnd(app.match);
      YS.state.setPhase(app, 'reveal');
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
    app.particles = YS.particles.createParticles();
    app.drama = YS.dramaCamera.createDrama();
    app.banners = YS.banners.createBanners();
    app.twangs.clear();
    YS.wearLayer.clearWear(app.wear);
    SCENES[name](app);
    app.banners.big = null;
    app.view.camX = YS.camera.HOUSE_X;
    app.time = 12;
  }

  YS.scenes = Object.freeze({ stage });
})((globalThis.YS = globalThis.YS || {}));
