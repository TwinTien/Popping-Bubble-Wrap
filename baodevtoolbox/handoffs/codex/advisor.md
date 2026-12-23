# gamejam11 / codex / advisor

Project: gamejam11 · Machine: office · Updated: 2026-12-23 · Session: INTRO-POLISH V4 / Space pause

## Doing

## Next

- Await Bao's visual review of the typing animation. Space freezes the desk, dream or board for screenshots and resumes on the next press. Open baodevtoolbox/output/Boc-Boc-V4.html or run npm run dev in src/ and open http://127.0.0.1:5173/ in a new tab. Press Bỏ qua beside Sleep or during the dream. The real board should accept a hold immediately. Open a new tab to watch the full transition. Existing reload behavior clears game progress.
- For polish use src/public/intro.js, intro-art.js, main.js and tuning.json. The standalone intro-debug prototype still ends on a mock. The standard build writes Bup-Bup.html, a separate file from the committed V4 snapshot.

## Done

- Revision: a6d3e9bef98b2b6f9f94a32d6ef8e45df7191237 on main. Codex did not push. Bao confirmed this checkout for gameplay. The project card still has pending source and status pointers.
- INTRO-POLISH V4 uses three midnight poses, a partly open box, Pop Pop! labels on both parcels, continuous hand contours with moving fingertips and keycaps, lane-clipped traffic and reflections, two cloud layers and seven stars. Office checks covered 9,839 positions per lane and browser playback via Sleep and Bỏ qua to the 30-bubble board.
- Space pauses animation and audio without a menu and disables clicks while frozen. Office browser checks confirmed identical screenshots while frozen in all three scenes and successful resume. Neither hand contour crossed itself in 1,441 samples over the 12 s typing cycle.
- INTRO-SKIP V4 adds Bỏ qua at the desk and during the dream. Both exits stop animation and audio, and activate the same sheet. The control hides while settings are open.
- INTRO-INTEGRATION V4 uses the animated night scene, Sleep, room tone and a 15.6 s dream. The opening flaps use the actual board. Mute carries over. Gameplay rules and storage code are unchanged.
- Office evidence: 28/28 tests passed in src/tools/game.test.mjs. In-app browser verified skip before and during playback and a hold (30 to 29). Verified 11 embedded assets in baodevtoolbox/output/Boc-Boc-V4.html and tested its code with simulated canvas and no audio for full playback, missing art and skips at 0, 6 and 15.5 s. No physical phone test.
- Asset provenance in src/README.md and baodevtoolbox/output/intro-debug/SOURCES*.txt.

## Uncommitted

- Resume note: projects/Popping-Bubble-Wrap/baodevtoolbox/handoffs/codex/advisor.md. This is the only modified tracked file. It is unstaged and can sync through project Git once Bao includes it. Nothing staged.
- Office has 893 untracked files. Preserve them in place. The following groups cover the full untracked set at checkpoint.
- Docs/ has ghi-chu-gameplay-bong-mau.md, image (1).png, image (2).png and source-analysis/bubble-wrap.md. baodevtoolbox/ has one recording under bao-ref/ and two other-provider notes under handoffs/deepseek/.
- Under baodevtoolbox/output/intro-debug/ (41): Intro-v2.mp4, Intro-v3.mp4, assets/{desk-v2,nod,sleep-v2,sleep,type-left,type-right,wordmark}.png, qa/*.jpg (26), qa/*.baseline (5) and qa/music.pcm.
- Other files under baodevtoolbox/output/: Bup-Bup-Hop-Qua-Ky-Uc-v1.mp4, Bup-Bup-QR.png, Bup-Bup.html, Unboxing-Gameplay-v1.mp4, unboxing-gameplay-v1.png, dream-intro/{film.jpg,music.pcm,review.jpg,score.txt} and memory-intro/{frames.jpg,music.pcm,review.jpg}.
- Other untracked output trees: bubble-factory-animatic/ (6), popspell-animatic/ (33), unboxing-animatic/ (14), unboxing-web-test/ (282) and unboxing-web-tools/ (498).

## Waiting on Bao

- [INTRO-INTEGRATION V4] Visual acceptance of the integrated transition and game feel.
