// The three computer skips. Error figures are one standard deviation: metres of
// broom position and metres of stopping distance.
(function (YS) {
  'use strict';

  const SKIPS = Object.freeze([
    Object.freeze({
      id: 'tuft',
      name: 'Tuft',
      blurb: 'Keen beginner. Draws and hopes.',
      yarnLove: 1,
      // How much better a cut must look before the scissors come out (0: never).
      cutMargin: 0,
      lineError: 0.22,
      weightError: 1.1,
      considers: 14,
      pickFrom: 4,
      robustness: 0,
      lookahead: 0,
      sweeps: 0.45,
    }),
    Object.freeze({
      id: 'bobbin',
      name: 'Bobbin',
      blurb: 'Club regular. Loves a good knot.',
      yarnLove: 2.2,
      cutMargin: 7,
      lineError: 0.09,
      weightError: 0.5,
      considers: 60,
      pickFrom: 2,
      robustness: 0,
      lookahead: 0,
      sweeps: 0.85,
    }),
    Object.freeze({
      id: 'purl',
      name: 'Dame Purl',
      blurb: 'Champion. Builds walls and cuts yours.',
      yarnLove: 1.2,
      cutMargin: 5,
      lineError: 0.025,
      weightError: 0.16,
      considers: 200,
      pickFrom: 1,
      robustness: 6,
      lookahead: 5,
      sweeps: 1,
    }),
  ]);

  const skipById = (id) => SKIPS.find((skip) => skip.id === id) || SKIPS[1];

  YS.skips = Object.freeze({ SKIPS, skipById });
})((globalThis.YS = globalThis.YS || {}));
