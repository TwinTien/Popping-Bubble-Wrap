# Bóc Bóc! — UNBOXING-WEB · Free play

Portrait HTML5 Canvas game. Node.js 22+ runs the development tools. The game itself uses browser APIs and the files in `public/`. No runtime packages or remote services are required.

## Run from src

- `npm run dev` serves the source at http://127.0.0.1:5173/ with live reload on save. Set PORT to change the port.
- `npm test` runs the gameplay, deformation and sound event tests with Node's test runner.
- `npm run build` writes a single offline `../baodevtoolbox/output/Bup-Bup.html`. Open it in a browser. The packer expects single-line relative imports and named declarations. Update the asset list and module order when adding files.
- `npm run lan` or `Choi-tren-dien-thoai.cmd` builds and serves only that snapshot on port 5174 at a fresh random path. Use the displayed link from a phone on the same trusted network. Keep the terminal open. Stop with Ctrl+C. Rerun after editing the source. The QR changes on each launch. LAN access depends on the host firewall and access point isolation.
- Optional QR support on another checkout: `npm install --prefix ../baodevtoolbox/output/unboxing-web-tools --no-audit --no-fund --ignore-scripts --save-exact qrcode@1.5.4`. Without it, the LAN URL still works.

## Play and tune

Free play starts at the V4 night desk. Tap the scene for room audio. **Sleep** plays the 15.6-second dream and opens the parcel onto the real board. Press **Bỏ qua** at the desk or during the dream to stop the intro and play immediately. The speaker setting carries into play. The animation draws the first frame of the current sheet. Its clock and input start when the intro ends or is skipped. Missing intro art falls back to the board. Missing music leaves the animation playable. Timing lives in `public/tuning.json` under `dream`.

Press **Space** at the desk, during the dream or on the board to freeze the current frame and audio for a screenshot. Press **Space** again to resume. This keeps the pause menu off the image and disables clicks while frozen.

Press the amber bubble to pop nearby pockets or search its neighbors for a hidden full-sheet trigger. Tap the hanging gift to browse the saved collection. **Bơm lại** advances a finished sheet through 30, 42 and 56 pockets or refills an unfinished sheet without replaying the dream. See [design and playtest notes](../Docs/BOC-BOC-BONG-MAU.md).

To restore memory mode, set `freePlay` to `false` in `public/tuning.json` and rebuild the offline file. Press Play, watch five colored cells appear in sequence, then pop them in order. A wrong pop spills water and repeats the layout. Swipe up from the lower edge after five hits.

Popped film keeps a visible split until reinflation. Touch or rub it to flex the wrinkles and hear a soft crinkle. The tear opens a little, then settles back into the same position. These touches never restart the pop animation, score a hit, extend a chain or cause a retry. The `crumple` settings in `public/tuning.json` control the movement and recovery.

All playable cells pop automatically at the hold threshold. Releasing early, sliding off a cell or cancelling a touch restores it without changing progress. The indentation follows the pointer within the cell. The 48° close-up follows the latest active hold, with priority given to a wrong pop. Silver pops do not advance the sequence, trigger a retry or pop again when rolled. If a silver cell becomes a target during the preview, it reinflates when revealed.

Edit `public/tuning.json`. Colors are ordered by demonstration step. Times are in milliseconds. `pressMs` (220) sets the hold threshold, `recoverMs` (145) controls early release and `retryMs` (1550) starts at the wrong pop. Swipe distance is measured in the logical 941 × 1672 canvas. Roll speed is a fraction per millisecond.

## Squeeze feedback

The progress arc measures uninterrupted hold time. The film yields quickly at first and resists near rupture. A fresh grip during spring recovery picks up the existing shape and starts a full new timer. No extra pressure accumulates from dragging. Try pressing off-center, moving across the cell, releasing early and pressing again immediately.

