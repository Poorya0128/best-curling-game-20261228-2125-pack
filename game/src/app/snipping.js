// Using the scissors: the player arms them and picks a strand; the computer's
// skip shows the blades before closing them.
(function (YS) {
  'use strict';

  const { setPhase, isComputerTurn } = YS.state;

  const canArm = (app) =>
    app.screen === 'match' &&
    app.phase === 'aim' &&
    !app.overlay &&
    (!app.tutorial || YS.tutorial.allowsScissors(app)) &&
    !isComputerTurn(app) &&
    YS.scissors.canCut(app.match);

  function toggle(app) {
    if (app.cutting) {
      app.cutting = null;
    } else if (canArm(app)) {
      app.cutting = { key: null };
      YS.effects.click(app.synth);
    }
  }

  /** Follows the pointer, in metres, to the strand it is over. */
  function hover(app, x, y) {
    if (app.cutting) app.cutting.key = YS.scissors.strandNear(app.match.world, x, y);
  }

  /** Noise, fibres and loose ends once a strand has parted. */
  function aftermath(app, point) {
    YS.effects.snip(app.synth);
    YS.particles.fibres(app.particles, point.x, point.y, point.team, 70);
    YS.throwEvents.leaveLint(app, point);
    YS.impact.jolt(app.impact, 7);
    YS.impact.strike(app.impact, point.x, point.y, point.team, 0.8);
    YS.banners.shout(app.banners, 'SNIP!', point.x + 0.9, point.y - 0.8, '#ffffff', YS.config.TEAMS[point.team].dark);
  }

  /** Cuts the strand the pointer is on, if there is one. */
  function snip(app) {
    const key = app.cutting && app.cutting.key;
    if (!key) return;
    const point = YS.scissors.cut(app.match, key);
    app.cutting = null;
    if (point) aftermath(app, point);
  }

  /** Start of the computer's cut: blades appear over the strand. */
  function beginComputerCut(app) {
    const point = YS.scissors.cutPoint(app.match.world, app.plan.cut);
    app.snip = { point, age: 0, done: false };
    setPhase(app, 'cpuCut');
  }

  function updateComputerCut(app, dt) {
    const snipping = app.snip;
    snipping.age += dt;
    if (!snipping.done && snipping.age >= 0.55) {
      snipping.done = true;
      const point = YS.planner.applyCut(app.match, app.plan);
      if (point) aftermath(app, point);
    }
    if (snipping.age >= 1.3) {
      app.snip = null;
      setPhase(app, 'cpuAim');
    }
  }

  YS.snipping = Object.freeze({ canArm, toggle, hover, snip, beginComputerCut, updateComputerCut });
})((globalThis.YS = globalThis.YS || {}));
