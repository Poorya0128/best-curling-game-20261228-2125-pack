// What buttons, mouse and keys do.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { clamp } = YS.geometry;
  const { isComputerTurn } = YS.state;

  const playerIsAiming = (app) => app.screen === 'match' && !app.overlay && app.phase === 'aim' && !isComputerTurn(app);

  function createActions(app) {
    const click = () => YS.effects.click(app.synth);
    const actions = {
      start(mode) {
        click();
        app.options.mode = mode;
        YS.turns.startMatch(app);
      },
      set(name, value) {
        click();
        app.options[name] = value;
      },
      tutorial() {
        click();
        YS.tutorial.beginLesson(app, 0);
      },
      pause() {
        click();
        app.overlay = 'pause';
      },
      help() {
        click();
        app.overlay = 'help';
      },
      closeOverlay() {
        click();
        app.overlay = null;
      },
      resume: () => actions.closeOverlay(),
      mute() {
        YS.synth.setMuted(app.synth, !app.synth.muted);
      },
      rematch() {
        click();
        if (app.tutorial) YS.tutorial.beginLesson(app, app.tutorial.index);
        else if (app.ladderRung !== null) YS.ladder.startRung(app, app.ladderRung);
        else YS.turns.startMatch(app);
      },
      title() {
        click();
        YS.showcase.setAttract(app);
      },
      continueMatch() {
        click();
        YS.turns.continueMatch(app);
      },
      ladder() {
        click();
        if (app.screen !== 'title') YS.showcase.setAttract(app);
        app.screen = 'ladder';
      },
      playRung(index) {
        click();
        YS.ladder.startRung(app, index);
      },
      resetLadder() {
        click();
        YS.ladder.reset(app);
      },
      scissors() {
        YS.snipping.toggle(app);
      },
      setGauge(value) {
        if (playerIsAiming(app)) app.aim.gauge = clamp(value, 0, 1);
      },
      nudgeGauge(amount) {
        if (playerIsAiming(app) && !YS.tutorial.isWeightLocked(app)) app.aim.gauge = clamp(app.aim.gauge + amount, 0, 1);
      },
      setHandle(handle) {
        if (playerIsAiming(app)) app.aim.handle = handle;
      },
      flipHandle() {
        actions.setHandle(-app.aim.handle);
      },
      aimAt(x, y) {
        if (!playerIsAiming(app)) return;
        app.aim.x = clamp(x, SHEET.hogX + 0.6, SHEET.backX + 0.6);
        app.aim.y = clamp(y, -SHEET.halfWidth - 0.4, SHEET.halfWidth + 0.4);
      },
      deliver() {
        if (playerIsAiming(app)) YS.turns.deliver(app, YS.turns.shotFromAim(app.aim));
      },
    };
    return actions;
  }

  /** True when the pointer is over the ice rather than the board or the controls. */
  const isOverIce = (app, y) => y > app.view.midY - 290 && y < app.view.midY + 290;

  function bindInput(app, actions) {
    const { camera, widgets } = YS;
    const aimFromPointer = (pointer) => {
      if (!isOverIce(app, pointer.y)) return;
      const x = camera.worldX(app.view, pointer.x);
      const y = camera.worldY(app.view, pointer.y);
      // With the scissors out, the pointer picks a strand instead of aiming.
      if (app.cutting) YS.snipping.hover(app, x, y);
      else actions.aimAt(x, y);
    };
    const wake = () => YS.synth.wakeSynth(app.synth);

    app.pointer = YS.pointer.attachPointer(app.canvas, app.view, {
      move(pointer) {
        app.ui.pointerX = pointer.x;
        app.ui.pointerY = pointer.y;
        if (app.dragging && pointer.down) app.dragging.action(pointer.x);
        else if (!widgets.hitAt(app.ui, pointer.x, pointer.y)) aimFromPointer(pointer);
        app.canvas.style.cursor = widgets.hitAt(app.ui, pointer.x, pointer.y) ? 'pointer' : 'crosshair';
      },
      press(pointer) {
        wake();
        app.dragging = null;
        const hit = widgets.hitAt(app.ui, pointer.x, pointer.y);
        if (hit) {
          if (hit.drag) app.dragging = hit;
          hit.action(pointer.x);
        } else if (isOverIce(app, pointer.y)) {
          aimFromPointer(pointer);
          if (app.cutting) YS.snipping.snip(app);
          else actions.deliver();
        }
      },
      wheel: (direction) => actions.nudgeGauge(-direction * 0.025),
      alternate: () => (app.cutting ? actions.scissors() : actions.flipHandle()),
    });

    const keys = {
      handleUp: () => actions.setHandle(-1),
      handleDown: () => actions.setHandle(1),
      heavier: () => actions.nudgeGauge(0.02),
      lighter: () => actions.nudgeGauge(-0.02),
      deliver: () => {
        if (app.screen === 'title' && !app.overlay) actions.start('cpu');
        else if (app.cutting) YS.snipping.snip(app);
        else if (app.phase === 'reveal' && app.reveal.applied) actions.continueMatch();
        else actions.deliver();
      },
      scissors: () => actions.scissors(),
      mute: () => actions.mute(),
      help: () => {
        app.overlay = app.overlay === 'help' ? null : 'help';
      },
      pause: () => {
        if (app.cutting) return actions.scissors();
        if (app.screen === 'ladder') return actions.title();
        if (app.screen !== 'match' || app.phase === 'done') return;
        app.overlay = app.overlay ? null : 'pause';
      },
    };
    app.keys = YS.keyboard.attachKeyboard(window, (name) => {
      wake();
      keys[name]();
    });
  }

  /** Arrow keys walk the skip's broom. */
  function steerWithKeys(app, actions, dt) {
    const dx = (app.keys.has('ArrowRight') ? 1 : 0) - (app.keys.has('ArrowLeft') ? 1 : 0);
    const dy = (app.keys.has('ArrowDown') ? 1 : 0) - (app.keys.has('ArrowUp') ? 1 : 0);
    if (dx || dy) actions.aimAt(app.aim.x + dx * dt * 1.1, app.aim.y + dy * dt * 1.1);
  }

  YS.controls = Object.freeze({ createActions, bindInput, steerWithKeys });
})((globalThis.YS = globalThis.YS || {}));
