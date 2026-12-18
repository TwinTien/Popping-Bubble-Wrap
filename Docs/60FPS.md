# Init project để mượt 60 fps

Checklist khởi tạo cho một game mới dựng từ template này. Đọc trước khi viết frame đầu tiên:
gần như mọi thứ ở đây đã có sẵn trong `src/core/` và `src/config.ts` — việc của bạn là **giữ đúng
hợp đồng**, không phải tối ưu lại.

Điều duy nhất cần nhớ: **60 fps là một ngân sách 16.6 ms**, và ngân sách đó bị ăn bởi **số pixel
tô** trước, rồi mới tới code. Trên máy tầm trung, 1 triệu pixel thừa ≈ 3–5 ms; một `if` thừa ≈ 0 ms.
Vì thế thứ tự làm luôn là: chốt pixel → chốt vòng lặp → mới tới micro-optimize.

---

## 0. Ngân sách frame

```
mỗi frame:  [ update × N ]  +  [ render ]  +  [ phần còn lại của browser ]  ≤  16.6 ms
```

| Phần | Ngân sách gợi ý trên máy đích | Đo ở đâu |
| --- | --- | --- |
| `update(dt)` (logic, 60 lần/s) | ≤ 3–4 ms | `performance.mark` quanh closure update trong `src/main.ts` |
| `render(alpha)` (vẽ, ≤ 60 lần/s) | ≤ 8–10 ms | `performance.mark` quanh closure render |
| Dự phòng cho GC, compositing, audio | ≥ 2 ms | Performance panel, CPU throttle 4× |

Mục tiêu không phải "chạm 16.6 ms" mà là **còn dư 2–3 ms**. Chạm trần nghĩa là máy yếu hơn một
bậc (hoặc máy nóng lên) là tụt frame ngay.

---

## 1. Chốt bốn khối trong `src/config.ts`

Đây là toàn bộ "project setup". Đổi một số ở đây là renderer, vòng lặp và phần vỏ điện thoại
theo hết — nên chốt **trước** khi viết gameplay.

| Khối | Giá trị mặc định | Vì sao | Bẫy nếu bỏ qua |
| --- | --- | --- | --- |
| `VIEW` | `1080 × 1920` | Toạ độ logic, dọc 9:16. Mọi layout tính theo đơn vị này. | Hard-code `1080`/`1920` rải khắp scene → đổi tỷ lệ là vỡ layout. |
| `RENDER.maxBackingWidth/Height` | `1080 × 1920` | **Trần backing store** — chốt thật của chi phí pixel. | Phone DPR 3 vẽ 1170×2532 → 2.96 Mpx thay vì 2.07 Mpx → tụt frame. |
| `RENDER.maxDpr` | `3` | Trần phụ, để một DPR vô lý không bao giờ được yêu cầu. | — |
| `RENDER.maxViewWidth/Height` | `1440 × 2560` | Vùng "bleed" quanh safe area, để màn 20:9 thấy thêm cảnh thay vì viền đen. | Backdrop phải được vẽ tới kích thước này, không thì hở viền. |
| `RENDER.smoothing` | `true` | Vector/ảnh nét; đổi `false` cho pixel art. | Pixel art bật smoothing = nhoè cạnh; ảnh thật tắt smoothing = răng cưa. |
| `RENDER.background` | `#05070c` | Màu clear, cũng là màu letterbox. | Lệch màu → lộ viền khi canvas nhỏ hơn cửa sổ. |
| `TIMING.targetFps` | `60` | Bước mô phỏng cố định `1/60 s`. | Dùng `dt` thật → vật lý khác nhau trên 60/120/144 Hz. |
| `TIMING.maxFps` | `60` | Trần render; frame thừa trên màn 120/144 Hz bị **bỏ**. | Đặt > `targetFps` mà render không nội suy → hình bị "nhịp". |
| `TIMING.maxFrameDelta` | `0.25` | Cắt delta sau hitch, chống spiral of death. | Không cắt → sau một cú lag, game mô phỏng 5 phút trong 1 frame. |
| `TIMING.maxSubSteps` | `5` | Trần số bước bắt kịp mỗi frame. | Không có trần → máy chậm càng chậm (mỗi frame lại nhiều bước hơn). |
| `DISPLAY.*` | `true` | Fullscreen + lock dọc ở lần chạm đầu, overlay "xoay máy". | Khi dev trên desktop: đặt `fullscreenOnFirstGesture: false` để đỡ vướng. |

---

## 2. Vòng lặp: hợp đồng giữa `update` và `render`

Repo dùng **fixed timestep + render cap** (`src/core/loop.ts`). Ba lớp bảo vệ, không lớp nào phụ
thuộc màn hình:

