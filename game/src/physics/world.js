// The sheet in motion: a fixed-step simulation of stones and yarn. The live game,
// the computer skip and the tests all run this same code.
(function (YS) {
  'use strict';

  const { SHEET, STONE, DT, ICE, YARN } = YS.config;
  const { cloneStone, glide, speedOf } = YS.stones;
  const { collideStones } = YS.collisions;
  const { cloneYarn, stepYarns } = YS.yarnPhysics;

  function createWorld(stones, yarns, snapped) {
    return {
      stones: (stones || []).map(cloneStone),
      yarns: (yarns || []).map(cloneYarn),
      snapped: Object.assign({}, snapped),
      time: 0,
    };
  }

  function cloneWorld(world) {
    const copy = createWorld(world.stones, world.yarns, world.snapped);
    copy.time = world.time;
    return copy;
  }

  /** Why a stone has left play at its current position, or null. */
  function exitReason(stone) {
    if (Math.abs(stone.y) + STONE.radius >= SHEET.halfWidth) return 'side';
    if (stone.x - STONE.radius > SHEET.backX) return 'back';
    return null;
  }

  function removeStone(stone, reason, events) {
    stone.inPlay = false;
    events.push({ type: 'out', reason, id: stone.id, team: stone.team, x: stone.x, y: stone.y });
    stone.vx = 0;
    stone.vy = 0;
    stone.sweep = 0;
  }

  /** Advances the world by one fixed step and appends what happened to events. */
  function step(world, events) {
    const dt = DT;
    const live = [];
    const byId = new Map();
    for (const stone of world.stones) {
      byId.set(stone.id, stone);
      if (!stone.inPlay) continue;
      live.push(stone);
      glide(stone, dt);
    }
    if (world.yarns.length) stepYarns(world, byId, dt, events);
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        const speed = collideStones(a, b);
        if (speed > 0.02) {
          events.push({ type: 'hit', speed, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, a: a.id, b: b.id });
        }
      }
    }
    for (const stone of live) {
      const reason = exitReason(stone);
      if (reason) removeStone(stone, reason, events);
    }
    world.time += dt;
  }

  /** True when no stone is moving and no stretched yarn is about to move one. */
  function isAtRest(world) {
    for (const stone of world.stones) {
      if (stone.inPlay && speedOf(stone) > 0.004) return false;
    }
    for (const yarn of world.yarns) {
      for (const id of Object.keys(yarn.contacts)) {
        if (yarn.contacts[id].depth * YARN.bowStiffness > ICE.friction * 1.2) return false;
      }
    }
    return true;
  }

  /**
   * Runs the world until it is still. `brush`, when given, is asked before each
   * step and may set sweep on any stone.
   */
  function runToRest(world, brush, maxSeconds = 45) {
    const events = [];
    const limit = Math.ceil(maxSeconds / DT);
    for (let i = 0; i < limit; i++) {
      if (brush) brush(world);
      step(world, events);
      if (i % 6 === 0 && isAtRest(world)) break;
    }
    for (const stone of world.stones) {
      stone.vx = 0;
      stone.vy = 0;
      stone.spin = 0;
      stone.sweep = 0;
    }
    return events;
  }

  YS.world = Object.freeze({ createWorld, cloneWorld, step, isAtRest, runToRest, exitReason, removeStone });
})((globalThis.YS = globalThis.YS || {}));
