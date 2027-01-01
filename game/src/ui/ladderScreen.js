// The ladder board: three sewn rungs joined by yarn, each showing its rival,
// their venue and whether it is won, next or still locked.
(function (YS) {
  'use strict';

  const { PALETTE, patch, roundedRect, circle, button, stitches } = YS.felt;
  const { panel, caption, feltButton } = YS.widgets;
  const { write } = YS.stitchFont;

  /** A rival's face in the hat of their home crowd. */
  function portrait(ctx, x, y, venue) {
    const style = venue.crowd.style;
    const coat = { meadow: '#63c7b2', fair: '#d8383f', moonlit: '#4a2c6d' }[venue.id];
    patch(ctx, (c) => roundedRect(c, x - 34, y + 20, 68, 38, [22, 22, 6, 6]), coat, { shadow: 4, stitch: 'rgba(255,255,255,0.7)' });
    patch(ctx, (c) => circle(c, x, y, 27), '#f1c7a2', { shadow: 3, texture: false });
    ctx.fillStyle = PALETTE.ink;
    for (const side of [-9, 9]) {
      circle(ctx, x + side, y + 1, 3);
      ctx.fill();
    }
    stitches(ctx, [[x - 8, y + 13], [x, y + 16], [x + 8, y + 13]], '#a2453f', 2.5, []);
    if (style === 'gala') {
      patch(ctx, (c) => roundedRect(c, x - 19, y - 58, 38, 38, 4), '#5a3f8f', { shadow: 4, stitch: '#d9a441' });
      patch(ctx, (c) => roundedRect(c, x - 32, y - 24, 64, 9, 4), '#5a3f8f', { shadow: 3, stitch: '#d9a441', stitchWidth: 1 });
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(x - 19, y - 32, 38, 6);
    } else {
      const hat = style === 'kids' ? '#f27fa5' : '#2b5287';
      patch(ctx, (c) => {
        c.beginPath();
        c.arc(x, y - 10, 29, Math.PI, 0);
        c.closePath();
      }, hat, { shadow: 3, stitch: 'rgba(255,255,255,0.8)' });
      const poms = style === 'kids' ? [-19, 19] : [0];
      for (const dx of poms) patch(ctx, (c) => circle(c, x + dx, y - (dx ? 34 : 40), 10), PALETTE.snow, { shadow: 2 });
    }
  }

  function scenery(ctx, x, y, width, venue) {
    patch(ctx, (c) => roundedRect(c, x, y, width, 150, 12), venue.ground, { shadow: 5, stitch: venue.quiltStitch });
    // A strip of that venue's ice with its house and crest.
    patch(ctx, (c) => roundedRect(c, x + 14, y + 84, width - 28, 54, 8), venue.ice[2], { shadow: 3, texture: false });
    for (const [radius, color] of [[23, venue.rings.outer], [15, venue.rings.middle], [8, venue.rings.inner], [2.5, venue.rings.button]]) {
      circle(ctx, x + width - 52, y + 111, radius);
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (venue.id === 'moonlit') button(ctx, x + width - 36, y + 30, 16, '#f3efd9');
    if (venue.id === 'meadow') patch(ctx, (c) => circle(c, x + width - 36, y + 30, 16), '#ffd45c', { shadow: 3 });
    if (venue.id === 'fair') YS.villageLayer.paintPine(ctx, x + width - 36, y + 72, 58, '#2f6a52');
  }

  function rung(ctx, ui, x, y, index, app, actions) {
    const { skip: skipId, title } = YS.ladder.RUNGS[index];
    const skip = YS.skips.skipById(skipId);
    const venue = YS.venues.VENUES[YS.venues.HOMES[skipId]];
    const won = index < app.ladderWon;
    const open = YS.ladder.isOpen(app.ladderWon, index);
    panel(ctx, x, y, 300, 400, venue.hud, { radius: 20, stitch: open ? '#ffe08a' : 'rgba(246,240,226,0.35)' });
    write(ctx, title, x + 150, y + 18, 2.8, '#ffe08a', { align: 'center' });
    scenery(ctx, x + 18, y + 48, 264, venue);
    portrait(ctx, x + 78, y + 128, venue);
    write(ctx, skip.name, x + 150, y + 214, 4, PALETTE.snow, { align: 'center' });
    caption(ctx, venue.name, x + 150, y + 260, { size: 17, align: 'center' });
    caption(ctx, venue.hour, x + 150, y + 282, { size: 15, align: 'center', color: '#a9c9c6' });
    write(ctx, won ? 'WON!' : open ? 'UP NEXT' : 'LOCKED', x + 150, y + 304, 3, won ? '#9fe0b0' : open ? '#ffffff' : '#8d93b0', { align: 'center' });
    if (open) {
      feltButton(ctx, ui, x + 60, y + 338, 180, 46, won ? 'REPLAY' : 'PLAY', () => actions.playRung(index), { color: won ? '#2f6a52' : '#b4313c' });
    } else {
      button(ctx, x + 150, y + 360, 18, '#5a5f7a');
    }
  }

  function drawLadder(ctx, ui, view, app, actions) {
    ctx.fillStyle = 'rgba(9,26,30,0.78)';
    ctx.fillRect(0, 0, view.width, view.height);
    ui.hits = [];
    const cx = view.width / 2;
    const top = view.midY - 330;
    const champion = app.ladderWon >= YS.ladder.RUNGS.length;
    // The heading hangs on a board of its own, over the rail rather than astride it.
    panel(ctx, cx - 500, top - 18, 1000, 110, PALETTE.loden, { radius: 22 });
    write(ctx, champion ? 'CHAMPION OF THE BONSPIEL!' : 'THE YARN LADDER', cx, top + (champion ? 7 : 0), champion ? 5 : 7, champion ? '#ffe08a' : PALETTE.snow, { align: 'center', shadow: '#b4313c' });
    caption(ctx, `Beat each rival on their own ice. ${app.options.ends} ends, ${app.options.stones} stones a side, one pair of scissors.`, cx, top + 70, { size: 18, align: 'center' });
    const y = top + 100;
    // The strand that joins the rungs.
    const strand = [];
    for (let i = 0; i <= 60; i++) strand.push([cx - 340 + (i / 60) * 680, y + 200 + Math.sin(i / 4.5) * 14]);
    YS.yarnLayer.drawStrand(ctx, YS.yarnLayer.resample(strand, 8, 0, 0), champion ? 1 : 0, 9, 0);
    YS.ladder.RUNGS.forEach((unused, index) => rung(ctx, ui, cx - 490 + index * 340, y, index, app, actions));
    feltButton(ctx, ui, cx - 250, y + 430, 240, 50, 'BACK', actions.title);
    feltButton(ctx, ui, cx + 10, y + 430, 240, 50, 'START OVER', actions.resetLadder, { color: '#5b3a4e' });
  }

  YS.ladderScreen = Object.freeze({ drawLadder });
})((globalThis.YS = globalThis.YS || {}));
