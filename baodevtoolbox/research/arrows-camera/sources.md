# Camera and one-thumb controls | Evidence and application

Project: gamejam11 · Machine: office · 2026-12-30 · Research only

[Target, landmarks and timing](target.md) · No game changes or dependency installs.

## Evidence fit

**yes** directly informs that criterion, **part** covers a subset, **no** supplies no evidence. Only V shows the selected gameplay. Technical sources establish available methods, not the implementation used by Lessmore.

| Source | Status | C1 Scale | C2 Pan | C3 HUD/bounds | C4 Tap | C5 Hold/drag | C6 Zoom input |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L [Lessmore](https://lessmore.games/) and [US listing](https://apps.apple.com/us/app/arrows-puzzle-escape/id6748397500) | read | no | no | no | part | no | no |
| V [Ishigami, level 40](https://www.youtube.com/watch?v=55QSjChlP3g&t=1836s) and [sparse board](https://www.youtube.com/watch?v=55QSjChlP3g&t=2750s) | read, frames only | yes | yes | yes | part | no | part |
| A [Android touch slop](https://developer.android.com/develop/ui/views/touch-and-input/gestures/movement) | read | no | part | no | yes | part | no |
| Q [Android quick scale](https://developer.android.com/reference/android/view/ScaleGestureDetector#isQuickScaleEnabled()) | read | no | no | no | part | no | yes |
| W [W3C pointer cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) | read | no | no | no | yes | part | no |
| M [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) and [pinch example](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Pinch_zoom_gestures) | read | part | part | no | part | part | yes |
| H [Hammer tap](https://hammerjs.github.io/recognizer-tap/), [press](https://hammerjs.github.io/recognizer-press/), [pan](https://hammerjs.github.io/recognizer-pan/) | read | no | yes | no | yes | yes | no |
| D [D3 zoom](https://d3js.org/d3-zoom) and [v3.0.0 transform logic](https://raw.githubusercontent.com/d3/d3-zoom/v3.0.0/src/zoom.js) | read | yes | yes | part | no | no | yes |
| [Google Play US](https://play.google.com/store/apps/details?id=com.ecffri.arrows&hl=en_US&gl=US) | failed | no | no | no | no | no | no |
| [Alternative walkthrough](https://www.youtube.com/watch?v=tlCiMrb32Fg) | title only | no | no | no | no | no | no |

Lessmore identifies the objective. No first-party gesture thresholds or contact-timed demo were found. Similar titles and unofficial remakes were excluded. Audio, tactile response, actual finger count and the exact recognition rules remain open.

**Implementation provenance.** Snapshot on the date above, counts are indicative and can change. Neither library is required.

- H. [Hammer.js](https://github.com/hammerjs/hammer.js/) by [Jorik Tangelder / Eight Media, MIT](https://github.com/hammerjs/hammer.js/blob/master/LICENSE.md). About 24.4k stars, [445,728 dependent repositories](https://github.com/hammerjs/hammer.js/network/dependents?package_id=UGFja2FnZS00OTI2NzEzOTk%3D) for the hammerjs package. Read [press](https://raw.githubusercontent.com/hammerjs/hammer.js/master/src/recognizers/press.js) and [pan](https://raw.githubusercontent.com/hammerjs/hammer.js/master/src/recognizers/pan.js). Tap source fetch failed, tap defaults are from the documentation.
- D. [d3-zoom](https://github.com/d3/d3-zoom) by [Mike Bostock](https://raw.githubusercontent.com/d3/d3-zoom/v3.0.0/package.json), [ISC](https://raw.githubusercontent.com/d3/d3-zoom/v3.0.0/LICENSE). About 537 stars, [398,070 dependent repositories](https://github.com/d3/d3-zoom/network/dependents). Read touchmoved, touchended and the constraint API. [D3 includes d3-zoom](https://raw.githubusercontent.com/d3/d3/main/package.json).

## What to do

**All PopPop! values below are proposed trial settings unless identified as existing or measured.** Preserve existing rules per mode. The aim is to bring the top row into thumb reach even after zooming. A pan restricted to the board's strict edges can still leave that row unreachable.

### C1 — Zoom trace

V gives relative size r = (D/W) / (D0/W0). A simple reference for comparison is r = 1 − 0.30u with u = clamp(elapsed / 200 ms, 0, 1). Values are rounded. The endpoints are fitted. The middle samples are an independent check.

| Time | Measured r | Linear r |
| --- | ---: | ---: |
| 30:39.625 | 1.00 | 1.00 |
| 30:39.658 | .94 | .95 |
| 30:39.692 | .87 | .90 |
| 30:39.725 | .79 | .85 |
| 30:39.758 | .73 | .80 |
| 30:39.792 | .70 | .75 |
| 30:39.825 | .70 | .70 |

The straight line misses the middle by up to about .07. For an optional overview transition use the measured samples in [target.md](target.md) as a timing guide, interpolating between them. Interpolate between the actual current and desired scales using normalized progress (1 − r) / .30. Allow immediate interruption. Do not force a 30% change on every level or animate while tracking a pinch. The trigger is unknown.

### C2 — Pan and reversal

V, A, D. For comparison only, constant travel between the endpoints predicts Δx/W = −.270 × clamp(elapsed / 800 ms, 0, 1).

| Time | Measured Δx as % W | Constant speed as % W |
| --- | ---: | ---: |
| 30:47.049 | 0 | 0 |
| 30:47.183 | −10.5 | −4.5 |
| 30:47.316 | −12.2 | −9.0 |
| 30:47.449 | −20.0 | −13.5 |
| 30:47.583 | −21.6 | −18.0 |
| 30:47.716 | −25.2 | −22.5 |
| 30:47.849 | −27.0 | −27.0 |

The trace varies and later reverses in a separate sequence. A timed slide would lag at several samples. Start with **direct 1:1 tracking in screen CSS px**, no automatic glide, no tween queue. At drag recognition subtract the initial 10 px along the initial movement direction, then follow the full incremental motion. Rebase at a limit to avoid dead travel on reversal. Release stops the board. No evidence fixes a deceleration rate or proves this is the target's transfer function.

### C3 — Keep targets reachable

V, D. Define the playable rectangle after fixed HUD and safe areas. Use local coordinates with top-left (0,0), width W and height H. Keep hearts, counters, menu and zoom controls in screen space. Transform the grid, hints attached to cells, effects and their hit tests together. Use the same transform for left/right hand layouts. If a marker is projected twice it will drift.

- Screen = scale × board + translation. Hit-test with board = (screen − translation) / scale. Include the existing canvas offset once. Measure gesture travel before this inversion.
- With scaled grid height B ≥ H, strict bounds for vertical translation are [H − B, 0]. Try [H − B, .55H − r] where r is the first row center's scaled distance from the grid top. This lets row one move down to 55% of the usable height. Stop at the extended limit. Preserve this offset after release so the next press can land. Example H = 640 CSS px, B = 960, r = 24 gives [−320, 328] and a top row center at 352 px. Fill exposed space with existing scenery.
- For B < H start centered and permit travel between center and the reachable offset if needed. Keep a small board stationary if already reachable. For wide layouts test the far column with both hands and allow side clearance if necessary. Avoid recentering after each pop. The reference leaves the actual bounds unknown.

### C4–C5 — A single owner for the entire contact

V, A, H, M, W. Hammer documents a 250 ms tap limit, 251 ms press, movement tolerances of 9 px for tap/press and 10 px for pan. These are library defaults. Use **one continuous movement rule** in PopPop! so there is no unclassified strip or time gap. Earlier project context supplies the 350 ms squeeze baseline and story tap behavior. Preserve any shorter or longer per-bubble durations.

| Event | Proposed response | Irreversible result |
| --- | --- | --- |
| First eligible down | Stop camera animation. Capture the pointer. Store start, time, original cell and current view. Immediately indent only that cell. Background starts with no cell. | None |
| Travel below 10 CSS px | Track maximum radial excursion from the initial point. Keep the original candidate. At 250 ms give a stronger squeeze cue if still pending. | None |
| Release before the bubble's commit deadline | Evaluate final movement first. For a valid same-cell release in a tap-enabled mode, fire once. In hold-only mode rebound. A 300 ms release in story remains eligible. | At most one manual action |
| Travel ≥ 10 CSS px before commitment | Cancel squeeze, timer, selection and provisional sound. Transfer to pan in any direction, even if contact began on a bubble. Returning to the start cannot rearm it. | Zero pops and zero turns |
| Existing hold deadline reached while stationary | Commit once in a hold-enabled mode. Mark this pointer spent. Ignore its remaining movement and release until lifted. | One manual action, normal chain rules |
| Second contact before commitment | Cancel all pending cell actions. Enter camera-only pinch. If one finger remains, rebase pan there. Require all fingers up before a new selection. | Zero manual actions |
| Cancel, lost capture, blur, pause, resize, board change | Clear pending input and feedback idempotently. Never promote cancellation to a tap or repeat a completed action. | No additional action |

Use maximum squared distance from down, including coalesced samples if available. Compare against 100 CSS px², independent of device pixel ratio, camera scale or game canvas resolution. Process cancellation, additional contacts and observed threshold crossings before a due hold on the same tick. Use a single pausable clock. Do not send a candidate into a gameplay handler that can award a turn or pop autonomously before recognition. A modal, tape control or HUD button owns input that starts there. Apply touch-action rules to the game surface only.

**Unavoidable tradeoff.** If a thumb stays within 10 px until a 350 ms auto-pop, later movement cannot undo it. For frequent slow-drag errors compare release-to-commit in the tap-enabled story mode with Bao's approval. Keep this separate from any change to hold-only play. Do not arbitrarily delay every tap or assume that keeping pressure means the player intends to zoom.

### C6 — Zoom with one thumb or two fingers

Q, D, M. Android documents double tap followed by swipe as quick scale. On an active bubble the first tap could spend a turn. Prefer a dedicated **overview/detail toggle** in a reachable corner for one-thumb play. It consumes only its own touches. An optional vertical drag on that same control can provide continuous zoom. Keep tap and hold on cells reserved for gameplay. No proof that Arrows uses these gestures.

- Fit = min(W / boardWidth, H / boardHeight). For detail target about 48 CSS px between adjacent centers, using the smaller board pitch. Detail = max(fit, 48 / pitch). Use real level sizes and preserve aspect ratio. Disable redundant zoom if both scales coincide. In very dense overview, allow panning and an explicit detail switch without requiring an accurate hit on a tiny cell. A camera-only overview would change gameplay and needs Bao's decision.
- A toggle should retain the last detail location on return unless the player moved the overview. Otherwise anchor at the thumb working area inside the playable rectangle. For continuous one-thumb zoom on the control try ×2 per 160 CSS px upward, reciprocal downward. Only switch to continuous mode after 10 px, never toggle again on its release.
- For pinch use the actual distance ratio and midpoint. With initial midpoint m0, distance d0 > 0, view (s0,t0), save world anchor a = (m0 − t0) / s0. At current midpoint m and distance d use s = clamp(s0 × d / d0, fit, detail), t = m − s × a. Then constrain translation. Example at s0=1, t0=(0,0), m0=(120,180), d0=100, d=150, m=(130,200), s=1.5 and t=(−50,−70) before constraints. The original anchor projects exactly to (130,200). No gesture pivot was measured in V.

## Phone checks for the next authorized session

Proposed tests only. No prototype was built or tested. Use left and right hands, a dense level, a sparse level, fit and detail scales.

1. Tap at 90 ms with 4 px drift, release at 300 ms with 7 px drift, and hold stationary through 350 ms. Verify one manual action per eligible contact and correct release behavior in hold-only play.
2. Try 9 px, 10 px, a 6 by 8 px diagonal, out-and-back, and a 12 px crossing on release. Repeat at 80 ms and 320 ms. Every pre-commit pan must consume zero turns. Include a slow 360 ms drift to expose the stated limitation.
3. Start on a live bubble, add a finger at 200 ms, pinch, lift one finger, continue panning and release. No manual pop. Test interruption and lost capture. Confirm one-finger zoom never hits the cell below.
4. Pull row one down, release and tap a far corner without changing grip. Keep its position through the next press. Repeat after changing scale. In a scripted trace aim for ≤1 CSS px anchor error away from bounds and zero HUD drift. Count accidental activations separately from automatic chain reactions.
