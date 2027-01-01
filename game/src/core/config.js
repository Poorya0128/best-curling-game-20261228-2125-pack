// Sheet dimensions, physical constants and team identities. Lengths are metres,
// times are seconds. The button is the origin; x grows away from the thrower and
// y grows to the thrower's right.
(function (YS) {
  'use strict';

  const SHEET = Object.freeze({
    halfWidth: 2.375,
    hogX: -6.4,
    teeX: 0,
    backX: 1.83,
    releaseX: -28.35,
    houseRadius: 1.829,
    ringEight: 1.219,
    ringFour: 0.61,
    buttonRadius: 0.16,
  });

  const STONE = Object.freeze({ radius: 0.18, restitution: 0.92 });

  // Deceleration of a sliding stone and what a fully worked brush takes off it.
  const ICE = Object.freeze({ friction: 0.3, sweepGlide: 0.14, curl: 0.088, sweepStraighten: 0.34 });

  const YARN = Object.freeze({
    tieRange: 1.75,
    tiesPerStone: 2,
    // Bowstring: a stone pressing on the middle of a strand.
    bowStiffness: 9,
    // Drag on the way back out only, so a rebound is softer than the hit.
    bowDamping: 2.4,
    bowSnapDepth: 0.6,
    // Tether: the two tied stones being pulled apart.
    tetherStiffness: 30,
    tetherDamping: 1.6,
    tetherSnapStretch: 0.27,
    tetherGrip: 0.7,
    // How much of a bowstring's pull reaches the stones it is tied to.
    anchorShare: 0.1,
    anchorGrip: 1.1,
  });

  const RULES = Object.freeze({
    freeGuardThrows: 5,
    stoneOptions: [6, 8],
    endOptions: [2, 4, 6, 8],
  });

  const TEAMS = Object.freeze([
    Object.freeze({ name: 'Cherry', color: '#d8383f', dark: '#8e1f2a', light: '#ff8a80' }),
    Object.freeze({ name: 'Marigold', color: '#f5b321', dark: '#a86f08', light: '#ffe08a' }),
  ]);

  const DT = 1 / 120;

  YS.config = Object.freeze({ SHEET, STONE, ICE, YARN, RULES, TEAMS, DT });
})((globalThis.YS = globalThis.YS || {}));
