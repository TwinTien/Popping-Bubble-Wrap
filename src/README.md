# Bóc Bóc! — UNBOXING-WEB · Free play

Portrait HTML5 Canvas game. Node.js 22+ runs the development tools. The game itself uses browser APIs and the files in `public/`. No runtime packages or remote services are required.

## Run from src

- `npm run dev` serves the source at http://127.0.0.1:5173/ with live reload on save. Set PORT to change the port.
- `npm test` runs the gameplay, deformation and sound event tests with Node's test runner.
- `npm run pack-images` refreshes the WebP copies in `public/assets/packed/` after a PNG changes. The build embeds them and stays under 9 MB. Edit the PNG originals, never the copies.
- `npm run build` writes a single offline `../baodevtoolbox/output/Bup-Bup.html`. Open it in a browser. The packer expects single-line relative imports and named declarations. Update the asset list and module order when adding files.
- `npm run lan` or `Choi-tren-dien-thoai.cmd` builds and serves only that snapshot on port 5174 at a fresh random path. Use the displayed link from a phone on the same trusted network. Keep the terminal open. Stop with Ctrl+C. Rerun after editing the source. The QR changes on each launch. LAN access depends on the host firewall and access point isolation.
- Optional QR support on another checkout: `npm install --prefix ../baodevtoolbox/output/unboxing-web-tools --no-audit --no-fund --ignore-scripts --save-exact qrcode@1.5.4`. Without it, the LAN URL still works.

## Play and tune

The desk animation below is archived and excluded from normal play.
While the desk is idle, the left hand holds a translucent sheet and the right index finger presses a sequence of pockets. The 9 × 8 grid, 1.1 second beat and contact sequence are in `dream.deskWrap`. The dispenser clip (3.5–4.5 s) and colorful wrap clip (6.4–8.4 s) supplied by Bao were motion references only. The sheet and moving hand are procedural canvas art, with no video or audio samples embedded from either clip.

The feedback build uses `gameplayOnly: true` to start on the board. The magnifier follows the held bubble. The sealed rim stays round. At full pressure, `squeeze.contact` sets the final dent width to 45% of the dome diameter. The flatten and spread settings shape the contact patch, and folds appear above `membrane.strainStart`. Set `gameplayOnly` to false and rebuild to enable language selection and parcel opening.

Free play opens on an interactive language sheet each launch. `public/opening.js` shows it with only its own assets while `main.js` loads and draws the game behind it. The offline build writes that part first as a classic script, so the sheet works while the rest of the file downloads. The sheet is also the loading screen: at first it is only water and clear pockets, which can already be popped, under seven colored pockets reading Loading. A glossy streak runs through the word until the game is ready. Then the letters change to PopPop! and the three languages take their places. Each one shines when it reaches full size and can be pressed. A pick therefore starts the game at once. While nobody touches the sheet, the letters hop and the choices swell and shine in turn. Pockets pop only when pressed, then refill by themselves. Choice timing is in `language.idle`; reduced motion turns the movement off. Tap or drag over background bubbles for free pops: the film dents under the finger, resists, then tears. A longer hold bursts harder, neighbors tug and recoil, and flat bubbles crinkle. Escaping air is a texture baked at load by `airPixels`. Burst domes are pictures of a simulated film collapse: `node tools/bake-film.mjs` rebuilds `public/assets/film/` in under a minute. Tune this in `language.clear`. Tap a colored bubble for a quick pop or hold to watch the film compress fully. Space and Enter work on focused bubbles. Slide off to cancel. The selected language applies for this session. The first parcel arrives directly on a static backdrop. Drag the blade to the right to open it.

The speaker mutes the master gain. Space pauses the shared audio clock. Missing parcel art falls back to the board and missing music leaves the animation playable. The `dream` section in `public/tuning.json` sets the blade stop and the opening cue in milliseconds. The wait for input is unlimited.

Press **Space** during parcel arrival or on the board to freeze the current frame and audio for a screenshot. Press **Space** again to resume. This keeps the pause menu off the image and disables clicks while frozen.

