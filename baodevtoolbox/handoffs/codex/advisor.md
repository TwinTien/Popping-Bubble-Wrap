# gamejam11 / codex / advisor

Project: gamejam11 · Machine: office · Updated: 2026-12-21 · Session: UNBOXING-WEB v2 free play

## Doing

## Next

- UNBOXING-WEB v2 is ready for Bao's phone playtest. From src/ run npm run lan on a trusted network and open the displayed URL on a phone. Check the 220 ms hold, off-center pressure, early release, rapid pops, vibration, rubbing and Bơm lại. No physical phone tested yet.
- Bao explicitly selected projects/Popping-Bubble-Wrap/src/ for the web demo. PROJECT.md still has pending source and status pointers. No tracker was closed.

## Done

- Revision: 1fc0e48ea3815c212fd4dae0e96bb94364dc9aaf on Popping-Bubble-Wrap (office, local only).
- Subject: Polish bubble feedback and default to free play
- UNBOXING-WEB v2 free play defaults to 30 inflated silver pockets with manual refill. Bao temporarily disabled colored targets, memory, victory and failure. The memory mode remains available via freePlay in src/public/tuning.json.
- Both cameras share the pressure surface. Early release restores the film in 145 ms. Re-gripping preserves the shape and restarts the hold timer.
- Added combo audio, phased haptics, neighbor motion, color effects in memory mode and wave reinflation. Popped film retains a visible split and responds to rubbing without another pop. See src/README.md for tuning and asset provenance.
- Checks: 18/18 Node tests, offline build, staged diff and full commit verification passed. Chrome mouse and emulated touch covered all 30 pops, release, rubbing, refill and pause/reset on office. Only the vibration requests were simulated.
- Evidence on office: baodevtoolbox/output/Bup-Bup.html and baodevtoolbox/output/unboxing-web-test/free-start.png, free-hold.png, free-flat.png, free-rub.png and free-restored.png. Original concept preview: baodevtoolbox/output/Unboxing-Gameplay-v1.mp4.
- Docs/theme-doc.md is the original brief. NotebookLM research and English submission materials are separate jam deliverables.

## Uncommitted

- This tracked note is unstaged and can sync through project Git once included by Bao. No staged changes or push.
- Untracked files under Docs/ and local builds, tools and screenshots under baodevtoolbox/output/ remain excluded. Do not stage the output tree.
- Resume note: projects/Popping-Bubble-Wrap/baodevtoolbox/handoffs/codex/advisor.md.

## Waiting on Bao

- No pending implementation decisions. Bao controls playtest acceptance and task closure.
