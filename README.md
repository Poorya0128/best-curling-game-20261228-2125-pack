# best-curling-game-20261228-2125-pack

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Poorya0128/best-curling-game-20261228-2125-pack/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Poorya0128/best-curling-game-20261228-2125-pack/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Yarnspiel** is curling at a hand-stitched winter fair, where your stones hold hands: team
mates that come to rest close together are tied by yarn. Draw weight bounces off a strand like
off a bowstring, heavy weight snaps it, and a tied stone swings on its tether instead of flying.
Each side also has one pair of scissors per match. Climb a three-rung tournament ladder, each
rival on their own ice, or play two players on one machine. All art and sound is made in code.

![A Cherry stone draws a Marigold strand back like a bowstring](screenshots/1-twang.jpg)

## Run it

```sh
# Open the game straight from disk in desktop Chrome (no server, no network):
open game/index.html        # Linux: xdg-open game/index.html · Windows: start game/index.html

# Run the tests (Node 22):
node --test tests/*.test.js

# Build the entry's output folder as the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

| Do | With |
|---|---|
| Place the skip's broom | move the mouse (or arrow keys) |
| Set the weight | wheel, `W` / `S`, or drag the gauge; the gauge names where the stone would rest |
| Choose the handle | `Q` / `E` or right click |
| Throw | click the ice, or `Enter` |
| Sweep | hold the button and scrub, or hold `Space` |
| Scissors, once a match | `C` or the SNIP button, then click a strand (right click cancels) |
| Fast-forward / mute / help / menu | `F` / `M` / `H` / `Esc` |

Matches have 2, 4, 6 or 8 ends with 6 or 8 stones a side, alternating throws, hammer passing and
blank ends, the five-throw free guard zone, hog line and out-of-play removal, measured scoring
and an extra end on a tie. "Learn the yarn" on the title screen teaches the twist in four throws.

### The ladder

| Rung | Rival | Venue |
|---|---|---|
| Opening round | Tuft, a keen beginner | Mitten Meadow, a sunny morning |
| Semi-final | Bobbin, the club regular | The Bobbin Fair, winter dusk |
| Grand final | Dame Purl, the champion | Purl's Moonlit Rink, a midnight gala |

A win opens the next rung; progress is kept in the browser's local storage.

### The yarn

- After the stones stop, two stones of one team within 1.75 m are tied (two ties per stone,
  never through another stone or across a strand).
- A stone running into yarn bends it. Gentle weight springs back; heavy weight snaps it.
- A struck tied stone swings on its tether; a hard enough hit breaks the tie.
- A snapped or snipped pair stays apart for the rest of the end. Scoring is ordinary curling.
- Before any throw, a team that still has its scissors may cut one strand.

## Layout

| Path | What lives there |
|---|---|
| `game/src/yarn/` | the twist: bowstring and tether physics, who gets tied, the scissors |
| `game/src/physics/`, `rules/` | sliding, curl, sweeping, collisions; scoring, free guards, match flow |
| `game/src/ai/` | the computer skips, which try shots with the real physics |
| `game/src/render/`, `ui/` | three venues, ice, stones, yarn, curlers; scoreboard, controls, ladder board |
| `game/src/audio/`, `input/`, `app/` | synthesised sound, mouse and keys, turn flow and lessons |
| `tests/` | headless physics, yarn, scissors, rules, ladder and skip tests |
| `tools/` | stages and captures the screenshots with the game's own code |

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
