// The bottom edge: handle, weight gauge or sweeping effort, scissors and the
// turn card.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { PALETTE, patch, roundedRect, circle, button } = YS.felt;
  const { panel, caption, region } = YS.widgets;

  const ZONE_COLORS = ['#6d3b67', '#2b5287', '#2f6f6a', '#9c561c', '#93252f'];
  const GAUGE_WIDTH = 372;
  const HEIGHT = 74;
  const HANDLE_WIDTH = 124;
  const SCISSORS_WIDTH = 104;
  const CARD_WIDTH = 262;
  /** The bottom edge, left to right: whole sheet, handle, gauge, scissors, turn card. */
  const WIDTHS = [230, HANDLE_WIDTH, GAUGE_WIDTH + 20, SCISSORS_WIDTH, CARD_WIDTH];

  /** Where each piece of the bottom edge starts, with even gaps between them. */
  function footerLayout(view) {
    const gap = (view.width - 20 - WIDTHS.reduce((sum, width) => sum + width)) / 4;
    const starts = [];
    WIDTHS.reduce((x, width) => starts.push(x) && x + width + gap, 10);
    const [minimap, handle, gauge, scissors, card] = starts;
    return { y: view.height - 80, height: HEIGHT, minimap, handle, gauge, scissors, card, widths: WIDTHS };
  }

  function drawGauge(ctx, ui, x, y, gauge, team, actions) {
    const { ZONES, zoneName, restName } = YS.weights;
    panel(ctx, x - 10, y, GAUGE_WIDTH + 20, HEIGHT);
    let from = 0;
    ZONES.forEach((zone, index) => {
      const to = Math.min(1, zone.to);
      const left = x + from * GAUGE_WIDTH;
      const width = (to - from) * GAUGE_WIDTH - 2;
      patch(ctx, (c) => roundedRect(c, left, y + 33, width, 18, 5), ZONE_COLORS[index], { shadow: 0, stitch: 'rgba(255,255,255,0.4)', stitchWidth: 1 });
      caption(ctx, zone.name.toUpperCase(), left + width / 2, y + 63, { size: 13, weight: 700, align: 'center', color: '#e4efe9' });
      from = to;
    });
    const knob = x + gauge * GAUGE_WIDTH;
    patch(ctx, (c) => {
      c.beginPath();
      c.moveTo(knob - 10, y + 24);
      c.lineTo(knob + 10, y + 24);
      c.lineTo(knob, y + 40);
      c.closePath();
    }, PALETTE.snow, { shadow: 2, texture: false });
    button(ctx, knob, y + 42, 10, TEAMS[team].color);
    const width = YS.stitchFont.write(ctx, zoneName(gauge), x + 2, y + 6, 3, '#ffe08a');
    caption(ctx, restName(gauge), x + width + 14, y + 16, { size: 17, color: PALETTE.snow });
    caption(ctx, 'wheel / W S', x + GAUGE_WIDTH, y + 16, { size: 13, align: 'right', color: '#b9d4d0' });
    // Dragging anywhere on the gauge sets the weight directly.
    region(ui, x - 6, y + 22, GAUGE_WIDTH + 12, 48, (pointerX) => actions.setGauge((pointerX - x) / GAUGE_WIDTH));
    ui.hits[ui.hits.length - 1].drag = true;
  }

  function drawHandle(ctx, ui, x, y, handle, actions) {
    panel(ctx, x, y, HANDLE_WIDTH, HEIGHT);
    const cx = x + 31;
    const cy = y + 37;
    circle(ctx, cx, cy, 21);
    ctx.fillStyle = '#9aa0aa';
    ctx.fill();
    ctx.strokeStyle = PALETTE.snow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    const start = handle > 0 ? -2.4 : -0.7;
    const end = handle > 0 ? 1.3 : -4.4;
    ctx.arc(cx, cy, 14, start, end, handle < 0);
    ctx.stroke();
    // Arrow head at the leading end of the arc.
    const tipX = cx + Math.cos(end) * 14;
    const tipY = cy + Math.sin(end) * 14;
    const heading = end + (handle * Math.PI) / 2;
    ctx.fillStyle = PALETTE.snow;
    ctx.beginPath();
    ctx.moveTo(tipX + Math.cos(heading) * 10, tipY + Math.sin(heading) * 10);
    ctx.lineTo(tipX + Math.cos(end) * 7, tipY + Math.sin(end) * 7);
    ctx.lineTo(tipX - Math.cos(end) * 7, tipY - Math.sin(end) * 7);
    ctx.fill();
    caption(ctx, 'curls', x + 89, y + 15, { size: 14, align: 'center', color: '#b9d4d0' });
    YS.stitchFont.write(ctx, handle > 0 ? 'DOWN' : 'UP', x + 89, y + 27, 2.4, '#ffe08a', { align: 'center' });
    caption(ctx, 'Q / E', x + 89, y + 61, { size: 14, align: 'center', color: '#b9d4d0' });
    region(ui, x, y, HANDLE_WIDTH, HEIGHT, actions.flipHandle);
  }

  /** The scissors button: armed, ready, or gone. `held` is false once used. */
  function drawScissors(ctx, ui, x, y, held, armed, usable, actions) {
    panel(ctx, x, y, SCISSORS_WIDTH, HEIGHT, armed ? '#b4313c' : PALETTE.loden, { stitch: armed || usable ? '#ffe08a' : 'rgba(246,240,226,0.35)' });
    ctx.save();
    ctx.globalAlpha = held ? 1 : 0.35;
    circle(ctx, x + 52, y + 27, 21);
    ctx.fillStyle = '#f6f0e2';
    ctx.fill();
    YS.scissorsArt.drawScissors(ctx, x + 55, y + 27, -0.5, armed ? 1 : 0.6, 0.7);
    ctx.restore();
    YS.stitchFont.write(ctx, !held ? 'USED' : armed ? 'CANCEL' : 'SNIP', x + 52, y + 51, 2.3, held ? PALETTE.snow : '#9fb0b8', { align: 'center' });
    caption(ctx, 'C', x + 91, y + 13, { size: 14, align: 'center', color: '#b9d4d0' });
    if (usable || armed) region(ui, x, y, SCISSORS_WIDTH, HEIGHT, actions.scissors);
  }

  /**
   * While a stone slides: how hard it is being swept, or, with the brooms up,
   * how much pace the stone still has.
   */
  function drawEffort(ctx, x, y, effort, human, pace, team) {
    const sweeping = effort > 0.05;
    panel(ctx, x - 10, y, GAUGE_WIDTH + 20, HEIGHT);
    const call = effort > 0.7 ? 'HURRY HARD!' : sweeping ? 'SWEEP!' : 'WHOA!';
    YS.stitchFont.write(ctx, call, x + 2, y + 7, 3, sweeping ? '#ffe08a' : PALETTE.snow);
    const hint = sweeping ? (human ? 'scrub or hold Space' : 'their sweepers') : 'stone pace';
    caption(ctx, hint, x + GAUGE_WIDTH, y + 17, { size: 15, align: 'right', color: '#b9d4d0', width: 150 });
    const level = sweeping ? effort : pace;
    const step = GAUGE_WIDTH / 22;
    for (let i = 0; i < 22; i++) {
      const on = i / 22 < level;
      const color = !on ? '#1f4448' : sweeping ? `hsl(${204 - i * 3}, 74%, ${74 - i}%)` : TEAMS[team].color;
      patch(ctx, (c) => roundedRect(c, x + i * step + 2, y + 37 - (on && sweeping ? 4 : 0), step - 4, on && sweeping ? 31 : 26, 4), color, {
        shadow: on ? 2 : 0,
        texture: false,
      });
    }
  }

  /**
   * The dark card at the right: whose stone it is and what to do. `team` is
   * null when it speaks for neither side; a team gets a stripe of its colour.
   */
  function drawTurnCard(ctx, x, y, team, title, hint) {
    const side = TEAMS[team] || { light: '#cfe3e0', color: '#4fa6a0' };
    panel(ctx, x, y, CARD_WIDTH, HEIGHT, PALETTE.loden, { stitch: side.light });
    patch(ctx, (c) => roundedRect(c, x + 7, y + 7, 8, HEIGHT - 14, 4), side.color, { shadow: 0, texture: false });
    button(ctx, x + 32, y + 21, 11, side.color);
    YS.stitchFont.write(ctx, title, x + 50, y + 11, 2.7, side.light);
    hint.forEach((line, index) => caption(ctx, line, x + 24, y + 44 + index * 18, { size: 15, weight: 700, width: 226 }));
  }

  YS.controlsPanel = Object.freeze({ HEIGHT, footerLayout, drawGauge, drawHandle, drawScissors, drawEffort, drawTurnCard });
})((globalThis.YS = globalThis.YS || {}));
