// The shots a skip considers for the next stone.
(function (YS) {
  'use strict';

  const { SHEET, STONE } = YS.config;
  const { speedForStop, stopForGauge } = YS.weights;
  const { distanceToButton } = YS.scoring;
  const { solveDraw, solveHit } = YS.solver;

  const DRAWS = [
    [0, 0],
    [0.1, -0.6],
    [0.1, 0.6],
    [0.7, 0],
    [-0.75, 0],
    [-0.5, -1.15],
    [-0.5, 1.15],
  ];

  const GUARDS = [
    [-3.4, 0],
    [-3.0, -0.75],
    [-3.0, 0.75],
    [-2.5, -1.35],
    [-2.5, 1.35],
  ];

  const HIT_GAUGES = { raise: 0.69, takeout: 0.82, peel: 0.93 };

  const onSheet = (x, y) => Math.abs(y) < SHEET.halfWidth - 0.35 && x < SHEET.backX - 0.1 && x > SHEET.hogX + 0.4;

  /** Lists intents: what the shot is for, and the spot it is meant to reach. */
  function listIntents(world, team) {
    const intents = [];
    const add = (kind, x, y) => {
      if (onSheet(x, y)) intents.push({ kind, x, y });
    };
    DRAWS.forEach(([x, y]) => add('draw', x, y));
    GUARDS.forEach(([x, y]) => add('guard', x, y));

    const live = world.stones.filter((stone) => stone.inPlay);
    const byButton = (a, b) => distanceToButton(a) - distanceToButton(b);
    const theirs = live.filter((stone) => stone.team !== team).sort(byButton);
    const ours = live.filter((stone) => stone.team === team).sort(byButton);

    theirs.slice(0, 3).forEach((stone, rank) => {
      // Only the two stones that matter most are worth a gentle raise.
      for (const kind of Object.keys(HIT_GAUGES)) {
        if (kind !== 'raise' || rank < 2) intents.push({ kind, x: stone.x, y: stone.y });
      }
    });
    if (theirs.length) add('freeze', theirs[0].x - STONE.radius * 2 - 0.03, theirs[0].y);
    for (const stone of ours.slice(0, 3)) {
      // A guard's partner goes wide, to string a wall across the lane.
      const reach = stone.x < -1.9 ? 1.42 : 1.1;
      add('tie', stone.x, stone.y - reach);
      add('tie', stone.x, stone.y + reach);
      add('guard', Math.min(-2.4, stone.x - 1.6), stone.y * 0.85);
    }
    const byId = new Map(live.map((stone) => [stone.id, stone]));
    for (const yarn of world.yarns.filter((strand) => strand.team !== team).slice(0, 2)) {
      const a = byId.get(yarn.a);
      const b = byId.get(yarn.b);
      intents.push({ kind: 'takeout', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
    return intents;
  }

  /** Turns an intent and a handle into a concrete release. */
  function aimIntent(intent, handle) {
    const gauge = HIT_GAUGES[intent.kind];
    if (gauge) return solveHit(intent.x, intent.y, handle, speedForStop(stopForGauge(gauge)));
    return solveDraw(intent.x, intent.y, handle);
  }

  const isHit = (intent) => intent.kind in HIT_GAUGES;

  /** What a skip shouts down the ice for each kind of shot. */
  const CALLS = { draw: 'DRAW', guard: 'GUARD', tie: 'TIE ON', freeze: 'FREEZE', raise: 'RAISE', takeout: 'TAKEOUT', peel: 'PEEL' };
  const callOf = (intent) => CALLS[intent.kind];

  YS.candidates = Object.freeze({ listIntents, aimIntent, isHit, callOf });
})((globalThis.YS = globalThis.YS || {}));
