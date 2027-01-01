// The weight of a yarn hit: the screen jolts, and a sewn burst with widening
// rings of stitches marks the spot.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;

  const LIFE = 0.9;

  function createImpact() {
    return { shake: 0, bursts: [] };
  }

  /** `strength` is the jolt in screen pixels at its start. */
  function jolt(impact, strength) {
    impact.shake = Math.max(impact.shake, Math.min(18, strength));
  }

  function strike(impact, x, y, team, size) {
    impact.bursts.push({ x, y, team, size, age: 0 });
  }

  function updateImpact(impact, dt) {
    impact.shake = impact.shake < 0.3 ? 0 : impact.shake * Math.exp(-dt * 6);
    for (const burst of impact.bursts) burst.age += dt;
    impact.bursts = impact.bursts.filter((burst) => burst.age < LIFE);
  }

  /** Where the playfield is thrown to this frame, in screen pixels. */
  function shakeOffset(impact, time) {
    return [Math.sin(time * 83) * impact.shake, Math.cos(time * 67) * impact.shake * 0.7];
  }

  function drawBurst(ctx, x, y, burst) {
    const age = burst.age / LIFE;
    const { color, light } = TEAMS[burst.team];
    const reach = (30 + age * 95) * burst.size;
    ctx.globalAlpha = 1 - age;
    // Spokes: long and short stitches flung outwards.
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + 0.2;
      const outer = reach * (i % 2 ? 1.75 : 1.45);
      for (const [width, paint] of [[7, '#1b2233'], [3.5, i % 2 ? '#ffffff' : light]]) {
        ctx.strokeStyle = paint;
        ctx.lineWidth = width * (1 - age * 0.5);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * reach * 1.15, y + Math.sin(angle) * reach * 1.15);
        ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
        ctx.stroke();
      }
    }
    ctx.setLineDash([11, 9]);
    for (const [radius, width] of [[reach * 2.05, 3.5], [reach * 2.55, 2]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawImpact(ctx, view, impact) {
    const { screenX, screenY } = YS.camera;
    ctx.save();
    for (const burst of impact.bursts) drawBurst(ctx, screenX(view, burst.x), screenY(view, burst.y), burst);
    ctx.restore();
  }

  YS.impact = Object.freeze({ createImpact, jolt, strike, updateImpact, shakeOffset, drawImpact });
})((globalThis.YS = globalThis.YS || {}));
