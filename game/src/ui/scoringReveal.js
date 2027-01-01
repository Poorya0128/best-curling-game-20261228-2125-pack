// Measuring the end on the ice: a tape from the button to each stone in turn,
// counting stones ringed, then the verdict.
(function (YS) {
  'use strict';

  const { SHEET, STONE, TEAMS } = YS.config;
  const { PALETTE, circle, patch, roundedRect } = YS.felt;
  const { stitches } = YS.felt;
  const { feltButton } = YS.widgets;

  const STEP = 0.65;

  /** How many stones get a tape: every counting one and the first that does not. */
  const measured = (result) => Math.min(result.ranked.length, result.points + 1);
  const revealDuration = (result) => 0.5 + measured(result) * STEP;

  /**
   * The tape to one stone. A counting stone wears its number; the stone that
   * misses out keeps its team colour uncovered inside a dashed ring.
   */
  function drawTape(ctx, view, entry, index, counts, grow) {
    const { screenX, screenY } = YS.camera;
    const x0 = screenX(view, SHEET.teeX);
    const y0 = screenY(view, 0);
    const stone = entry.stone;
    const x1 = screenX(view, stone.x);
    const y1 = screenY(view, stone.y);
    const x = x0 + (x1 - x0) * grow;
    const y = y0 + (y1 - y0) * grow;
    const team = TEAMS[stone.team];
    stitches(ctx, [[x0, y0], [x, y]], PALETTE.ink, 9, []);
    stitches(ctx, [[x0, y0], [x, y]], counts ? '#ffe9a8' : team.color, 5, counts ? [] : [9, 7]);
    if (counts) stitches(ctx, [[x0, y0], [x, y]], PALETTE.ink, 5, [1.5, 9]);
    if (grow < 1) return;
    const radius = STONE.radius * view.scale;
    ctx.save();
    ctx.setLineDash(counts ? [] : [8, 6]);
    for (const [width, color] of [[9, PALETTE.ink], [5, counts ? '#ffe9a8' : team.light]]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      circle(ctx, x1, y1, radius + 6);
      ctx.stroke();
    }
    ctx.restore();
    if (counts) badge(ctx, x1, y1, 14, team.color, String(index + 1));
  }

  function badge(ctx, x, y, radius, color, text) {
    patch(ctx, (c) => circle(c, x, y, radius), color, { shadow: 2, stitch: '#ffffff', stitchWidth: 1 });
    YS.stitchFont.write(ctx, text, x, y - 9, 2.7, PALETTE.snow, { align: 'center' });
  }

  /** The distances written up on a sewn slate beside the house. */
  function drawTally(ctx, view, result, shown) {
    const x = YS.camera.screenX(view, SHEET.teeX - SHEET.houseRadius) - 232;
    const y = view.midY - 20 - shown * 21;
    patch(ctx, (c) => roundedRect(c, x, y, 212, 54 + shown * 42, 14), PALETTE.loden, {
      shadow: 6,
      stitch: 'rgba(246,240,226,0.6)',
    });
    YS.stitchFont.write(ctx, 'THE TAPE', x + 106, y + 13, 3.2, '#ffe08a', { align: 'center' });
    result.ranked.slice(0, shown).forEach((entry, index) => {
      const row = y + 62 + index * 42;
      const counts = index < result.points;
      const team = TEAMS[entry.stone.team];
      badge(ctx, x + 34, row, 16, team.color, counts ? String(index + 1) : '-');
      YS.stitchFont.write(ctx, `${Math.round(entry.distance * 100)} CM`, x + 194, row - 11, 3.3, counts ? PALETTE.snow : team.light, { align: 'right' });
    });
  }

  function verdict(result, match, names) {
    if (result.team === null) return `BLANK END - ${names[match.hammer]} KEEPS HAMMER`;
    return `${names[result.team]} SCORES ${result.points}`;
  }

  function drawReveal(ctx, ui, view, reveal, match, names, onContinue) {
    const { result, age } = reveal;
    let laid = 0;
    for (let i = measured(result) - 1; i >= 0; i--) {
      const grow = (age - 0.4 - i * STEP) / 0.4;
      if (grow <= 0) continue;
      drawTape(ctx, view, result.ranked[i], i, i < result.points, Math.min(1, grow));
      if (grow >= 1) laid++;
    }
    if (laid) drawTally(ctx, view, result, laid);
    if (age < revealDuration(result)) return;
    const color = result.team === null ? '#3e6f9e' : TEAMS[result.team].dark;
    YS.banners.drawRibbon(ctx, verdict(result, match, names), view.width / 2, view.midY - 230, 4.4, color);
    const label = match.finished ? 'FINAL SCORE' : 'NEXT END';
    feltButton(ctx, ui, view.width / 2 - 120, view.midY + 196, 240, 52, label, onContinue);
  }

  YS.scoringReveal = Object.freeze({ drawReveal, revealDuration, measured });
})((globalThis.YS = globalThis.YS || {}));
