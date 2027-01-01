# best-curling-game-20261228-2125-pack

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Poorya0128/best-curling-game-20261228-2125-pack/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Poorya0128/best-curling-game-20261228-2125-pack/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Yarnspiel** is curling at a hand-stitched winter fair, where your stones hold hands: team
mates that come to rest close together are tied by yarn. Draw weight bounces off a strand like
off a bowstring, heavy weight snaps it, and a tied stone swings on its tether instead of flying.
Full matches against three computer skips or two players on one machine, all art and sound
made in code.

![A Cherry stone draws a Marigold strand back like a bowstring](screenshots/1-bowstring.jpg)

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
| Fast-forward / mute / help / menu | `F` / `M` / `H` / `Esc` |

Matches have 2, 4, 6 or 8 ends with 6 or 8 stones a side, alternating throws, hammer passing and
blank ends, the five-throw free guard zone, hog line and out-of-play removal, measured scoring
and an extra end on a tie. "Learn the yarn" on the title screen teaches the twist in four throws.

### The yarn

- After the stones stop, two stones of one team within 1.75 m are tied (two ties per stone,
  never through another stone or across a strand).
- A stone running into yarn bends it. Gentle weight springs back; heavy weight snaps it.
- A struck tied stone swings on its tether; a hard enough hit breaks the tie.
- A snapped pair stays apart for the rest of the end. Scoring is ordinary curling.

## Layout

| Path | What lives there |
|---|---|
| `game/src/yarn/` | the twist: bowstring and tether physics, who gets tied |
| `game/src/physics/`, `rules/` | sliding, curl, sweeping, collisions; scoring, free guards, match flow |
| `game/src/ai/` | the computer skips, which try shots with the real physics |
| `game/src/render/`, `ui/` | felt fair, ice, stones, yarn, curlers; scoreboard and controls |
| `game/src/audio/`, `input/`, `app/` | synthesised sound, mouse and keys, turn flow and lessons |
| `tests/` | headless physics, yarn, rules and skip tests |
| `tools/` | stages and captures the screenshots with the game's own code |

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
