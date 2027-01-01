// Felt folk along both rails who bob as they watch and jump at a good shot.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { makeCanvas, patch, roundedRect, circle, polygon, stitches, PALETTE } = YS.felt;

  const COATS = ['#d8383f', '#f5b321', '#4fa6a0', '#6d3b67', '#3e6f9e', '#c9742f', '#f6f0e2'];
  const HATS = ['#f6f0e2', '#d8383f', '#2b5287', '#2f6a52', '#f5b321'];
  const SKINS = ['#f1c7a2', '#d99c72', '#a9714b', '#f6d9bd'];
  const SIZE = { width: 54, height: 68 };

  let cast = null;
  let seats = null;

  /** Sews one person, arms down or up. */
  function sew(coat, hat, skin, cheering, ratio) {
    const canvas = makeCanvas(SIZE.width * ratio, SIZE.height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const cx = SIZE.width / 2;
    for (const side of [-1, 1]) {
      const handX = cx + side * (cheering ? 22 : 17);
      const handY = cheering ? 18 : 50;
      stitches(ctx, [[cx + side * 9, 35], [handX, handY]], coat, 7, []);
      circle(ctx, handX, handY, 4);
      ctx.fillStyle = PALETTE.crimson;
      ctx.fill();
    }
    patch(ctx, (c) => polygon(c, [[cx - 11, 29], [cx + 11, 29], [cx + 16, 62], [cx - 16, 62]]), coat, {
      shadow: 3,
      stitch: 'rgba(255,255,255,0.65)',
      stitchWidth: 1,
    });
    patch(ctx, (c) => circle(c, cx, 22, 10), skin, { shadow: 2, texture: false });
    patch(ctx, (c) => roundedRect(c, cx - 11, 27, 22, 7, 3), hat, { shadow: 2 });
    patch(ctx, (c) => roundedRect(c, cx + 3, 30, 6, 16, 3), hat, { shadow: 2 });
    patch(ctx, (c) => {
      c.beginPath();
      c.arc(cx, 19, 11, Math.PI, 0);
      c.closePath();
    }, hat, { shadow: 2 });
    circle(ctx, cx, 7, 4.5);
    ctx.fillStyle = PALETTE.snow;
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    for (const side of [-3.6, 3.6]) {
      circle(ctx, cx + side, 22, 1.5);
      ctx.fill();
    }
    return canvas;
  }

  function prepare(ratio) {
    const random = YS.random.createRandom(47);
    cast = [];
    for (let i = 0; i < 12; i++) {
      const coat = COATS[i % COATS.length];
      const hat = random.pick(HATS.filter((color) => color !== coat));
      const skin = random.pick(SKINS);
      cast.push({ down: sew(coat, hat, skin, false, ratio), up: sew(coat, hat, skin, true, ratio), ratio });
    }
    seats = [];
    // Little huddles, with gaps so the village shows between them.
    for (const row of [-1, 1]) {
      for (let x = SHEET.releaseX; x < 9; x += random.range(1.1, 2.6)) {
        const group = random.int(1, 3);
        for (let i = 0; i < group; i++) {
          seats.push({
            x: x + i * 0.36,
            row,
            lift: random.range(-5, 6),
            who: random.int(0, cast.length - 1),
            phase: random.range(0, 6.28),
          });
        }
        x += group * 0.36;
      }
    }
    seats.sort((a, b) => a.lift - b.lift);
    // The grandstand, back row first so the nearer rows overlap it.
    for (const x of [...YS.villageLayer.STAND.rows].reverse()) {
      for (let y = -SHEET.halfWidth + 0.35; y < SHEET.halfWidth; y += random.range(0.48, 0.66)) {
        // A few empty places keep the benches from looking like a pattern.
        if (random.next() < 0.14) continue;
        seats.push({ x: x + random.range(-0.14, 0.14), y: y + random.range(-0.05, 0.05), row: 0, lift: 0, who: random.int(0, cast.length - 1), phase: random.range(0, 6.28) });
      }
    }
  }

  /** `cheer` is seconds of celebration remaining. */
  function drawSpectators(ctx, view, time, cheer) {
    const { screenX, screenY } = YS.camera;
    if (!cast || cast[0].ratio !== view.ratio) prepare(view.ratio);
    const top = screenY(view, -SHEET.halfWidth) - 17;
    const bottom = screenY(view, SHEET.halfWidth);
    for (const seat of seats) {
      const x = screenX(view, seat.x);
      if (x < -SIZE.width || x > view.width + SIZE.width) continue;
      const excited = cheer > 0 && Math.sin(time * 9 + seat.phase) > -0.35;
      const hop = excited ? Math.abs(Math.sin(time * 11 + seat.phase)) * 9 : Math.sin(time * 2.1 + seat.phase) * 1.4;
      const person = cast[seat.who];
      let feet = seat.row < 0 ? top - 3 : bottom + 64;
      if (seat.row === 0) feet = screenY(view, seat.y) + 30;
      ctx.drawImage(excited ? person.up : person.down, x - SIZE.width / 2, feet - SIZE.height + seat.lift - hop, SIZE.width, SIZE.height);
    }
  }

  YS.spectators = Object.freeze({ drawSpectators });
})((globalThis.YS = globalThis.YS || {}));
