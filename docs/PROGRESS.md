# Progress notes

Deadline: 2027-01-04 21:25 UTC. Do not submit; the owner submits.

- [x] Concept and art bible (`docs/ART_BIBLE.md`)
- [x] Physics, yarn, rules, computer skip, headless tests (`node --test tests/*.test.js`)
- [ ] Vertical slice: rendering of one throw
- [ ] Full game: menus, tutorial, scoring reveal, summary, audio
- [ ] Browser play-through with mouse and keyboard
- [ ] Three critique rounds, screenshots, README, About

Layout: `game/src/<core|physics|yarn|rules|ai|render|ui|audio|input|app>`, classic
scripts sharing the `YS` namespace so `index.html` opens from disk.