1. **Logic luôn `1/60 s`** — máy 120 Hz không chạy nhanh hơn, máy 60 Hz không chậm hơn.
2. **Render bị cap 60** bằng **đồng hồ tích luỹ**: `requestAnimationFrame` vẫn bắn 120/144 lần/s,
   nhưng chỉ vẽ khi đã tích đủ `16.67 ms`. Tích luỹ (không phải ngưỡng "frame này ≥ 16.67 ms") là
   để màn 144 Hz rơi đúng 60 chứ không rơi về 48.
3. **Hitstop / slow-mo chỉ tác động mô phỏng** — `freeze()` và `timeScale` không chạm vào nhịp vẽ.

Cấu hình chuẩn (`src/main.ts`):

```ts
const loop = new Loop(update, render, {
  fixedStep: 1 / TIMING.targetFps,
  maxFps: TIMING.maxFps,
  maxFrameDelta: TIMING.maxFrameDelta,
  maxSubSteps: TIMING.maxSubSteps,
});
```

Bốn hệ quả bắt buộc khi viết scene:

- **`update` không được đọc đồng hồ thật.** Không `Date.now()`, không `performance.now()` trong
  đường update: mọi chuyển động tiến theo `dt`. Nếu không, `freeze()` (hitstop) và `timeScale`
  sẽ vô hiệu.
- **`update` phải deterministic.** `Loop.step()` gọi thẳng `updateFn(fixedStep)` rồi vẽ một lần —
  đó là cách chụp được đúng frame N. Dùng `ctx.rng` (có seed), không `Math.random()`.
- **`update` phải chịu được việc không được gọi.** Tab ẩn và hitstop chặn `update` nhưng **vẫn
  render**; state phải resume được mà không "nhảy" một đoạn thời gian.
- **`alpha` chỉ dùng khi `maxFps > targetFps`.** Ở mặc định `60/60`, 1 draw ≈ 1 update nên các
  scene hiện tại bỏ qua `alpha`. Nếu nâng `maxFps` lên 120, **bắt buộc** lưu state trước/hiện tại
  trong `update` và nội suy trong `render(alpha)`, không thì 2 draw cùng một state → hình nhịp.

Giới hạn không thể vượt: trình duyệt chỉ cho `requestAnimationFrame`, nên **không thể vẽ nhanh hơn
màn hình**. Màn 30 Hz (chế độ tiết kiệm pin) sẽ vẽ 30 — không có cách ép. Số trên overlay là trung
bình trượt, không phải hằng số tuyệt đối.

---

## 3. Canvas & context

- **`getContext('2d', { alpha: false })`** — bỏ kênh alpha, bớt compositing, nhanh hơn rõ rệt khi
  canvas phủ kín. Chỉ đổi sang `true` nếu thật sự cần nền trong suốt.
- **Canvas là khung thiết kế, không phải cả cửa sổ.** JS đo hộp chứa rồi đặt **CSS size** cho
  canvas (`src/core/render.ts`), backing store chỉ phủ vùng chơi; phần dư là nền trang cùng màu
  `RENDER.background`. Nhờ vậy không tốn pixel cho viền, và pointer map qua
  `renderer.toWorld()` vẫn đúng.
- **Chỉ gán `canvas.width/height` khi giá trị thật sự đổi.** Gán lại là cấp phát lại backing store
  và xoá trắng → hitch đúng lúc thanh địa chỉ co giãn / vừa vào fullscreen. Repo đã guard chỗ này;
  nếu game mới vẫn giật lúc fullscreen thì debounce `resize()`.
- **Một `setTransform` + một cặp `save/restore` mỗi frame.** Không lồng transform trong vòng vẽ.
  HUD dùng `renderer.beginScreen()` để không dính camera.
- **`imageSmoothingEnabled` đặt một lần**, không đặt lại mỗi `drawImage`.

---

## 4. Bốn luật vẽ (áp từ frame đầu)

1. **Lớp tĩnh bake một lần ra offscreen canvas.** Nền, khung bàn, gradient tối, mây, vignette…
   vẽ một lần lúc `enter`, mỗi frame chỉ còn 1 `drawImage`. Mẫu có sẵn:
   `enter()` trong `src/game/demoScene.ts` bake gradient nền vào một canvas
   duy nhất, và scene chỉ `drawImage` nó.
2. **`shadowBlur` và `ctx.filter` là kẻ giết 60 fps số 1** — chỉ được dùng **lúc bake**, không bao
   giờ trong `render()`. Cần bóng đổ cho item thì bake sẵn một sprite bóng, đừng bật `shadowBlur`.
3. **Cache mọi thứ "tạo ra"**: `createLinearGradient`, `createPattern`, `ctx.font = ...`,
   `measureText`, đường `Path2D`. Gọi mỗi frame là cấp phát + parse chuỗi mỗi frame.
