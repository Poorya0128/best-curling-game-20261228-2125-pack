'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadGame } = require('./load.js');

const YS = loadGame();
require(path.join(__dirname, '..', 'game', 'src', 'app', 'ladder.js'));
const { ladder, skips } = YS;

test('the ladder climbs from the beginner to the champion', () => {
  assert.deepEqual(ladder.RUNGS.map((rung) => rung.skip), skips.SKIPS.map((skip) => skip.id));
});

test('only a win opens the next rung and a replayed loss costs nothing', () => {
  assert.equal(ladder.isOpen(0, 0), true);
  assert.equal(ladder.isOpen(0, 1), false);
  assert.equal(ladder.progressAfter(0, 0, 1), 0);
  assert.equal(ladder.progressAfter(0, 0, 0), 1);
  assert.equal(ladder.progressAfter(2, 0, 1), 2);
  assert.equal(ladder.progressAfter(2, 2, 0), 3);
});

test('without storage the ladder simply starts at the bottom', () => {
  assert.equal(ladder.loadProgress(), 0);
});
