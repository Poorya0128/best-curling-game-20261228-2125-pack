// Title, help, pause and match summary screens.
// (The tournament board is in ladderScreen.js.)
(function (YS) {
  'use strict';

  const { TEAMS, RULES } = YS.config;
  const { PALETTE, button, patch, roundedRect } = YS.felt;
  const { panel, caption, feltButton, region } = YS.widgets;
  const { write } = YS.stitchFont;

  function veil(ctx, view, ui, alpha) {
    ctx.fillStyle = `rgba(9,26,30,${alpha})`;
    ctx.fillRect(0, 0, view.width, view.height);
    // Nothing underneath can be clicked while a screen is up.
    ui.hits = [];
    region(ui, 0, 0, view.width, view.height, () => {});
  }

  function optionRow(ctx, ui, x, y, label, choices, current, pick) {
    write(ctx, label, x, y + 9, 3, '#ffe08a');
    let left = x + 116;
    for (const choice of choices) {
      feltButton(ctx, ui, left, y, choice.width, 40, choice.label, () => pick(choice.value), {
        selected: choice.value === current,
        color: PALETTE.spruce,
        cell: 2.6,
      });
      left += choice.width + 10;
    }
  }

  /** The title stands to the left so the house and its yarn stay in view. */
  function drawTitle(ctx, ui, view, options, actions) {
    ui.hits = [];
    const left = Math.max(22, view.width / 2 - 618);
    const cx = left + 292;
    const top = view.midY - 396;
    const menuTop = top + 168;
    // The title patch is sewn over the top of the menu board, so no sliver of
    // ice (or its hog line) shows between the two.
    panel(ctx, left, top + 136, 584, 538, PALETTE.loden, { radius: 22 });
    panel(ctx, left, top, 584, 152, PALETTE.loden, { radius: 26 });
    write(ctx, 'YARNSPIEL', cx, top + 22, 9.6, PALETTE.snow, { align: 'center', shadow: '#b4313c' });
    write(ctx, 'CURLING WHERE YOUR STONES HOLD HANDS', cx, top + 116, 2.5, '#ffe08a', { align: 'center' });
    button(ctx, left + 26, top + 24, 12, TEAMS[0].color);
    button(ctx, left + 558, top + 24, 12, TEAMS[1].color);

    feltButton(ctx, ui, left + 28, menuTop + 22, 528, 60, 'TOURNAMENT LADDER', actions.ladder, { color: '#2f6a52', cell: 3.6 });
    feltButton(ctx, ui, left + 28, menuTop + 94, 258, 52, 'PLAY COMPUTER', () => actions.start('cpu'), { color: TEAMS[0].dark, cell: 2.8 });
    feltButton(ctx, ui, left + 298, menuTop + 94, 258, 52, 'TWO PLAYERS', () => actions.start('duo'), { color: '#8a5a07', cell: 2.8 });
    feltButton(ctx, ui, left + 163, menuTop + 158, 258, 46, 'LEARN THE YARN', actions.tutorial, { color: '#2b5287', cell: 2.6 });
    const skips = YS.skips.SKIPS.map((skip) => ({ label: skip.name, value: skip.id, width: skip.name.length * 14 + 34 }));
    optionRow(ctx, ui, left + 30, menuTop + 226, 'SKIP', skips, options.skip, (value) => actions.set('skip', value));
    const venue = YS.venues.VENUES[YS.venues.HOMES[options.skip]];
    caption(ctx, `${YS.skips.skipById(options.skip).blurb}  At ${venue.name}.`, cx, menuTop + 290, { size: 15, align: 'center', color: '#cfe3e0' });
    const ends = RULES.endOptions.map((value) => ({ label: String(value), value, width: 62 }));
    optionRow(ctx, ui, left + 30, menuTop + 316, 'ENDS', ends, options.ends, (value) => actions.set('ends', value));
    const stones = RULES.stoneOptions.map((value) => ({ label: String(value), value, width: 62 }));
    optionRow(ctx, ui, left + 30, menuTop + 370, 'STONES', stones, options.stones, (value) => actions.set('stones', value));
    caption(ctx, 'One pair of scissors each per match: press C to cut a strand.', cx, menuTop + 444, { size: 15, align: 'center', color: '#ffe08a' });
    caption(ctx, 'Keyboard and mouse. Press H in a match for help.', cx, menuTop + 476, { size: 14, align: 'center', color: '#b9d4d0' });
  }

  const HELP = [
    ['MOUSE', 'Move to place the skip\'s broom. Click to throw.'],
    ['WHEEL', 'Set the weight (or W / S, or drag the gauge).'],
    ['Q / E', 'Choose the handle (or right click).'],
    ['SWEEP', 'Hold the button and scrub, or hold Space.'],
    ['YARN', 'Team mates resting close are tied together.'],
    ['', 'Draw weight bounces off yarn. Heavy weight snaps it.'],
    ['', 'Tied stones swing on their tether when tapped.'],
    ['C', 'Scissors: cut any one strand, once a match.'],
    ['GUARDS', 'The first 5 throws may not remove a free guard.'],
    ['SCORE', 'Closest stone scores every stone inside your rival\'s best.'],
    ['KEYS', 'Arrows aim, Enter throws, F fast-forward, M mute, Esc menu.'],
  ];

  function drawHelp(ctx, ui, view, close) {
    veil(ctx, view, ui, 0.62);
    const x = view.width / 2 - 360;
    const y = view.midY - 286;
    panel(ctx, x, y, 720, 544, PALETTE.loden, { radius: 24 });
    write(ctx, 'HOW TO PLAY', view.width / 2, y + 24, 5, PALETTE.snow, { align: 'center' });
    HELP.forEach(([key, text], index) => {
      write(ctx, key, x + 44, y + 92 + index * 34, 2.6, '#ffe08a');
      caption(ctx, text, x + 176, y + 101 + index * 34, { size: 17 });
    });
    feltButton(ctx, ui, view.width / 2 - 100, y + 474, 200, 48, 'GOT IT', close);
  }

  function drawPause(ctx, ui, view, actions) {
    veil(ctx, view, ui, 0.55);
    const x = view.width / 2 - 180;
    const y = view.midY - 190;
    panel(ctx, x, y, 360, 340, PALETTE.loden, { radius: 24 });
    write(ctx, 'TEA BREAK', view.width / 2, y + 26, 5, PALETTE.snow, { align: 'center' });
    [
      ['RESUME', actions.resume],
      ['HOW TO PLAY', actions.help],
      ['RESTART', actions.rematch],
      ['TITLE SCREEN', actions.title],
    ].forEach(([label, action], index) => {
      feltButton(ctx, ui, x + 40, y + 88 + index * 60, 280, 48, label, action);
    });
  }

  /** What to offer after a match, on or off the ladder. */
  function summaryButtons(app, actions) {
    if (app.ladderRung === null) return [['REMATCH', actions.rematch], ['TITLE SCREEN', actions.title]];
    const won = app.match.winner === 0;
    const next = app.ladderRung + 1;
    if (won && next < YS.ladder.RUNGS.length) return [['NEXT RIVAL', () => actions.playRung(next)], ['THE LADDER', actions.ladder]];
    return [[won ? 'THE LADDER' : 'TRY AGAIN', won ? actions.ladder : actions.rematch], [won ? 'TITLE SCREEN' : 'THE LADDER', won ? actions.title : actions.ladder]];
  }

  function drawSummary(ctx, ui, view, app, actions) {
    const { match, names } = app;
    veil(ctx, view, ui, 0.5);
    const x = view.width / 2 - 330;
    const y = view.midY - 238;
    panel(ctx, x, y, 660, 470, PALETTE.loden, { radius: 26 });
    const winner = match.winner;
    const champion = app.ladderRung === YS.ladder.RUNGS.length - 1 && winner === 0;
    YS.banners.drawRibbon(ctx, champion ? 'CHAMPION!' : `${names[winner]} WINS`, view.width / 2, y + 6, 6, TEAMS[winner].dark);
    write(ctx, `${match.totals[0]} - ${match.totals[1]}`, view.width / 2, y + 74, 10, PALETTE.snow, { align: 'center' });
    // The line scores share out the bar to the right of the longer name.
    const from = x + 68 + Math.max(...names.map((name) => YS.stitchFont.widthOf(name, 2.9)));
    const room = x + 614 - from;
    const column = Math.min(52, room / match.lines[0].length);
    const left = from + (room - column * match.lines[0].length) / 2;
    for (const team of [0, 1]) {
      const rowY = y + 178 + team * 46;
      patch(ctx, (c) => roundedRect(c, x + 30, rowY, 600, 40, 9), TEAMS[team].dark, { shadow: 3, stitch: TEAMS[team].light, stitchWidth: 1 });
      write(ctx, names[team], x + 48, rowY + 10, 2.9, PALETTE.snow);
      match.lines[team].forEach((points, end) => {
        write(ctx, String(points), left + column * (end + 0.5), rowY + 8, 3.4, PALETTE.snow, { align: 'center' });
      });
    }
    const { ties, twangs, snaps, cuts } = match.stats;
    [['TIED', ties], ['BOUNCES', twangs], ['SNAPS', snaps], ['SNIPS', cuts]].forEach(([label, value], index) => {
      const cx = view.width / 2 + (index - 1.5) * 152;
      write(ctx, String(value), cx, y + 288, 6, '#ffe08a', { align: 'center' });
      write(ctx, label, cx, y + 340, 2.6, PALETTE.snow, { align: 'center' });
    });
    summaryButtons(app, actions).forEach(([label, action], index) => {
      feltButton(ctx, ui, view.width / 2 - 270 + index * 290, y + 390, 250, 54, label, action, { color: index ? PALETTE.walnut : '#2f6a52' });
    });
  }

  YS.menus = Object.freeze({ drawTitle, drawHelp, drawPause, drawSummary });
})((globalThis.YS = globalThis.YS || {}));
