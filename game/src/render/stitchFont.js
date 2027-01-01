// A 5x7 cross-stitch alphabet, sewn one cross per cell.
(function (YS) {
  'use strict';

  // Each glyph is seven rows; each row is five bits, highest bit on the left.
  const GLYPHS = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [14, 17, 16, 16, 16, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16],
    G: [14, 17, 16, 23, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14],
    J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 21, 19, 17, 17, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 21, 10],
    X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 2, 4, 8, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 30, 1, 1, 17, 14],
    6: [6, 8, 16, 30, 17, 17, 14],
    7: [31, 1, 2, 4, 8, 8, 8],
    8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 2, 12],
    '!': [4, 4, 4, 4, 4, 0, 4],
    '?': [14, 17, 1, 2, 4, 0, 4],
    '.': [0, 0, 0, 0, 0, 12, 12],
    ',': [0, 0, 0, 0, 12, 4, 8],
    ':': [0, 12, 12, 0, 12, 12, 0],
    '-': [0, 0, 0, 14, 0, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0],
    "'": [4, 4, 8, 0, 0, 0, 0],
    '/': [0, 1, 2, 4, 8, 16, 0],
    ' ': [0, 0, 0, 0, 0, 0, 0],
  };

  const cache = new Map();

  const widthOf = (text, cell) => Math.max(0, text.length * 6 - 1) * cell;

  /**
   * Sews the text once onto its own canvas, which later frames just copy. Each
   * cross is two threads: the first stitch lies under in shade, the second
   * crosses over it with a glint along its top; a shadow is sewn `plain`.
   */
  function render(text, cell, color, ratio, plain) {
    const key = `${text}|${cell}|${color}|${ratio}|${plain}`;
    let canvas = cache.get(key);
    if (canvas) return canvas;
    canvas = YS.felt.makeCanvas((widthOf(text, cell) + cell * 2) * ratio, cell * 9 * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round';
    const under = new Path2D();
    const over = new Path2D();
    const glint = new Path2D();
    const a = cell * 0.17;
    const b = cell * 0.83;
    [...text].forEach((character, index) => {
      const rows = GLYPHS[character] || GLYPHS['?'];
      rows.forEach((bits, row) => {
        for (let column = 0; column < 5; column++) {
          if (!(bits & (16 >> column))) continue;
          const x = cell + (index * 6 + column) * cell;
          const y = cell + row * cell;
          under.moveTo(x + b, y + a);
          under.lineTo(x + a, y + b);
          over.moveTo(x + a, y + a);
          over.lineTo(x + b, y + b);
          glint.moveTo(x + cell * 0.36, y + cell * 0.22);
          glint.lineTo(x + cell * 0.7, y + cell * 0.56);
        }
      });
    });
    ctx.lineWidth = cell * 0.62;
    ctx.strokeStyle = color;
    ctx.stroke(under);
    if (!plain) {
      ctx.strokeStyle = 'rgba(0,0,0,0.24)';
      ctx.stroke(under);
    }
    ctx.strokeStyle = color;
    ctx.stroke(over);
    if (!plain) {
      ctx.lineWidth = cell * 0.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.stroke(glint);
    }
    if (cache.size > 400) cache.clear();
    cache.set(key, canvas);
    return canvas;
  }

  /** Draws text with its top left, centre or right at x and its top at y. */
  function write(ctx, text, x, y, cell, color, options = {}) {
    const { align = 'left', shadow = 'rgba(0,0,0,0.45)' } = options;
    const upper = String(text).toUpperCase();
    const width = widthOf(upper, cell);
    const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
    const ratio = Math.min(3, Math.max(1, ctx.getTransform().a));
    const draw = (paint, dx, dy, plain) => {
      const canvas = render(upper, cell, paint, ratio, plain);
      ctx.drawImage(canvas, left - cell + dx, y - cell + dy, canvas.width / ratio, canvas.height / ratio);
    };
    if (shadow) draw(shadow, cell * 0.4, cell * 0.5, true);
    draw(color, 0, 0, false);
    return width;
  }

  YS.stitchFont = Object.freeze({ write, widthOf });
})((globalThis.YS = globalThis.YS || {}));
