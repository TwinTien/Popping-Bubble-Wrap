# Arrows – Puzzle Escape | Camera and one-thumb interaction

Project: gamejam11 · Machine: office · 2026-12-30 · Research only

Selected by Bao. [Implementation evidence and hypotheses](sources.md) use the same IDs.

**Decision to investigate.** Can a player bring a distant row within reach, press a bubble and move again without losing a turn? The strongest reference is the independent motion of the grid under a fixed HUD. Finger timing remains unverified.

## Observation key

| ID | Observable question |
| --- | --- |
| C1 | How does apparent scale change near entry? |
| C2 | How does the board translate, stop and reverse? |
| C3 | Which interface elements stay anchored and which board edges can go out of view? |
| C4 | Can a single selection be distinguished visually from a pan? |
| C5 | Does holding, then drifting or dragging, commit or cancel an action? |
| C6 | Which contact pattern controls zoom, where is its pivot and can one thumb do it? |

## Footage and method

[Lessmore](https://lessmore.games/) identifies the game. [Ishigami's gameplay recording](https://www.youtube.com/watch?v=55QSjChlP3g&t=1836s) is third-party footage. The chapter starts at 30:36 and the recording shows the Level 40 card. The later sparse-board sample has no separately verified level number. No game files, video or sprites retained.

Inspected the paused player, stepping by about 33 ms per displayed media-time step. These are sampled playback positions, not engine timestamps. The browser resized the embedded video between some captures. Read landmarks by eye inside the white portrait playfield, excluding side art and player controls. Normalize each distance by that frame's portrait width W. Positive x goes right, positive y down. Allow roughly 2–3 displayed pixels per landmark, several percentage points for ratios and at least one step of timing uncertainty. Buffering, player redraw and editing can add uncertainty. Discarded blank, loading and obscured readings. Audio was muted for review. No isolated game sound or haptics verified.

## What happens, in order

| Video time | ID | Visible evidence | Perceived effect |
| --- | --- | --- | --- |
| [30:36–30:39.62](https://www.youtube.com/watch?v=55QSjChlP3g&t=1836s) | C1 C3 | Level card gives way to a dense maze. Some lines run past the sides. Back/retry icons and hearts appear above it. | Initial close view. |
| [30:39.62–30:39.86](https://www.youtube.com/watch?v=55QSjChlP3g&t=1839s) | C1 C6 | Distances on the board shrink to about 70% in about 0.2 s. More paths appear at the edges. The top bar stays readable. | Quick widening followed by a short settle. The trigger is unknown. |
| [30:44.98–30:45.95](https://www.youtube.com/watch?v=55QSjChlP3g&t=1844s) | C4 C5 | The long low arrow turns blue, slides out to the left and disappears. The top row remains in place. A faint mark near the path gives no reliable down/up timestamps. | Local feedback without a camera jump. |
| [30:47.05–30:48.35](https://www.youtube.com/watch?v=55QSjChlP3g&t=1846s) | C2 C3 C4 | The board slides left about 0.27 W, revealing the right edge. The upper arrow pair keeps its separation. The hearts, back and retry stay put. The tracked arrows remain on the board. | Repositioning is visually distinct from firing an arrow. |
| [45:41.70–45:51.46](https://www.youtube.com/watch?v=55QSjChlP3g&t=2741s) | C2 C3 | Widely separated clusters and a large empty center. The right cluster shifts both ways, finishing nearer center. Hearts and the bottom-right grid icon stay in screen space. | The player can inspect distant remnants without moving the controls. |

## C1 · Relative zoom trace

Track the vertical gap D from the central right-facing arrow just below the upper-right horizontal zigzag to the long left-facing arrow immediately below the main block. Read both at their tips. W and D are approximate displayed pixels. Use the first gap as 1.00. See [C1 comparison](sources.md#c1--zoom-trace) for the fit.

| Time | W | D | D/W | Relative size |
| --- | ---: | ---: | ---: | ---: |
| 30:39.625 | 220 | 174 | .791 | 1.00 |
| 30:39.658 | 222 | 165 | .743 | .94 |
| 30:39.692 | 168 | 115 | .685 | .87 |
| 30:39.725 | 207 | 129 | .623 | .79 |
| 30:39.758 | 222 | 128 | .577 | .73 |
| 30:39.792 | 226 | 126 | .558 | .70 |
| 30:39.825 | 226 | 125 | .553 | .70 |
| 30:39.858 | 222 | 123 | .554 | .70 |

## C2–C3 · Relative translation trace

X is the tip of the right-facing arrow of the opposing pair inside the long top enclosure, relative to the phone's left edge. On the equal-width first and last frames the other tip shifts from about x=405 to 345 in the capture. Their separation stays near 109 px. The right tip moves from about y=186 to 182. The middle heart stays near x=455. Translation dominates this sample.

| Time | X / W in displayed px | X as % W | Change in % W |
| --- | ---: | ---: | ---: |
| 30:47.049 | 170 / 222 | 76.6 | 0 |
| 30:47.183 | 111 / 168 | 66.1 | −10.5 |
| 30:47.316 | 143 / 222 | 64.4 | −12.2 |
| 30:47.449 | 95 / 168 | 56.5 | −20.0 |
| 30:47.583 | 122 / 222 | 55.0 | −21.6 |
| 30:47.716 | 114 / 222 | 51.4 | −25.2 |
| 30:47.849 | 110 / 222 | 49.5 | −27.0 |
| 30:48.349 | 110 / 222 | 49.5 | −27.0 |

Cross-check on the sparse board using the upper-left corner of the little rectangular hook in the right cluster. With W ≈ 222 px, its x from the phone edge is approximately 137, 184, 120, 108 and 108 px at 45:50.26, .66, 45:51.06, .26 and .46. This reversal is observable. Input count and release velocity are unknown.

## Inference boundary

- C1/C6. This could be player zoom or a scripted transition. The clip gives a relative size change. It gives no universal zoom limits, pivot, double-tap rule or proof of pinch.
- C2/C3. Motion is consistent with a translated playfield beneath a screen-space HUD. The stop does not establish inertia, friction, a spring, overscroll bounds or where the thumb lifted.
- C4/C5. The recording distinguishes a shot from board travel. It cannot establish whether selection runs on down or release, how long a hold takes, whether a hold does anything, or how much travel cancels it.
- To resolve C4–C6 empirically, use an authorized phone recording with visible contacts or a synchronized view of the hand. Include a stationary hold, a slow drag starting on a target, a return to the start, two quick taps and zoom. Record device, build, viewport and frame rate. Preserve failed attempts. A silent clip suffices for contact geometry.
