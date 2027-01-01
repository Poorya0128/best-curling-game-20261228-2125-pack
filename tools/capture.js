// Takes the four screenshots with Playwright, one per venue: opens the game from
// disk, injects tools/scenes.js, stages each moment with the game's own code and
// saves a JPEG.
//
//   const capture = require('./tools/capture.js');
//   await capture(page, '/absolute/path/to/this/repository');
'use strict';

const SHOTS = [
  ['1-twang.jpg', 'twang'],
  ['2-night-sweep.jpg', 'night'],
  ['3-four-points.jpg', 'four'],
  ['4-last-stone.jpg', 'final'],
];

module.exports = async function capture(page, repository, quality = 80) {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [file, scene] of SHOTS) {
    await page.goto(`file://${repository}/game/index.html`);
    await page.addScriptTag({ path: `${repository}/tools/scenes.js` });
    await page.evaluate((name) => globalThis.YS.scenes.stage(globalThis.YS.app, name), scene);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${repository}/screenshots/${file}`, type: 'jpeg', quality });
  }
};
