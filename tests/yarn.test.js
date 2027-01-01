'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./load.js');

const { world, stones, yarnPhysics, tying, config } = loadGame();

/** A wall of Marigold yarn across the centre lane, and one Cherry stone running at it. */
function runAtWall(speed) {
  const left = stones.createStone(1, 1, -4, -0.65);
  const right = stones.createStone(2, 1, -4, 0.65);
  const shooter = stones.createStone(3, 0, -6, 0);
  shooter.handle = 0;
  shooter.vx = speed;
  const sheet = world.createWorld([left, right, shooter], [yarnPhysics.createYarn(left, right, 1)]);
  const events = world.runToRest(sheet);
  return { sheet, events, shooter: sheet.stones[2] };
}

test('draw weight bounces back off the yarn', () => {
  const { sheet, events, shooter } = runAtWall(1.4);
  assert.equal(sheet.yarns.length, 1);
  assert.ok(events.some((event) => event.type === 'twang'));
  assert.ok(shooter.x < -4, `stone ended at ${shooter.x}`);
});

test('takeout weight snaps the yarn and carries on', () => {
  const { sheet, events, shooter } = runAtWall(2.8);
  assert.equal(sheet.yarns.length, 0);
  assert.ok(events.some((event) => event.type === 'snap'));
  assert.ok(shooter.x > -2);
});

test('a stone left leaning on a strand makes no new twang', () => {
  const { sheet } = runAtWall(1.4);
  const leaner = stones.createStone(4, 0, -4.15, 0);
  sheet.stones.push(leaner);
  const events = world.runToRest(sheet);
  assert.equal(events.filter((event) => event.type === 'twang').length, 0);
});

test('a snapped pair stays untied for the rest of the end', () => {
  const { sheet } = runAtWall(2.8);
  assert.equal(tying.tieNeighbours(sheet).length, 0);
});

test('a struck tied stone swings on its tether instead of flying', () => {
  const build = (tied) => {
    const anchor = stones.createStone(1, 1, 0, 0.9);
    const struck = stones.createStone(2, 1, 0, -0.2);
    const shooter = stones.createStone(3, 0, -0.8, -0.2);
    shooter.handle = 0;
    shooter.vx = 1.3;
    const yarns = tied ? [yarnPhysics.createYarn(anchor, struck, 1)] : [];
    const sheet = world.createWorld([anchor, struck, shooter], yarns);
    world.runToRest(sheet);
    return sheet.stones[1];
  };
  const free = build(false);
  const tethered = build(true);
  assert.ok(Math.hypot(tethered.x, tethered.y - 0.9) < Math.hypot(free.x, free.y - 0.9));
});

test('team mates close together are tied, twice each at most', () => {
  const cluster = [0, 1, 2, 3].map((i) => stones.createStone(i + 1, 0, (i % 2) * 0.5, Math.floor(i / 2) * 0.5));
  const sheet = world.createWorld(cluster);
  tying.tieNeighbours(sheet);
  assert.ok(sheet.yarns.length >= 3);
  for (const stone of cluster) assert.ok(tying.tiesOn(sheet, stone.id) <= config.YARN.tiesPerStone);
});

test('no tie across teams, over a long gap or through another stone', () => {
  const far = [stones.createStone(1, 0, -2, -1), stones.createStone(2, 0, -2, 1.4)];
  const mixed = [stones.createStone(3, 0, 0, 0), stones.createStone(4, 1, 0.5, 0)];
  const through = [stones.createStone(5, 0, -4, -0.6), stones.createStone(6, 1, -4, 0), stones.createStone(7, 0, -4, 0.6)];
  for (const group of [far, mixed, through]) {
    assert.equal(tying.tieNeighbours(world.createWorld(group)).length, 0);
  }
});
