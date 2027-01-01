// The twist's physics. A yarn joins two stones of one team. It bends like a
// bowstring when a third stone runs into it, tethers its two stones when they
// are driven apart, and snaps when either stretch goes too far.
(function (YS) {
  'use strict';

  const { STONE, YARN } = YS.config;
  const { closestOnSegment } = YS.geometry;

  function createYarn(a, b, team) {
    return { a: a.id, b: b.id, team, rest: Math.hypot(b.x - a.x, b.y - a.y), contacts: {}, strain: 0 };
  }

  function pairKey(idA, idB) {
    return idA < idB ? `${idA}:${idB}` : `${idB}:${idA}`;
  }

  function cloneYarn(yarn) {
    const contacts = {};
    for (const id of Object.keys(yarn.contacts)) contacts[id] = Object.assign({}, yarn.contacts[id]);
    return Object.assign({}, yarn, { contacts });
  }

  /** Accelerates a tied stone, unless the pull is too weak to break its grip on the ice. */
  function tug(stone, ax, ay, grip, dt) {
    if (stone.vx === 0 && stone.vy === 0 && Math.hypot(ax, ay) < grip) return;
    stone.vx += ax * dt;
    stone.vy += ay * dt;
  }

  /** Pull between the two tied stones. Returns the fraction of breaking stretch. */
  function applyTether(a, b, yarn, dt) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const stretch = length - yarn.rest;
    if (stretch <= 0 || length === 0) return 0;
    const ux = dx / length;
    const uy = dy / length;
    const separating = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
    const pull = Math.max(0, YARN.tetherStiffness * stretch + YARN.tetherDamping * separating);
    tug(a, ux * pull, uy * pull, YARN.tetherGrip, dt);
    tug(b, -ux * pull, -uy * pull, YARN.tetherGrip, dt);
    return stretch / YARN.tetherSnapStretch;
  }

  /**
   * Lets one passing stone press on the strand. Returns the fraction of the
   * breaking depth it has reached.
   */
  function applyBowstring(a, b, yarn, stone, dt, events) {
    let contact = yarn.contacts[stone.id];
    const near = closestOnSegment(a.x, a.y, b.x, b.y, stone.x, stone.y);
    if (!contact) {
      if (near.distance >= STONE.radius || near.t <= 0.04 || near.t >= 0.96) return 0;
      const cross = (b.x - a.x) * (stone.y - a.y) - (b.y - a.y) * (stone.x - a.x);
      contact = yarn.contacts[stone.id] = { side: cross >= 0 ? 1 : -1, depth: 0, t: near.t };
      stone.touchedYarn = true;
      const speed = Math.hypot(stone.vx, stone.vy);
      // A stone merely nudged against the strand makes no sound.
      if (speed > 0.15) events.push({ type: 'twang', x: near.x, y: near.y, speed, team: yarn.team, key: pairKey(yarn.a, yarn.b) });
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy) || 1;
    // The normal points back to the side the stone came from.
    const nx = (-dy / length) * contact.side;
    const ny = (dx / length) * contact.side;
    const height = (stone.x - a.x) * nx + (stone.y - a.y) * ny;
    const depth = STONE.radius - height;
    if (depth <= 0 || near.t <= 0 || near.t >= 1) {
      delete yarn.contacts[stone.id];
      return 0;
    }
    contact.depth = depth;
    contact.t = near.t;
    const inward = -(stone.vx * nx + stone.vy * ny);
    const force = Math.max(0, YARN.bowStiffness * depth + YARN.bowDamping * Math.min(0, inward));
    stone.vx += nx * force * dt;
    stone.vy += ny * force * dt;
    const share = force * YARN.anchorShare;
    tug(a, -nx * share * (1 - near.t) * 2, -ny * share * (1 - near.t) * 2, YARN.anchorGrip, dt);
    tug(b, -nx * share * near.t * 2, -ny * share * near.t * 2, YARN.anchorGrip, dt);
    return depth / YARN.bowSnapDepth;
  }

  /**
   * Applies every yarn for one time step. Snapped or orphaned yarns are removed
   * and snapped pairs remembered, so they stay broken for the rest of the end.
   */
  function stepYarns(world, byId, dt, events) {
    for (let i = world.yarns.length - 1; i >= 0; i--) {
      const yarn = world.yarns[i];
      const a = byId.get(yarn.a);
      const b = byId.get(yarn.b);
      if (!a || !b || !a.inPlay || !b.inPlay) {
        world.yarns.splice(i, 1);
        continue;
      }
      let strain = applyTether(a, b, yarn, dt);
      let breakX = (a.x + b.x) / 2;
      let breakY = (a.y + b.y) / 2;
      for (const stone of world.stones) {
        if (!stone.inPlay || stone === a || stone === b) continue;
        const bow = applyBowstring(a, b, yarn, stone, dt, events);
        if (bow > strain) {
          strain = bow;
          breakX = stone.x;
          breakY = stone.y;
        }
      }
      yarn.strain = strain;
      if (strain >= 1) {
        world.yarns.splice(i, 1);
        world.snapped[pairKey(yarn.a, yarn.b)] = true;
        events.push({
          type: 'snap',
          x: breakX,
          y: breakY,
          team: yarn.team,
          ax: a.x,
          ay: a.y,
          bx: b.x,
          by: b.y,
        });
      }
    }
  }

  YS.yarnPhysics = Object.freeze({ createYarn, cloneYarn, pairKey, stepYarns });
})((globalThis.YS = globalThis.YS || {}));
