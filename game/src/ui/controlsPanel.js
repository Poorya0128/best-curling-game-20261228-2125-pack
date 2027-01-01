// The bottom edge: weight gauge, handle toggle, sweeping effort and turn card.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;
  const { PALETTE, patch, roundedRect, circle, button } = YS.felt;
  const { panel, caption, region } = YS.widgets;

  const ZONE_COLORS = ['#6d3b67', '#2b5287', '#3d8a84', '#c9742f', '#b4313c'];
  const GAUGE_WIDTH = 380;

  function drawGauge(ctx, ui, x, y, gauge, team, actions) {
    const { ZONES, zoneName, restName } = YS.weights;
    panel(ctx, x - 14, y - 10, GAUGE_WIDTH + 28, 72);
    let from = 0;
    ZONES.forEach((zone, index) => {
      const to = Math.min(1, zone.to);
      const left = x + from * GAUGE_WIDTH;
      const width = (to - from) * GAUGE_WIDTH - 2;
      patch(ctx, (c) => roundedRect(c, left, y + 20, width, 18, 5), ZONE_COLORS[index], { shadow: 0, stitch: 'rgba(255,255,255,0.4)', stitchWidth: 1 });
      caption(ctx, zone.name.toUpperCase(), left + width / 2, y + 50, { size: 11, align: 'center', color: '#cfe3e0' });
      from = to;
    });
    const knob = x + gauge * GAUGE_WIDTH;
    patch(ctx, (c) => {
      c.beginPath();
      c.moveTo(knob - 9, y + 11);
      c.lineTo(knob + 9, y + 11);
      c.lineTo(knob, y + 27);
      c.closePath();
    }, PALETTE.snow, { shadow: 2, texture: false });
    button(ctx, knob, y + 29, 10, TEAMS[team].color);
    YS.stitchFont.write(ctx, `WEIGHT: ${zoneName(gauge)}`, x, y - 2, 2.2, PALETTE.snow);
    caption(ctx, `${restName(gauge)}  (wheel, W/S)`, x + GAUGE_WIDTH, y + 5, { size: 12, align: 'right', color: '#cfe3e0' });
    // Dragging anywhere on the gauge sets the weight directly.
    region(ui, x - 6, y + 9, GAUGE_WIDTH + 12, 48, (pointerX) => actions.setGauge((pointerX - x) / GAUGE_WIDTH));
    ui.hits[ui.hits.length - 1].drag = true;
  }

  function drawHandle(ctx, ui, x, y, handle, actions) {
    panel(ctx, x, y, 112, 72);
    const cx = x + 32;
    const cy = y + 36;
    circle(ctx, cx, cy, 22);
    ctx.fillStyle = '#9aa0aa';
    ctx.fill();
    ctx.strokeStyle = PALETTE.snow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    const start = handle > 0 ? -2.4 : -0.7;
    const end = handle > 0 ? 1.3 : -4.4;
    ctx.arc(cx, cy, 15, start, end, handle < 0);
    ctx.stroke();
    // Arrow head at the leading end of the arc.
    const tipX = cx + Math.cos(end) * 15;
    const tipY = cy + Math.sin(end) * 15;
    const heading = end + (handle * Math.PI) / 2;
    ctx.fillStyle = PALETTE.snow;
    ctx.beginPath();
    ctx.moveTo(tipX + Math.cos(heading) * 10, tipY + Math.sin(heading) * 10);
    ctx.lineTo(tipX + Math.cos(end) * 7, tipY + Math.sin(end) * 7);
    ctx.lineTo(tipX - Math.cos(end) * 7, tipY - Math.sin(end) * 7);
    ctx.fill();
    caption(ctx, 'curls', x + 84, y + 18, { size: 12, align: 'center', color: '#a9c9c6' });
    YS.stitchFont.write(ctx, handle > 0 ? 'DOWN' : 'UP', x + 84, y + 28, 2.3, '#ffe08a', { align: 'center' });
    caption(ctx, 'Q / E', x + 84, y + 59, { size: 12, align: 'center', color: '#a9c9c6' });
    region(ui, x, y, 112, 72, actions.flipHandle);
  }

  /**
   * While a stone slides: how hard it is being swept, or, with the brooms up,
   * how much pace the stone still has.
   */
  function drawEffort(ctx, x, y, effort, human, pace, team) {
    const sweeping = effort > 0.05;
    panel(ctx, x - 14, y - 10, GAUGE_WIDTH + 28, 72);
    const call = effort > 0.7 ? 'HURRY HARD!' : sweeping ? 'SWEEP!' : 'WHOA!';
    YS.stitchFont.write(ctx, call, x, y - 2, 2.4, sweeping ? '#ffe08a' : PALETTE.snow);
    const hint = sweeping ? (human ? 'scrub the mouse or hold Space' : 'their sweepers') : 'stone pace';
    caption(ctx, hint, x + GAUGE_WIDTH, y + 5, { size: 12, align: 'right', color: '#a9c9c6' });
    const level = sweeping ? effort : pace;
    const step = GAUGE_WIDTH / 24;
    for (let i = 0; i < 24; i++) {
      const on = i / 24 < level;
      const color = !on ? '#1f4448' : sweeping ? `hsl(${204 - i * 3}, 74%, ${74 - i}%)` : TEAMS[team].color;
      patch(ctx, (c) => roundedRect(c, x + i * step + 2, y + 20 - (on && sweeping ? 3 : 0), step - 4, on && sweeping ? 31 : 25, 4), color, {
        shadow: on ? 2 : 0,
        texture: false,
      });
    }
  }

  /** `team` is null when the card speaks for neither side. */
  function drawTurnCard(ctx, x, y, team, title, hint) {
    const side = TEAMS[team] || { dark: '#1d4a4e', light: '#f6f0e2', color: '#4fa6a0' };
    panel(ctx, x, y, 236, 72, side.dark, { stitch: side.light });
    button(ctx, x + 24, y + 22, 11, side.color);
    YS.stitchFont.write(ctx, title, x + 42, y + 13, 2.3, PALETTE.snow);
    hint.forEach((line, index) => caption(ctx, line, x + 14, y + 43 + index * 17, { size: 12 }));
  }

  YS.controlsPanel = Object.freeze({ drawGauge, drawHandle, drawEffort, drawTurnCard });
})((globalThis.YS = globalThis.YS || {}));
