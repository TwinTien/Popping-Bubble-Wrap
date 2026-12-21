# Bụp Bụp! — UNBOXING-WEB v2 · Memory

Portrait HTML5 Canvas game. Node.js 22+ runs the development tools. The game itself uses browser APIs and the files in `public/`. No runtime packages or remote services are required.

## Run from src

- `npm run dev` serves the source at http://127.0.0.1:5173/ with live reload on save. Set PORT to change the port.
- `npm test` runs the state machine tests with Node's test runner.
- `npm run build` writes a single offline `../baodevtoolbox/output/Bup-Bup.html`. Open it in a browser. The packer expects the four named JS modules with single-line relative imports and named declarations. Update the asset list and module order when adding files.
- `npm run lan` or `Choi-tren-dien-thoai.cmd` builds and serves only that snapshot on port 5174 at a fresh random path. Use the displayed link from a phone on the same trusted network. Keep the terminal open. Stop with Ctrl+C. Rerun after editing the source. The QR changes on each launch. LAN access depends on the host firewall and access point isolation.
- Optional QR support on another checkout: `npm install --prefix ../baodevtoolbox/output/unboxing-web-tools --no-audit --no-fund --ignore-scripts --save-exact qrcode@1.5.4`. Without it, the LAN URL still works.

## Play and tune

Press Play. Each of the five cells stays colored once shown. Only the current preview cell has a number and highlight. When the numbers disappear, hold the colored cells in order until each pops. There is no time limit between choices. Repeated touches on a solved cell are ignored. A wrong pop spills water and repeats the same layout from the beginning. The review button repeats the layout on demand. Swipe up from the lower edge after five hits. A new game samples five distinct positions from all 30 cells.

All playable cells pop automatically at the hold threshold. Releasing early, sliding off a cell or cancelling a touch restores it without changing progress. The indentation follows the pointer within the cell. The 48° close-up follows the latest active hold, with priority given to a wrong pop. Silver pops do not advance the sequence, trigger a retry or pop again when rolled. If a silver cell becomes a target during the preview, it reinflates when revealed.

Edit `public/tuning.json`. Colors are ordered by demonstration step. Times are in milliseconds. `pressMs` (420) sets the hold threshold, `recoverMs` (160) controls reinflation and `retryMs` (1550) starts at the wrong pop. Swipe distance is measured in the logical 941 × 1672 canvas. Roll speed is a fraction per millisecond.

## Asset provenance and use

The close-up angle is baked into `domes.webp`. Rebuild the atlas after changing `profileDegrees`.

Internal concept test under the project's approved preview. Keep release clearance separate.

- `parcel.png` and `duck.png` are unchanged copies of the project's OpenAI ImageGen preview art from `baodevtoolbox/output/unboxing-gameplay-v1.png` and `unboxing-animatic/duck.png`, based on Bao's reference. OpenAI terms apply. Verify underlying reference rights before public release.
- `blue.wav`, `red.wav`, `red2.wav` are local Windows Zira voice renders from the same project preview, under Windows terms for internal evaluation. Replace or clear voice usage before distribution. No voice engine or font is bundled.
- `wrap.png` is the unchanged 992 × 1586 reference supplied by Bao for this demo. Use is limited to project evaluation pending release clearance. The cover omits one plain row to fit 5 × 6. Play uses the intact and flattened regions as sprites. The center of each cyan or rose target masks the sample digit, so the live number can disappear without losing the color. The sample HUD is not drawn.
- `domes.webp` is an original procedural atlas for pressing, rupture and the oblique view. Rebuild with `node tools/atlas.cjs` from `src/` using @napi-rs/canvas 1.2.1 (MIT) in the project's local preview tools. The packaged WebP is sufficient for builds and play. The roll and Web Audio effects use the project's original procedural preview code.
