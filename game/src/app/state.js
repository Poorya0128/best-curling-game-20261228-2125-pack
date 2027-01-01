// Everything the running game remembers, in one place.
(function (YS) {
  'use strict';

  const TEAM_NAMES = Object.freeze(YS.config.TEAMS.map((team) => team.name));

  function createApp(canvas, seed) {
    return {
      canvas,
      ctx: canvas.getContext('2d'),
      view: YS.camera.createView(),
      drama: null,
      impact: YS.impact.createImpact(),
      backdrop: null,
      ui: YS.widgets.createUi(),
      synth: YS.synth.createSynth(),
      music: YS.musicBox.createMusic(),
      random: YS.random.createRandom(seed),
      options: { mode: 'cpu', skip: 'bobbin', ends: 4, stones: 6 },
      names: TEAM_NAMES,
      screen: 'title',
      overlay: null,
      match: YS.match.createMatch(),
      phase: 'idle',
      phaseAge: 0,
      aim: { x: 0, y: 0, handle: 1, gauge: 0.5 },
      playerAim: null,
      delivery: null,
      events: [],
      eventCursor: 0,
      thinking: null,
      plan: null,
      trail: YS.trailLayer.createTrail(),
      // The unswept path of the throw, once its brooms start.
      ghost: null,
      wear: null,
      lint: [],
      particles: YS.particles.createParticles(),
      banners: YS.banners.createBanners(),
      twangs: new Map(),
      reveal: null,
      tutorial: null,
      // Which ladder rung is being played (null outside the tournament).
      ladderRung: null,
      ladderWon: 0,
      // The player's armed scissors, and the computer's cut in progress.
      cutting: null,
      snip: null,
      cheer: 0,
      effort: 0,
      time: 0,
      clock: 0,
      brushClock: 0,
      frozen: false,
      pointer: null,
      keys: new Set(),
      dragging: null,
    };
  }

  const isComputerTurn = (app) =>
    !app.tutorial && app.options.mode === 'cpu' && YS.match.teamToThrow(app.match) === 1;

  /** The ice as it should be drawn now: the live throw, or the settled position. */
  const shownWorld = (app) => (app.delivery ? app.delivery.world : app.match.world);

  function setPhase(app, phase) {
    app.phase = phase;
    app.phaseAge = 0;
  }

  YS.state = Object.freeze({ createApp, isComputerTurn, shownWorld, setPhase });
})((globalThis.YS = globalThis.YS || {}));