`public/membrane.js` samples a height field under the active finger and projects the same surface into both cameras. The seal stays anchored while the opposite wall swells. The `membrane` settings in `public/tuning.json` control indentation, lift, strain, quiver, re-grip blending and the brief tear. The camera angle for the collapsed film is baked into `domes.webp`. Rebuild the atlas after changing `profileDegrees`.

Each held cell has its own synthesized stretch sound. `stretchGain` controls the level and `rubDistance` (canvas units) and `rubIntervalMs` limit friction clicks. On compatible touch devices, `haptics` sets the pulse durations for touch, increasing pressure, rupture, sequence completion and reward. Muting also suppresses vibration.

Successful pops within `combo.windowMs` (700 ms) of each other build a chain. Pitch and gain rise for the first six pops. The close-up shows the chain count on silver pops. Teal gets two expanding rings and a rising note. Pink gets radial sparks and a two-note accent. All chain effects are cosmetic. Neither neighbors nor the roller advance the memory sequence.

`motion` tunes the short box kick, elastic recoil, neighboring displacement and diagonal inflation wave. In memory mode the 806 ms wave runs during the preview on start, retry and review. Touching a silver pocket takes priority over the wave. Reduced motion skips the wave, box movement, elastic recoil and neighbor motion.

## Asset provenance and use

Internal concept test under the project's approved preview. Keep release clearance separate.

- The V4 night desk uses `midnight.png`, `midnight-nod.png` and `midnight-asleep.png` in `public/assets/intro/`. These are OpenAI ImageGen edits of the project's `skyline.png`, with `nod-v2.png` and `skyline-asleep.png` as pose references. OpenAI terms apply.
- The `dream` section in `public/tuning.json` controls haze, window lights, traffic brightness, two cloud speeds (illustration pixels per second), cloud opacity, star count (0–7) and key travel. In `public/intro-art.js`, the road masks, fingertip contacts and desk label use the 941 × 1672 illustration coordinates. The dream parcel gets the same `Pop Pop!` label before its faces rotate.
- The other intro assets are from `baodevtoolbox/output/intro-debug/assets/`. Bao supplied `closed-ref.png` for project use. The remaining paintings are project ImageGen artwork subject to OpenAI terms. See [original sources](../baodevtoolbox/output/intro-debug/SOURCES.txt), [poses and references](../baodevtoolbox/output/intro-debug/SOURCES-v2.txt) and [night skyline](../baodevtoolbox/output/intro-debug/SOURCES-v3.txt). The procedural animation, room tone and score (`score.cjs` rendered to `lullaby.mp3`) originate in the project. The game runs independently of the debug folder.
- `board.webp` is the final frame of the project's V8 unboxing video. The free-play build uses this still as its background.
- `parcel.png` and `duck.png` are unchanged copies of the project's OpenAI ImageGen preview art from `baodevtoolbox/output/unboxing-gameplay-v1.png` and `unboxing-animatic/duck.png`, based on Bao's reference. OpenAI terms apply. Verify underlying reference rights before public release.
- `blue.wav`, `red.wav`, `red2.wav` are local Windows Zira voice renders from the same project preview, under Windows terms for internal evaluation. Replace or clear voice usage before distribution. No voice engine or font is bundled.
- `wrap.png` is the unchanged 992 × 1586 reference supplied by Bao for this demo. Use is limited to project evaluation pending release clearance. The cover omits one plain row to fit 5 × 6. Play uses the intact and flattened regions as sprites. The center of each cyan or rose target masks the sample digit, so the live number can disappear without losing the color. The sample HUD is not drawn.
- `domes.webp` is the project's procedural atlas, now used for rupture and collapsed film. Rebuild with `node tools/atlas.cjs` from `src/` using @napi-rs/canvas 1.2.1 (MIT) in the project's local preview tools. The packaged WebP is sufficient for builds and play. The dynamic film, roll and Web Audio effects are original procedural code. The pressure curve and material cues use the project’s clean-room behavior notes in `Docs/source-analysis/bubble-wrap.md`.
