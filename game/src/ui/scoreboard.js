// The club scoreboard: the ends across the top and a knitted bar per team with
// the stones still to throw, the hammer and the scissors. It hangs above the
// upper rail and keeps clear of it.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { PALETTE, button, patch, roundedRect, circle, stitches } = YS.felt;
  const { panel, caption } = YS.widgets;
  const { write } = YS.stitchFont;

  /**
   * The board's measurements. Inside a team's bar, from its left edge: the name,
   * the stones still to throw, the hammer and the scissors, in that order.
   */
  const BOARD = Object.freeze({
    top: 4,
    height: 100,
    nameWidth: 342,
    totalWidth: 84,
    barWidth: 330,
    barHeight: 30,
    barTop: 29,
    barStep: 33,
    nameX: 33,
    nameCell: 2.6,
    dotsX: 180,
    dotStep: 10,
    dotRadius: 3.6,
    hammerX: 274,
    scissorsX: 308,
    badgeRadius: 11.5,
  });

  /** Where the board and its end columns sit for this match on this screen. */
  function boardLayout(view, match) {
    const ends = Math.max(match.ends, match.lines[0].length + (match.finished ? 0 : 1));
    const shown = Math.min(ends, 9);
    const endWidth = shown > 6 ? 38 : 46;
    const width = BOARD.nameWidth + shown * endWidth + BOARD.totalWidth + 24;
    // A long match slides the board right, clear of the title patch.
    const x = Math.max(258, (view.width - width) / 2);
    return { x, y: BOARD.top, width, height: BOARD.height, shown, first: ends - shown, endWidth, columns: x + 12 + BOARD.nameWidth };
  }

  /** The little wooden mallet that marks who has the last stone, on a felt disc. */
  function drawHammer(ctx, x, y) {
    patch(ctx, (c) => circle(c, x, y, BOARD.badgeRadius), PALETTE.snow, { shadow: 2, texture: 'knit' });
    ctx.save();
    ctx.translate(x + 1, y + 2);
    ctx.rotate(-0.7);
    ctx.scale(0.62, 0.62);
    patch(ctx, (c) => roundedRect(c, -4, -3, 8, 21, 3), PALETTE.walnutLight, { shadow: 2, texture: false });
    patch(ctx, (c) => roundedRect(c, -13, -13, 26, 13, 5), PALETTE.walnut, { shadow: 2, stitch: '#f6f0e2', stitchWidth: 1 });
    ctx.restore();
  }

  /** The team's scissors: bright while they still have them, struck out after. */
  function drawScissorsBadge(ctx, x, y, held) {
    patch(ctx, (c) => circle(c, x, y, BOARD.badgeRadius), held ? PALETTE.snow : '#4a5a5e', { shadow: 2, texture: 'knit' });
    ctx.save();
    ctx.globalAlpha = held ? 1 : 0.45;
    YS.scissorsArt.drawScissors(ctx, x + 1.5, y, -0.5, 0.6, 0.36);
    ctx.restore();
    if (!held) stitches(ctx, [[x - 8, y + 8], [x + 8, y - 8]], '#ffffff', 2.5, []);
  }

  function drawTeamBar(ctx, x, y, match, team, name) {
    const { color, dark, light } = TEAMS[team];
    const middle = y + BOARD.barHeight / 2;
    patch(ctx, (c) => roundedRect(c, x, y, BOARD.barWidth, BOARD.barHeight, 10), dark, { shadow: 2, stitch: light, stitchWidth: 1, texture: 'knit' });
    button(ctx, x + 17, middle, 10, color);
    write(ctx, name, x + BOARD.nameX, middle - (BOARD.nameCell * 7) / 2, BOARD.nameCell, PALETTE.snow);
    // Stones still to throw this end.
    const left = match.finished ? 0 : YS.match.stonesLeft(match, team);
    for (let i = 0; i < match.stonesPerTeam; i++) {
      circle(ctx, x + BOARD.dotsX + i * BOARD.dotStep, middle, BOARD.dotRadius);
      ctx.fillStyle = i < left ? color : 'rgba(10,24,30,0.55)';
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = i < left ? '#ffffff' : light;
      ctx.stroke();
    }
    if (match.hammer === team) drawHammer(ctx, x + BOARD.hammerX, middle);
    drawScissorsBadge(ctx, x + BOARD.scissorsX, middle, match.scissors[team] > 0);
  }

  function drawScoreboard(ctx, view, match, names) {
    const board = boardLayout(view, match);
    const { x, y, width, shown, first, endWidth, columns } = board;
    panel(ctx, x, y, width, board.height, PALETTE.loden, { shadow: 4 });

    const endLabel = match.end > match.ends ? 'EXTRA END' : `END ${match.end} OF ${match.ends}`;
    write(ctx, endLabel, x + 20, y + 8, 2.6, '#ffe08a');
    // The hammer column's name, over the mallet one of the bars carries.
    write(ctx, 'HAMMER', x + 12 + BOARD.hammerX, y + 13, 1.6, '#fff3c4', { align: 'center', shadow: null });
    for (let i = 0; i < shown; i++) {
      const end = first + i;
      const cx = columns + i * endWidth + endWidth / 2;
      if (end === match.end - 1 && !match.finished) {
        patch(ctx, (c) => roundedRect(c, cx - endWidth / 2 + 2, y + 6, endWidth - 4, board.height - 12, 8), '#2d5a5c', { shadow: 0 });
      }
      write(ctx, String(end + 1), cx, y + 8, 2.6, '#e4efe9', { align: 'center', shadow: null });
    }
    const totalX = columns + shown * endWidth + BOARD.totalWidth / 2;
    caption(ctx, 'TOTAL', totalX, y + 18, { size: 15, align: 'center', weight: 700 });

    for (const team of [0, 1]) {
      const barY = y + BOARD.barTop + team * BOARD.barStep;
      drawTeamBar(ctx, x + 12, barY, match, team, names[team]);
      for (let i = 0; i < shown; i++) {
        const points = match.lines[team][first + i];
        const cx = columns + i * endWidth + endWidth / 2;
        write(ctx, points === undefined ? '-' : String(points), cx, barY + 3, 3.6, points ? TEAMS[team].light : '#c4d6d2', { align: 'center' });
      }
      write(ctx, String(match.totals[team]), totalX, barY, 4.4, TEAMS[team].light, { align: 'center' });
    }
  }

  YS.scoreboard = Object.freeze({ BOARD, boardLayout, drawScoreboard });
})((globalThis.YS = globalThis.YS || {}));
