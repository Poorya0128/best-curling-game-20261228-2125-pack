# Yarnspiel — concept choice and art bible

*A bonspiel at a hand-stitched winter fair, where your stones hold hands.*

## Concepts considered

Each was scored 1-10 on: striking as a still image, distance from other entries,
strategic depth of the twist, and how well it can be executed here.

| Concept | World and art style | Twist | Still | Distance | Depth | Craft | Total |
|---|---|---|---|---|---|---|---|
| **Yarnspiel** | Felt applique village, running stitch | Team mates resting close are tied by yarn that bounces draws and snaps under hits | 9 | 9 | 9 | 8 | **35** |
| Meridian | Frozen town-square clock | The house turns one notch after every throw | 8 | 6 | 8 | 8 | 30 |
| Glazier's Sheet | Stained-glass cathedral floor | Coloured light pins stones of that colour | 9 | 7 | 6 | 7 | 29 |
| Gilt Screen | Japanese gold-leaf folding screen | One fan gust per end | 9 | 7 | 5 | 7 | 28 |
| Bruegel's Pond | Painted winter village | Skaters cross the sheet on a timetable | 8 | 8 | 5 | 6 | 27 |

## The twist, in rules

- After the stones stop, two stones of one team whose centres are within 1.75 m are tied
  (two ties per stone at most, never through another stone or across another yarn).
- A stone running into yarn bends it like a bowstring. Gentle weight is flung back;
  heavy weight stretches it until it snaps.
- A tied stone that is struck swings on its tether; a hard enough hit breaks the tie.
- A snapped pair cannot be tied again until the next end.
- Each team owns one pair of scissors for the match and may cut any one strand before a throw.
- Scoring, hammer, hog line and free guard zone are ordinary curling.

## Palette

| Name | Hex | Use |
|---|---|---|
| Spruce Night | `#183B3C` | ground felt around the sheet |
| Deep Loden | `#102A2E` | shadows, HUD backing |
| Snow Wool | `#F6F0E2` | snow drifts, stitches, type |
| Glacier | `#DDEDF3` | ice |
| Indigo Denim | `#2B5287` | 12-foot ring |
| Teal Flannel | `#4E9C98` | 4-foot ring |
| Cherry | `#D8383F` | team Cherry: stones, yarn, sweepers |
| Marigold | `#F5B321` | team Marigold: stones, yarn, sweepers |
| Walnut | `#6E4530` | rails, buttons, broom handles |
| Ember | `#F08A3C` | windows, bonfire |

Cool colours belong to the ice and rings; warm colours belong to the teams and the crowd,
so the two teams read at thumbnail size.

## Type

A 5x7 cross-stitch alphabet drawn in code for the title, scoreboard and call-outs. Each cross
is two threads: the under thread darker, the top thread in the letter's colour with a glint.
Small captions use the system's rounded sans.

## Materials and light

- Felt: fibre noise, cut edges, running stitch inset from the edge, soft drop shadow.
- Knit: stockinette (rows of V-shaped loops, a shaded valley between columns) at full strength
  on the team bars, the hammer and scissors badges, the ribbons and the stone caps, and at about
  half strength on every panel, so the words sewn on a panel stay clear.
- Ice: pebble grain, pale reflections of the surroundings, scratches that gather over an end.
- Rails: walnut, lashed to the ice with cross-stitched bindings.
- Stones: speckled granite, a knitted cord cap in the team colour, handle that turns with the
  rotation.
- Yarn: two-ply twist (a dark groove, a light ply) with its own shadow, a soft fuzz and loose
  fibres of its own colour that stand out further as it stretches; frays when over-stretched.
- Light: low warm sun from the upper left; shadows fall down and to the right. Each stone
  sits on a soft glow of its team colour, so it reads against any ice.

## Venues

| Venue | Rival | Light | Cloth | Crowd | Crest |
|---|---|---|---|---|---|
| Mitten Meadow | Tuft | warm morning sun | mint and butter quilt, birches, snowmen, red barn | children in earflaps and big pom-poms | daisy |
| The Bobbin Fair | Bobbin | winter dusk | spruce quilt, cottages, stalls, bunting | bobble hats | eight-point star |
| Purl's Moonlit Rink | Dame Purl | moonlight and braziers | indigo quilt, button moon, sewn stars, manor | top hats, fur collars, pennants | crown |
| The Sewing Table | two players | one warm lamp | walnut planks, spools, thimbles, pincushion, tape measure, embroidery-hoop house | a sewing circle in buns and spectacles | button |

Each venue lights its house and lets the far ice fall into its own shade (cool teal at the fair,
deep blue at the gala, warm brown under the lamp), with a vignette at the frame's corners.

## HUD

The HUD sits on the felt around the sheet and never on the ice. The scoreboard hangs between
the title patch and the round buttons, above the upper rail. Each team has one bar: button,
name, stones left, hammer and scissors, each in a column of its own, under a HAMMER header; up
to nine end columns show, always including the end being played. The bottom edge holds the
whole-sheet ribbon, the handle, the weight gauge (or the sweeping effort), the scissors and the
turn card, with even gaps; the handle stays up while a stone runs, to show its curl. Shake and
the drama zoom move only the ice. The headline ribbon hangs across the upper rail, below the
scoreboard and clear of the house. On the ice, the computer's call moves its words below the
mark when a shout or the headline ribbon is in the way, and the tape slate hangs where it hides
the fewest stones. `tests/layout.test.js` checks this on nine window shapes.

## Signature

Taut two-ply yarn strung between stones, bent into a V by the stone running into it.
