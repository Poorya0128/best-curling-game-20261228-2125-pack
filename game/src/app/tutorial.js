// Five short lessons on real ice: draw, sweep, bounce off yarn, snap it, snip it.
(function (YS) {
  'use strict';

  const { setPhase } = YS.state;
  const { caption, feltButton, panel } = YS.widgets;

  /** Two Marigold guards already tied across the centre lane. */
  function wall(match, half = 0.68) {
    const stones = [
      YS.stones.createStone(1, 1, -3.4, -half),
      YS.stones.createStone(2, 1, -3.4, half),
    ];
    match.world = YS.world.createWorld(stones, [YS.yarnPhysics.createYarn(stones[0], stones[1], 1)]);
  }

  const LESSONS = [
    {
      title: 'DRAW TO THE HOUSE',
      lines: ['Move the mouse to place the skip\'s broom.', 'Wheel sets weight, Q / E the handle.', 'Click to throw a stone into the rings.'],
      gauge: 0.5,
      passed: (app, stone) => Boolean(stone) && YS.scoring.isInHouse(stone),
    },
    {
      title: 'SWEEP IT HOME',
      lines: ['This weight is a little short.', 'Click to throw, then hold the button', 'and scrub hard (or hold Space).'],
      gauge: 0.37,
      locked: true,
      passed: (app, stone) => Boolean(stone) && YS.scoring.isInHouse(stone),
    },
    {
      title: 'BOUNCE OFF YARN',
      lines: ['Tied stones make a wall.', 'Throw Draw weight straight into the', 'strand and watch it spring back.'],
      gauge: 0.45,
      setup: wall,
      passed: (app) => app.events.some((event) => event.type === 'twang') && !app.events.some((event) => event.type === 'snap'),
    },
    {
      title: 'CUT THE YARN',
      lines: ['Heavy weight breaks the strand.', 'Wheel up to Hit or Peel', 'and hit the middle of the wall.'],
      gauge: 0.82,
      setup: wall,
      passed: (app) => app.events.some((event) => event.type === 'snap'),
    },
    {
      title: 'SNIP THE WALL',
      lines: ['Press C or SNIP and click the strand', 'to cut it: once a match. Then draw', 'through the gap into the house.'],
      gauge: 0.5,
      setup: (match) => wall(match, 0.9),
      scissors: true,
      passed: (app, stone) => app.match.stats.cuts > 0 && Boolean(stone) && YS.scoring.isInHouse(stone),
    },
  ];

  function beginLesson(app, index) {
    const lesson = LESSONS[index];
    app.screen = 'match';
    app.overlay = null;
    app.ladderRung = null;
    app.cutting = null;
    app.tutorial = { index, result: null };
    app.match = YS.match.createMatch({ ends: 1, stonesPerTeam: 8, firstHammer: 1 });
    if (lesson.setup) lesson.setup(app.match);
    app.trail = YS.trailLayer.createTrail();
    app.ghost = null;
    app.lint = [];
    app.reveal = null;
    app.delivery = null;
    app.aim.gauge = lesson.gauge;
    app.aim.x = 0;
    app.aim.y = -0.9;
    app.aim.handle = 1;
    if (lesson.setup) app.aim.y = -1.0;
    YS.wearLayer.clearWear(app.wear);
    setPhase(app, 'aim');
  }

  const isWeightLocked = (app) => Boolean(app.tutorial && LESSONS[app.tutorial.index].locked);
  const allowsScissors = (app) => Boolean(app.tutorial && LESSONS[app.tutorial.index].scissors);

  function judge(app, stone) {
    app.tutorial.result = LESSONS[app.tutorial.index].passed(app, stone) ? 'passed' : 'missed';
    // The learner's team stays on the card; lessons have no turns to alternate.
    app.match.throwIndex = 0;
    if (app.tutorial.result === 'passed') YS.effects.chime(app.synth, [523, 659, 784]);
    setPhase(app, 'lesson');
  }

  function drawLesson(ctx, ui, app, actions) {
    const { index, result } = app.tutorial;
    const lesson = LESSONS[index];
    const x = 16;
    const y = app.view.midY - 246;
    const height = result ? 214 : 152;
    panel(ctx, x, y, 372, height, '#1d4a4e');
    YS.stitchFont.write(ctx, `LESSON ${index + 1} OF ${LESSONS.length}`, x + 18, y + 13, 2.6, '#ffe08a');
    YS.stitchFont.write(ctx, lesson.title, x + 18, y + 39, 2.9, '#ffffff');
    lesson.lines.forEach((line, row) => caption(ctx, line, x + 18, y + 80 + row * 23, { size: 17 }));
    if (!result) return;
    const passed = result === 'passed';
    const last = index === LESSONS.length - 1;
    YS.stitchFont.write(ctx, passed ? 'WELL SEWN!' : 'NOT QUITE', x + 18, y + 160, 2.9, passed ? '#9fe0b0' : '#ff9d94');
    const label = passed ? (last ? 'PLAY' : 'NEXT') : 'AGAIN';
    feltButton(ctx, ui, x + 232, y + 158, 122, 44, label, () => {
      if (!passed) beginLesson(app, index);
      else if (last) actions.title();
      else beginLesson(app, index + 1);
    });
  }

  YS.tutorial = Object.freeze({ beginLesson, isWeightLocked, allowsScissors, judge, drawLesson });
})((globalThis.YS = globalThis.YS || {}));
