// Paints one frame, back to front: fair, ice, marks, yarn, stones, curlers,
// then the board and controls.
(function (YS) {
  'use strict';

  const { TEAMS, STONE, SHEET } = YS.config;
  const { shownWorld, isComputerTurn } = YS.state;
  const camera = YS.camera;
  const { panel, caption } = YS.widgets;

  function drawCurlers(ctx, app) {
    const { view } = app;
    if (app.phase === 'aim' || app.phase === 'cpuAim') {
      if (app.cutting) return;
      const team = YS.match.teamToThrow(app.match);
      YS.figures.drawSkip(ctx, camera.screenX(view, app.aim.x), camera.screenY(view, app.aim.y), team, app.time);
      return;
    }
    if (app.phase !== 'pan' && app.phase !== 'slide') return;
    const stone = YS.turns.deliveredStone(app);
    // Sweepers hop clear once the stone meets another stone, and stop to watch
    // from behind when it runs into yarn.
    if (!stone || !stone.inPlay || stone.touched) return;
    const speed = YS.stones.speedOf(stone);
    if (stone.touchedYarn) {
      YS.figures.drawOnlookers(ctx, camera.screenX(view, stone.x), camera.screenY(view, stone.y), stone.team);
      return;
    }
    if (speed < 0.12) return;
    YS.figures.drawSweepers(
      ctx,
      camera.screenX(view, stone.x),
      camera.screenY(view, stone.y),
      stone.vx / speed,
      stone.vy / speed,
      stone.team,
      app.effort,
      app.time * (14 + app.effort * 12),
    );
  }

  function drawGuide(ctx, app) {
    if (app.cutting || (app.phase !== 'aim' && app.phase !== 'cpuAim')) return;
    const shot = YS.turns.shotFromAim(app.aim);
    const team = YS.match.teamToThrow(app.match);
    // The lessons show more of the path than a match does.
    const guide = YS.aimLayer.guidePath(app.match.world, shot, app.tutorial ? 0.85 : 0.6);
    YS.aimLayer.drawGuide(ctx, app.view, guide, team, app.time);
    if (app.phase === 'cpuAim' && app.plan) YS.aimLayer.drawCall(ctx, app.view, app.plan.intent, team, app.time, YS.banners.calloutBoxes(app.view, app.banners));
    const stone = { x: camera.screenX(app.view, YS.config.SHEET.releaseX), y: camera.screenY(app.view, 0) };
    if (stone.x > -40) {
      YS.stoneLayer.drawStoneAt(ctx, stone.x, stone.y, STONE.radius * app.view.scale, team, 0, app.view.ratio);
    }
  }

  function drawHeader(ctx, app, actions) {
    const { view, ui } = app;
    const venue = YS.venues.venueFor(app);
    panel(ctx, 8, 6, 240, 80, venue.hud);
    YS.stitchFont.write(ctx, 'YARNSPIEL', 128, 14, 3.6, '#f6f0e2', { align: 'center' });
    const opponent = app.tutorial ? 'learning the yarn' : app.options.mode === 'cpu' ? `you vs ${YS.skips.skipById(app.options.skip).name}` : 'two players';
    caption(ctx, opponent, 128, 52, { size: 17, weight: 700, align: 'center', color: '#ffe08a' });
    caption(ctx, app.ladderRung === null ? venue.name : YS.ladder.RUNGS[app.ladderRung].title, 128, 71, { size: 14, align: 'center', color: '#cfe3e0' });
    const { iconButton } = YS.widgets;
    iconButton(ctx, ui, view.width - 126, 28, 19, 'menu', actions.pause);
    iconButton(ctx, ui, view.width - 80, 28, 19, 'help', actions.help);
    iconButton(ctx, ui, view.width - 34, 28, 19, 'sound', actions.mute, app.synth.muted);
  }

  function drawFooter(ctx, app, actions) {
    const { view, ui } = app;
    const { controlsPanel } = YS;
    const slots = controlsPanel.footerLayout(view);
    const bottom = slots.y;
    YS.minimap.drawMinimap(ctx, view, slots.minimap, bottom, slots.widths[0], shownWorld(app));
    const gaugeX = slots.gauge + 10;
    const computer = isComputerTurn(app);
    const moving = app.phase === 'pan' || app.phase === 'slide' || app.phase === 'settle';
    const idle = { setGauge: () => {}, flipHandle: () => {} };
    if (moving) {
      const stone = app.delivery && YS.turns.deliveredStone(app);
      // Release speeds run to about 4 m/s.
      const pace = stone ? Math.min(1, YS.stones.speedOf(stone) / 3.5) : 0;
      controlsPanel.drawEffort(ctx, gaugeX, bottom, app.effort, !computer, pace, app.delivery ? app.delivery.team : 0);
    } else {
      const shut = computer || YS.tutorial.isWeightLocked(app);
      controlsPanel.drawGauge(ctx, ui, gaugeX, bottom, app.aim.gauge, YS.match.teamToThrow(app.match), shut ? idle : actions);
    }
    // While a stone runs, the handle stays up to show which way it is curling.
    controlsPanel.drawHandle(ctx, ui, slots.handle, bottom, app.aim.handle, computer || moving ? idle : actions);
    if (!app.tutorial || YS.tutorial.allowsScissors(app)) {
      const team = app.delivery ? app.delivery.team : YS.match.isEndOver(app.match) ? app.match.hammer : YS.match.teamToThrow(app.match);
      const usable = YS.snipping.canArm(app);
      controlsPanel.drawScissors(ctx, ui, slots.scissors, bottom, YS.scissors.hasScissors(app.match, team), Boolean(app.cutting), usable, actions);
    }
    drawTurnCard(ctx, app, computer, slots.card, bottom);
  }

  function drawTurnCard(ctx, app, computer, left, bottom) {
    const { match } = app;
    const team = app.delivery ? app.delivery.team : YS.match.isEndOver(match) ? match.hammer : YS.match.teamToThrow(match);
    const number = Math.min(match.stonesPerTeam, match.stonesPerTeam - YS.match.stonesLeft(match, team) + 1);
    let title = `${TEAMS[team].name} ${number}/${match.stonesPerTeam}`;
    let hint = ['Click the ice to throw', 'Friends resting close are tied'];
    const name = computer ? YS.skips.skipById(app.options.skip).name : '';
    const call = app.plan && app.phase !== 'think' ? `${name} calls ${YS.candidates.callOf(app.plan.intent)}` : `${name} throws`;
    if (computer) hint = [app.phase === 'think' ? `${name} is reading...` : app.phase === 'cpuCut' ? `${name} cuts a strand!` : call, 'Hold F to fast-forward'];
    else if (app.cutting) hint = ['Click a strand to cut it', 'C or right click: keep them'];
    else if (app.phase === 'slide' || app.phase === 'pan') hint = ['Scrub the mouse to sweep', 'Hold F to fast-forward'];
    else if (match.end >= match.ends && YS.match.stonesLeft(match, team) === 1) hint = [team === match.hammer ? 'Last stone of the game!' : 'Your last stone', 'Make it count'];
    else if (team === match.hammer) hint = ['Click the ice to throw', 'You hold the hammer'];
    if (!app.cutting && match.throwIndex < YS.config.RULES.freeGuardThrows && app.phase === 'aim' && !computer) hint[1] = 'Free guard zone is on';
    const measuring = app.phase === 'reveal' || app.phase === 'done';
    if (app.phase === 'done') {
      title = 'FULL TIME';
      hint = ['The last end is scored', 'Rematch or head home'];
    } else if (measuring) {
      title = 'MEASURING';
      hint = ['Closest stones count', 'Scoring passes the hammer'];
    }
    YS.controlsPanel.drawTurnCard(ctx, left, bottom, measuring ? null : team, title, hint);
  }

  function drawScissorsWork(ctx, app) {
    if (app.snip && app.snip.age < 0.95) YS.scissorsArt.drawSnipping(ctx, app.view, app.snip.point, app.snip.age);
    const point = app.cutting && app.cutting.key && YS.scissors.cutPoint(app.match.world, app.cutting.key);
    if (point) YS.scissorsArt.drawSnipMark(ctx, app.view, point, app.time);
  }

  function drawPlayfield(ctx, app) {
    const { view } = app;
    const world = shownWorld(app);
    const venue = YS.venues.venueFor(app);
    const backdrop = YS.backdrop.ensureBackdrop(app, venue);
    // Filled first, so a very wide screen never shows bare canvas at the edges.
    ctx.fillStyle = venue.ground;
    ctx.fillRect(0, 0, view.width, view.height);
    YS.backdrop.drawBackdrop(ctx, view, backdrop);
    YS.spectators.drawSpectators(ctx, view, app.time, app.cheer, venue);
    YS.lighting.drawOverlight(ctx, view, venue, app.time);
    ctx.save();
    // A jolt or a lean moves only the ice inside the rails: the rink, the board
    // and the controls stay where they are.
    const [shakeX, shakeY] = YS.impact.shakeOffset(app.impact, app.time);
    const moved = shakeX !== 0 || shakeY !== 0 || app.drama.zoom >= 1.002;
    const top = camera.screenY(view, -SHEET.halfWidth);
    const right = camera.screenX(view, YS.sheetLayer.ICE_END);
    if (moved) {
      ctx.beginPath();
      ctx.rect(0, top, right, SHEET.halfWidth * 2 * view.scale);
      ctx.clip();
      ctx.translate(shakeX, shakeY);
      YS.dramaCamera.applyDrama(ctx, view, app.drama);
      YS.backdrop.drawBackdrop(ctx, view, backdrop);
      YS.lighting.drawOverlight(ctx, view, venue, app.time);
    }
    YS.wearLayer.drawWear(ctx, view, app.wear);
    // While the end is measured the brush marks fade back, so the tapes read.
    const measuring = app.reveal ? Math.min(1, app.reveal.age / 0.5) : 0;
    YS.trailLayer.drawTrail(ctx, view, app.trail, app.delivery ? 1 : 0.85 - 0.5 * measuring);
    YS.trailLayer.drawGhost(ctx, view, app.ghost, YS.turns.deliveredStone(app), app.time);
    YS.yarnLayer.drawLint(ctx, view, app.lint);
    drawGuide(ctx, app);
    // Under the yarn, so the stretched strand stays on top of the burst.
    YS.impact.drawImpact(ctx, view, app.impact);
    YS.yarnLayer.drawYarns(ctx, view, world, app.time, app.twangs, app.reveal ? 0.82 : 1);
    YS.stoneLayer.drawStones(ctx, view, world.stones);
    drawCurlers(ctx, app);
    drawScissorsWork(ctx, app);
    YS.particles.drawParticles(ctx, view, app.particles);
    YS.banners.drawShouts(ctx, view, app.banners);
    ctx.restore();
    if (moved) {
      // The upper rail's shadow, which the magnified ice slid out from under.
      const shade = ctx.createLinearGradient(0, top, 0, top + 14);
      shade.addColorStop(0, 'rgba(10,40,60,0.30)');
      shade.addColorStop(1, 'rgba(10,40,60,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, top, right, 14);
    }
    YS.snowfall.drawSnow(ctx, view, app.time, venue.snow, venue.flakes);
    YS.lighting.drawVignette(ctx, view, venue);
  }

  function drawFrame(app, actions) {
    const { ctx, view, ui } = app;
    ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    YS.widgets.beginUi(ui);
    drawPlayfield(ctx, app);
    if (app.screen === 'title') {
      YS.menus.drawTitle(ctx, ui, view, app.options, actions);
    } else if (app.screen === 'ladder') {
      YS.ladderScreen.drawLadder(ctx, ui, view, app, actions);
    } else {
      if (app.reveal && app.overlay !== 'summary') {
        YS.scoringReveal.drawReveal(ctx, ui, view, app.reveal, app.match, app.names, actions.continueMatch);
      }
      YS.scoreboard.drawScoreboard(ctx, view, app.match, app.names);
      drawHeader(ctx, app, actions);
      drawFooter(ctx, app, actions);
      if (app.tutorial) YS.tutorial.drawLesson(ctx, ui, app, actions);
      YS.banners.drawHeadline(ctx, view, app.banners);
    }
    if (app.overlay === 'help') YS.menus.drawHelp(ctx, ui, view, actions.closeOverlay);
    if (app.overlay === 'pause') YS.menus.drawPause(ctx, ui, view, actions);
    if (app.overlay === 'summary') YS.menus.drawSummary(ctx, ui, view, app, actions);
  }

  YS.scene = Object.freeze({ drawFrame });
})((globalThis.YS = globalThis.YS || {}));
