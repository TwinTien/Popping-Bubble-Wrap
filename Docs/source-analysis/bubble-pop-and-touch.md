# BubbleBee — bubble popping and touch interaction (clean-room reference)

**Source:** https://topebox-spark-website.vercel.app/g/1fnp3ce0/index.html (page title "BubbleBee").
Read on 2026-12-24 (home machine). One self-contained HTML page: one inline script (~2.55 MB,
2,118 lines after extracting the script; it carries embedded WAV/PNG data) and a WebGL2 shader
inside that script. No external JS files.

**Line references.** `sL` = line in the extracted inline script. In the saved HTML page add 151
(e.g. sL994 = page line 1145). Function names are the stable references.

**Scope.** How small and large bubbles pop, and what happens on touch. Covered: the grid, bubble
model, pop resolution, big-bubble chain, pointer state machine, touch feedback, sounds. Not
covered: level flow, HUD/missions, bee pathfinding, hive/upgrade screens, rain/wind.

**Boundary.** Behaviour and numbers only; no source code or assets copied. The reference page
must not be committed to the project. Values were read from the source; this is not a playtest.

## 1. Short version

- Everything sits on a 6 x 9 bubble grid. A **small bubble** is 1 cell (~98 x 102 px area, visible
  dome ~96 x 100 px) with 1 layer. A **big star bubble** is 2 x 2 cells (~193 x 201 px visible) with
  1 layer. A **double bubble** is 1 cell with 5 layers.
- **Small bubble:** press, then release within 190 ms -> pops at the point; keep holding -> it pops
  at 190 ms; drag more than 11 design px -> the gesture becomes a swipe and pops every bubble the
  finger crosses. Pop shows a white ring that starts 92 ms later and nearby bubbles get pushed/shaken.
- **Big star bubble:** tap or quick swipe only squashes it (a "boing") and shows a hint; releasing
  early during a hold also squashes it (without the hint). It never pops from tap/swipe. It must be
  held still on the same bubble for **820 ms**
  (counting from pointer-down). On pop it detonates itself and every still-intact bubble in the
  12-cell ring around its 2 x 2 block (web-protected cells excluded), and adjacent big stars
  cascade. Big pop has a gold dust ring, 94 dust particles, 42 sparks and a white shock ring.
- After a pop the cell keeps a flat, crinkled translucent imprint that can be pushed with the finger
  (no score, no re-pop). A sheet is "cleared" only when no layer remains on it.
- Only one pointer is tracked; browser gestures are suppressed on the playfield.

## 2. Coordinates and grid

| Name | Value | Source | Behaviour |
|---|---|---|---|
| `H` | 942 | sL72 | Logical height of one sheet / play canvas (width 600). The whole stage is 600 x 1200 with sky above, but play input maps to 600 x 942. |
| `cols`, `rows` | 6, 9 | sL78 | Cells per sheet = 54. Slot index = sheet * 54 + row * 6 + col. |
| `dx`, `dy` | 98, 102 | sL78 | Cell pitch; cell area is 98 x 102. |
| `marginX`, `marginY` | 6, 12 | sL78 | Board inset: board = 588 x 918 at (6, 12) inside the 600 x 942 sheet. Cell centre = (6 + (col + 0.5) * 98, 12 + (row + 0.5) * 102). |
| sheet y | p * 942 | sL948 | Sheet p starts at y = p * 942; scrolling snaps to sheet multiples. |
| `fillRatio` | 0.982 | sL77 | Visible dome radius = 0.982 of the cell half-size (small dome ~96.2 x 100.2 px). Big bubbles use 0.985 over a 2 x 2 quad (visible ~193 x 201 px). |
| `firstStar` | 26 | sL77 | Row 4, col 2 (0-based); the tutorial star anchor. |
| `lessonRow` | 12 | sL77 | Tutorial row (indices 12..17). |

Pointer mapping (`point`, `world`, `find`, sL1892-1900):

