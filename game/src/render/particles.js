// Short-lived bits: frost off the brooms, ice chips, yarn fibres and felt confetti.
(function (YS) {
  'use strict';

  const { TEAMS } = YS.config;

  const LIMIT = 500;

  function createParticles() {
    return { list: [], random: YS.random.createRandom(53) };
  }

  function add(system, particle) {
    if (system.list.length >= LIMIT) system.list.shift();
    system.list.push(particle);
  }

  function burst(system, kind, x, y, count, options = {}) {
    const { random } = system;
    for (let i = 0; i < count; i++) {
      const angle = random.range(0, Math.PI * 2);
      const speed = random.range(0.1, 1) * (options.speed || 1);
      add(system, {
        kind,
        x: x + random.range(-0.05, 0.05),
        y: y + random.range(-0.05, 0.05),
        vx: Math.cos(angle) * speed + (options.vx || 0),
        vy: Math.sin(angle) * speed + (options.vy || 0),
        life: random.range(0.4, 1) * (options.life || 1),
        age: 0,
        size: random.range(1.5, 4),
        spin: random.range(-8, 8),
        color: options.colors ? random.pick(options.colors) : '#ffffff',
      });
    }
  }

  const frost = (system, x, y, effort) => burst(system, 'frost', x, y, Math.ceil(effort * 3), { speed: 0.9, life: 0.7 });
  const chips = (system, x, y, force) => burst(system, 'frost', x, y, Math.min(50, 8 + force * 14), { speed: 0.6 + force * 0.5 });
  const fibres = (system, x, y, team, count = 60) =>
    burst(system, 'fibre', x, y, count, { speed: 3, life: 1.5, colors: [TEAMS[team].color, TEAMS[team].light, '#ffffff'] });
  const confetti = (system, x, y, team) =>
    burst(system, 'confetti', x, y, 70, { speed: 2.6, life: 2.2, colors: [TEAMS[team].color, TEAMS[team].light, '#f6f0e2', '#4fa6a0'] });

  function updateParticles(system, dt) {
    for (const particle of system.list) {
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      const drag = Math.exp(-dt * 2.4);
      particle.vx *= drag;
      particle.vy *= drag;
    }
    system.list = system.list.filter((particle) => particle.age < particle.life);
  }

  function drawParticles(ctx, view, system) {
    const { screenX, screenY } = YS.camera;
    for (const particle of system.list) {
      const fade = 1 - particle.age / particle.life;
      const x = screenX(view, particle.x);
      const y = screenY(view, particle.y);
      ctx.globalAlpha = Math.min(1, fade * 1.6);
      ctx.fillStyle = particle.color;
      ctx.strokeStyle = particle.color;
      if (particle.kind === 'frost') {
        ctx.beginPath();
        ctx.arc(x, y, particle.size * (0.5 + fade * 0.7), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const angle = particle.spin * particle.age;
        const length = particle.kind === 'fibre' ? particle.size * 4 : particle.size * 2.2;
        ctx.lineWidth = particle.kind === 'fibre' ? 2 : particle.size * 1.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  YS.particles = Object.freeze({ createParticles, frost, chips, fibres, confetti, updateParticles, drawParticles });
})((globalThis.YS = globalThis.YS || {}));
