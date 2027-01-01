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

  /** A board of knitted felt with a sewn edge; the knitting stays faint so type on it reads. */
  function panel(ctx, x, y, width, height, color = PALETTE.loden, options = {}) {
    patch(ctx, (c) => roundedRect(c, x, y, width, height, options.radius || 14), color, {
      shadow: options.shadow === undefined ? 6 : options.shadow,
      stitch: options.stitch || 'rgba(246,240,226,0.6)',
      knit: 0.45,
    });
  }

  /** A line of plain type; `width`, when given, is the most it may take, whatever the font. */
  function caption(ctx, text, x, y, options = {}) {
    const { size = 15, color = PALETTE.snow, align = 'left', weight = 600, width } = options;
    ctx.save();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    if (width) ctx.fillText(text, x, y, width);
    else ctx.fillText(text, x, y);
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

  const ICONS = {
    menu(ctx, x, y) {
      for (const dy of [-6, 0, 6]) YS.felt.stitches(ctx, [[x - 8, y + dy], [x + 8, y + dy]], PALETTE.snow, 3, []);
    },
    help(ctx, x, y) {
      YS.stitchFont.write(ctx, '?', x, y - 8, 2.4, PALETTE.snow, { align: 'center', shadow: null });
    },
    sound(ctx, x, y, muted) {
      YS.felt.polygon(ctx, [[x - 9, y - 4], [x - 4, y - 4], [x + 2, y - 9], [x + 2, y + 9], [x - 4, y + 4], [x - 9, y + 4]]);
      ctx.fillStyle = PALETTE.snow;
      ctx.fill();
      if (muted) {
        YS.felt.stitches(ctx, [[x + 5, y - 5], [x + 11, y + 5]], '#ff9d94', 2.5, []);
        YS.felt.stitches(ctx, [[x + 11, y - 5], [x + 5, y + 5]], '#ff9d94', 2.5, []);
        return;
      }
      ctx.strokeStyle = PALETTE.snow;
      ctx.lineWidth = 2;
      for (const radius of [6, 10]) {
        ctx.beginPath();
        ctx.arc(x + 2, y, radius, -0.8, 0.8);
        ctx.stroke();
      }
    },
  };

  /** A round felt button with a sewn picture instead of a word. */
  function iconButton(ctx, ui, x, y, radius, icon, action, muted = false) {
    const hover = Math.hypot(ui.pointerX - x, ui.pointerY - y) <= radius;
    patch(ctx, (c) => YS.felt.circle(c, x, y, radius), PALETTE.walnut, {
      shadow: hover ? 6 : 4,
      stitch: hover ? '#ffe08a' : 'rgba(246,240,226,0.55)',
    });
    ICONS[icon](ctx, x, y, muted);
    region(ui, x - radius, y - radius, radius * 2, radius * 2, action);
  }

  YS.widgets = Object.freeze({ createUi, beginUi, hitAt, region, panel, caption, feltButton, iconButton });
})((globalThis.YS = globalThis.YS || {}));
