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

  function drawTape(ctx, view, entry, index, counts, grow) {
    const { screenX, screenY } = YS.camera;
    const x0 = screenX(view, SHEET.teeX);
    const y0 = screenY(view, 0);
    const stone = entry.stone;
    const x1 = screenX(view, stone.x);
    const y1 = screenY(view, stone.y);
    const x = x0 + (x1 - x0) * grow;
    const y = y0 + (y1 - y0) * grow;
    const color = counts ? TEAMS[stone.team].color : '#7b8794';
    stitches(ctx, [[x0, y0], [x, y]], PALETTE.ink, 9, []);
    stitches(ctx, [[x0, y0], [x, y]], counts ? '#ffe9a8' : '#cfd6dd', 5, []);
    stitches(ctx, [[x0, y0], [x, y]], PALETTE.ink, 5, [1.5, 9]);
    if (grow < 1) return;
    const radius = STONE.radius * view.scale;
    ctx.lineWidth = 5;
    ctx.strokeStyle = counts ? '#ffe9a8' : '#7b8794';
    circle(ctx, x1, y1, radius + 5);
    ctx.stroke();
    badge(ctx, x1, y1, 13, color, counts ? String(index + 1) : 'X');
  }

  function badge(ctx, x, y, radius, color, text) {
    patch(ctx, (c) => circle(c, x, y, radius), color, { shadow: 2, stitch: '#ffffff', stitchWidth: 1 });
    YS.stitchFont.write(ctx, text, x, y - 8, 2.3, PALETTE.snow, { align: 'center' });
  }

  /** The distances written up on a sewn slate beside the house. */
  function drawTally(ctx, view, result, shown) {
    const x = YS.camera.screenX(view, SHEET.teeX - SHEET.houseRadius) - 196;
    const y = view.midY - 24 - shown * 17;
    patch(ctx, (c) => roundedRect(c, x, y, 172, 46 + shown * 34, 14), PALETTE.loden, {
      shadow: 6,
      stitch: 'rgba(246,240,226,0.6)',
    });
    YS.stitchFont.write(ctx, 'THE TAPE', x + 86, y + 13, 2.4, '#ffe08a', { align: 'center' });
    result.ranked.slice(0, shown).forEach((entry, index) => {
      const row = y + 51 + index * 34;
      const counts = index < result.points;
      badge(ctx, x + 34, row, 13, counts ? TEAMS[entry.stone.team].color : '#7b8794', counts ? String(index + 1) : 'X');
      YS.stitchFont.write(ctx, `${Math.round(entry.distance * 100)} CM`, x + 154, row - 9, 2.6, counts ? PALETTE.snow : '#9fb0b8', { align: 'right' });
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
