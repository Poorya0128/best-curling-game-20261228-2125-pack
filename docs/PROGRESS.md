# Progress notes

Deadline: 2027-01-04 21:25 UTC. Do not submit; the owner submits.
Work happens on the `yarnspiel` branch. Its tree holds only the entry: the pack files stay on
`main`, because the transcript gate would count them as code the agent did not write.

- [x] Concept and art bible (`docs/ART_BIBLE.md`)
- [x] Physics, yarn, rules, computer skips, headless tests (`node --test tests/*.test.js`)
- [x] Felt renderer, HUD, menus, lessons, scoring reveal, summary, audio
- [x] Browser play-through with mouse and keyboard (full match with extra end, four lessons)
- [x] Visual critique rounds, drama camera, held scenes (`tools/scenes.js`)
- [x] README, LICENSE, `main.ts`, screenshots
- [x] Second pass (backup tag `backup-v1`): a venue per rival, heavier twang, scissors, ladder,
  larger HUD, four new screenshots. Owner reviews the screenshots before this is pushed.

Layout: `game/src/<core|yarn|physics|rules|ai|app|render|ui|audio|input>`, classic scripts
sharing the `YS` namespace so `index.html` opens from disk. The order of the `<script>` tags is
also the order of the dossier, whose 160 KiB cap drops the last files first.

## Third pass (critique round, then compression)

Pushed first: `yarnspiel` at 4dfdc45, tags `backup-v1` (00b9ec4) and `backup-v2` (4dfdc45).

Critique at judge size (768x480 cover, 256x160 cells) and at 192x120 thumbnails:
1. Readability: every thumbnail is the same pale slab between two dark strips of HUD boxes;
   the red turn card is the loudest thing on screen; stones are specks; two shots share a venue.
2. Graphics: flat light. The ice is evenly lit, nothing spotlights the house, venue lights
   (sun, windows, moon, braziers) do not light the sheet; no depth at the edges.
3. Gameplay: sweeping has no visible payoff (nothing shows how much further or straighter it
   went); the computer's shot call is hidden; the scissors are never taught.

Fixes planned: closer house camera, quieter HUD (icon buttons, dark turn card), team glow under
stones, lit house and dimmed ends per venue, screen vignette, a fourth venue (The Sewing Table,
two players) so each screenshot is a different place, a "no brooms" ghost line with the distance
gained, called shots for the computer, and a fifth lesson for the scissors.

Done: all of the above, plus a lighter lamp shade on the far ice at the sewing table, a ghost
that fades two seconds after the stone rests (it no longer sits under the next call), and a
FULL TIME card after the last end. Played with mouse and keyboard: a full two-player match at the
sewing table (2-3), a full computer match (4-2 against Tuft), an end against Dame Purl with the
SNIP button, lesson 5 (miss without cutting, pass after the snip). 60 fps during a slide.

Compression: `main.ts` hands in a compact copy of game/ made by `tools/compact.ts`. It removes
comments and spare whitespace (each declaration keeps its own line), drops trailing commas,
turns every footer after the first script into `})(YS);`, and gives names local to a function
short ones; top-level names, properties and keys stay. Each output is tokenized again and parsed
before use; anything the compactor does not expect keeps the readable file.

- Dossier text from the readable scripts: 258,697 bytes in full, so it is cut at 163,840 with
  24 files (93,503 bytes of source) left out.
- From the compact copy: 153,966 bytes, no cut, all 66 scripts whole.
- Checks: `tests/compact.test.js` (no fallback, no cut, same bytes twice, same YS namespace, the
  same seeded computer ends); the whole suite passes on the compact copy; nine held frames render
  byte-identical PNGs from both copies; a one-off syntax-tree comparison (espree and eslint-scope,
  not kept in the repository) finds each compact script equal to its source up to a consistent
  renaming of 3,369 local variables.
