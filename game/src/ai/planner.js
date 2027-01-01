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

  /** Plays a shot on a throwaway copy of the match. */
  function imagine(match, shot) {
    const copy = Object.assign({}, match, { stats: Object.assign({}, match.stats) });
    const delivery = startThrow(copy, shot);
    const events = runToRest(delivery.world);
    const ruling = completeThrow(copy, delivery, events);
    return { copy, violation: ruling.violation };
  }

  /** How good a shot leaves the ice for the team throwing it. */
  function tryShot(match, shot, yarnLove) {
    const { copy, violation } = imagine(match, shot);
    return evaluatePosition(copy, teamToThrow(match), yarnLove) - (violation ? 100 : 0);
  }

  /** The other team's likeliest answers: hit what counts, or draw to the button. */
  function replies(match) {
    const intents = listIntents(match.world, teamToThrow(match));
    const hits = intents.filter((intent) => intent.kind === 'takeout' || intent.kind === 'freeze').slice(0, 4);
    const draws = intents.filter((intent) => intent.kind === 'draw').slice(0, 2);
    return hits.concat(draws);
  }

  /** What `team` is left with once the other side has picked its best reply. */
  function* worstReply(match, shot, team) {
    const { copy, violation } = imagine(match, shot);
    let worst = evaluatePosition(copy, team);
    if (violation || copy.throwIndex >= YS.match.throwsPerEnd(copy)) return worst - (violation ? 100 : 0);
    for (const intent of replies(copy)) {
      for (const handle of [1, -1]) {
        const answer = imagine(copy, aimIntent(intent, handle));
        if (!answer.violation) worst = Math.min(worst, evaluatePosition(answer.copy, team));
        yield 1;
      }
    }
    return worst;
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

  /** Looks for a strand whose cutting opens a clearly better throw. */
  function* weighScissors(match, skip, best) {
    const team = teamToThrow(match);
    if (!skip.cutMargin || !YS.scissors.hasScissors(match, team)) return null;
    // Scissors saved past the last end are worth nothing.
    const margin = match.end >= match.ends ? skip.cutMargin * 0.4 : skip.cutMargin;
    let choice = null;
    for (const yarn of match.world.yarns.filter((strand) => strand.team !== team).slice(0, 3)) {
      const copy = Object.assign({}, match);
      const key = YS.scissors.keyOf(yarn);
      YS.scissors.cut(copy, key);
      for (const intent of replies(copy)) {
        for (const handle of [1, -1]) {
          const shot = aimIntent(intent, handle);
          const value = tryShot(copy, shot, skip.yarnLove);
          yield 1;
          if (value > best + margin && (!choice || value > choice.value)) choice = { cut: key, shot, intent, value };
        }
      }
    }
    return choice;
  }

  /**
   * Generator so the game can spread the thinking over several frames. Yields
   * after each simulation and returns { shot, intent, cut }, where cut is the
   * key of a strand to snip before throwing, or null.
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
      scored.push({ intent, shot, value: tryShot(match, shot, skip.yarnLove) });
      yield scored.length / options.length;
    }
    scored.sort((a, b) => b.value - a.value);

    // The champion also asks which good shot survives a small miss.
    if (skip.robustness) {
      for (const entry of scored.slice(0, skip.robustness)) {
        let total = entry.value * 2;
        for (let i = 0; i < 3; i++) {
          total += tryShot(match, perturb(entry.shot, random, 0.07, 0.35), skip.yarnLove);
          yield 1;
        }
        entry.robust = total / 5;
      }
      scored.splice(0, skip.robustness, ...scored.slice(0, skip.robustness).sort((a, b) => b.robust - a.robust));
    }
    // And whether it still looks good after the best answer to it.
    if (skip.lookahead) {
      const best = scored.slice(0, skip.lookahead);
      for (const entry of best) {
        entry.deep = (entry.robust === undefined ? entry.value : entry.robust) + (yield* worstReply(match, entry.shot, team));
      }
      scored.splice(0, best.length, ...best.sort((a, b) => b.deep - a.deep));
    }

    const snip = yield* weighScissors(match, skip, Math.max(...scored.map((entry) => entry.value)));
    const choice = snip || scored[Math.floor(random.next() * Math.min(skip.pickFrom, scored.length))];
    const error = isHit(choice.intent) ? 0.5 : 1;
    const shot = perturb(choice.shot, random, skip.lineError, skip.weightError * error);
    return { shot, intent: choice.intent, cut: snip ? snip.cut : null };
  }

  /** Makes the cut a plan calls for, if any. Call before starting its throw. */
  function applyCut(match, plan) {
    return plan.cut ? YS.scissors.cut(match, plan.cut) : null;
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

  YS.planner = Object.freeze({ planShot, chooseShot, applyCut, wantsSweep, skipBrush });
})((globalThis.YS = globalThis.YS || {}));
