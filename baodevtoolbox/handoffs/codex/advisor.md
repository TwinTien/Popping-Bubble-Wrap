# gamejam11 / codex / advisor

Project: gamejam11 · Machine: office · Updated: 2026-12-21 · Session: Unboxing concept to mobile web prototype

## Doing

- TASK_ID: UNBOXING-WEB (local handoff label) · VERSION: v1. Bao approved the Unboxing gameplay preview and requested the first playable HTML game for phone browsers in a new session. This is an idea test. Implementation has not started. No playtest yet.
- Revision: Popping-Bubble-Wrap @ 6172ff8 on office. The project Git root containing Bao's Docs is projects/Popping-Bubble-Wrap. PROJECT.md still lists the source and status as pending. No approved code location or tracker was specified.
- Next: After Bao confirms continuation, resolve the source reference per studio/DSH-SCOPE.md before source work. Inspect the confirmed project instructions and existing layout. Build one portrait HTML/CSS/JS touch loop. Give Bao a working phone test path and report which devices were actually tested. No Unity or public deployment requested.
- Reference: use the latest Unboxing design, superseding the wizard and factory explorations. Warm open cardboard parcel, 5 columns x 6 rows of translucent air pockets, duck mascot and landscape instruction phone on the upper flap. Vietnamese UI, spoken English colors, no musical note icons.
- Guide: duck calls Blue → Red → Blue → Red Red. Show the full five-color strip, current beat and matching board target. Preview targets (row, column, 1-based): (2,2), (1,4), (4,3), (3,5), (5,5). Demo offsets 0, 1, 2, 3, 3.5 s. Repeat those intervals for player input. Timing and positions are tunable preview defaults.
- Play: touch down on the indicated bubble on beat, briefly hold (~180 ms), then pop. Early release rebounds. Use one contact/progress state for both the actual bubble and an enlarged oblique view on the in-game phone. The real finger hides the target. Both views must show intact dome → pressed dent → audible rupture → fully collapsed wrinkled plastic on the same frame. Keep the flattened result visible briefly, mark each success. Handle wrong taps, missed beats and touch cancellation with a retry. Do not autoplay the user's actions.
- Payoff: after five successful pops, prompt an upward swipe from the lower edge. Roll the wrap up with the finger, triggering the other 25 pops in staggered rows. Crinkle, varied crisp pops, reveal the matching propeller duck toy, confetti and squeak. Include replay. Smoke-test hold/release, quick double red, audiovisual sync, swipe clear, reveal and replay. Unlock audio from a user gesture and keep the board usable without page scrolling.

## Uncommitted

- Office Git status before handoff: untracked Docs/image (1).png (Bao's supplied reference), baodevtoolbox/handoffs/ and baodevtoolbox/output/ (preview materials and local render dependencies). No tracked changes, staging or commit. The note can sync via project Git once Bao includes it. Untracked previews will not automatically follow. Avoid staging the output tree.
- Resume note relative to studio: projects/Popping-Bubble-Wrap/baodevtoolbox/handoffs/codex/advisor.md.

## Waiting on Bao

- [UNBOXING-WEB v1] If the source is still pending when coding starts, confirm the source/location for the HTML prototype with Bao. This does not block note-only resume.

## Done

- Bao approved the concept after reviewing the 17.3 s portrait preview. Evidence relative to the project on office: baodevtoolbox/output/Unboxing-Gameplay-v1.mp4 (1080x1920, 60 fps), baodevtoolbox/output/unboxing-gameplay-v1.png and baodevtoolbox/output/unboxing-animatic/sync.jpg. Timings: 0–5.45 s guide, 5.45–11.44 s user, 11.44–17.3 s swipe and reward.
- Preview source in baodevtoolbox/output/unboxing-animatic/: timing.cjs, domes.cjs, movie.cjs, score.cjs and duck.png. These are offline animation references with a simulated hand and Windows voice, not browser runtime code. Artwork generated via ImageGen using Bao's supplied reference. Review rights before release.
- Original brief: Docs/theme-doc.md. NotebookLM research and any English submission document remain separate jam deliverables. Current request is the playable phone test.
