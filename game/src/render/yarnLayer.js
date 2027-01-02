// Two-ply yarn strung between stones: twist, shadow, the V of a bowstring, the
// loops round each stone and the loose ends left by a snap.
(function (YS) {
  'use strict';

  const { STONE, TEAMS } = YS.config;

  /** Strand path in screen pixels, bent round any stone pressing into it. */
  function strandPoints(view, yarn, byId) {
    const { screenX, screenY } = YS.camera;
    const a = byId.get(yarn.a);
    const b = byId.get(yarn.b);
    const points = [[a.x, a.y]];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    Object.keys(yarn.contacts)
      .map((id) => ({ contact: yarn.contacts[id], stone: byId.get(Number(id)) }))
      .filter((entry) => entry.stone)
      .sort((p, q) => p.contact.t - q.contact.t)
      .forEach(({ contact, stone }) => {
        const reach = STONE.radius * 1.08 * contact.side;
        points.push([stone.x + ((b.y - a.y) / length) * reach, stone.y - ((b.x - a.x) / length) * reach]);
      });
    points.push([b.x, b.y]);
    return points.map(([x, y]) => [screenX(view, x), screenY(view, y)]);
  }

  /** Resamples a polyline every `step` pixels, adding a decaying twang wobble. */
  function resample(points, step, wobble, phase) {
    const out = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    let walked = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      const nx = -(by - ay) / length;
      const ny = (bx - ax) / length;
      for (let d = 0; d < length; d += step) {
        const along = (walked + d) / (total || 1);
        const swing = wobble * Math.sin(Math.PI * along) * Math.sin(along * 9 - phase);
        out.push([ax + ((bx - ax) * d) / length + nx * swing, ay + ((by - ay) * d) / length + ny * swing, nx, ny]);
      }
      walked += length;
    }
    const last = points[points.length - 1];
    const tail = out[out.length - 1] || [0, 0, 0, 1];
    out.push([last[0], last[1], tail[2], tail[3]]);
    return out;
  }

  function trace(ctx, points, dx = 0, dy = 0) {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
  }

  /** A steady pseudo-random number in [0, 1) for fibre `i` on side `k`, so the fuzz does not flicker. */
  const fibre = (i, k) => {
    const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  /**
   * Two-ply wool along `points` (each [x, y, nx, ny]): its shadow, a halo of loose
   * fibres, the plies twisting round each other with a lit bump between grooves,
   * and a glint along the top.
   */
  function drawStrand(ctx, points, team, width, strain) {
    const { color, dark, light } = TEAMS[team];
    const alpha = ctx.globalAlpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    trace(ctx, points, 4, 7);
    ctx.strokeStyle = 'rgba(16,44,66,0.30)';
    ctx.lineWidth = width;
    ctx.stroke();
    // Wool is never a clean line: a soft fuzz of its own colour blurs the edge.
    trace(ctx, points);
    ctx.globalAlpha = alpha * 0.3;
    ctx.strokeStyle = color;
    ctx.lineWidth = width + 8;
    ctx.stroke();
    // Loose fibres stand off both sides, longer as the strand nears its limit.
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y, nx, ny] = points[i];
      for (const side of [-1, 1]) {
        const reach = width * 0.5 + 1.5 + fibre(i, side) * (3 + strain * 4);
        const lean = (fibre(i, side + 5) - 0.5) * 6;
        ctx.moveTo(x + nx * side * width * 0.3, y + ny * side * width * 0.3);
        ctx.lineTo(x + nx * side * reach + ny * lean, y + ny * side * reach - nx * lean);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = alpha;
    trace(ctx, points);
    ctx.strokeStyle = dark;
    ctx.lineWidth = width + 2.5;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    // The plies: a dark groove where one ply passes behind the other, and the
    // near ply swelling into the light between grooves.
    const slant = (inset, path) => {
      for (let i = 1; i < points.length - 1; i++) {
        const [x, y, nx, ny] = points[i];
        const sx = x + ny * inset;
        const sy = y - nx * inset;
        path.moveTo(sx + nx * width * 0.42 - ny * width * 0.34, sy + ny * width * 0.42 + nx * width * 0.34);
        path.lineTo(sx - nx * width * 0.42 + ny * width * 0.34, sy - ny * width * 0.42 - nx * width * 0.34);
      }
      return path;
    };
    ctx.strokeStyle = dark;
    ctx.lineWidth = Math.max(1, width * 0.2);
    ctx.stroke(slant(0, new Path2D()));
    ctx.strokeStyle = light;
    ctx.lineWidth = width * 0.3;
    ctx.stroke(slant(-3.2, new Path2D()));
    // A glint along the upper edge rounds the strand.
    trace(ctx, points, 0, -width * 0.22);
    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, width * 0.16);
    ctx.stroke();
    ctx.globalAlpha = alpha;
  }

  /** The loop of yarn round a tied stone: a short strand closed on itself. */
  function drawLoop(ctx, x, y, radius, team) {
    const points = [];
    for (let i = 0; i <= 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, Math.cos(angle), Math.sin(angle)]);
    }
    drawStrand(ctx, points, team, 4.6, 0);
  }

  /**
   * What a drawn-back strand leaves to the eye: the line it came from, ghosts of
   * itself on the way, and speed lines where it is about to fling the stone.
   */
  function drawStretch(ctx, view, yarn, byId) {
    const deepest = Math.max(0, ...Object.values(yarn.contacts).map((contact) => contact.depth));
    if (deepest < 0.12) return;
    const bent = strandPoints(view, yarn, byId);
    const from = bent[0];
    const to = bent[bent.length - 1];
    const { color, light } = TEAMS[yarn.team];
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([4, 10]);
    ctx.strokeStyle = 'rgba(27,34,51,0.55)';
    ctx.lineWidth = 4;
    trace(ctx, [from, to]);
    ctx.stroke();
    ctx.setLineDash([]);
    const alpha = ctx.globalAlpha;
    for (const [part, opacity] of [[0.38, 0.22], [0.68, 0.38]]) {
      const ghost = bent.map(([x, y], index) => {
        if (index === 0 || index === bent.length - 1) return [x, y];
        const t = ((x - from[0]) * (to[0] - from[0]) + (y - from[1]) * (to[1] - from[1])) /
          ((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2 || 1);
        const fx = from[0] + (to[0] - from[0]) * t;
        const fy = from[1] + (to[1] - from[1]) * t;
        return [fx + (x - fx) * part, fy + (y - fy) * part];
      });
      ctx.globalAlpha = alpha * opacity;
      ctx.strokeStyle = light;
      ctx.lineWidth = 7;
      trace(ctx, ghost);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    // Lines on the far side of the bend, longer the harder it is drawn.
    for (const [x, y] of bent.slice(1, -1)) {
      const midX = (from[0] + to[0]) / 2;
      const midY = (from[1] + to[1]) / 2;
      const length = Math.hypot(x - midX, y - midY) || 1;
      const ux = (x - midX) / length;
      const uy = (y - midY) / length;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      for (const side of [-2, -1, 0, 1, 2]) {
        const sx = x + ux * 12 - uy * side * 11;
        const sy = y + uy * 12 + ux * side * 11;
        const reach = (26 - Math.abs(side) * 6) * (0.6 + deepest);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + ux * reach, sy + uy * reach);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * `twangs` maps a yarn's stone pair to seconds left of wobble; `alpha` lets
   * the yarn fall back while the end is being measured.
   */
  function drawYarns(ctx, view, world, time, twangs, alpha = 1) {
    const byId = new Map(world.stones.map((stone) => [stone.id, stone]));
    const radius = STONE.radius * view.scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    const looped = new Map();
    for (const yarn of world.yarns) {
      if (!byId.get(yarn.a) || !byId.get(yarn.b)) continue;
      const ring = (twangs && twangs.get(YS.yarnPhysics.pairKey(yarn.a, yarn.b))) || 0;
      drawStretch(ctx, view, yarn, byId);
      const points = resample(strandPoints(view, yarn, byId), 7.5, ring * 15, time * 38);
      // A strand under load is drawn thinner, as if pulled taut.
      drawStrand(ctx, points, yarn.team, 9.5 - Math.min(1, yarn.strain) * 2, yarn.strain);
      looped.set(yarn.a, yarn.team);
      looped.set(yarn.b, yarn.team);
    }
    for (const [id, team] of looped) {
      const stone = byId.get(id);
      drawLoop(ctx, YS.camera.screenX(view, stone.x), YS.camera.screenY(view, stone.y), radius * 1.05, team);
    }
    ctx.restore();
  }

  /** The two curled ends a snapped strand leaves lying on the ice. */
  function drawLint(ctx, view, lint) {
    const { screenX, screenY } = YS.camera;
    ctx.save();
    for (const end of lint) {
      const points = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const curl = t * t * 0.17 * Math.sin(t * 7 + end.seed);
        points.push([
          screenX(view, end.x + end.dx * t * end.length - end.dy * curl),
          screenY(view, end.y + end.dy * t * end.length + end.dx * curl),
        ]);
      }
      drawStrand(ctx, resample(points, 7, 0, 0), end.team, 7, 0);
    }
    ctx.restore();
  }

  YS.yarnLayer = Object.freeze({ drawYarns, drawLint, drawStrand, resample });
})((globalThis.YS = globalThis.YS || {}));