4. **Không cấp phát trong `update` lẫn `render`**: không `{}`, `[]`, `.map()`, `.filter()`,
   template string, closure mới trong vòng lặp nóng. Một GC pause 3–10 ms là mất cả frame. Cần
   nhiều hạt/FX: dùng object pool, ghi đè phần tử cũ thay vì tạo mới.
5. (Kèm) **Gom lệnh theo state**: sắp theo `fillStyle`/`globalAlpha` thay vì đặt lại cho từng đối
   tượng; cắt bớt bằng `ctx.clip()` một lần (như bàn chơi clip theo hình chữ nhật bàn) thay vì
   kiểm tra từng ô.

---

## 5. Riêng `update()`

`update` chạy 60 lần/s nên các luật trên áp y hệt, cộng thêm:

- **Không cấp phát** — cùng lý do GC như trên, và tệ hơn: nếu `update` vượt 16.6 ms thì frame sau
  gọi nó 2–5 lần, càng chậm càng nhiều bước (spiral). `maxSubSteps` chỉ chặn sụp, không chữa đắt.
- **Không đọc/ghi DOM, không vẽ, không `console.log`** trong đường update. Log mỗi frame tự nó đã
  đủ gây giật khi mở DevTools.
- **Ranh giới rõ ràng**: quyết định trạng thái (match, rơi, phase, điểm) → `update`; vẽ và hit-test
  pixel → `render`. Đặt logic trong `render` thì tốc độ game phụ thuộc tần số màn hình; đặt vẽ
  trong `update` thì tốn gấp đôi.
- **Đọc input trong `update`, không trong `render`.** `input.endFrame()` chạy ngay sau
  `current.update(dt)` trong `src/main.ts`, nên edge (`pressed`/`released`) chỉ sống đúng một bước.
- **Việc nặng chạy mỗi frame phải đo.** Ví dụ trong repo: bàn chơi `resolveStep()` mỗi frame để
  cascade có thể nổ trong lúc cột khác còn rơi. Đúng về cảm giác, nhưng là chi phí lặp 60 lần/s —
  bàn to lên (9×9, nhiều FX) thì đo trước khi thêm luật.

---

## 6. Assets & audio

- **`await image.decode()`** sau `onload`, để lần `drawImage` đầu tiên không decode đồng bộ giữa
  frame. Mẫu: `loadSprite()` trong `src/core/assets.ts`.
- **Preload song song sau loading screen**, và chặn vào game bằng thanh tiến trình: ảnh + SFX +
  music chạy cùng lúc. Không decode trong lúc chơi — hitch đúng frame quan trọng nhất.
- **Audio: tạo/unlock `AudioContext` trong gesture đầu tiên** (`input.onGesture`), và
  `decodeAudioData` xong trước khi người chơi bấm Play. Context tạo ngoài gesture → bị suspend
  hoặc latency cao.
- **Ảnh lớn nên resample về đúng kích thước hiển thị** (1 design unit = 1 pixel master). Vẽ 4000 px
  xuống 200 px mỗi frame là chi phí sampling vô ích.

---

## 7. Vỏ điện thoại & độ trễ cảm giác

- **`touch-action: none`** trên `body` và `#game`. Thiếu nó, mỗi cú chạm phải chờ trình duyệt
  quyết định có scroll hay không → cảm giác trễ cả trăm ms dù fps vẫn 60.
- **Pointer Events + `setPointerCapture`**, chặn mặc định `contextmenu` / `selectstart` /
  `dragstart` / `gesturestart` / `touchmove`.
- **Chỉ theo một pointer**, bỏ qua ngón thứ hai (đã làm trong `src/core/input.ts`).
- **`preventDefault` cho Space / Arrow / Tab** để không cuộn trang khi chơi bằng bàn phím.
- **`viewport-fit=cover` + `100dvh`** để không bị thanh địa chỉ ăn mất phần dưới canvas.

---

## 8. Đo và xác minh — đừng đoán

