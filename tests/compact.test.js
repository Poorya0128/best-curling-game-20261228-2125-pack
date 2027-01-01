'use strict';

// main.ts hands in a compact copy of game/ (tools/compact.ts). These tests build
// it the way the grader does and check that the copy fits the judge's text whole
// and plays exactly like the readable scripts.

const test = require('node:test');
const assert = require('node:assert/strict');
const { Buffer } = require('node:buffer');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync, statSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const REPOSITORY = path.join(__dirname, '..');
const TEXT_CAP = 160 * 1024;

function handIn() {
  const out = mkdtempSync(path.join(os.tmpdir(), 'yarnspiel-'));
  const run = spawnSync(process.execPath, [path.join(REPOSITORY, 'main.ts')], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    encoding: 'utf8',
  });
  return { out, run };
}

const built = handIn();
test.after(() => rmSync(built.out, { recursive: true, force: true }));

const scriptsOf = (root) => [...readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map((found) => found[1]);
const READABLE = path.join(REPOSITORY, 'game');
const COMPACT = path.join(built.out, 'game');

/** A fresh global holding the game's scripts that match `pick`, run in page order. */
function load(root, pick) {
  const context = vm.createContext({});
  for (const script of scriptsOf(root).filter(pick)) {
    vm.runInContext(readFileSync(path.join(root, script), 'utf8'), context, { filename: script });
  }
  return context;
}

test('main.ts compacts every script and the judge sees each one whole', () => {
  assert.equal(built.run.status, 0, built.run.stderr);
  assert.equal(built.run.stderr, '', 'a script was handed in readable');
  const dossier = JSON.parse(readFileSync(path.join(built.out, 'dossier.json'), 'utf8'));
  assert.ok(!dossier.text.includes('[Cut at'), 'the dossier text was cut');
  assert.ok(Buffer.byteLength(dossier.text) <= TEXT_CAP, `${Buffer.byteLength(dossier.text)} bytes of text`);
  for (const script of scriptsOf(READABLE)) {
    assert.ok(statSync(path.join(COMPACT, script)).size < statSync(path.join(READABLE, script)).size, script);
  }
});

test('two hand-ins write the same bytes', () => {
  const again = handIn();
  try {
    assert.equal(again.run.status, 0, again.run.stderr);
    assert.ok(readFileSync(path.join(again.out, 'dossier.json')).equals(readFileSync(path.join(built.out, 'dossier.json'))));
  } finally {
    rmSync(again.out, { recursive: true, force: true });
  }
});

test('the compact scripts build the same YS namespace', () => {
  // Everything but the boot script, which needs a page.
  const describe = `JSON.stringify(Object.keys(YS).sort().map((name) => {
    const value = YS[name];
    if (typeof value !== 'object' || value === null) return [name, typeof value];
    return [name, Object.keys(value).sort().map((key) => [key, typeof value[key], typeof value[key] === 'function' ? value[key].length : JSON.stringify(value[key])])];
  }))`;
  const notBoot = (script) => script !== 'src/app/main.js';
  assert.equal(vm.runInContext(describe, load(COMPACT, notBoot)), vm.runInContext(describe, load(READABLE, notBoot)));
});

test('the compact scripts play the same ends as the readable ones', () => {
  // Seeded computer ends, scissors and all; every stone, strand and event must match.
  const play = `
    const { match: rules, planner, skips, world, random, scoring } = require(${JSON.stringify(path.join(__dirname, 'load.js'))}).loadGame();
    const ends = [];
    for (const [first, second, seed, stones] of [['tuft', 'purl', 1, 6], ['purl', 'bobbin', 21, 8]]) {
      const rnd = random.createRandom(seed);
      const match = rules.createMatch({ stonesPerTeam: stones, firstHammer: seed % 2 });
      const crew = [skips.skipById(first), skips.skipById(second)];
      const events = [];
      while (!rules.isEndOver(match)) {
        const skip = crew[rules.teamToThrow(match)];
        const plan = planner.chooseShot(match, skip, rnd);
        planner.applyCut(match, plan);
        const delivery = rules.startThrow(match, plan.shot);
        const happened = world.runToRest(delivery.world, planner.skipBrush(delivery.id, plan.intent, skip));
        events.push(happened.map((event) => event.type).join(' '));
        rules.completeThrow(match, delivery, happened);
      }
      ends.push({ world: match.world, stats: match.stats, score: scoring.scoreEnd(match.world.stones), events });
    }
    process.stdout.write(JSON.stringify(ends));`;
  const playIn = (root) => {
    const run = spawnSync(process.execPath, ['-e', play], { env: { ...process.env, YARNSPIEL_GAME: root }, encoding: 'utf8', maxBuffer: 1 << 26 });
    assert.equal(run.status, 0, run.stderr);
    return run.stdout;
  };
  const readable = playIn(READABLE);
  assert.ok(readable.length > 1000);
  assert.equal(playIn(COMPACT), readable);
});
