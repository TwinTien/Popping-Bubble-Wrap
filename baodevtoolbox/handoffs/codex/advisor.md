# gamejam11 / codex / advisor

Project: gamejam11 · Machine: office · Updated: 2026-12-23 · Session: INTRO-DEBUG V4

## Doing

## Next

- Await Bao's review of V4. For another polish pass, start in baodevtoolbox/output/intro-debug/. Keep the prototype separate from src/ until Bao requests integration.
- To review, open Bup-Bup-Intro-Debug.html offline. Tap the scene for room audio, then Sleep for the lullaby and dream. Intro-v4.mp4 shows a 12 s idle loop followed by the 15.6 s sequence at 60 fps.

## Done

- Revision: 1d90a884f6af52284afa30c937222043920b78ef on main. Local origin/main pointed to the same revision at checkpoint. Codex did not push.
- V4 animates the programmer's posture and finger contacts, scrolling editor, synchronized room sound, steam, moonlit clouds, windows and two-way traffic. Preserve the title-free sky, Sleep button, S-curve transforming into the childhood river, and automatic parcel opening without hands.
- The final bubble board is a local mock. The canvas dispatches intro:ready at completion. No main-game code, level linking or save data changed. The project card still has pending source and status pointers.
- Evidence relative to baodevtoolbox/output/intro-debug/: index.html, Bup-Bup-Intro-Debug.html, Intro-v4.mp4, SOURCES*.txt. Rebuild with node pack.cjs. On office, node qa/smoke.cjs passed offline Chrome touch emulation for both pages, including sound, seek, replay, pop and refill. The 444 x 886 timing sample averaged about 59 fps. No physical phone test. Preview scripts rely on office tools in sibling output folders.
- Other committed session outputs under baodevtoolbox/output/ include imagegen/ concepts, memory-intro/ and dream-intro/ render sources, Bup-Bup-Hop-Qua-Ky-Uc.mp4 and Bup-Bup-Giac-Mo-Tuoi-Tho.mp4.

## Uncommitted

- Resume note: projects/Popping-Bubble-Wrap/baodevtoolbox/handoffs/codex/advisor.md. This is the only modified tracked file. It is unstaged and can sync through project Git once Bao includes it. Nothing staged.
- Office has 893 untracked files. Preserve them in place. The following groups cover the full untracked set at checkpoint.
- Docs/ has ghi-chu-gameplay-bong-mau.md, image (1).png, image (2).png and source-analysis/bubble-wrap.md. baodevtoolbox/ has one recording under bao-ref/ and two other-provider notes under handoffs/deepseek/.
- Under baodevtoolbox/output/intro-debug/ (41): Intro-v2.mp4, Intro-v3.mp4, assets/{desk-v2,nod,sleep-v2,sleep,type-left,type-right,wordmark}.png, qa/*.jpg (26), qa/*.baseline (5) and qa/music.pcm.
- Other files under baodevtoolbox/output/: Bup-Bup-Hop-Qua-Ky-Uc-v1.mp4, Bup-Bup-QR.png, Bup-Bup.html, Unboxing-Gameplay-v1.mp4, unboxing-gameplay-v1.png, dream-intro/{film.jpg,music.pcm,review.jpg,score.txt} and memory-intro/{frames.jpg,music.pcm,review.jpg}.
- Other untracked output trees: bubble-factory-animatic/ (6), popspell-animatic/ (33), unboxing-animatic/ (14), unboxing-web-test/ (282) and unboxing-web-tools/ (498).

## Waiting on Bao

- [INTRO-DEBUG V4] Bao owns visual acceptance and the decision to integrate later. No implementation blocker.