1. **Overlay debug**: `` ` `` hoặc `?debug`. Đọc đúng ba số:
   - `draw` ≈ 60 — **số frame thực vẽ**, đây mới là thứ cần đúng. `fps` chỉ là tần số rAF.
   - `frame` ≤ 16.6 ms, và phải còn dư 2–3 ms.
   - dòng `canvas 1080×1920 @2.77x` — nếu khác 1080×1920 thì pixel budget đang bị vượt.
2. **Console**: `__GAME.loop.timeScale = 0.2` (soi chuyển động chậm), `__GAME.renderer.dpr`,
   `__GAME.scene`.
3. **DevTools Performance với CPU throttle 4×** — mô phỏng máy Android tầm trung. Đây là nơi lộ
   GC (hàng `Minor GC` đều đặn là dấu hiệu cấp phát trong frame).
4. **Điện thoại thật, cùng Wi-Fi**: dev server in địa chỉ LAN (`host: true`). Không có bước này thì
   mọi con số chỉ là máy bạn.
5. **Đo trên bản build**, không đo trên HMR: `pnpm build && pnpm preview` (hoặc `pnpm build:single`).
   Dev server chạy module chưa bundle + HMR nên không đại diện.

---

## 9. Checklist copy nhanh

```text
[ ] 1. VIEW đúng tỷ lệ; mọi toạ độ tính theo đơn vị logic, không hard-code px
[ ] 2. maxBackingWidth/Height = kích thước master (= pixel budget)
[ ] 3. TIMING: targetFps 60, maxFps 60, maxFrameDelta 0.25, maxSubSteps 5
[ ] 4. getContext('2d', { alpha: false }); canvas = khung thiết kế, không phải cửa sổ
[ ] 5. Guard canvas.width/height: chỉ gán khi giá trị đổi
[ ] 6. Bake mọi lớp tĩnh ra offscreen canvas (nền, khung, bóng, vignette)
[ ] 7. Cấm shadowBlur / ctx.filter trong render() — chỉ lúc bake
[ ] 8. Cache gradient, pattern, font, measureText, Path2D
[ ] 9. Không cấp phát trong update() và render() — pool cho hạt/FX
[ ] 10. update(): chỉ dt, không đồng hồ thật, không DOM, không log, deterministic
[ ] 11. Preload + image.decode() xong trước frame đầu; audio decode xong trước Play
[ ] 12. touch-action: none + pointer capture + chặn gesture mặc định
[ ] 13. AudioContext unlock ở gesture đầu tiên
[ ] 14. ?debug: draw ≈ 60, frame < 16.6 ms, canvas = 1080×1920
[ ] 15. Test trên điện thoại thật qua LAN, và đo trên bản build
```

---

## 10. Triệu chứng → nguyên nhân

| Triệu chứng | Nhiều khả năng là |
| --- | --- |
| `draw` thấp, `frame` ~16.6 ms | Render hoặc update quá đắt — đo tách hai bên bằng `performance.mark` |
| `fps` 60 nhưng `draw` 30 | Màn đang 30 Hz (tiết kiệm pin) — bình thường, không sửa được |
| Giật đúng lúc vừa vào fullscreen / thanh địa chỉ co | Backing store bị cấp phát lại → guard + debounce resize |
| Giật đều đặn mỗi vài giây | Cấp phát trong update/render → GC. Xem hàng GC trong Performance |
| Nét nhưng chậm trên Android tầm trung | Backing store vượt pixel budget, hoặc ảnh lớn bị thu nhỏ mỗi frame |
| Chạm bị trễ, kéo không dính | Thiếu `touch-action: none` / `preventDefault` / pointer capture |
| Mất frame đúng lúc nổ, lúc mở menu | Tạo gradient / filter / mảng particle ngay trong frame |
| Hình "nhịp" trên màn 120 Hz | `maxFps` > `targetFps` mà render không nội suy `alpha` |
| Tiếng trễ so với hình | `AudioContext` tạo ngoài gesture, hoặc decode audio trong lúc chơi |
| Game chạy nhanh gấp đôi trên màn 144 Hz | Logic dùng `dt` thật thay vì bước cố định, hoặc logic nằm trong `render` |

---

## 11. Những thứ **không** cần làm khi init

- **Không viết lại vòng lặp.** `src/core/loop.ts` đã xử lý fixed step, cap, pause, hitstop, resume.
- **Không chuyển sang WebGL "cho nhanh"** trước khi đo. Với 1080×1920 và vài trăm sprite,
  Canvas2D đủ; đổi renderer là đổi cả cách vẽ, cách debug và cách chụp ảnh.
- **Không tối ưu hàm toán, không inline thủ công.** V8 xử lý phần đó tốt hơn bạn nghĩ; chi phí thật
  nằm ở pixel và ở cấp phát.
- **Không bật `desynchronized: true`** mặc định — hành vi khác nhau giữa các trình duyệt và có thể
  gây tearing; chỉ thử khi đã đo và thấy latency input là nút cổ chai.
- **Không thêm thư viện animation/tween** chỉ để "cho mượt" — thêm một lớp cấp phát mỗi frame
  thường làm chậm hơn.

---

## Liên quan

- `src/config.ts` — toàn bộ số ở mục 1.
- `src/core/loop.ts`, `src/core/render.ts`, `src/core/input.ts` — hợp đồng ở mục 2, 3, 7.
