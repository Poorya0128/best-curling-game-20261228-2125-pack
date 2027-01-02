// The flow of a match: throwing order, hammer, ends, the extra end and history.
(function (YS) {
  'use strict';

  const { createWorld, cloneWorld } = YS.world;
  const { releaseStone } = YS.weights;
  const { enforceHogLine, breaksFreeGuard } = YS.boundaries;
  const { tieNeighbours } = YS.tying;
  const { scoreEnd } = YS.scoring;

  function createMatch(options) {
    const settings = Object.assign({ ends: 4, stonesPerTeam: 6, firstHammer: 1 }, options);
    return {
      ends: settings.ends,
      stonesPerTeam: settings.stonesPerTeam,
      end: 1,
      throwIndex: 0,
      hammer: settings.firstHammer,
      lines: [[], []],
      totals: [0, 0],
      world: createWorld(),
      finished: false,
      winner: null,
      // One pair of scissors each, for the whole match.
      scissors: [1, 1],
      stats: { snaps: 0, ties: 0, twangs: 0, cuts: 0 },
    };
  }

  const throwsPerEnd = (match) => match.stonesPerTeam * 2;
  const isEndOver = (match) => match.throwIndex >= throwsPerEnd(match);

  /** The team without the hammer leads; the teams then alternate. */
  function teamToThrow(match) {
    return match.throwIndex % 2 === 0 ? 1 - match.hammer : match.hammer;
  }

  function stonesLeft(match, team) {
    const lead = 1 - match.hammer;
    const thrown = team === lead ? Math.ceil(match.throwIndex / 2) : Math.floor(match.throwIndex / 2);
    return match.stonesPerTeam - thrown;
  }

  /**
   * Puts the next stone on the ice and returns a live world to animate. The
   * match itself does not change until completeThrow.
   */
  function startThrow(match, shot) {
    const team = teamToThrow(match);
    const id = match.end * 100 + match.throwIndex;
    const world = cloneWorld(match.world);
    world.time = 0;
    world.stones.forEach((stone) => {
      stone.touched = false;
      stone.touchedYarn = false;
    });
    world.stones.push(releaseStone(id, team, shot));
    return { world, id, team, shot };
  }

  /** Rules on the stones where they stopped, ties new yarn and moves the turn on. */
  function completeThrow(match, delivery, events) {
    const { world, id, team } = delivery;
    for (const stone of world.stones) {
      stone.vx = 0;
      stone.vy = 0;
      stone.spin = 0;
      stone.sweep = 0;
    }
    enforceHogLine(world, id, events);
    const violation = breaksFreeGuard(match.world, world, team, match.throwIndex);
    let tied = [];
    if (violation) {
      // Everything goes back and the thrown stone is taken out of play.
      const restored = cloneWorld(match.world);
      const thrown = Object.assign({}, world.stones.find((stone) => stone.id === id), { inPlay: false });
      restored.stones.push(thrown);
      match.world = restored;
    } else {
      world.yarns.forEach((yarn) => {
        // A stone left leaning on a strand stays leaning on it next throw.
        yarn.strain = 0;
        const a = world.stones.find((stone) => stone.id === yarn.a);
        const b = world.stones.find((stone) => stone.id === yarn.b);
        if (a && b) yarn.rest = Math.hypot(b.x - a.x, b.y - a.y);
      });
      world.yarns = world.yarns.filter((yarn) =>
        [yarn.a, yarn.b].every((end) => world.stones.some((stone) => stone.id === end && stone.inPlay)),
      );
      tied = tieNeighbours(world);
      match.world = world;
    }
    match.stats.snaps += events.filter((event) => event.type === 'snap').length;
    match.stats.twangs += events.filter((event) => event.type === 'twang').length;
    match.stats.ties += tied.length;
    match.throwIndex++;
    return { violation, tied, endOver: isEndOver(match) };
  }

  /** Records the end's score, passes the hammer and decides whether play goes on. */
  function completeEnd(match) {
    const result = scoreEnd(match.world.stones);
    for (const team of [0, 1]) {
      const points = result.team === team ? result.points : 0;
      match.lines[team].push(points);
      match.totals[team] += points;
    }
    // Scoring gives up the hammer; a blank end keeps it.
    if (result.team !== null) match.hammer = 1 - result.team;
    const regulationDone = match.end >= match.ends;
    if (regulationDone && match.totals[0] !== match.totals[1]) {
      match.finished = true;
      match.winner = match.totals[0] > match.totals[1] ? 0 : 1;
    }
    return result;
  }

  function startNextEnd(match) {
    match.end++;
    match.throwIndex = 0;
    match.world = createWorld();
  }

  YS.match = Object.freeze({
    createMatch,
    throwsPerEnd,
    isEndOver,
    teamToThrow,
    stonesLeft,
    startThrow,
    completeThrow,
    completeEnd,
    startNextEnd,
  });
})((globalThis.YS = globalThis.YS || {}));