- `x = (clientX - canvas.left) * 600 / canvas.width`, `y = (clientY - canvas.top) * 942 / canvas.height`
  (design px, independent of browser zoom/CSS scale; canvas is 600 x 942 CSS px before scaling).
- World y = screen y + current scroll offset.
- Sheet p = round(scroll / 942).
- Column = clamp(floor((x - 6) / 98), 0, 5); row = clamp(floor((y - p * 942 - 12) / 102), 0, 8).
- Hit area is the **grid cell**, not a circle. A point in the board margins clamps to the edge cell.
  The 4 slot entries covered by a big bubble (`anchor`, `anchor + 1`, `anchor + 6`, `anchor + 7`)
  all resolve to the same bubble object, so touching anywhere in the 2 x 2 block hits the big.
- Input on the canvas is ignored while a sheet scroll animation is in progress, while a result
  screen is open, for any pointer button other than the primary button, and while another pointer
  gesture is already active.

## 3. Bubble model

Each bubble is one grid object with `type`, `layers`, `span`, a flower flag and position/seed.

| Type | Size | `layers` | Notes |
|---|---|---|---|
| `thin` | 1 x 1 | 1 | Default small bubble. |
| `double` | 1 x 1 | 5 | Layered shell: 5 layer colours, outer to inner: `#cd87ff`, `#42bcff`, `#4ef8ac`, `#ffdc39`, `#ff629b` (sL485). Each successful pop removes exactly 1 layer. |
| `big` | 2 x 2 | 1 | Golden star bubble (star glyph, honey-coloured fill). Anchor is the top-left cell; owns the 2 x 2 block. |
| `mint`, `web`, `worm`, `sleep`, `odor`, `sticky`, `water` | 1 x 1 | 1 | Special single-layer bubbles sharing the pop path (brief notes in section 7). |

`near` (sL954): same sheet, |dx| <= (spanA + spanB) * 98 / 2 and |dy| <= (spanA + spanB) * 102 / 2.
For a 1 x 1 bubble this is the 8 surrounding cells (including diagonals). For a big bubble this is
the 12 cells of the ring around its 2 x 2 block (the 4 x 4 block minus its own 4 cells), clipped by
board edges.

Big-bubble placement (sL918-950, layouts sL727-737):

- Default anchors per sheet: [26, 43] = (row 4, col 2) and (row 7, col 1), 0-based. The anchor must
  be at col <= 4 and row <= 7 because it owns the cell to the right, below and below-right.
- Level 1: 1 sheet, anchors [26, 43] -> 2 big bubbles.
- Level 2: sheet 1 anchors [26]; sheet 2 anchors [] -> 0 big.
- Level 3: sheet 1 [13, 33]; sheet 2 [26]; sheet 3 [24, 26, 28].
- Level 4+: `N = min(5, level + 2)` sheets, no custom layout, default [26, 43] on every sheet.
- Flowers may be placed under a big bubble (the flower belongs to the anchor cell).

## 4. Pop resolution (shared kernel)

`pop(c, wave = false)` (sL994-1023). `wave` is true only for chain pops triggered by a big bubble;
it only lowers the pop sound volume.

1. **Guards:** return silently if `layers` is already 0, or if any web field covers the cell
   (`atField(c, 'web')`). Web fields therefore prevent popping.
