// A ribbon showing the whole sheet, every stone and strand, and the camera.
(function (YS) {
  'use strict';

  const { SHEET, TEAMS } = YS.config;
  const { PALETTE, circle } = YS.felt;
  const { panel, caption } = YS.widgets;

  const FROM = SHEET.releaseX - 1.5;
  const TO = SHEET.backX + 0.8;

  function drawMinimap(ctx, view, x, y, width, world) {
    const height = 38;
    panel(ctx, x, y, width, height + 36);
    caption(ctx, 'WHOLE SHEET', x + 14, y + 15, { size: 14, weight: 700, color: '#cfe3e0' });
    const left = x + 12;
    const top = y + 27;
    const sx = (wx) => left + ((wx - FROM) / (TO - FROM)) * (width - 24);
    const sy = (wy) => top + height / 2 + (wy / SHEET.halfWidth) * (height / 2);
    ctx.fillStyle = '#dcecf2';
    ctx.fillRect(left, top, width - 24, height);
    const stretch = (width - 24) / (TO - FROM);
    const tall = height / (SHEET.halfWidth * 2);
    for (const [radius, color] of [[SHEET.houseRadius, '#2f5c96'], [SHEET.ringEight, '#eaf6f9'], [SHEET.ringFour, '#4fa6a0']]) {
      ctx.beginPath();
      ctx.ellipse(sx(0), sy(0), radius * stretch, radius * tall, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.fillStyle = '#b4313c';
    ctx.fillRect(sx(SHEET.hogX) - 1, top, 2, height);
    const byId = new Map(world.stones.map((stone) => [stone.id, stone]));
    ctx.lineWidth = 2;
    for (const yarn of world.yarns) {
      const a = byId.get(yarn.a);
      const b = byId.get(yarn.b);
      if (!a || !b) continue;
      ctx.strokeStyle = TEAMS[yarn.team].dark;
      ctx.beginPath();
      ctx.moveTo(sx(a.x), sy(a.y));
      ctx.lineTo(sx(b.x), sy(b.y));
      ctx.stroke();
    }
    for (const stone of world.stones) {
      if (!stone.inPlay) continue;
      circle(ctx, sx(stone.x), sy(stone.y), 4);
      ctx.fillStyle = TEAMS[stone.team].color;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();
    }
    const span = view.width / view.scale;
    const camLeft = Math.max(left, sx(view.camX - span / 2));
    ctx.strokeStyle = PALETTE.ember;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(camLeft, top - 2, Math.min(left + width - 24, sx(view.camX + span / 2)) - camLeft, height + 4);
  }

  YS.minimap = Object.freeze({ drawMinimap });
})((globalThis.YS = globalThis.YS || {}));
