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
