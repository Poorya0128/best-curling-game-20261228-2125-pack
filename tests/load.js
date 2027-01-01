// Loads the game's browser scripts into Node, in the order index.html lists them,
// skipping everything that needs a canvas or a page.
'use strict';

const { readFileSync } = require('node:fs');
const path = require('node:path');

const HEADLESS = /^src\/(core|physics|yarn|rules|ai)\//;

function loadGame() {
  const root = path.join(__dirname, '..', 'game');
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const [, source] of page.matchAll(/<script src="([^"]+)"/g)) {
    if (HEADLESS.test(source)) require(path.join(root, source));
  }
  return globalThis.YS;
}

module.exports = { loadGame };
