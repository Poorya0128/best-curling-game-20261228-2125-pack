'use strict';

// The HUD on every shape of window: the scoreboard hangs between the title
// patch and the round buttons and above the upper rail, each thing on a team's
// bar has room of its own, and the bottom edge keeps its pieces apart and below
// the lower rail. On the ice, the computer's call keeps its words clear of any
// shout still rising, and the slate of distances keeps off the stones.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { gameRoot, loadGame } = require('./load.js');

const YS = loadGame();
const SCRIPTS = ['render/felt.js', 'render/stitchFont.js', 'render/camera.js', 'render/sheetLayer.js', 'render/aimLayer.js', 'ui/widgets.js', 'ui/banners.js', 'ui/scoreboard.js', 'ui/controlsPanel.js', 'ui/scoringReveal.js'];
for (const script of SCRIPTS) require(path.join(gameRoot(), 'src', script));
const { aimLayer, banners, camera, config, controlsPanel, match: rules, scoreboard, scoring, scoringReveal, sheetLayer, stitchFont, stones: stoneKit } = YS;
const { BOARD } = scoreboard;

/** Windows in CSS pixels: laptops, 16:10, 16:9, ultrawide, square and portrait. */
const WINDOWS = [[1024, 700], [1280, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080], [3440, 1440], [1024, 1024], [800, 1280]];

/** The least room between two neighbours, or between a board's contents and its sewn edge. */
const GAP = 3;
/** The running stitch round a panel reaches this far in from its edge. */
const SEAM = 4;
/** From scene.js: the title patch ends 248 px from the left, the first round button starts 145 px from the right. */
const TITLE_RIGHT = 248;
const BUTTONS_FROM_RIGHT = 145;

function viewFor([width, height]) {
  const view = camera.createView();
  camera.resizeView(view, width, height, 1);
  return view;
}

/** A match of `ends` ends with `played` of them on the board; past `ends` they are extra ends. */
function matchWith(ends, played) {
  const match = rules.createMatch({ ends, stonesPerTeam: 8 });
  for (let i = 0; i < played; i++) for (const line of match.lines) line.push(0);
  return match;
}

const upperRail = (view) => camera.screenY(view, -config.SHEET.halfWidth) - sheetLayer.RAIL;
const lowerRail = (view) => camera.screenY(view, config.SHEET.halfWidth) + sheetLayer.RAIL;

test('the scoreboard hangs between the title patch and the buttons, above the upper rail', () => {
  for (const size of WINDOWS) {
    const view = viewFor(size);
    for (const ends of config.RULES.endOptions) {
      for (let played = 0; played <= ends + 3; played++) {
        const board = scoreboard.boardLayout(view, matchWith(ends, played));
        const where = `${size.join('x')}, ${played} of ${ends} ends`;
        assert.ok(board.x >= TITLE_RIGHT + GAP, `clear of the title patch at ${where}`);
        assert.ok(board.x + board.width <= view.width - BUTTONS_FROM_RIGHT - GAP, `clear of the buttons at ${where}`);
        assert.ok(board.y >= GAP, `inside the top edge at ${where}`);
        assert.ok(board.y + board.height <= upperRail(view) - GAP, `above the rail at ${where}`);
        assert.ok(board.shown <= 9, `at most nine end columns at ${where}`);
        assert.equal(board.first + board.shown, Math.max(ends, played + 1), `the latest end shown at ${where}`);
      }
    }
  }
});

test('each thing on a team bar has room of its own, inside the board', () => {
  const longest = Math.max(...config.TEAMS.map((team) => stitchFont.widthOf(team.name, BOARD.nameCell)));
  const mostStones = Math.max(...config.RULES.stoneOptions);
  const dotsEnd = BOARD.dotsX + (mostStones - 1) * BOARD.dotStep + BOARD.dotRadius;
  assert.ok(BOARD.nameX + longest + GAP <= BOARD.dotsX - BOARD.dotRadius, 'the longest name clears the stones');
  assert.ok(dotsEnd + GAP <= BOARD.hammerX - BOARD.badgeRadius, 'the stones clear the hammer');
  assert.ok(BOARD.hammerX + BOARD.badgeRadius + GAP <= BOARD.scissorsX - BOARD.badgeRadius, 'the hammer clears the scissors');
  assert.ok(BOARD.scissorsX + BOARD.badgeRadius + GAP <= BOARD.barWidth, 'the scissors stay on the bar');
  assert.ok(BOARD.barWidth + GAP <= BOARD.nameWidth, 'the bar stops short of the first end column');
  assert.ok(BOARD.barStep >= BOARD.barHeight + GAP, 'the bars do not touch');
  assert.ok(BOARD.barTop + BOARD.barStep + BOARD.barHeight <= BOARD.height - SEAM - GAP, 'the lower bar clears the sewn edge');
});

test('the bottom edge keeps its pieces apart and below the lower rail', () => {
  for (const size of WINDOWS) {
    const view = viewFor(size);
    const slots = controlsPanel.footerLayout(view);
    const starts = [slots.minimap, slots.handle, slots.gauge, slots.scissors, slots.card];
    const where = size.join('x');
    starts.slice(1).forEach((start, i) => assert.ok(starts[i] + slots.widths[i] + GAP <= start, `piece ${i} clears piece ${i + 1} at ${where}`));
    assert.ok(starts[0] >= GAP && starts[4] + slots.widths[4] <= view.width - GAP, `inside the sides at ${where}`);
    assert.ok(slots.y >= lowerRail(view) + GAP, `below the rail at ${where}`);
    assert.ok(slots.y + slots.height <= view.height - GAP, `inside the bottom edge at ${where}`);
  }
});

