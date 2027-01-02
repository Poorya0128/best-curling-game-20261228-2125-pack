// A match between two computer skips, replayed to a chosen moment. The title
// screen stands on it.
(function (YS) {
  'use strict';

  const rules = YS.match;

  /** Plays `throws` stones of a seeded computer match straight to rest. */
  function replayMatch(app, seed, throws, options = {}) {
    const skip = YS.skips.skipById(options.skip || 'purl');
    const random = YS.random.createRandom(seed);
    app.match = rules.createMatch({ ends: options.ends || 4, stonesPerTeam: options.stones || 8 });
    app.lint = [];
    for (let i = 0; i < throws; i++) {
      if (rules.isEndOver(app.match)) {
        rules.completeEnd(app.match);
        rules.startNextEnd(app.match);
        app.lint = [];
        YS.wearLayer.clearWear(app.wear);
      }
      playOne(app, skip, random);
    }
    return { skip, random };
  }

  function playOne(app, skip, random) {
    const plan = YS.planner.chooseShot(app.match, skip, random);
    YS.planner.applyCut(app.match, plan);
    const delivery = rules.startThrow(app.match, plan.shot);
    const brush = YS.planner.skipBrush(delivery.id, plan.intent, skip);
    const trail = YS.trailLayer.createTrail();
    const events = [];
    for (let i = 0; i < 6000; i++) {
      brush(delivery.world);
      YS.world.step(delivery.world, events);
      const stone = delivery.world.stones.find((item) => item.id === delivery.id);
      if (stone.inPlay) YS.trailLayer.extendTrail(trail, stone);
      if (i % 3 === 0) YS.wearLayer.markWear(app.wear, delivery.world.stones);
      if (i % 6 === 0 && YS.world.isAtRest(delivery.world)) break;
    }
    rules.completeThrow(app.match, delivery, events);
    app.trail = trail;
  }

  /** The picture behind the title: a busy house with yarn strung across it. */
  function setAttract(app) {
    app.screen = 'title';
    app.overlay = null;
    app.tutorial = null;
    app.ladderRung = null;
    app.cutting = null;
    app.snip = null;
    app.impact = YS.impact.createImpact();
    app.delivery = null;
    app.reveal = null;
    app.phase = 'idle';
    app.banners = YS.banners.createBanners();
    app.ghost = null;
    YS.wearLayer.clearWear(app.wear);
    // Thirteen throws in, every stone in view stands clear of the menu.
    replayMatch(app, 9, 13, { skip: 'bobbin' });
    app.view.camX = YS.camera.HOUSE_X;
  }

  YS.showcase = Object.freeze({ replayMatch, playOne, setAttract });
})((globalThis.YS = globalThis.YS || {}));
