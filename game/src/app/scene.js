// Paints one frame, back to front: fair, ice, marks, yarn, stones, curlers,
// then the board and controls.
(function (YS) {
  'use strict';

  const { TEAMS, STONE } = YS.config;
  const { shownWorld, isComputerTurn } = YS.state;
  const camera = YS.camera;
  const { panel, caption, feltButton } = YS.widgets;

  function drawCurlers(ctx, app) {
    const { view } = app;
    if (app.phase === 'aim' || app.phase === 'cpuAim') {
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
    if (app.phase !== 'aim' && app.phase !== 'cpuAim') return;
    const shot = YS.turns.shotFromAim(app.aim);
    const team = YS.match.teamToThrow(app.match);
    // The lessons show more of the path than a match does.
    const guide = YS.aimLayer.guidePath(app.match.world, shot, app.tutorial ? 0.85 : 0.6);
    YS.aimLayer.drawGuide(ctx, app.view, guide, team, app.time);
    const stone = { x: camera.screenX(app.view, YS.config.SHEET.releaseX), y: camera.screenY(app.view, 0) };
    if (stone.x > -40) {
      YS.stoneLayer.drawStoneAt(ctx, stone.x, stone.y, STONE.radius * app.view.scale, team, 0, app.view.ratio);
    }
  }

  function drawHeader(ctx, app, actions) {
    const { view, ui } = app;
    panel(ctx, 12, 9, 226, 66, '#1d4a4e');
    YS.stitchFont.write(ctx, 'YARNSPIEL', 125, 20, 3.4, '#f6f0e2', { align: 'center' });
    const opponent = app.tutorial ? 'learning the yarn' : app.options.mode === 'cpu' ? `you  vs  ${YS.skips.skipById(app.options.skip).name}` : 'two players, one sheet';
    caption(ctx, opponent, 125, 60, { size: 13, align: 'center', color: '#ffe08a' });
    const buttons = [
      ['MENU', actions.pause],
      ['HELP', actions.help],
      [app.synth.muted ? 'MUTED' : 'SOUND', actions.mute],
    ];
    buttons.forEach(([label, action], index) => {
      feltButton(ctx, ui, view.width - 290 + index * 94, 14, 86, 36, label, action, { cell: 2.3 });
    });
  }

  function drawFooter(ctx, app, actions) {
    const { view, ui } = app;
    const bottom = view.height - 78;
    YS.minimap.drawMinimap(ctx, view, 12, bottom, 262, shownWorld(app));
    const gaugeX = view.width / 2 - 184;
    const computer = isComputerTurn(app);
    if (app.phase === 'pan' || app.phase === 'slide' || app.phase === 'settle') {
      const stone = app.delivery && YS.turns.deliveredStone(app);
      // Release speeds run to about 4 m/s.
      const pace = stone ? Math.min(1, YS.stones.speedOf(stone) / 3.5) : 0;
      YS.controlsPanel.drawEffort(ctx, gaugeX, bottom + 10, app.effort, !computer, pace, app.delivery ? app.delivery.team : 0);
    } else {
      const shut = computer || YS.tutorial.isWeightLocked(app);
      const idle = { setGauge: () => {}, flipHandle: () => {} };
      YS.controlsPanel.drawGauge(ctx, ui, gaugeX, bottom + 10, app.aim.gauge, YS.match.teamToThrow(app.match), shut ? idle : actions);
      YS.controlsPanel.drawHandle(ctx, ui, gaugeX - 134, bottom, app.aim.handle, computer ? idle : actions);
    }
    drawTurnCard(ctx, app, computer, bottom);
  }

  function drawTurnCard(ctx, app, computer, bottom) {
    const { view, match } = app;
    const team = app.delivery ? app.delivery.team : YS.match.isEndOver(match) ? match.hammer : YS.match.teamToThrow(match);
    const number = Math.min(match.stonesPerTeam, match.stonesPerTeam - YS.match.stonesLeft(match, team) + 1);
    let title = `${TEAMS[team].name} - ${number}/${match.stonesPerTeam}`;
    let hint = ['Click the ice to throw', 'Yarn ties team mates who rest close'];
    if (computer) hint = [app.phase === 'think' ? `${YS.skips.skipById(app.options.skip).name} is reading the ice...` : `${YS.skips.skipById(app.options.skip).name} throws`, 'Hold F to fast-forward'];
    else if (app.phase === 'slide' || app.phase === 'pan') hint = ['Scrub the mouse to sweep', 'Hold F to fast-forward'];
    else if (YS.match.teamToThrow(match) === match.hammer) hint = ['Click the ice to throw', 'You hold the hammer'];
    if (match.throwIndex < YS.config.RULES.freeGuardThrows && app.phase === 'aim' && !computer) hint[1] = 'Free guard zone is in force';
    const measuring = app.phase === 'reveal' || app.phase === 'done';
    if (measuring) {
      title = 'MEASURING';
      hint = ['Closest stones count', 'Scoring gives up the hammer'];
    }
    YS.controlsPanel.drawTurnCard(ctx, view.width - 248, bottom, measuring ? null : team, title, hint);
  }

  function drawPlayfield(ctx, app) {
    const { view } = app;
    const world = shownWorld(app);
    ctx.save();
    YS.dramaCamera.applyDrama(ctx, view, app.drama);
    YS.backdrop.drawBackdrop(ctx, view, app.backdrop);
    YS.spectators.drawSpectators(ctx, view, app.time, app.cheer);
    YS.wearLayer.drawWear(ctx, view, app.wear);
    YS.trailLayer.drawTrail(ctx, view, app.trail, app.delivery ? 1 : 0.85);
    YS.yarnLayer.drawLint(ctx, view, app.lint);
    drawGuide(ctx, app);
    YS.yarnLayer.drawYarns(ctx, view, world, app.time, app.twangs, app.reveal ? 0.82 : 1);
    YS.stoneLayer.drawStones(ctx, view, world.stones);
    drawCurlers(ctx, app);
    YS.particles.drawParticles(ctx, view, app.particles);
    YS.banners.drawShouts(ctx, view, app.banners);
    ctx.restore();
    YS.snowfall.drawSnow(ctx, view, app.time);
  }

  function drawFrame(app, actions) {
    const { ctx, view, ui } = app;
    ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    YS.widgets.beginUi(ui);
    drawPlayfield(ctx, app);
    if (app.screen === 'title') {
      YS.menus.drawTitle(ctx, ui, view, app.options, actions);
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
    if (app.overlay === 'summary') YS.menus.drawSummary(ctx, ui, view, app.match, app.names, actions);
  }

  YS.scene = Object.freeze({ drawFrame });
})((globalThis.YS = globalThis.YS || {}));