The floating magnifier follows the pressed pocket in both free play builds. The backdrop stays still. Reduced motion skips the control entrances.

Press an amber bubble to pop nearby pockets. Tap the gift to browse the saved collection. **Bơm lại** refills the current sheet. See [design and playtest notes](../Docs/BOC-BOC-BONG-MAU.md).

For story levels 1-6, after the prize reaches the collection, the controls slide out and the open box floats away. A postcard comes into focus on the static backdrop. The illustration uses the current toy artwork, including both prizes on Hard. **Next** brings the next parcel down the same route. Drag the blade across the tape to play. Space freezes the scene. In `public/tuning.json`, `dream.memoryReadyMs` controls the wait before Next and `dream.nextParcelMs` controls the journey to the tape stop.

To restore memory mode, set `freePlay` to `false` in `public/tuning.json` and rebuild the offline file. Press Play, watch five colored cells appear in sequence, then pop them in order. A wrong pop spills water and repeats the layout. Swipe up from the lower edge after five hits.

In free play, the round seal stays fixed while the film gathers into reflective folds over `crumple.collapseMs`. The reference is Bao's colorful bubble wrap clip at 8.30–8.80 seconds. All folds are drawn procedurally. Touch or rub the film to flex the wrinkles and hear a soft crinkle. These touches never restart the pop animation, score a hit, extend a chain or cause a retry. The `crumple` settings in `public/tuning.json` control the movement and recovery.

All playable cells pop automatically at the hold threshold. Releasing early, sliding off a cell or cancelling a touch restores it without changing progress. The indentation follows the pointer within the cell. The 48° close-up follows the latest active hold, with priority given to a wrong pop. Silver pops do not advance the sequence, trigger a retry or pop again when rolled. If a silver cell becomes a target during the preview, it reinflates when revealed.

Edit `public/tuning.json`. Colors are ordered by demonstration step. Times are in milliseconds. `pressMs` (350) sets the hold threshold, `recoverMs` (145) controls early release and `retryMs` (1550) starts at the wrong pop. Swipe distance is measured in the logical 941 × 1672 canvas. Roll speed is a fraction per millisecond.

## Squeeze feedback

The progress arc measures uninterrupted hold time. The film yields quickly at first and resists near rupture. A fresh grip during spring recovery picks up the existing shape and starts a full new timer. No extra pressure accumulates from dragging. Try pressing off-center, moving across the cell, releasing early and pressing again immediately.

`public/membrane.js` samples a height field under the active finger and projects the same surface into both cameras. The seal stays anchored while the opposite wall swells. The `membrane` settings in `public/tuning.json` control indentation, lift, strain, quiver, re-grip blending and the brief tear. The camera angle for the collapsed film is baked into `domes.webp`. Rebuild the atlas after changing `profileDegrees`.

