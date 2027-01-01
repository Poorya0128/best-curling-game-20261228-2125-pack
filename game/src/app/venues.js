// Each rival plays at home: its own hour of day, cloth, crowd and ice crest.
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
      crowd: Object.freeze({
        coats: ['#4a2c6d', '#1f4f7a', '#7a2346', '#1d5c54', '#2b2b55'],
        hats: ['#15102b', '#2a1a44', '#3a2036'],
        style: 'gala',
        size: 1.04,
      }),
    }),
  });

  const HOMES = Object.freeze({ tuft: 'meadow', bobbin: 'fair', purl: 'moonlit' });

  /** The sheet a match is played on: the rival's home, or the fair for friends. */
  function venueFor(app) {
    if (app.screen === 'match' && app.options.mode === 'cpu' && !app.tutorial) {
      return VENUES[HOMES[app.options.skip]];
    }
    return VENUES.fair;
  }

  YS.venues = Object.freeze({ VENUES, HOMES, venueFor });
})((globalThis.YS = globalThis.YS || {}));
