// The club scoreboard: ends across the top and a row per team with stones still
// to throw, the hammer and the scissors.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { PALETTE, button, patch, roundedRect, circle, stitches } = YS.felt;
  const { panel, caption } = YS.widgets;

  const NAME_WIDTH = 304;
  const TOTAL_WIDTH = 88;
  const ROW_HEIGHT = 46;

  /** The little wooden mallet that marks who has the last stone. */
  function drawHammer(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.6);
    patch(ctx, (c) => roundedRect(c, -4, -3, 8, 25, 3), PALETTE.walnutLight, { shadow: 2, texture: false });
    patch(ctx, (c) => roundedRect(c, -15, -14, 30, 16, 5), '#f6f0e2', { shadow: 2, stitch: PALETTE.walnut, stitchWidth: 1 });
    ctx.restore();
  }

  /** The team's scissors: bright while they still have them, struck out after. */
  function drawScissorsBadge(ctx, x, y, held) {
    circle(ctx, x, y, 17);
    ctx.fillStyle = held ? '#f6f0e2' : 'rgba(10,24,30,0.5)';
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = held ? 1 : 0.45;
    YS.scissorsArt.drawScissors(ctx, x + 2, y, -0.5, 0.6, 0.52);
    ctx.restore();
    if (!held) stitches(ctx, [[x - 12, y + 12], [x + 12, y - 12]], '#ffffff', 3, []);
  }

  function drawTeamRow(ctx, x, y, match, team, name) {
    const { color, dark, light } = TEAMS[team];
    patch(ctx, (c) => roundedRect(c, x, y, NAME_WIDTH - 10, ROW_HEIGHT - 4, 10), dark, { shadow: 2, stitch: light, stitchWidth: 1 });
    button(ctx, x + 19, y + 21, 12, color);
    YS.stitchFont.write(ctx, name, x + 38, y + 5, 2.9, PALETTE.snow);
    // Stones still to throw this end.
    const left = match.finished ? 0 : YS.match.stonesLeft(match, team);
    for (let i = 0; i < match.stonesPerTeam; i++) {
      circle(ctx, x + 45 + i * 13.5, y + 33, 5.4);
      ctx.fillStyle = i < left ? color : 'rgba(10,24,30,0.55)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = i < left ? '#ffffff' : light;
      ctx.stroke();
    }
    if (match.hammer === team) {
      drawHammer(ctx, x + 219, y + 12);
      YS.stitchFont.write(ctx, 'HAMMER', x + 236, y + 24, 2, '#fff3c4', { align: 'right' });
    }
    drawScissorsBadge(ctx, x + NAME_WIDTH - 32, y + 21, match.scissors[team] > 0);
  }

  function drawScoreboard(ctx, view, match, names) {
    const ends = Math.max(match.ends, match.lines[0].length + (match.finished ? 0 : 1));
    const shown = Math.min(ends, 9);
    const first = Math.max(0, ends - shown);
    const endWidth = shown > 6 ? 36 : 46;
    const width = NAME_WIDTH + shown * endWidth + TOTAL_WIDTH + 24;
    // Long matches slide the board right of the title patch.
    const x = Math.max(266, (view.width - width) / 2);
    const y = 5;
    panel(ctx, x, y, width, 130, PALETTE.loden);
    const columns = x + 12 + NAME_WIDTH;

    const endLabel = match.end > match.ends ? 'EXTRA END' : `END ${match.end} OF ${match.ends}`;
    YS.stitchFont.write(ctx, endLabel, x + 20, y + 9, 3.2, '#ffe08a');
    for (let i = 0; i < shown; i++) {
      const end = first + i;
      const cx = columns + i * endWidth + endWidth / 2;
      if (end === match.end - 1 && !match.finished) {
        patch(ctx, (c) => roundedRect(c, cx - endWidth / 2 + 2, y + 6, endWidth - 4, 118, 8), '#2d5a5c', { shadow: 0 });
      }
      YS.stitchFont.write(ctx, String(end + 1), cx, y + 10, 2.8, '#e4efe9', { align: 'center', shadow: null });
    }
    caption(ctx, 'TOTAL', columns + shown * endWidth + TOTAL_WIDTH / 2, y + 20, { size: 15, align: 'center', weight: 700 });

    for (const team of [0, 1]) {
      const rowY = y + 35 + team * ROW_HEIGHT;
      drawTeamRow(ctx, x + 12, rowY, match, team, names[team]);
      for (let i = 0; i < shown; i++) {
        const points = match.lines[team][first + i];
        const cx = columns + i * endWidth + endWidth / 2;
        YS.stitchFont.write(ctx, points === undefined ? '-' : String(points), cx, rowY + 8, 3.8, points ? TEAMS[team].light : '#c4d6d2', { align: 'center' });
      }
      YS.stitchFont.write(ctx, String(match.totals[team]), columns + shown * endWidth + TOTAL_WIDTH / 2, rowY + 3, 5.4, TEAMS[team].light, { align: 'center' });
    }
    return { x, width };
  }

  YS.scoreboard = Object.freeze({ drawScoreboard });
})((globalThis.YS = globalThis.YS || {}));
