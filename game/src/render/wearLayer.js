// Scratches and scuffed pebble that gather on the ice over an end.
(function (YS) {
  'use strict';

  const { SHEET, STONE } = YS.config;

  const FROM_X = -14;
  const PER_METRE = 80;

  function createWear() {
    const canvas = YS.felt.makeCanvas((YS.sheetLayer.ICE_END - FROM_X) * PER_METRE, SHEET.halfWidth * 2 * PER_METRE);
    return { canvas, ctx: canvas.getContext('2d'), last: new Map(), random: YS.random.createRandom(31) };
  }

  function clearWear(wear) {
    wear.ctx.clearRect(0, 0, wear.canvas.width, wear.canvas.height);
    wear.last.clear();
  }

  /** Scratches the ice under every stone that has moved since the last call. */
  function markWear(wear, stones) {
    const { ctx, random } = wear;
    for (const stone of stones) {
      if (!stone.inPlay) continue;
      const x = (stone.x - FROM_X) * PER_METRE;
      const y = (stone.y + SHEET.halfWidth) * PER_METRE;
      const before = wear.last.get(stone.id);
      if (!before) {
        wear.last.set(stone.id, { x, y });
        continue;
      }
      if (Math.hypot(x - before.x, y - before.y) < 5) continue;
      const band = STONE.radius * PER_METRE * 0.75;
      for (let i = 0; i < 3; i++) {
        const offset = random.range(-band, band);
        ctx.strokeStyle = random.next() < 0.5 ? 'rgba(255,255,255,0.34)' : 'rgba(54,105,145,0.16)';
        ctx.lineWidth = random.range(0.6, 1.4);
        ctx.beginPath();
        ctx.moveTo(before.x, before.y + offset);
        ctx.lineTo(x, y + offset + random.range(-1.5, 1.5));
        ctx.stroke();
      }
      wear.last.set(stone.id, { x, y });
    }
  }

  /** A star of chips where two stones met. */
  function markImpact(wear, x, y, force) {
    const { ctx, random } = wear;
    const cx = (x - FROM_X) * PER_METRE;
    const cy = (y + SHEET.halfWidth) * PER_METRE;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6 + force * 5; i++) {
      const angle = random.range(0, Math.PI * 2);
      const reach = random.range(3, 8 + force * 6);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 2, cy + Math.sin(angle) * 2);
      ctx.lineTo(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach);
      ctx.stroke();
    }
  }

  function drawWear(ctx, view, wear) {
    const { screenX, screenY } = YS.camera;
    const left = screenX(view, FROM_X);
    const top = screenY(view, -SHEET.halfWidth);
    const scale = view.scale / PER_METRE;
    ctx.drawImage(wear.canvas, left, top, wear.canvas.width * scale, wear.canvas.height * scale);
  }

  YS.wearLayer = Object.freeze({ createWear, clearWear, markWear, markImpact, drawWear });
})((globalThis.YS = globalThis.YS || {}));
