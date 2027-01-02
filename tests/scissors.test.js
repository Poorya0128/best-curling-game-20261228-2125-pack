'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./load.js');

const { match: rules, scissors, stones, world, yarnPhysics, tying, planner, skips, random } = loadGame();

/** A match where Cherry is to throw and Marigold has a wall across the lane. */
function walled() {
  const match = rules.createMatch({ firstHammer: 1 });
  const left = stones.createStone(1, 1, -2.7, -0.7);
  const right = stones.createStone(2, 1, -2.7, 0.7);
  match.world = world.createWorld([left, right], [yarnPhysics.createYarn(left, right, 1)]);
  match.throwIndex = 6;
  return match;
}

test('the scissors reach the strand under the pointer and no further', () => {
  const match = walled();
  assert.equal(scissors.strandNear(match.world, -2.6, 0.1), '1:2');
  assert.equal(scissors.strandNear(match.world, -1.5, 0), null);
});

test('a cut removes the strand, spends the pair and keeps the two apart', () => {
  const match = walled();
  const point = scissors.cut(match, '1:2');
  assert.ok(Math.abs(point.x + 2.7) < 1e-9 && point.team === 1);
  assert.equal(match.world.yarns.length, 0);
  assert.deepEqual(match.scissors, [0, 1]);
  assert.equal(match.stats.cuts, 1);
  assert.equal(tying.tieNeighbours(match.world).length, 0);
});

test('each team has one pair for the whole match', () => {
  const match = walled();
  assert.ok(scissors.cut(match, '1:2'));
  const again = walled();
  again.scissors = match.scissors;
  assert.equal(scissors.canCut(again), false);
  assert.equal(scissors.cut(again, '1:2'), null);
  assert.equal(again.world.yarns.length, 1);
});

test('cutting a copy of a match leaves the original alone', () => {
  const match = walled();
  const copy = Object.assign({}, match);
  scissors.cut(copy, '1:2');
  assert.equal(match.world.yarns.length, 1);
  assert.deepEqual(match.scissors, [1, 1]);
  assert.equal(match.stats.cuts, 0);
});

test('a skip only plans a cut it is allowed to make', () => {
  for (const seed of [1, 2, 3]) {
    const match = walled();
    match.end = match.ends;
    const plan = planner.chooseShot(match, skips.skipById('purl'), random.createRandom(seed));
    assert.equal(match.world.yarns.length, 1, 'planning cuts nothing');
    if (plan.cut) assert.ok(planner.applyCut(match, plan));
  }
  const spent = walled();
  spent.scissors = [0, 0];
  assert.equal(planner.chooseShot(spent, skips.skipById('purl'), random.createRandom(1)).cut, null);
});
