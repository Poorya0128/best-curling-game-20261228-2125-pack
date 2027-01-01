// The computer skip: tries each candidate on a copy of the ice with the real
// physics, ranks the results, and then throws with human-sized error.
(function (YS) {
  'use strict';

  const { SHEET, DT } = YS.config;
  const { runToRest } = YS.world;
  const { speedForStop, stopForSpeed, tracePath } = YS.weights;
  const { startThrow, completeThrow, teamToThrow } = YS.match;
  const { listIntents, aimIntent, isHit } = YS.candidates;
  const { evaluatePosition } = YS.evaluate;
  const { crossingAt } = YS.solver;

  /** Plays a shot on a throwaway copy of the match and scores what is left. */
  function tryShot(match, shot) {
    const copy = Object.assign({}, match, { stats: Object.assign({}, match.stats) });
    const team = teamToThrow(match);
    const delivery = startThrow(copy, shot);
    const events = runToRest(delivery.world);
    const ruling = completeThrow(copy, delivery, events);
    return evaluatePosition(copy, team) - (ruling.violation ? 100 : 0);
  }

  function perturb(shot, random, lineError, weightError) {
    const stop = stopForSpeed(shot.speed);
    return {
      aimX: shot.aimX,
      aimY: shot.aimY + random.gaussian() * lineError,
      speed: speedForStop(stop + random.gaussian() * weightError),
      handle: shot.handle,
    };
  }

  /**
   * Generator so the game can spread the thinking over several frames. Yields
   * after each simulation and returns { shot, intent }.
   */
  function* planShot(match, skip, random) {
    const team = teamToThrow(match);
    let options = [];
    for (const intent of listIntents(match.world, team)) {
      for (const handle of [1, -1]) options.push({ intent, handle });
    }
    // Weaker skips only look at a random few of the possibilities.
    while (options.length > skip.considers) options.splice(Math.floor(random.next() * options.length), 1);

    const scored = [];
    for (const { intent, handle } of options) {
      const shot = aimIntent(intent, handle);
      scored.push({ intent, shot, value: tryShot(match, shot) });
      yield scored.length / options.length;
    }
    scored.sort((a, b) => b.value - a.value);

    // The champion also asks which good shot survives a small miss.
    if (skip.robustness) {
      for (const entry of scored.slice(0, skip.robustness)) {
        let total = entry.value * 2;
        for (let i = 0; i < 3; i++) {
          total += tryShot(match, perturb(entry.shot, random, 0.07, 0.35));
          yield 1;
        }
        entry.robust = total / 5;
      }
      scored.splice(0, skip.robustness, ...scored.slice(0, skip.robustness).sort((a, b) => b.robust - a.robust));
    }

    const choice = scored[Math.floor(random.next() * Math.min(skip.pickFrom, scored.length))];
    const error = isHit(choice.intent) ? 0.5 : 1;
    const shot = perturb(choice.shot, random, skip.lineError, skip.weightError * error);
    return { shot, intent: choice.intent };
  }

  function chooseShot(match, skip, random) {
    const plan = planShot(match, skip, random);
    let step = plan.next();
    while (!step.done) step = plan.next();
    return step.value;
  }

  /** Should the computer's sweepers work this stone right now? */
  function wantsSweep(stone, intent, skip) {
    const path = tracePath(Object.assign({}, stone), 0, 24);
    const end = path[path.length - 1];
    const curlMiss = (crossingAt(path, Math.min(intent.x, end.x)) - intent.y) * stone.handle;
    if (isHit(intent)) return curlMiss > 0.1 ? skip.sweeps : 0;
    const short = intent.x - end.x;
    if (short > 0.12) return skip.sweeps;
    return short > -0.4 && curlMiss > 0.3 && end.x < SHEET.backX - 1 ? skip.sweeps * 0.5 : 0;
  }

  /** A brush for runToRest that sweeps the delivered stone the way a skip would call it. */
  function skipBrush(stoneId, intent, skip) {
    let tick = 0;
    let effort = 0;
    return (world) => {
      const stone = world.stones.find((item) => item.id === stoneId);
      if (!stone || !stone.inPlay || stone.touched || stone.touchedYarn) {
        if (stone) stone.sweep = 0;
        return;
      }
      if (tick++ % Math.round(0.25 / DT) === 0) effort = wantsSweep(stone, intent, skip);
      stone.sweep = effort;
    };
  }

  YS.planner = Object.freeze({ planShot, chooseShot, tryShot, wantsSweep, skipBrush });
})((globalThis.YS = globalThis.YS || {}));