const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test('the headline ribbon hangs below the scoreboard and leaves the whole house in view', () => {
  for (const size of WINDOWS) {
    const view = viewFor(size);
    const hung = banners.createBanners();
    banners.announce(hung, 'BLANK END - MARIGOLD KEEPS HAMMER', '#3e6f9e', 2.6);
    const [ribbon] = banners.calloutBoxes(view, hung);
    const where = size.join('x');
    for (const ends of config.RULES.endOptions) {
      const board = scoreboard.boardLayout(view, matchWith(ends, ends + 3));
      assert.ok(ribbon.y >= board.y + board.height + GAP, `below the scoreboard at ${where}, ${ends} ends`);
    }
    assert.ok(ribbon.x >= GAP && ribbon.x + ribbon.width <= view.width - GAP, `inside the sides at ${where}`);
    // The sewing table's house sits in a hoop 0.05 m outside it, 0.11 m thick.
    assert.ok(ribbon.y + ribbon.height <= camera.screenY(view, -(config.SHEET.houseRadius + 0.105)) - GAP, `clear of the house and its hoop at ${where}`);
  }
});

test("the computer's call puts its words where no shout is rising and inside the rails", () => {
  const view = viewFor([1280, 800]);
  const words = (intent, top) => {
    const width = stitchFont.widthOf(YS.candidates.callOf(intent), 2.8);
    return { x: camera.screenX(view, intent.x) - width / 2, y: top, width, height: 2.8 * 7.5 };
  };
  const mark = (intent) => camera.screenY(view, intent.y);

  const open = { kind: 'draw', x: 0, y: 0 };
  assert.ok(aimLayer.callTop(view, open) < mark(open), 'above the mark on open ice');

  // A stone just tied above the button: its TIED! rises where the words would go.
  const crowded = { kind: 'peel', x: -0.4, y: 0.2 };
  const shouts = banners.createBanners();
  banners.shout(shouts, 'TIED!', -0.5, 0.05);
  const boxes = banners.calloutBoxes(view, shouts);
  const top = aimLayer.callTop(view, crowded, boxes);
  assert.ok(top > mark(crowded), 'below the mark when a shout is rising above it');
  assert.ok(boxes.every((box) => !overlaps(box, words(crowded, top))), 'clear of the shout');
  assert.equal(aimLayer.callTop(view, crowded, []), top, 'kept on the same side for the whole call');

  const high = { kind: 'guard', x: -3, y: -config.SHEET.halfWidth + 0.2 };
  assert.ok(aimLayer.callTop(view, high) >= camera.screenY(view, -config.SHEET.halfWidth), 'inside the upper rail');

  // The last stone's ribbon hangs over the back of the house.
  const ribbon = banners.createBanners();
  banners.announce(ribbon, 'LAST STONE - CHERRY DOWN 1', '#93252f', 2.6);
  const back = { kind: 'draw', x: 0, y: -1.5 };
  const hung = banners.calloutBoxes(view, ribbon);
  const under = aimLayer.callTop(view, back, hung);
  assert.equal(hung.length, 1, 'the ribbon has a box');
  assert.ok(under > mark(back), 'below the mark while the ribbon hangs over it');
  assert.ok(!overlaps(hung[0], words(back, under)), 'clear of the headline ribbon');
});

test('the slate of distances moves off guards it would have hidden, and stays between the verdict and the button', () => {
  const view = viewFor([1280, 800]);
  const counting = [[0.1, 0.05], [-0.3, 0.2], [0.35, -0.4], [-0.6, -0.5]].map(([x, y], i) => stoneKit.createStone(i + 1, 0, x, y));
  const theirs = stoneKit.createStone(9, 1, 1.2, 0.9);
  const house = [...counting, theirs];
  const guards = [[-2.9, 1.25], [-2.5, 1.1]].map(([x, y], i) => stoneKit.createStone(20 + i, 1, x, y));
  const reach = config.STONE.radius * view.scale;
  const covers = (slate, stone) =>
    overlaps(
      { x: slate.x, y: slate.y, width: 212, height: slate.height },
      { x: camera.screenX(view, stone.x) - reach, y: camera.screenY(view, stone.y) - reach, width: 2 * reach, height: 2 * reach },
    );

  const result = scoring.scoreEnd(house);
  const before = scoringReveal.tallyPlace(view, result, house);
  assert.ok(guards.some((stone) => covers(before, stone)), 'with the guards ignored, the slate would hang over one');

  const slate = scoringReveal.tallyPlace(view, scoring.scoreEnd([...house, ...guards]), [...house, ...guards]);
  assert.deepEqual([...house, ...guards].filter((stone) => covers(slate, stone)).map((stone) => stone.id), [], 'no stone under the slate');
  assert.ok(slate.y >= banners.headlineY(view) + 44, 'below the verdict');
  assert.ok(slate.y + slate.height <= view.midY + scoringReveal.BUTTON_DROP - 14, 'above the button');
  assert.ok(slate.x + 212 < camera.screenX(view, config.SHEET.teeX - config.SHEET.houseRadius), 'beside the house');
});
