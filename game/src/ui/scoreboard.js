// The club scoreboard: ends across the top, a row per team, hammer and stones.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { PALETTE, button, patch, roundedRect, circle } = YS.felt;
  const { panel, caption } = YS.widgets;

  const NAME_WIDTH = 252;
  const END_WIDTH = 38;
  const TOTAL_WIDTH = 76;

  /** The little wooden mallet that marks who has the last stone. */
  function drawHammer(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.6);
    patch(ctx, (c) => roundedRect(c, -4, -3, 8, 24, 3), PALETTE.walnutLight, { shadow: 2, texture: false });
    patch(ctx, (c) => roundedRect(c, -14, -13, 28, 15, 5), '#f6f0e2', { shadow: 2, stitch: PALETTE.walnut, stitchWidth: 1 });
    ctx.restore();
  }

  function drawScoreboard(ctx, view, match, names) {
    const ends = Math.max(match.ends, match.lines[0].length + (match.finished ? 0 : 1));
    const shown = Math.min(ends, 10);
    const first = Math.max(0, ends - shown);
    const width = NAME_WIDTH + shown * END_WIDTH + TOTAL_WIDTH + 24;
    const x = (view.width - width) / 2;
    const y = 7;
    panel(ctx, x, y, width, 118, PALETTE.loden);
    const columns = x + 12 + NAME_WIDTH;

    const endLabel = match.end > match.ends ? 'EXTRA END' : `END ${match.end} OF ${match.ends}`;
    YS.stitchFont.write(ctx, endLabel, x + 20, y + 11, 2.6, '#ffe08a');
    for (let i = 0; i < shown; i++) {
      const end = first + i;
      const cx = columns + i * END_WIDTH + END_WIDTH / 2;
      if (end === match.end - 1 && !match.finished) {
        patch(ctx, (c) => roundedRect(c, cx - 17, y + 8, 34, 102, 8), '#2d5a5c', { shadow: 0 });
      }
      YS.stitchFont.write(ctx, String(end + 1), cx, y + 13, 2.2, 'rgba(246,240,226,0.75)', { align: 'center', shadow: null });
    }
    caption(ctx, 'TOTAL', columns + shown * END_WIDTH + TOTAL_WIDTH / 2, y + 20, { size: 12, align: 'center' });

    for (const team of [0, 1]) {
      const rowY = y + 31 + team * 42;
      patch(ctx, (c) => roundedRect(c, x + 12, rowY, NAME_WIDTH - 10, 39, 9), TEAMS[team].dark, {
        shadow: 2,
        stitch: TEAMS[team].light,
        stitchWidth: 1,
      });
      button(ctx, x + 30, rowY + 19.5, 11, TEAMS[team].color);
      YS.stitchFont.write(ctx, names[team], x + 48, rowY + 5, 2.4, PALETTE.snow);
      // Stones still to throw this end.
      const left = match.finished ? 0 : YS.match.stonesLeft(match, team);
      for (let i = 0; i < match.stonesPerTeam; i++) {
        circle(ctx, x + 52 + i * 12, rowY + 31, 4.4);
        ctx.fillStyle = i < left ? TEAMS[team].color : 'rgba(10,24,30,0.55)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = i < left ? '#ffffff' : 'rgba(246,240,226,0.25)';
        ctx.stroke();
      }
      if (match.hammer === team) {
        drawHammer(ctx, x + NAME_WIDTH - 22, rowY + 14);
        YS.stitchFont.write(ctx, 'HAMMER', x + NAME_WIDTH - 38, rowY + 23, 1.9, '#fff3c4', { align: 'right' });
      }
      for (let i = 0; i < shown; i++) {
        const points = match.lines[team][first + i];
        const cx = columns + i * END_WIDTH + END_WIDTH / 2;
        YS.stitchFont.write(ctx, points === undefined ? '-' : String(points), cx, rowY + 9, 3, points ? TEAMS[team].light : 'rgba(246,240,226,0.55)', { align: 'center' });
      }
      YS.stitchFont.write(ctx, String(match.totals[team]), columns + shown * END_WIDTH + TOTAL_WIDTH / 2, rowY + 4, 4.4, TEAMS[team].light, { align: 'center' });
    }
    return { x, width };
  }

  YS.scoreboard = Object.freeze({ drawScoreboard, drawHammer });
})((globalThis.YS = globalThis.YS || {}));
