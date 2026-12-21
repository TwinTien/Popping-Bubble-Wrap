# Bụp Bụp! — UNBOXING-WEB v2 · Memory

Portrait HTML5 Canvas game. Node.js 22+ runs the development tools. The game itself uses browser APIs and the files in `public/`. No runtime packages or remote services are required.

## Run from src

- `npm run dev` serves the source at http://127.0.0.1:5173/ with live reload on save. Set PORT to change the port.
- `npm test` runs the state machine tests with Node's test runner.
- `npm run build` writes a single offline `../baodevtoolbox/output/Bup-Bup.html`. Open it in a browser. The packer expects the four named JS modules with single-line relative imports and named declarations. Update the asset list and module order when adding files.
- `npm run lan` or `Choi-tren-dien-thoai.cmd` builds and serves only that snapshot on port 5174 at a fresh random path. Use the displayed link from a phone on the same trusted network. Keep the terminal open. Stop with Ctrl+C. Rerun after editing the source. The QR changes on each launch. LAN access depends on the host firewall and access point isolation.
- Optional QR support on another checkout: `npm install --prefix ../baodevtoolbox/output/unboxing-web-tools --no-audit --no-fund --ignore-scripts --save-exact qrcode@1.5.4`. Without it, the LAN URL still works.

## Play and tune

Press Play. Each of the five cells stays colored once shown. Only the current preview cell has a number and highlight. When the numbers disappear, tap the colored cells in order at any pace. Each press starts a pop animation without waiting for release. Repeated touches on a solved cell are ignored. A wrong selection or the review button repeats the same layout from the beginning. Swipe up from the lower edge after five hits. A new game samples five distinct positions from all 30 cells.

Edit `public/tuning.json`. Colors are ordered by demonstration step. Preview and animation durations are in milliseconds. They do not constrain player input. Swipe distance is measured in the logical 941 × 1672 canvas. Roll speed is a fraction per millisecond.

## Asset provenance and use

Internal concept test under the project's approved preview. Keep release clearance separate.

- `parcel.png` and `duck.png` are unchanged copies of the project's OpenAI ImageGen preview art from `baodevtoolbox/output/unboxing-gameplay-v1.png` and `unboxing-animatic/duck.png`, based on Bao's reference. OpenAI terms apply. Verify underlying reference rights before public release.
- `blue.wav`, `red.wav`, `red2.wav` are local Windows Zira voice renders from the same project preview, under Windows terms for internal evaluation. Replace or clear voice usage before distribution. No voice engine or font is bundled.
- `domes.webp` is an original procedural sprite atlas rendered from the project's `unboxing-animatic/domes.cjs`. The optional `tools/atlas.cjs` exporter uses the original local preview setup with @napi-rs/canvas. The shipped atlas is sufficient for normal development, builds and play. The film roll and Web Audio effects adapt the project's original procedural preview code. No third-party audio recordings or music are used.
