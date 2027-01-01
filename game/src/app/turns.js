// One throw from the skip's call to the ruling, and one end from the first
// stone to the measured score.
(function (YS) {
  'use strict';

  const { DT, SHEET, TEAMS } = YS.config;
  const { setPhase, isComputerTurn } = YS.state;
  const rules = YS.match;
  const weights = YS.weights;

  const PACE = 1.5;
  const FAST_PACE = 5;

  const shotFromAim = (aim) => ({
    aimX: aim.x,
    aimY: aim.y,
    speed: weights.speedForStop(weights.stopForGauge(aim.gauge)),
    handle: aim.handle,
  });

  function beginTurn(app) {
    app.delivery = null;
    app.effort = 0;
    app.cutting = null;
    app.snip = null;
    if (isComputerTurn(app)) {
      // The skip borrows the broom; the player gets their own settings back.
      app.playerAim = app.playerAim || Object.assign({}, app.aim);
      app.thinking = YS.planner.planShot(app.match, YS.skips.skipById(app.options.skip), app.random);
      setPhase(app, 'think');
    } else {
      if (app.playerAim) Object.assign(app.aim, app.playerAim);
      app.playerAim = null;
      setPhase(app, 'aim');
    }
    announceLastStone(app);
  }

  /** The very last throw of regulation, or of an extra end, gets its own call. */
  function announceLastStone(app) {
    const { match } = app;
    if (match.end < match.ends || match.throwIndex !== rules.throwsPerEnd(match) - 1) return;
    const team = rules.teamToThrow(match);
    const behind = match.totals[1 - team] - match.totals[team];
    const standing = behind > 0 ? `${TEAMS[team].name} DOWN ${behind}` : behind < 0 ? `${TEAMS[team].name} UP ${-behind}` : 'ALL SQUARE';
    YS.banners.announce(app.banners, `LAST STONE - ${standing}`, TEAMS[team].dark, 2.6);
  }

  function startEnd(app) {
    app.trail = YS.trailLayer.createTrail();
    app.ghost = null;
    app.lint = [];
    app.reveal = null;
    YS.wearLayer.clearWear(app.wear);
    const label = app.match.end > app.match.ends ? 'EXTRA END' : `END ${app.match.end}`;
    YS.banners.announce(app.banners, label, '#2f6a52', 1.4);
    beginTurn(app);
  }

  function startMatch(app) {
    app.match = rules.createMatch({
      ends: app.options.ends,
      stonesPerTeam: app.options.stones,
      // The coin toss.
      firstHammer: app.random.int(0, 1),
    });
    app.screen = 'match';
    app.overlay = null;
    app.tutorial = null;
    app.ladderRung = null;
    startEnd(app);
  }

  /** Lets go of the stone. */
  function deliver(app, shot) {
    app.cutting = null;
    app.delivery = rules.startThrow(app.match, shot);
    app.events = [];
    app.eventCursor = 0;
    app.trail = YS.trailLayer.createTrail();
    app.trail.team = app.delivery.team;
    app.ghost = null;
    app.clock = 0;
    YS.effects.thud(app.synth);
    setPhase(app, 'pan');
  }

  const deliveredStone = (app) =>
    app.delivery && app.delivery.world.stones.find((stone) => stone.id === app.delivery.id);

  /** How hard the broom is going this frame: from the player or the computer skip. */
  function sweepEffort(app, stone, dt) {
    if (isComputerTurn(app)) {
      if (stone.touched || stone.touchedYarn) return 0;
      app.brushClock -= dt;
      if (app.brushClock <= 0) {
        app.brushClock = 0.2;
        app.cpuEffort = YS.planner.wantsSweep(stone, app.plan.intent, YS.skips.skipById(app.options.skip));
      }
      return app.cpuEffort || 0;
    }
    const scrubbed = app.pointer ? YS.pointer.measureScrub(app.pointer, dt) : 0;
    return app.keys.has('Space') ? Math.max(0.85, scrubbed) : scrubbed;
  }

  /** Runs the ice forward by a frame's worth of fixed steps. */
  function slide(app, dt) {
    const world = app.delivery.world;
    const stone = deliveredStone(app);
    app.effort = stone.inPlay && YS.stones.speedOf(stone) > 0.05 ? sweepEffort(app, stone, dt) : 0;
    const pace = app.keys.has('KeyF') ? FAST_PACE : PACE * YS.dramaCamera.timeScale(app.drama);
    app.clock += dt * pace;
    let still = false;
    for (let i = 0; app.clock >= DT && !still; i++) {
      app.clock -= DT;
      stone.sweep = stone.inPlay ? app.effort : 0;
      if (stone.inPlay) YS.sweepGhost.watchSweep(app, stone);
      YS.world.step(world, app.events);
      if (stone.inPlay) YS.trailLayer.extendTrail(app.trail, stone);
      if (i % 3 === 0) YS.wearLayer.markWear(app.wear, world.stones);
      if (i % 6 === 0) still = YS.world.isAtRest(world);
    }
    YS.throwEvents.reactToEvents(app);
    voiceTheSlide(app, stone, dt);
    // The cap only guards against a strand that never stops twitching.
    if (still || world.time > 45) setPhase(app, 'settle');
  }

  function voiceTheSlide(app, stone, dt) {
    let fastest = 0;
    for (const item of app.delivery.world.stones) {
      if (item.inPlay) fastest = Math.max(fastest, YS.stones.speedOf(item));
    }
    YS.effects.slide(app.synth, fastest);
    if (app.effort <= 0.05 || !stone.inPlay) return;
    const speed = YS.stones.speedOf(stone) || 1;
    const ux = stone.vx / speed;
    const uy = stone.vy / speed;
    const side = app.random.range(-0.2, 0.2);
    YS.particles.frost(app.particles, stone.x + ux * 0.45 - uy * side, stone.y + uy * 0.45 + ux * side, app.effort);
    app.swish = (app.swish || 0) - dt;
    if (app.swish <= 0) {
      app.swish = 0.19 - app.effort * 0.08;
      YS.effects.brush(app.synth, app.effort);
    }
  }

  function celebrateShot(app, stone) {
    if (!stone || !stone.inPlay) return;
    if (Math.hypot(stone.x, stone.y) < SHEET.ringFour) {
      YS.banners.announce(app.banners, Math.hypot(stone.x, stone.y) < 0.25 ? 'ON THE BUTTON!' : 'GREAT DRAW', TEAMS[stone.team].dark);
      YS.effects.cheer(app.synth, 1);
      app.cheer = 2;
    }
  }

  /** The stones have stopped: rule on them, tie new yarn, move on. */
  function finishThrow(app) {
    const stone = deliveredStone(app);
    YS.sweepGhost.settleGhost(app, stone);
    const ruling = rules.completeThrow(app.match, app.delivery, app.events);
    YS.throwEvents.reactToEvents(app);
    app.delivery = null;
    YS.effects.slide(app.synth, 0);
    if (ruling.violation) {
      YS.banners.announce(app.banners, 'FREE GUARD - STONES GO BACK', '#3e6f9e', 2.6);
    } else {
      const byId = new Map(app.match.world.stones.map((item) => [item.id, item]));
      ruling.tied.forEach((yarn, index) => {
        const a = byId.get(yarn.a);
        const b = byId.get(yarn.b);
        app.twangs.set(YS.yarnPhysics.pairKey(yarn.a, yarn.b), 0.9);
        YS.effects.tie(app.synth, index);
        YS.banners.shout(app.banners, 'TIED!', (a.x + b.x) / 2, (a.y + b.y) / 2, TEAMS[yarn.team].light);
      });
      celebrateShot(app, stone);
    }
    const lesson = app.tutorial;
    if (lesson) {
      YS.tutorial.judge(app, stone);
      return;
    }
    if (ruling.endOver) {
      app.reveal = { result: YS.scoring.scoreEnd(app.match.world.stones), age: 0, applied: false };
      setPhase(app, 'reveal');
    } else {
      beginTurn(app);
    }
  }

  /** Adds the end to the board once the tapes have been laid. */
  function applyReveal(app) {
    const reveal = app.reveal;
    reveal.applied = true;
    rules.completeEnd(app.match);
    const { team, points } = reveal.result;
    if (team === null) {
      YS.effects.chime(app.synth, [392, 330]);
      return;
    }
    YS.effects.chime(app.synth, [523, 659, 784, 1047].slice(0, 2 + Math.min(2, points)));
    YS.effects.cheer(app.synth, Math.min(2, points));
    app.cheer = 2.5 + points;
    for (const entry of reveal.result.ranked.slice(0, points)) {
      YS.particles.confetti(app.particles, entry.stone.x, entry.stone.y, team);
    }
  }

  function continueMatch(app) {
    if (app.match.finished) {
      YS.ladder.recordResult(app);
      app.overlay = 'summary';
      setPhase(app, 'done');
      return;
    }
    rules.startNextEnd(app.match);
    startEnd(app);
  }

  function think(app) {
    const until = performance.now() + 11;
    let step;
    do step = app.thinking.next();
    while (!step.done && performance.now() < until);
    if (step.done) {
      app.plan = step.value;
      app.thinking = null;
      app.cpuEffort = 0;
      if (app.plan.cut) YS.snipping.beginComputerCut(app);
      else setPhase(app, 'cpuAim');
    }
  }

  /** The computer's skip settles the broom where it wants the stone thrown. */
  function showComputerAim(app, dt) {
    const { shot } = app.plan;
    const ease = 1 - Math.exp(-dt * 5);
    app.aim.x += (shot.aimX - app.aim.x) * ease;
    app.aim.y += (shot.aimY - app.aim.y) * ease;
    app.aim.gauge += (weights.gaugeForStop(weights.stopForSpeed(shot.speed)) - app.aim.gauge) * ease;
    app.aim.handle = shot.handle;
    if (app.phaseAge > 1.1) deliver(app, shot);
  }

  function updateTurn(app, dt) {
    app.phaseAge += dt;
    switch (app.phase) {
      case 'think':
        think(app);
        break;
      case 'cpuCut':
        YS.snipping.updateComputerCut(app, dt);
        break;
      case 'cpuAim':
        showComputerAim(app, dt);
        break;
      case 'pan':
        if (app.phaseAge > 0.75) setPhase(app, 'slide');
        break;
      case 'slide':
        slide(app, dt);
        break;
      case 'settle':
        if (app.phaseAge > 0.7) finishThrow(app);
        break;
      case 'reveal':
        app.reveal.age += dt;
        if (!app.reveal.applied && app.reveal.age >= YS.scoringReveal.revealDuration(app.reveal.result)) applyReveal(app);
        break;
      default:
        break;
    }
  }

  YS.turns = Object.freeze({
    shotFromAim,
    startMatch,
    deliver,
    deliveredStone,
    updateTurn,
    continueMatch,
  });
})((globalThis.YS = globalThis.YS || {}));
