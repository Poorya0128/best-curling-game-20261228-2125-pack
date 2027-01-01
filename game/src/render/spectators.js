// Felt folk along both rails who bob as they watch and jump at a good shot.
// Children in earflaps at the meadow, bobble hats at the fair, top hats and
// pennants at the moonlit gala, and the sewing circle in buns and spectacles.
(function (YS) {
  'use strict';

  const { SHEET } = YS.config;
  const { makeCanvas, patch, roundedRect, circle, polygon, stitches, PALETTE } = YS.felt;

  const SKINS = ['#f1c7a2', '#d99c72', '#a9714b', '#f6d9bd'];
  const SIZE = { width: 54, height: 68 };

  let cast = null;
  let castKey = '';
  let seats = null;

  const HEADWEAR = {
    bobble(ctx, cx, hat) {
      patch(ctx, (c) => {
        c.beginPath();
        c.arc(cx, 19, 11, Math.PI, 0);
        c.closePath();
      }, hat, { shadow: 2 });
      circle(ctx, cx, 7, 4.5);
      ctx.fillStyle = PALETTE.snow;
      ctx.fill();
    },
    kids(ctx, cx, hat) {
      // Earflaps with tassels, and one very large pom-pom.
      for (const side of [-1, 1]) {
        patch(ctx, (c) => roundedRect(c, cx + side * 11 - 4, 17, 8, 14, 4), hat, { shadow: 2 });
        stitches(ctx, [[cx + side * 11, 30], [cx + side * 13, 38]], hat, 2, []);
      }
      patch(ctx, (c) => {
        c.beginPath();
        c.arc(cx, 20, 12, Math.PI, 0);
        c.closePath();
      }, hat, { shadow: 2, stitch: 'rgba(255,255,255,0.8)', stitchWidth: 1 });
      patch(ctx, (c) => circle(c, cx, 7, 6.5), PALETTE.snow, { shadow: 2 });
    },
    bun(ctx, cx, hat) {
      patch(ctx, (c) => {
        c.beginPath();
        c.arc(cx, 21, 11.5, Math.PI, 0);
        c.closePath();
      }, hat, { shadow: 2 });
      patch(ctx, (c) => circle(c, cx, 7, 6.5), hat, { shadow: 2, stitch: 'rgba(255,255,255,0.5)', stitchWidth: 1 });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.5;
      for (const side of [-4, 4]) {
        circle(ctx, cx + side, 22, 3.6);
        ctx.stroke();
      }
    },
    gala(ctx, cx, hat) {
      patch(ctx, (c) => roundedRect(c, cx - 8, -1, 16, 16, 2), hat, { shadow: 3, stitch: 'rgba(205,190,255,0.6)', stitchWidth: 1 });
      patch(ctx, (c) => roundedRect(c, cx - 14, 12, 28, 5, 2), hat, { shadow: 2 });
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(cx - 8, 8, 16, 3);
      // A fur collar.
      for (const dx of [-9, -3, 3, 9]) {
        circle(ctx, cx + dx, 31, 4);
        ctx.fillStyle = '#e9e4f4';
        ctx.fill();
      }
    },
  };

  /** Sews one person, arms down or up. */
  function sew(coat, hat, skin, style, cheering, ratio) {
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
    HEADWEAR[style](ctx, cx, hat);
    // Some of the gala hold pennants up when they cheer.
    if (style === 'gala' && cheering) {
      stitches(ctx, [[cx + 22, 18], [cx + 22, 2]], '#d9a441', 2, []);
      patch(ctx, (c) => polygon(c, [[cx + 22, 2], [cx + 8, 6], [cx + 22, 11]]), hat === '#15102b' ? '#b4315c' : '#d9a441', { shadow: 1 });
    }
    ctx.fillStyle = PALETTE.ink;
    for (const side of [-3.6, 3.6]) {
      circle(ctx, cx + side, 22, 1.5);
      ctx.fill();
    }
    return canvas;
  }

  function prepare(ratio, venue) {
    const random = YS.random.createRandom(47);
    const { coats, hats, style } = venue.crowd;
    cast = [];
    for (let i = 0; i < 12; i++) {
      const coat = coats[i % coats.length];
      const hat = random.pick(hats.filter((color) => color !== coat));
      const skin = random.pick(SKINS);
      cast.push({ down: sew(coat, hat, skin, style, false, ratio), up: sew(coat, hat, skin, style, true, ratio) });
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
  function drawSpectators(ctx, view, time, cheer, venue) {
    const { screenX, screenY } = YS.camera;
    const key = `${venue.id}@${view.ratio}`;
    if (castKey !== key) {
      prepare(view.ratio, venue);
      castKey = key;
    }
    const width = SIZE.width * venue.crowd.size;
    const height = SIZE.height * venue.crowd.size;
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
      ctx.drawImage(excited ? person.up : person.down, x - width / 2, feet - height + seat.lift - hop, width, height);
    }
  }

  YS.spectators = Object.freeze({ drawSpectators });
})((globalThis.YS = globalThis.YS || {}));
