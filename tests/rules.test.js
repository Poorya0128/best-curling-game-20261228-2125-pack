'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./load.js');

const { match: rules, scoring, world, stones, solver, boundaries } = loadGame();

const at = (id, team, x, y) => stones.createStone(id, team, x, y);

function playShot(match, shot) {
  const delivery = rules.startThrow(match, shot);
  const events = world.runToRest(delivery.world);
  return Object.assign(rules.completeThrow(match, delivery, events), { delivery, events });
}

test('a team counts every stone closer than the other team best', () => {
  const result = scoring.scoreEnd([at(1, 0, 0.2, 0), at(2, 0, 0, -0.5), at(3, 1, 0.9, 0), at(4, 0, 1.4, 0)]);
  assert.equal(result.team, 0);
  assert.equal(result.points, 2);
  assert.deepEqual(result.counting, [1, 2]);
});

test('a stone biting the outer ring counts and one just outside does not', () => {
  assert.equal(scoring.scoreEnd([at(1, 1, 1.829 + 0.16, 0)]).points, 1);
  assert.equal(scoring.scoreEnd([at(1, 1, 0, 1.829 + 0.2)]).team, null);
});

test('the team without the hammer leads and throws alternate', () => {
  const match = rules.createMatch({ firstHammer: 1, stonesPerTeam: 6 });
  assert.equal(rules.teamToThrow(match), 0);
  assert.equal(rules.stonesLeft(match, 0), 6);
  playShot(match, solver.solveDraw(0, 0, 1));
  assert.equal(rules.teamToThrow(match), 1);
  assert.equal(rules.stonesLeft(match, 0), 5);
  assert.equal(rules.stonesLeft(match, 1), 6);
});

test('scoring gives up the hammer and a blank end keeps it', () => {
  const match = rules.createMatch({ firstHammer: 1 });
  match.world = world.createWorld();
  assert.equal(rules.completeEnd(match).team, null);
  assert.equal(match.hammer, 1);
  rules.startNextEnd(match);
  match.world = world.createWorld([at(1, 1, 0, 0)]);
  rules.completeEnd(match);
  assert.equal(match.hammer, 0);
  assert.deepEqual(match.totals, [0, 1]);
});

test('a tied match goes to an extra end', () => {
  const match = rules.createMatch({ ends: 1 });
  rules.completeEnd(match);
  assert.equal(match.finished, false);
  rules.startNextEnd(match);
  match.world = world.createWorld([at(1, 0, 0, 0)]);
  rules.completeEnd(match);
  assert.equal(match.finished, true);
  assert.equal(match.winner, 0);
  assert.deepEqual(match.lines[0], [0, 1]);
});

test('a stone short of the hog line is removed unless it struck another', () => {
  const match = rules.createMatch();
  const { events } = playShot(match, { aimX: 0, aimY: 0, speed: 3.4, handle: 1 });
  assert.ok(events.some((event) => event.type === 'out' && event.reason === 'hog'));
  assert.ok(match.world.stones.every((stone) => !stone.inPlay));
  const toucher = at(9, 0, -6.4, 0);
  toucher.touched = true;
  const sheet = world.createWorld([toucher]);
  sheet.stones[0].touched = true;
  boundaries.enforceHogLine(sheet, 9, []);
  assert.equal(sheet.stones[0].inPlay, true);
});

test('an early takeout of a free guard is undone and the thrown stone removed', () => {
  const match = rules.createMatch({ firstHammer: 1 });
  playShot(match, solver.solveDraw(-3, 0, 1));
  const guard = match.world.stones[0];
  const takeout = solver.solveHit(guard.x, guard.y, 1, 4.6);
  const { violation } = playShot(match, takeout);
  assert.equal(violation, true);
  assert.equal(match.world.stones.filter((stone) => stone.inPlay).length, 1);
  assert.ok(Math.abs(match.world.stones[0].x - guard.x) < 1e-9);
  assert.equal(match.throwIndex, 2);
});

test('the same takeout is legal once the guard rule has lapsed', () => {
  const match = rules.createMatch({ firstHammer: 1 });
  playShot(match, solver.solveDraw(-3, 0, 1));
  const guard = match.world.stones[0];
  match.throwIndex = 5;
  assert.equal(playShot(match, solver.solveHit(guard.x, guard.y, 1, 4.6)).violation, false);
  assert.equal(match.world.stones[0].inPlay, false);
});

test('starting a throw leaves the match untouched until it is completed', () => {
  const match = rules.createMatch();
  playShot(match, solver.solveDraw(0, 0, 1));
  const before = JSON.stringify(match.world);
  const delivery = rules.startThrow(match, solver.solveDraw(0, 0, -1));
  world.runToRest(delivery.world);
  assert.equal(JSON.stringify(match.world), before);
});