2. If the bubble is big, stop the hold sound.
3. Set the fast-render window for 550 ms; apply a ripple to the neighbours (section 6).
4. Set `c.at = now` (restarts the bubble's pop animation clock) and play the pop sound
   (`snap(type === 'big', wave)`, section 9).
5. For types other than thin/double/water/sticky, additionally set every `near` neighbour to shake
   immediately.
6. Remove one layer (`layers--`). If layers remain (only `double`): set a peel timestamp, remember
   the shell colour of the removed layer, play the per-layer chime, then show the white ring
   (delayed 92 ms, no dust particles) and return.
7. Final layer:
   - `mint`: +5 wind honey, becomes `thin`, then follows the thin path.
   - `double`: 54 rainbow glitter particles, becomes `thin`, high sparkle tone (delayed 90 ms), then
     follows the thin path.
   - Call `sheetCheck`: if no cell on the sheet still has layers (cells re-inflated by wind are
     ignored), the sheet is cleared.
   - `thin`: record squeeze time; white ring (starts 92 ms later, duration 213 ms); no other
     particles.
   - `big`: white shock ring (sL1382), gold dust ring + 94 dust particles, 42 gold sparks, then
     chain (section 5); then ripple the ring once more.
   - Special types: water schedules a splash 120 ms later; water/sticky spill liquid and stop;
     web/odor create a field; sleep launches pollen; worm spawns a caterpillar (section 7).

`sheetCheck` (sL571-577) is called for every pop, including the recursive chain pops, so a chain can
clear the sheet when it removes the last layers.

## 5. Big star bubble

### Touch

- Pointer down anywhere in the 2 x 2 block: remember the touch offset for the dent
  (offset / 60 px, clamped to +/-0.52 per axis), start the hold sound once, set mode `wait`.
  The dent does **not** follow the finger after that.
- If any web field covers the cell, the hold never starts (a press tears the web instead, section 8).
- At 190 ms still down and within threshold: mode becomes `hold` (no pop yet).
- At **820 ms from pointer-down**, still holding within 32 design px of the down point and still on
  the same big bubble: `pop(big)`; gesture mode becomes done.
- Release between 190 ms and 820 ms, or a quick tap/release before 190 ms: no pop; a "flex" squash
  impulse (boing) is played on release and the bubble springs back.
- Moving more than 32 design px, or the pointer's current cell changing while holding: the hold is
  cancelled, the hold sound stops, and the gesture becomes a swipe. The big itself is not popped.
- A press that resolves on a big (quick tap, or swipe starting on it) plays "flex" and shows the
  message `Hold the star bubble for a chain reaction` instead of popping (sL1952).
- Tutorial step 2 draws a gold progress arc around the star for 820 ms (sL689-691); only the first
  star is touchable during that step.

### Hold visual (`pressure`)

`pressure(c)` (sL1297-1306), t = time since pointer-down:

- 0..76 ms: rise to 46% (46% of the way is completed in 76 ms, as an ease into the ramp).
- 76 ms..820 ms: rise linearly from 46% to 99%.
- Value feeds: a local dent at the touch point (WebGL cap height scales by 1 - 0.89 * pressure;
  dent footprint is a Gaussian around the touch offset), a 2D fallback squash
  (translate touch offset * pressure * 15 px, scale x by 1 - 0.28p, y by 1 - 0.40p), the honey fill
  level inside the star, and the star glyph squish. The star fill level = -0.8 - 0.13 * pressure
  with two low-amplitude shimmer waves (sL279-283).
- On release without pop: pressure decays over about 360 ms: a 66 ms quarter-sine ramp to 0.6,
  then a damped cosine with frequency 19 rad/s and decay 13/s. If the pressure at release was
  > 35%, the timestamp is moved 66 ms earlier so the decay starts at that pressure instead
  (sL1993).

### Pop visuals

- **Shock ring** (2D canvas, white-cyan `#f4ffff`): radius 34 -> 92 px over 340 ms, alpha 0.9 -> 0,
  line width 8 -> 2 px (sL1382 with k = 2).
- **Gold dust wave** (no white flag): 94 dust particles plus a wavy gold ring on the 2D layer.
  Ring expands radius 15 -> 241 px over 590 ms, two gold outlines, alpha fades, soft glow.
  Dust: radial start 44..222 px, lives 0.49..1.23 s, sizes 0.65..2.3 (every 7th 3..7), gravity term
  +21u^2, alpha and size oscillate (sL1207-1261).
- **Sparks:** 42 particles, speed 60..270 px/s, life 0.4..0.85 s, gravity 320 px/s^2, colour
  `#fff6a1`, drawn as circles of radius life * 6 (sL967, called with 42).
- The shock effect itself adds no extra 8-spark burst at this strength; the 42 sparks and the chain
  are the only burst.

### Chain reaction

- After the big's layer reaches 0, every `near` cell that still has layers and is not covered by a
  web is popped immediately in the same frame, with `wave = true` (quieter pop sound).
- A chain pop of a `thin` bubble pops it completely (its own white ring and ripple).
- A chain pop of a `double` removes exactly **one** layer (peel + white ring), not all 5. Several
  adjacent big bubbles in the same cascade can therefore take several layers off one double.
- A chain pop of another big pops it and triggers its own ring chain (cascade). The popping big's
  own layers were already decremented, so recursion cannot pop it twice.
- Web-covered cells, already-empty cells and cells outside the 12-cell ring are not touched.
- The ring chain is the 12 immediately surrounding cells, not the whole sheet.

## 6. Ripple (push, shake, glint)

`rippleAround(c)` (sL970-981) runs for every successful pop; for a big it runs before and after the
chain. Targets:

- non-big: `near` (8 surrounding cells, same sheet).
- big: same-sheet cells within 2 * 98 px in x and 2 * 102 px in y, excluding itself. On the regular
  grid this is the same 12-cell ring (4 x 4 block minus the 4 cells of the big).

Only targets with layers are affected. Per target:

| | Side neighbour (delay 0) | Diagonal neighbour (delay 30 ms) |
|---|---|---|
| normal pop, shake amplitude | 0.62 | 0.42 |
| normal pop, push peak | 4.6 px | 2.1 px |
| big pop, delay | 55 ms | 85 ms |
| big pop, shake amplitude | 1.24 | 0.84 |
| big pop, push peak | 9.2 px | 4.2 px |

- Direction = unit vector from the popped bubble to the target. Side = one axis offset; diagonal =
  both axes offset.
- Shake lasts 280 ms and shows as a brief scale/height wobble (in the 2D fallback, non-uniform
  oscillation; in WebGL, normal perturbation plus a wavy height term). It is timed from the target's
  shake timestamp.
- Push offset = direction * pushAmp * exp(-3.6t) * sin(2*pi*t) * 2.1, t = elapsed / 0.38 s: starts
  at the delay, peaks about 64 ms in (t ~ 0.167) at approximately the peak value in the table, swings
  the other way, and ends at 380 ms. The WebGL film also shrinks the quad locally around the push
  vector by up to 25%, so it reads as a nudge in the push direction.
- Glint events: each affected target gets a glint-style change at pop + delay (blend 80 ms) and
  another at pop + delay + 190 ms (blend 150 ms). There are 3 glint styles (sL982-990).
- For types other than thin/double/water/sticky, every `near` neighbour is also set to shake
  immediately, in addition to the ripple schedule - this adds the jolt for special/big pops.

## 7. Small, double and special bubbles

### Small (thin, 1 layer)

- No dedicated tap feedback before pop; the bubble dents while pressed (dent ramps over 160 ms in
  the WebGL film) and pops on release or at 190 ms.
- Pop leaves: white ring (start 92 ms, 213 ms, radius 50.4 -> 102.2 px on the additive pulse layer,
  clipped to the board's rounded rect, alpha 0.8 -> 0); the dome flattens over 145 ms starting 92 ms
  after pop (alpha/flatness falls quadratically); the cell keeps a crinkled flat imprint; ripple on
  8 neighbours; pop sound; sheet-clear check.
- The squash curve (`crush`) rises with a quarter-sine over 92 ms and falls to 0 at 150 ms; in the
  WebGL film the dome radius briefly grows by up to 1.7% and dents during that window, then becomes
  flat.

### Double (5 layers)

- Each pop removes one layer: peel animation, shell colour = the layer removed; per-layer chime:
  oscillator 550 + 155 * (5 - layers) Hz rising to 1240 Hz over 160 ms, volume 0.06 (layers read
  before the decrement: 550, 705, 860, 1015, 1170 Hz). The remaining outer shell expands via
  `shellScale` from 0.705 to 1.0 over 350 ms, with a 0.045 overshoot (sL491-494); the white ring
  starts 92 ms later.
- Final layer: 54 rainbow glitter particles (speed 100..430 px/s, life 0.52..1.04 s, gravity 145,
  five rainbow colours), then it becomes a `thin` bubble (flat imprint remains), plus the final
  chime 1568 -> 2093 Hz over 380 ms, volume 0.06, delayed 90 ms, and the white ring.
- Touching still works the same; holding does not rapidly strip layers - one pop per press, and the
  auto-pop fires once at 190 ms. Swiping across, leaving and re-entering the same cell during one
  gesture can pop another layer.

### Special single-layer bubbles (only where they interact with pops)

| Type | On final-layer pop |
|---|---|
| `mint` | +5 wind honey, +13 mint sparks, becomes thin; white ring. |
| `web` | Creates a web field on its cell (2 taps/swipes to tear, section 8); gets the ordinary small burst of 6 sparks (17 if it carries a flower). |
| `odor` | Creates a smoke field lasting 4 s linger + 0.65 s fade; the bee avoids it. |
| `worm` | Sends a caterpillar toward the first near cell after ~580 ms; it protects a flower. |
| `sleep` | Launches sleepy pollen at the bee; it may put the bee to sleep. |
| `water`, `sticky` | Spill liquid (blue / honey) and stop; water also splashes 120 ms later. |
| `big` | Section 5. |

These types are set to `layers = 1` at creation. All of them pop via the same `press` + `pop` path,
including being chain-popped by a big (one layer).

## 8. Touch state machine

Events are pointer events on the play canvas, with pointer capture. Only the first pointer is
tracked; a second pointer is ignored until the first gesture ends. `pointercancel` and
`lostpointercapture` end the gesture. The page suppresses context menu, selection, drag, double-tap
and iOS gesture events.

### Down (sL1955-1968)

- Reject if: result open, a gesture already exists, button > 0, or a sheet scroll is animating.
- preventDefault; map the pointer; apply tutorial gates (section 10).
- Unlock audio; cancel any scroll target; capture the pointer.
- Create the gesture: down point, last point, start time, mode `wait`, cell under the down point,
  no previous cell, empty web set.
- Side interactions checked before bubbles: tapping a sleeping bee within 61 px wakes it and ends
  the gesture; tapping a caterpillar within 38 px on the current sheet removes it and ends the
  gesture.
- Down on a flat cell: call `touchFlat` immediately (squash imprint) - no pop.
- Down on a live big (not web-covered): record the dent offset, start the hold sound; mode stays
  `wait`.
- No bubble is popped on press (except via the 190 ms timer below).

### Wait -> pop / hold / swipe

| Trigger | Result |
|---|---|
| Still down at 190 ms, not tutorial step 1 | Big with layers and no web -> mode `hold`. Any other cell -> mode `pop` and resolve a press at the **down point** now (a live bubble loses one layer; a flat cell squashes). |
| Release while still `wait` | Resolve a press at the down point (tap). Small/special pop one layer; big only flexes and shows the hint; flat cell squashes. |
| Move > 11 design px from the down point (Big down cell: > 32 px) while `wait` | Mode `pop`; resolve a press at the **down point** (first press), stop the hold sound, then start swipe sampling from the last point to the current point. If the down cell is big, that first press only flexes it. |
| Move > 32 design px while `hold`, or current cell != held big | Mode `pop`, stop hold sound; swipe sampling for this move event. |
| Still held at 820 ms in `hold` | Pop the big; mode becomes done. |
| Release while `hold` (< 820 ms) | No pop; flex on release. |

### Swipe sampling (sL1981-1984)

- Each move event is split into `ceil(distance from last point / 9 design px)` equal segments; a
  press is resolved at each segment point from last to current. A press on the same cell as the
  previous press is ignored (so a cell pops once per pass).
- Therefore a swipe pops every intact cell the finger path crosses, in path order, and can pop a
  double once per crossing. Because the first press happens at the down point, a swipe that starts
  on a small bubble also pops that bubble.
- After a bubble pops, crossing its cell again only does the flat-imprint squash (no layers left).

### Press resolution (sL1941-1954)

Order:

1. If the gesture is stopped, ignore.
2. Find the cell. Tutorial step 1 restricts to the tutorial row and collects touched cells.
3. Rub check first: if a web field is covered by the cell or close to the point (section 8), tear
   the web and return.
4. Ignore if there is no cell, or if this is the same cell as the previous press; otherwise
   remember the cell.
5. No layers (flat): `touchFlat` + short plastic rustle (noise burst centred at 2700 Hz, 0.1 s,
   volume 0.065); return.
6. Big: flex + hint message; return.
7. Otherwise `pop(c)`.

### Up / cancel (sL1987-1995)

- On up: stop the hold sound. If mode is `wait`, resolve a tap press at the down point. If mode is
  `hold`, apply a flex on release, using the big's pressure reading; no pop.
- If big pressure at release is > 0.35, the release decay starts 66 ms earlier at that pressure.
- Tutorial step 1 completion check. Clear the gesture.
- On cancel / lost capture: stop the hold sound; clear the gesture.

### Flat imprint (popped cell) (sL1919-1940)

- Touching/dragging over any cell with 0 layers sets a local squash target: offset from the cell
  centre divided by 52 px, clamped to +/-0.61 per axis. A new cell starts a 65 ms presence pulse and
  (for flowers) a brush wobble.
- Squash amount eases toward 1 at rate 29/s while the pointer is over the same flat cell and the
  gesture is not stopped/ended; otherwise it eases back at 17/s and snaps to 0 below 0.003.
- Visual: the existing flat film dents/crinkles under the finger at the local offset; the 2D
  fallback draws the flat glass translated by 4 * offset * amount, squashed by up to 3.5% x and
  9.5% y, with a translucent shadow.
- No score, no pop, no layer; the flat imprint can keep being rubbed indefinitely.

### Web handling (sL1901-1917)

- A web field covers a cell (or lies within hypot(98, 102) = 141.6 px of the touch point on the same
  sheet). A press on such a cell or near the web tears the web instead of touching/popping a
  bubble. The first tear strips it (amount 1, silk particles, message `One more tap or swipe to
  clear the web`); the second tear removes it (message `Web cleared!`) and immediately stops the
  current gesture so no other bubble is popped by that same gesture.
- While a web field exists on a cell, `pop` on that cell is refused; big holds cannot start.
- Each tear adds 10 * amount silk burst particles and plays a 2950 Hz noise burst (0.14 s, 0.26).

## 9. Sound reference

Audio unlocks on the first pointer-down. If embedded samples are available they are used; otherwise
the synthetic fallbacks run. Volumes are Web Audio gains.

| Event | Behaviour | Source |
|---|---|---|
| Small/normal or final-layer pop | Random pop sample (never immediately repeating the previous one), playback rate 0.90..1.02, high-shelf 3800 Hz at -3.5 dB, gain 0.8; chain (`wave`) gain 0.36. Fallback synth: base f = 940 * 0.86..1.13; oscillator f -> 135 Hz over 83 ms, volume 0.23; noise at 4f 57 ms, volume 0.38; noise at 1.5f 91 ms, volume 0.13, delayed 9 ms. | sL21-33, sL71 |
| Big pop | Random big sample (indices after the hold sample); gain 0.52 for index 1, else 0.75; chain wave multiplier 0.65. Fallback synth: base f = 365 * 0.86..1.13; oscillator f -> 48 Hz over 250 ms, vol 0.23; noise 4f 57 ms vol 0.38; noise 1.5f 91 ms vol 0.13 delayed 9 ms. | sL35-44, sL71 |
| Big hold start | Plays the hold sample once from 0.05 s, gain 0.8. Not looped. | sL46-55 |
| Big hold stop/cancel/pop | 20 ms fade out, source stopped after 20 ms. | sL56-62 |
| Big flex (tap/release) | Chime 265 -> 142 Hz over 110 ms, volume 0.049, plus a 1850 Hz noise burst 72 ms, volume 0.07. | sL1292-1296 |
| Double layer pop | Chime 550 + 155 * (5 - layersBefore) -> 1240 Hz over 160 ms, volume 0.06; layersBefore is the layer count before that pop. | sL999-1002 |
| Double final layer | 1568 -> 2093 Hz, 380 ms, volume 0.06, delayed 90 ms; plus the normal pop sound. | sL1008 |
| Flat-cell touch | 2700 Hz noise, 100 ms, volume 0.065. | sL1951 |
| Web tear | 2950 Hz noise, 140 ms, volume 0.26. | sL1915 |

Silence is a valid state (sound toggle off; no audio context). The hold sound starts with the
press, so a quick tap on a big plays a short fragment of it before the stop on release.

## 10. Tutorial gates (only if the tutorial is rebuilt)

- Lesson 1 ("Swipe or tap 4 bubbles"): pointer-down allowed anywhere; the 190 ms auto-pop is
  suppressed; press only acts on the tutorial row (indices 12..17); touching 4 different cells in
  that row sets the swipe-complete flag; a swipe, or 4 row cells already popped, advances to lesson
  2 on pointer-up. The touched row is highlighted.
- Lesson 2 ("Hold the golden star"): only the first star's slot can start a gesture; the hold pops
  it at 820 ms; a gold ring around the star fills over 820 ms; completion sets trained and moves to
  the "find all five flowers" step.
- Lesson 3 ("Tap down arrow for the next sheet"): all playfield bubbling is disabled; only the down
  arrow/next control is active.
- No lesson: normal rules.

## 11. Rebuild checklist (things that make or break the feel)

- Grid-cell hit test with square cells, not distance-to-circle; big bubbles use the whole 2 x 2
  block and a centre on the lattice intersection.
- Two independent press timers: small auto-pop at 190 ms, big hold completion at 820 ms; movement
  thresholds 11 px (small) and 32 px (big); swipe segment step 9 px; all in 600 x 942 design units.
- Big popping is hold-only; tap/swipe only flexes; chain only reaches the 12-cell ring (plus
  recursive bigs), never the whole sheet; chain removes one layer per hit.
- Web blocks popping; 2 rubs clear; second rub ends the gesture.
- Ripple timing/amplitude differs for side vs diagonal and for normal vs big (table in section 6).
- Thin pop has no dust/sparks, only the delayed white ring; big has the gold dust wave + 42 sparks
  + its shock ring; double's last layer adds rainbow glitter and a distinct tone.
- Popped cells keep the flat imprint and remain touchable; flat touching never scores or re-pops.
- Sheet clear = no layers left (big chain can trigger it once the last neighbour pops).
- Only one pointer, pointer capture, browser gestures suppressed, input blocked during sheet scroll.

## 12. Source map

| Topic | sL |
|---|---|
| Constants / grid / sizes | 72, 76-80 |
| Audio samples + helpers | 16-71 |
| Shader (film) incl. dent, big fill, flat imprint | 81-391 (dent 129, 153-165; big fill 277-284; flat 316-341) |
| 2D fallback rendering / labels | 527-544, 1133-1171 |
| Bubble creation, slots, `near`, big anchors | 912-957 (near 954) |
| Pop kernel | 994-1023 |
| Ripple | 970-981 |
| Pop effects: burst/shock, dust, rings, glitter | 967-968, 1207-1261, 495-500 |
| Double shell visuals | 485-494, 1262-1291 |
| Big flex / hold pressure | 1292-1306 |
| Pointer mapping, hit test | 1892-1900 |
| Web rub/tear | 1901-1917 |
| Flat touch / step | 1919-1940 |
| Press resolution | 1941-1954 |
| Pointer handlers | 1955-1998 |
| Frame loop & mode timers | 2022-2048 (2036-2041) |
| Sheet clear check | 571-577 |
| Layouts (big anchors, double, etc.) | 727-737 |
| Tutorial ring/teaching | 657-709 |
