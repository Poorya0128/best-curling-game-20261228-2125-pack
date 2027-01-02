// Hands Yarnspiel in: copies the static game and its screenshots into the output
// folder, compacts the copied scripts (tools/compact.ts), then writes the dossier
// with make.fun's vendored library. The repository keeps the readable scripts.
//
// Outside the grader:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';
import { compactScript } from './tools/compact.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's published limits for this bounty. */
const caps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(repository, folder), join(output, folder), { recursive: true });
}

// The page loads its scripts in this order; the first one makes the YS namespace.
const page = readFileSync(join(repository, 'game', 'index.html'), 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"><\/script>/g)].map((found) => found[1]!);
scripts.forEach((path, index) => {
  const file = join(output, 'game', path);
  try {
    writeFileSync(file, compactScript(readFileSync(file, 'utf8'), path, { namespaceReady: index > 0 }));
  } catch (error) {
    // The readable script is always a correct hand-in, only a longer one.
    process.stderr.write(`compact: kept ${path} readable: ${(error as Error).message}\n`);
  }
});

writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
