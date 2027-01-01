// Title, help, pause and match summary screens.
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
    write(ctx, label, x, y + 9, 2.6, '#ffe08a');
    let left = x + 110;
    for (const choice of choices) {
      feltButton(ctx, ui, left, y, choice.width, 38, choice.label, () => pick(choice.value), {
        selected: choice.value === current,
        color: PALETTE.spruce,
        cell: 2.4,
      });
      left += choice.width + 12;
    }
  }

  /** The title stands to the left so the house and its yarn stay in view. */
  function drawTitle(ctx, ui, view, options, actions) {
    ui.hits = [];
    const left = Math.max(22, view.width / 2 - 618);
    const cx = left + 292;
    const top = view.midY - 300;
    panel(ctx, left, top, 584, 168, PALETTE.loden, { radius: 26 });
    write(ctx, 'YARNSPIEL', cx, top + 30, 9.6, PALETTE.snow, { align: 'center', shadow: '#b4313c' });
    write(ctx, 'CURLING WHERE YOUR STONES HOLD HANDS', cx, top + 128, 2.5, '#ffe08a', { align: 'center' });
    button(ctx, left + 26, top + 24, 12, TEAMS[0].color);
    button(ctx, left + 558, top + 24, 12, TEAMS[1].color);

    const menuTop = top + 188;
    panel(ctx, left, menuTop, 584, 396, PALETTE.loden, { radius: 22 });
    feltButton(ctx, ui, left + 28, menuTop + 24, 528, 56, 'PLAY THE COMPUTER', () => actions.start('cpu'), { color: TEAMS[0].dark });
    feltButton(ctx, ui, left + 28, menuTop + 94, 258, 50, 'TWO PLAYERS', () => actions.start('duo'), { color: '#8a5a07', cell: 2.6 });
    feltButton(ctx, ui, left + 298, menuTop + 94, 258, 50, 'LEARN THE YARN', actions.tutorial, { color: '#2b5287', cell: 2.6 });
    const skips = YS.skips.SKIPS.map((skip) => ({ label: skip.name, value: skip.id, width: skip.name.length * 13 + 34 }));
    optionRow(ctx, ui, left + 30, menuTop + 172, 'SKIP', skips, options.skip, (value) => actions.set('skip', value));
    caption(ctx, YS.skips.skipById(options.skip).blurb, left + 140, menuTop + 230, { size: 14, color: '#a9c9c6' });
    const ends = RULES.endOptions.map((value) => ({ label: String(value), value, width: 60 }));
    optionRow(ctx, ui, left + 30, menuTop + 256, 'ENDS', ends, options.ends, (value) => actions.set('ends', value));
    const stones = RULES.stoneOptions.map((value) => ({ label: String(value), value, width: 60 }));
    optionRow(ctx, ui, left + 30, menuTop + 308, 'STONES', stones, options.stones, (value) => actions.set('stones', value));
    caption(ctx, 'Keyboard and mouse. Press H in a match for help.', cx, menuTop + 372, { size: 13, align: 'center', color: '#a9c9c6' });
  }

  const HELP = [
    ['MOUSE', 'Move to place the skip\'s broom. Click to throw.'],
    ['WHEEL', 'Set the weight (or W / S, or drag the gauge).'],
    ['Q / E', 'Choose the handle (or right click).'],
    ['SWEEP', 'Hold the button and scrub, or hold Space.'],
    ['YARN', 'Team mates resting close are tied together.'],
    ['', 'Draw weight bounces off yarn. Heavy weight snaps it.'],
    ['', 'Tied stones swing on their tether when tapped.'],
    ['GUARDS', 'The first 5 throws may not remove a free guard.'],
    ['SCORE', 'Closest stone scores every stone inside your rival\'s best.'],
    ['KEYS', 'Arrows aim, Enter throws, F fast-forward, M mute, Esc menu.'],
  ];

  function drawHelp(ctx, ui, view, close) {
    veil(ctx, view, ui, 0.62);
    const x = view.width / 2 - 360;
    const y = view.midY - 270;
    panel(ctx, x, y, 720, 510, PALETTE.loden, { radius: 24 });
    write(ctx, 'HOW TO PLAY', view.width / 2, y + 24, 5, PALETTE.snow, { align: 'center' });
    HELP.forEach(([key, text], index) => {
      write(ctx, key, x + 44, y + 92 + index * 34, 2.6, '#ffe08a');
      caption(ctx, text, x + 176, y + 101 + index * 34, { size: 17 });
    });
    feltButton(ctx, ui, view.width / 2 - 100, y + 440, 200, 48, 'GOT IT', close);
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

  function drawSummary(ctx, ui, view, match, names, actions) {
    veil(ctx, view, ui, 0.5);
    const x = view.width / 2 - 330;
    const y = view.midY - 238;
    panel(ctx, x, y, 660, 460, PALETTE.loden, { radius: 26 });
    const winner = match.winner;
    YS.banners.drawRibbon(ctx, `${names[winner]} WINS`, view.width / 2, y + 6, 6, TEAMS[winner].dark);
    write(ctx, `${match.totals[0]} - ${match.totals[1]}`, view.width / 2, y + 74, 10, PALETTE.snow, { align: 'center' });
    const column = Math.min(52, 400 / match.lines[0].length);
    const left = view.width / 2 - (column * match.lines[0].length) / 2 + 40;
    for (const team of [0, 1]) {
      const rowY = y + 180 + team * 44;
      patch(ctx, (c) => roundedRect(c, x + 30, rowY, 600, 38, 9), TEAMS[team].dark, { shadow: 3, stitch: TEAMS[team].light, stitchWidth: 1 });
      write(ctx, names[team], x + 48, rowY + 11, 2.4, PALETTE.snow);
      match.lines[team].forEach((points, end) => {
        write(ctx, String(points), left + column * (end + 0.5), rowY + 9, 3, PALETTE.snow, { align: 'center' });
      });
    }
    const { ties, twangs, snaps } = match.stats;
    [['YARNS TIED', ties], ['BOUNCES', twangs], ['SNAPS', snaps]].forEach(([label, value], index) => {
      const cx = view.width / 2 + (index - 1) * 190;
      write(ctx, String(value), cx, y + 286, 6, '#ffe08a', { align: 'center' });
      write(ctx, label, cx, y + 338, 2.4, PALETTE.snow, { align: 'center' });
    });
    feltButton(ctx, ui, view.width / 2 - 270, y + 384, 250, 52, 'REMATCH', actions.rematch, { color: '#2f6a52' });
    feltButton(ctx, ui, view.width / 2 + 20, y + 384, 250, 52, 'TITLE SCREEN', actions.title);
  }

  YS.menus = Object.freeze({ drawTitle, drawHelp, drawPause, drawSummary });
})((globalThis.YS = globalThis.YS || {}));
