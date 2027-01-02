'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./load.js');

const { match: rules, planner, skips, world, random, scoring } = loadGame();

/** Plays one full end between two skips and returns its score. */
function playEnd(first, second, seed) {
  const rnd = random.createRandom(seed);
  const match = rules.createMatch({ stonesPerTeam: 6, firstHammer: 1 });
  const crew = [skips.skipById(first), skips.skipById(second)];
  while (!rules.isEndOver(match)) {
    const skip = crew[rules.teamToThrow(match)];
    const plan = planner.chooseShot(match, skip, rnd);
    planner.applyCut(match, plan);
    const delivery = rules.startThrow(match, plan.shot);
    const events = world.runToRest(delivery.world, planner.skipBrush(delivery.id, plan.intent, skip));
    rules.completeThrow(match, delivery, events);
  }
  return { match, result: scoring.scoreEnd(match.world.stones) };
}

test('the champion opens by putting a stone to work', () => {
  const match = rules.createMatch();
  const plan = planner.chooseShot(match, skips.skipById('purl'), random.createRandom(3));
  const delivery = rules.startThrow(match, plan.shot);
  world.runToRest(delivery.world, planner.skipBrush(delivery.id, plan.intent, skips.skipById('purl')));
  assert.equal(delivery.world.stones[0].inPlay, true);
});

test('planning does not disturb the match it studies', () => {
  const match = rules.createMatch();
  const before = JSON.stringify(match);
  planner.chooseShot(match, skips.skipById('bobbin'), random.createRandom(5));
  assert.equal(JSON.stringify(match), before);
});

test('the same seed plays the same end', () => {
  const a = playEnd('bobbin', 'tuft', 11).match.world.stones;
  const b = playEnd('bobbin', 'tuft', 11).match.world.stones;
  assert.deepEqual(a, b);
});

test('the champion outplays the beginner over several ends', () => {
  let margin = 0;
  for (const seed of [1, 2, 3, 4]) {
    const { result } = playEnd('tuft', 'purl', seed);
    if (result.team !== null) margin += result.team === 1 ? result.points : -result.points;
  }
  assert.ok(margin > 0, `champion margin ${margin}`);
});
