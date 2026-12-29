# gamejam11 / codex / codex

Project: gamejam11 · Machine: home · Updated: 2026-12-29 · Session: game_play / dbaf45d

## Doing

## Next
Await Bao's playtest feedback or next request. Bao confirmed src as game source and baodevtoolbox/output/ for local builds despite pending PROJECT.md pointers.

## Uncommitted
- This tracked handoff can sync via project Git after Bao commits it. No pending src changes. Existing advisor.md edits remain separate. Generated HTML, demos, screenshots and browser profiles under baodevtoolbox/output/ remain outside the gameplay commit.

## Waiting on Bao
None.

## Done
- Story campaign, package 2.0.0, no separate ticket. Local game_play revision dbaf45d. No push.
- Three fixed skippable lessons. Duck, two toys with 3-2-1 clues and a guided 1 beside the second toy, then create and upgrade a color. Gold rims mark remaining cells per discovered toy.
- Tap or hold. From level 3, every third manual pop spawns a nearby color. Levels 4-7 easy, 8-10 medium, 11-12 hard. Completing level 12 unlocks Endless and Mystery with classic rules.
- From src run node --test tools/game.test.mjs (175 passed) and node tools/build.mjs. Full build baodevtoolbox/output/Bup-Bup.html. Edge mobile emulation 390x844 checked the second clue, upgrade, skip and mode choice. Evidence under baodevtoolbox/output/ includes merged-one.png and story-win.png. No physical phone test.
