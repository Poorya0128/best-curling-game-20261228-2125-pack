// Sewn panels and buttons, drawn fresh each frame and remembered for clicks.
(function (YS) {
  'use strict';

  const { patch, roundedRect, PALETTE } = YS.felt;

  const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

  function createUi() {
    return { hits: [], pointerX: -1, pointerY: -1 };
  }

  const beginUi = (ui) => {
    ui.hits = [];
  };

  function hitAt(ui, x, y) {
    for (let i = ui.hits.length - 1; i >= 0; i--) {
      const hit = ui.hits[i];
      if (x >= hit.x && x <= hit.x + hit.width && y >= hit.y && y <= hit.y + hit.height) return hit;
    }
    return null;
  }

  function region(ui, x, y, width, height, action) {
    ui.hits.push({ x, y, width, height, action });
  }

  function panel(ctx, x, y, width, height, color = PALETTE.loden, options = {}) {
    patch(ctx, (c) => roundedRect(c, x, y, width, height, options.radius || 14), color, {
      shadow: options.shadow === undefined ? 6 : options.shadow,
      stitch: options.stitch || 'rgba(246,240,226,0.6)',
    });
  }

  function caption(ctx, text, x, y, options = {}) {
    const { size = 15, color = PALETTE.snow, align = 'left', weight = 600 } = options;
    ctx.save();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /** A felt button; `selected` marks the current choice in a row of options. */
  function feltButton(ctx, ui, x, y, width, height, label, action, options = {}) {
    const { color = PALETTE.walnut, selected = false, cell = 3 } = options;
    const hover = ui.pointerX >= x && ui.pointerX <= x + width && ui.pointerY >= y && ui.pointerY <= y + height;
    const lift = hover ? 2 : 0;
    panel(ctx, x, y - lift, width, height, selected ? PALETTE.crimson : color, {
      radius: 11,
      shadow: 5 + lift,
      stitch: selected || hover ? '#ffe08a' : 'rgba(246,240,226,0.55)',
    });
    YS.stitchFont.write(ctx, label, x + width / 2, y - lift + height / 2 - cell * 3.5, cell, PALETTE.snow, { align: 'center' });
    region(ui, x, y - 2, width, height + 4, action);
  }

  YS.widgets = Object.freeze({ FONT, createUi, beginUi, hitAt, region, panel, caption, feltButton });
})((globalThis.YS = globalThis.YS || {}));