The rubber duck uses `public/assets/toy-duck.mp3` from [TiếngĐộng.com — Tiếng kêu khi bóp Vịt Đồ Chơi](https://tiengdong.com/tieng-keu-khi-bop-vit-do-choi). [Site terms](https://tiengdong.com/copyright) allow free project use, recommend attribution and leave third-party rights checks to the user. The source is unchanged. Web Audio skips leading silence at playback. The rattle uses `public/assets/rattle.wav`, excerpted from the Bao-supplied “Tiếng kêu lục lạc” (W1wTAxqLCys, 2.025–3.615 s), 24 kHz mono with approximately +8 dB gain, soft peak limiting and edge fades. Redistribution rights unverified, confirm before release. The five other effects and both fallbacks use original project synthesis in `public/toy-audio.js`. The shelf, prize and deliberate shadow taps play full cues. Nearby and direct pop hints stay short. The preview defaults to shuffled silhouettes with hidden labels. Run `npm run build` and open `../baodevtoolbox/output/Toy-Sounds.html` to audition without music.

Each held cell has its own synthesized stretch sound. `stretchGain` controls the level and `rubDistance` (canvas units) and `rubIntervalMs` limit friction clicks. On compatible touch devices, `haptics` sets the pulse durations for touch, increasing pressure, rupture, sequence completion and reward. Muting also suppresses vibration.

Successful pops within `combo.windowMs` (700 ms) of each other build a chain. Pitch and gain rise for the first six pops. The close-up shows the chain count on silver pops. Teal gets two expanding rings and a rising note. Pink gets radial sparks and a two-note accent. All chain effects are cosmetic. Neither neighbors nor the roller advance the memory sequence.

`motion` tunes the short box kick, elastic recoil, neighboring displacement and diagonal inflation wave. In memory mode the 806 ms wave runs during the preview on start, retry and review. Touching a silver pocket takes priority over the wave. Reduced motion skips the wave, box movement, elastic recoil and neighbor motion.

## Story ending and review

After both layers of parcel 7, the final delivery unlocks Endless. The first Endless box arrives automatically. Cut the tape to start level 1 without a move limit. Quick skips the box and goes directly to the board. The ending film is available only in the separate review player.

**Bóp tùy thích** repeats levels 1–7 without counting moves or changing campaign scores. Uncovering all toy regions rolls the sheet off the next playable layout. Levels 6 and 7 keep both layers, including the final giant hold. Every toy plays its sound and flies to the gift even if already collected. After level 7 the duck returns without a postcard or another ending.

From src run `npm run ending` and open `../baodevtoolbox/output/Ending.html` to review the shared film with a timeline. Tap the picture or press Space to pause and drag the timeline to inspect a frame. Scrubbing is silent. Click Pop! to unlock sound and play from the desk. Use `?t=4.2&set=three` for a paused preview in seconds. The selector also offers the full set and a read-only saved set when the browser shares collection storage. Separate file URLs may have isolated storage.

Level 1 runs in a sandboxed frame with `gameplayOnly` enabled and isolated storage. Scrubbing back or replaying after interacting reloads the board. This temporary test skips the language sheet and does not implement endless play.

The `ending` section of `public/tuning.json` sets timing in seconds, camera framing and shelf positions in illustration pixels. The review player uses `public/ending.js` to place current `toyArt` sprites on the shelves by collection ID. Rebuild the review page after changing the settings or sprites.

Append `?debug=fps` to the game URL to show painted frames per second and the longest frame interval in each sample.

## Asset provenance and use

- The pictures in `public/assets/ending/` are OpenAI ImageGen artwork under OpenAI terms, based on the project's Ending-Storyboard-v3, family-wrap, midnight and subsequent ending illustrations. The wide family sheets `arrival-wide.png` and `open-wide.png` use `arrival.png` and `open.png` as references. The film uses their packed WebP copies, the game's existing skyline, memory stream, toy art and two samples from its bubble-pops recording.

- The four sheets in `public/assets/intro/` are OpenAI ImageGen artwork under OpenAI terms. The original family scene was restyled using the project desk illustration for `family-wrap.png`. It provided the reference for `family-box.png` and `family-curiosity.png`. The latter provided the reference for `family-secret.png`.

Internal concept test under the project's approved preview. Keep release clearance separate.

- The night desk combines the original skyline from `midnight.png` with `midnight-wrap.png`, an OpenAI ImageGen edit of that same project illustration. The original is an ImageGen edit of `skyline.png`. OpenAI terms apply. Both live in `public/assets/intro/`.
- Sleep stops the hand loop and uses two matching poses in the same directory. `midnight-wrap-rest.png` is an OpenAI ImageGen edit of `midnight-wrap.png`, and `midnight-wrap-nod.png` uses both as references. OpenAI terms apply. The `dream.sleepPose` timings are in milliseconds.
- `public/assets/intro/memory-mist.png` is an OpenAI ImageGen edit of the project's `memory-flow-plate-v1.png`, derived from `memory-flow-start-v1.png`. OpenAI terms apply. The light trails, parcels, camera, live preview and utility knife are drawn separately in `intro-art.js`.
- The turquoise and gold trails share the traffic lanes and camera until the city fades out. The same curves then expand past the monitor. Under `dream`, `flowSpeed` sets each lane's speed in illustration pixels per second (positive toward the viewer, negative toward the skyline) and `flowBrightness` scales both trails. The animation clock keeps running at the knife stop and freezes on Space.
- A feathered mask reveals the continuation of the road through two drifting fog layers. The parcels follow the midpoint between the two lanes by distance. Three original, procedurally drawn prints drift at the edges. The prints, mist and blurred parcel are cached on canvases. The sticker catches the light at the desk and again as the parcel settles.
- From 4.89 to 8.32 seconds the leading parcel rounds both bends, banks, comes into focus and slows down. It settles for 0.4 seconds before turning overhead. The overhead view settles at 10.33 seconds. The cutter waits for input at 11.29 seconds. The box opens on the 12.50-second effects cue once the swipe finishes.
- `public/assets/memory-toys.png` is the transparent OpenAI ImageGen sprite sheet derived from Bao’s approved seven-toy concept using the in-game board as style reference. OpenAI terms apply. The sprite order matches the existing collection IDs.

- All postcards use the collected toy sprites. The first shows the rubber duck on water. The unused original illustration `public/assets/intro/duck-memory.png` is OpenAI ImageGen artwork under OpenAI terms and is excluded from the build.
- The project score in `baodevtoolbox/output/intro-debug/score.cjs` supplies two stereo MP3s. `lullaby-loop.mp3` uses the melody and chords over 32 beats of 470 ms with the release tails wrapped to the start. `dream-foley.mp3` contains the timed intro effects and flourishes. The separate mix keeps the packaging and desk sounds out of the repeating music. In `public/tuning.json`, `musicVolume` sets the loop level and `sfxVolume` sets all effects including intro Foley. A soft peak limit on effects keeps simultaneous pops from clipping. Master `volume` and mute affect both.
- The `dream` section in `public/tuning.json` controls haze, window lights, traffic brightness, two cloud speeds (illustration pixels per second), cloud opacity, star count (0–7) and the AI editor loop duration. The road masks and monitor use 941 × 1672 illustration coordinates.
- The other intro assets are from `baodevtoolbox/output/intro-debug/assets/`. Bao supplied `closed-ref.png` for project use. The remaining paintings are project ImageGen artwork subject to OpenAI terms. See [original sources](../baodevtoolbox/output/intro-debug/SOURCES.txt), [poses and references](../baodevtoolbox/output/intro-debug/SOURCES-v2.txt) and [night skyline](../baodevtoolbox/output/intro-debug/SOURCES-v3.txt). The procedural animation, room tone and score (`score.cjs` rendered to `lullaby.mp3`) originate in the project. The game runs independently of the debug folder.
- `board.webp` is the final frame of the project's V8 unboxing video. Free play uses its cardboard sides and grain. The overhead lid, tape and shipping label are drawn at twice design resolution in `intro-art.js`.
- `parcel.png` and `duck.png` are unchanged copies of the project's OpenAI ImageGen preview art from `baodevtoolbox/output/unboxing-gameplay-v1.png` and `unboxing-animatic/duck.png`, based on Bao's reference. OpenAI terms apply. Verify underlying reference rights before public release.
- `blue.wav`, `red.wav`, `red2.wav` are local Windows Zira voice renders from the same project preview, under Windows terms for internal evaluation. Replace or clear voice usage before distribution. No voice engine or font is bundled.
- `wrap.png` is the unchanged 992 × 1586 reference supplied by Bao for this demo. Use is limited to project evaluation pending release clearance. The cover omits one plain row to fit 5 × 6. Play uses the intact and flattened regions as sprites. The center of each cyan or rose target masks the sample digit, so the live number can disappear without losing the color. The sample HUD is not drawn.
- `domes.webp` is the project's procedural atlas, now used for rupture and collapsed film. Rebuild with `node tools/atlas.cjs` from `src/` using @napi-rs/canvas 1.2.1 (MIT) in the project's local preview tools. The packaged WebP is sufficient for builds and play. The dynamic film, roll and Web Audio effects are original procedural code. The pressure curve and material cues use the project’s clean-room behavior notes in `Docs/source-analysis/bubble-wrap.md`.
