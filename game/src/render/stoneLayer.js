// Granite stones with knitted caps, sewn once as sprites and then stamped.
(function (YS) {
  'use strict';

  const { STONE, TEAMS } = YS.config;
  const { makeCanvas, circle, patch, roundedRect, button } = YS.felt;

  const sprites = new Map();

  function sprite(key, radius, ratio, paint) {
    const id = `${key}|${radius}|${ratio}`;
    let found = sprites.get(id);
    if (found) return found;
    const size = radius * 2.6;
    const canvas = makeCanvas(size * ratio, size * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.translate(size / 2, size / 2);
    paint(ctx, radius);
    found = { canvas, size };
    sprites.set(id, found);
    return found;
  }

  function paintBody(ctx, r) {
    const stone = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.1, 0, 0, r);
    stone.addColorStop(0, '#d7d9dd');
    stone.addColorStop(0.55, '#959aa3');
    stone.addColorStop(1, '#474d59');
    circle(ctx, 0, 0, r);
    ctx.fillStyle = stone;
    ctx.fill();
    const random = YS.random.createRandom(5);
    for (let i = 0; i < 150; i++) {
      const angle = random.range(0, Math.PI * 2);
      const reach = Math.sqrt(random.next()) * r * 0.95;
      circle(ctx, Math.cos(angle) * reach, Math.sin(angle) * reach, random.range(0.4, 1.3));
      ctx.fillStyle = random.pick(['rgba(30,34,44,0.5)', 'rgba(255,255,255,0.5)', 'rgba(120,80,70,0.35)']);
      ctx.fill();
    }
    ctx.lineWidth = r * 0.1;
    ctx.strokeStyle = 'rgba(40,46,58,0.55)';
    circle(ctx, 0, 0, r * 0.82);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#2a2f3a';
    circle(ctx, 0, 0, r - 0.6);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
  }

  function paintCap(team) {
    return (ctx, r) => {
      const { color, dark, light } = TEAMS[team];
      patch(ctx, (c) => circle(c, 0, 0, r * 0.68), color, { shadow: 2, stitch: 'rgba(255,255,255,0.8)', stitchWidth: 1, texture: 'knit' });
      // The handle shows which way the stone is turning.
      patch(ctx, (c) => roundedRect(c, -r * 0.18, -r * 0.2, r * 0.98, r * 0.4, r * 0.2), dark, { shadow: 2.5, texture: false });
      ctx.fillStyle = light;
      roundedRect(ctx, -r * 0.05, -r * 0.11, r * 0.72, r * 0.09, r * 0.05);
      ctx.fill();
      button(ctx, -r * 0.05, 0, r * 0.23, team === 0 ? '#f6f0e2' : '#6e4530');
    };
  }

  /** A soft halo of the team's colour, so whose stone it is reads from far away. */
  function paintGlow(team) {
    return (ctx, r) => {
      const halo = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.3);
      halo.addColorStop(0, `${TEAMS[team].color}88`);
      halo.addColorStop(1, `${TEAMS[team].color}00`);
      ctx.fillStyle = halo;
      circle(ctx, 0, 0, r * 1.3);
      ctx.fill();
    };
  }

  function drawShadow(ctx, x, y, r) {
    const shade = ctx.createRadialGradient(x + r * 0.28, y + r * 0.42, r * 0.5, x + r * 0.28, y + r * 0.42, r * 1.3);
    shade.addColorStop(0, 'rgba(12,38,58,0.48)');
    shade.addColorStop(1, 'rgba(12,38,58,0)');
    ctx.fillStyle = shade;
    circle(ctx, x + r * 0.28, y + r * 0.42, r * 1.3);
    ctx.fill();
  }

  function drawStoneAt(ctx, x, y, radius, team, angle, ratio) {
    const glow = sprite(`glow${team}`, radius, ratio, paintGlow(team));
    ctx.drawImage(glow.canvas, x - glow.size / 2, y - glow.size / 2, glow.size, glow.size);
    drawShadow(ctx, x, y, radius);
    const body = sprite('body', radius, ratio, paintBody);
    ctx.drawImage(body.canvas, x - body.size / 2, y - body.size / 2, body.size, body.size);
    const cap = sprite(`cap${team}`, radius, ratio, paintCap(team));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(cap.canvas, -cap.size / 2, -cap.size / 2, cap.size, cap.size);
    ctx.restore();
  }

  function drawStones(ctx, view, stones) {
    const radius = STONE.radius * view.scale;
    for (const stone of stones) {
      if (!stone.inPlay) continue;
      const x = YS.camera.screenX(view, stone.x);
      if (x < -60 || x > view.width + 60) continue;
      drawStoneAt(ctx, x, YS.camera.screenY(view, stone.y), radius, stone.team, stone.angle, view.ratio);
    }
  }

  YS.stoneLayer = Object.freeze({ drawStones, drawStoneAt });
})((globalThis.YS = globalThis.YS || {}));
