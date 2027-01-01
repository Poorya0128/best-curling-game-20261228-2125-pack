'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./load.js');

const { weights, solver, world, stones, config } = loadGame();

const rest = (shot, sweep = 0) => {
  const path = weights.tracePath(weights.releaseStone(1, 0, shot), sweep);
  return path[path.length - 1];
};

test('a solved draw comes to rest on the button', () => {
  for (const handle of [1, -1]) {
    const end = rest(solver.solveDraw(0, 0, handle));
    assert.ok(Math.hypot(end.x, end.y) < 0.05, `ended ${end.x.toFixed(2)}, ${end.y.toFixed(2)}`);
  }
});

test('the two handles curl in mirror image', () => {
  const speed = weights.speedForStop(0);
  const right = rest({ aimX: 0, aimY: 0, speed, handle: 1 });
  const left = rest({ aimX: 0, aimY: 0, speed, handle: -1 });
  assert.ok(right.y > 0.8, 'a draw curls about a metre');
  assert.ok(Math.abs(right.y + left.y) < 1e-6);
});

test('sweeping carries a stone further and holds it straighter', () => {
  const shot = { aimX: 0, aimY: 0, speed: weights.speedForStop(-1), handle: 1 };
  const plain = rest(shot);
  const swept = rest(shot, 1);
  assert.ok(swept.x - plain.x > 2.5 && swept.x - plain.x < 6, `${swept.x - plain.x} m further`);
  assert.ok(swept.y < plain.y);
});

test('a takeout curls less than a draw', () => {
  const draw = rest({ aimX: 0, aimY: 0, speed: weights.speedForStop(0), handle: 1 });
  const peel = weights.tracePath(weights.releaseStone(1, 0, { aimX: 0, aimY: 0, speed: weights.speedForStop(20), handle: 1 }));
  assert.ok(Math.abs(solver.crossingAt(peel, 0)) < draw.y / 2);
});

test('a head-on hit passes almost all the speed to the struck stone', () => {
  const shooter = stones.createStone(1, 0, -1, 0);
  const target = stones.createStone(2, 1, 0, 0);
  shooter.handle = 0;
  shooter.vx = 2;
  const sheet = world.createWorld([shooter, target]);
  const events = [];
  while (!events.some((event) => event.type === 'hit')) world.step(sheet, events);
  const [a, b] = sheet.stones;
  assert.ok(b.vx > a.vx * 10);
  assert.ok(Math.abs(a.vx + b.vx - events.find((event) => event.type === 'hit').speed) < 0.05);
});

test('stones leave play over the side and back lines', () => {
  const wide = stones.createStone(1, 0, 0, config.SHEET.halfWidth - 0.3);
  wide.vy = 2;
  const long = stones.createStone(2, 1, 1.5, 0);
  long.vx = 2;
  const sheet = world.createWorld([wide, long]);
  const events = world.runToRest(sheet);
  assert.deepEqual(events.filter((event) => event.type === 'out').map((event) => event.reason).sort(), ['back', 'side']);
  assert.ok(sheet.stones.every((stone) => !stone.inPlay));
});

test('the weight gauge round-trips and names its zones', () => {
  for (const gauge of [0.05, 0.3, 0.55, 0.75, 0.95]) {
    assert.ok(Math.abs(weights.gaugeForStop(weights.stopForGauge(gauge)) - gauge) < 1e-9);
  }
  assert.equal(weights.zoneName(0.1), 'Guard');
  assert.equal(weights.zoneName(0.5), 'Draw');
  assert.equal(weights.zoneName(0.95), 'Peel');
  assert.equal(weights.restName(weights.gaugeForStop(0)), 'the button');
  assert.equal(weights.restName(weights.gaugeForStop(-3)), 'guard');
});
