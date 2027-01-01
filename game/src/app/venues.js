// Each rival plays at home, and two friends play on a sewing table: each place
// has its own hour, cloth, light, crowd and ice crest.
(function (YS) {
  'use strict';

  const VENUES = Object.freeze({
    meadow: Object.freeze({
      id: 'meadow',
      name: 'Mitten Meadow',
      hour: 'sunny morning',
      hud: '#2c5560',
      ground: '#7fae8c',
      quilt: ['#93bf8f', '#6fa489', '#c9c584', '#87b7c2', '#e0a585'],
      quiltStitch: 'rgba(40,80,70,0.45)',
      ice: ['#c2dbe2', '#e8f1ee', '#fbfaf0', '#e4eeea', '#bcd5dd'],
      iceShade: '214,168,130',
      pebble: 1,
      flakes: 0.7,
      rings: { outer: '#3f86c9', middle: '#fffaf0', inner: '#7cbf8a', button: '#fffdf4' },
      lines: 'rgba(47,84,110,0.6)',
      rail: '#c68a54',
      railTrim: '#e8758a',
      crest: 'daisy',
      snow: '#ffffff',
      light: 'rgba(255,196,110,0.16)',
      stage: { shade: '52,40,18', dim: 0.1, vignette: 0.28, glow: '255,236,190,0.16' },
      crowd: Object.freeze({
        coats: ['#ff8a5c', '#63c7b2', '#ffd45c', '#f27fa5', '#8fb8f0', '#a8d46f'],
        hats: ['#f27fa5', '#ff8a5c', '#63c7b2', '#8a74d6'],
        style: 'kids',
        size: 0.86,
      }),
    }),
    fair: Object.freeze({
      id: 'fair',
      name: 'The Bobbin Fair',
      hour: 'winter dusk',
      hud: '#102a2e',
      ground: '#183b3c',
      quilt: ['#1f4a47', '#153235', '#24503f', '#1c3f4d', '#2c3a52'],
      quiltStitch: 'rgba(246,240,226,0.20)',
      ice: ['#bcd8e4', '#dfeff4', '#f1f9fb', '#dceef4', '#b7d4e2'],
      iceShade: '120,170,200',
      pebble: 1,
      flakes: 1,
      rings: { outer: '#2f5c96', middle: '#eaf6f9', inner: '#4fa6a0', button: '#fbf6ea' },
      lines: 'rgba(27,52,92,0.62)',
      rail: '#6e4530',
      railTrim: '#b4313c',
      crest: 'star',
      snow: '#ffffff',
      light: null,
      stage: { shade: '6,20,26', dim: 0.24, vignette: 0.42, glow: '255,226,170,0.12' },
      crowd: Object.freeze({
        coats: ['#d8383f', '#f5b321', '#4fa6a0', '#6d3b67', '#3e6f9e', '#c9742f', '#f6f0e2'],
        hats: ['#f6f0e2', '#d8383f', '#2b5287', '#2f6a52', '#f5b321'],
        style: 'bobble',
        size: 1,
      }),
    }),
    moonlit: Object.freeze({
      id: 'moonlit',
      name: "Purl's Moonlit Rink",
      hour: 'midnight gala',
      hud: '#191340',
      ground: '#130f2e',
      quilt: ['#1b1743', '#241c52', '#2c1c48', '#141e46', '#100c2a'],
      quiltStitch: 'rgba(190,176,255,0.20)',
      ice: ['#52709f', '#7d9bc6', '#a9c2e0', '#7d9bc6', '#4d689d'],
      iceShade: '30,40,105',
      // Frost and snow show far more against dark ice, so there is less of it.
      pebble: 0.4,
      flakes: 0.55,
      rings: { outer: '#33256f', middle: '#c9d8f2', inner: '#1f8c93', button: '#eef2ff' },
      lines: 'rgba(12,14,60,0.7)',
      rail: '#3a2752',
      railTrim: '#d9a441',
      crest: 'crown',
      snow: '#cdd9ff',
      light: null,
      stage: { shade: '6,4,26', dim: 0.3, vignette: 0.55, glow: '170,190,255,0.14' },
      crowd: Object.freeze({
        coats: ['#4a2c6d', '#1f4f7a', '#7a2346', '#1d5c54', '#2b2b55'],
        hats: ['#15102b', '#2a1a44', '#3a2036'],
        style: 'gala',
        size: 1.04,
      }),
    }),
    sewing: Object.freeze({
      id: 'sewing',
      name: 'The Sewing Table',
      hour: 'lamplight',
      hud: '#3d2a1e',
      ground: '#7a4c2c',
      quilt: ['#b07a48', '#a06c3e', '#c08a55', '#9a6438', '#b58450'],
      quiltStitch: 'rgba(60,30,10,0.35)',
      ice: ['#cfd9dc', '#eef0ea', '#faf7ef', '#ecefe9', '#cad5d9'],
      iceShade: '190,150,110',
      pebble: 0.8,
      flakes: 0.3,
      rings: { outer: '#2e6b52', middle: '#f7f1e3', inner: '#3e6f9e', button: '#fffaf0' },
      lines: 'rgba(50,60,70,0.55)',
      rail: '#a8743f',
      railTrim: '#3e6f9e',
      crest: 'button',
      // Lint drifting in the lamplight instead of snow.
      snow: '#ffe9c2',
      light: null,
      hoop: true,
      stage: { shade: '96,58,24', dim: 0.24, vignette: 0.46, glow: '255,210,140,0.2' },
      crowd: Object.freeze({
        coats: ['#3e6f9e', '#b5476b', '#2f6b52', '#c9742f', '#6d3b67', '#e0c7a0'],
        hats: ['#6b3e26', '#2d2a2a', '#c9a06a', '#a05a2c', '#d8d2c8'],
        style: 'bun',
        size: 1,
      }),
    }),
  });

  const HOMES = Object.freeze({ tuft: 'meadow', bobbin: 'fair', purl: 'moonlit' });

  /** The sheet a match is played on: the rival's home, the sewing table for two. */
  function venueFor(app) {
    if (app.screen !== 'match' || app.tutorial) return VENUES.fair;
    return app.options.mode === 'cpu' ? VENUES[HOMES[app.options.skip]] : VENUES.sewing;
  }

  YS.venues = Object.freeze({ VENUES, HOMES, venueFor });
})((globalThis.YS = globalThis.YS || {}));
