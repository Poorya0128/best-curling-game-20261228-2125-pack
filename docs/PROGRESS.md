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

Compression plan: main.ts writes a compact copy of game/ (comments and unneeded whitespace
removed, lines kept) into the output; the repository keeps readable sources. Check that the
dossier text holds every file whole and is at most 163,840 bytes, and that renders are identical.
