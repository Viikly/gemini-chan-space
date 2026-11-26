# Overnight Autonomous Swarm — Morning Report

**Repository**: `e:\Gemini\gemini-chan-space` (`aster.viikly.com`)  
**Branch**: `auto/overnight-swarm`  
**Baseline Commit**: `1a24776` (`chore: snapshot pre-swarm baseline on auto/overnight-swarm`)  
**Acceptance Bar**: ≥ 5 full closed-loop rounds of Upgrade → Multi-Viewport Browser QA (`1440x900`, `1920x1080`, `390x844`) → Ruthless Critique → Fixes & Re-verification → Clean Conventional Commits.

---

## Round 0 — Pre-Swarm Baseline Snapshot

- **Commits**:
  - `1a24776` — `chore: snapshot pre-swarm baseline on auto/overnight-swarm`
  - `49b43db` — `docs: initialize overnight swarm morning report`
- **Automated Checks**:
  - `npx oxlint`: 0 warnings, 0 errors
  - `npx vite build`: Passed (1.11s)
  - Dev Server: `http://localhost:5173` live (HTTP 200)
- **Baseline QA Audit (`@qa`)**:
  - Functional baseline (0 console/page/HTTP errors, 0 broken images), **failed quality bar** on:
    - **P0**: `HEAD /models/gemini-chan.glb` StrictMode `net::ERR_ABORTED`; `390x844` `/` barycenter star labels clipped off-screen; sluggish `/` Core HUD `fadeIn` + inline `<style>` tags; `(Esc)` keyboard hint shown on mobile.
    - **P1**: `390x844` LandingHero H1 orphan wrap (`我`); `/aster` desktop H1 & profile card orphan wraps, truncated gallery outfit titles, uneven radio card heights; `/aster` & `/viikly` overcrowded 2-line mobile headers missing cross-sector jump; `/aster` `01 / 03` counter line split; `/viikly` broken `PROJ-01` & `|` metadata wraps.
    - **P2**: Generic flat dark glass surfaces & muddy neon shadows.

---

## Round 1 — Core Engineering Hardening & Obsidian Observatory System

- **Commits**:
  - `3e53721` — `feat(visual): establish obsidian observatory design system and fix Round 0 typography/layout defects`
  - `03654fd` — `fix(core): eliminate GLB HEAD abort, clamp mobile binary star framing, and harden stage lifecycle`
  - `125624c` — `docs: record Round 0 baseline audit and Round 1 rollout in MORNING_REPORT`
  - `48b6312` — `fix(visual): eliminate Round 1 mobile middot/thumbnail glitches and desktop orphan lines`
  - `b825f63` — `fix(core): guard StarfieldCanvas negative arc radius, prevent 2.5D/3D ghosting, and balance locked panel copy`
- **Core Evolutions**:
  - **Visual System (`@visual`)**: Established `--obs-*` tokens, layered obsidian glass surfaces (`.obs-panel`, `.obs-panel-gold`, `.obs-card`, `.obs-card-gold`), grain/vignette/starlight & blueprint grids, centralized keyframes in `src/index.css`; fixed all Round 0 P1 mobile headers, orphan wraps, truncated gallery titles, radio card heights, and `/viikly` pill wraps.
  - **Engineering (`@engineer`)**:
    - Replaced per-mount `HEAD` + `loadAsync` in `GeminiModelStage.jsx` with a single-flight module-level `ArrayBuffer` cache + `GLTFLoader.parseAsync()` (0 aborted requests, instant 3D ↔ 2.5D remount), WebGL context-loss listeners, and pre-ready first-frame render.
    - Clamped mobile orbital semi-major axis + star label pills inside viewport margins in `StarfieldCanvas.jsx`, elevated mobile locked-star anchor above bottom cards, added depth-layered twinkling starfield, offscreen nebula sprites, resize rescaling, and particle pool cap (240).
    - Removed inline `<style>` from `App.jsx`, wired crisp `.obs-hud-enter` + `.holo-pop-*` animations, hid `(Esc)` on mobile, added GPU radial warp veil, scroll restoration, per-route titles, and keyboard focus guards.
    - Eliminated 3.6s unused blink/earTwitch re-renders in `useGeminiPersona.js`; added rAF-throttled 2.5D look tracking, keyboard-safe particle spawn coordinates, and unmounted 2.5D HoloCard cleanly when 3D mode is active.
- **QA Critiques & Fixes**:
  - Round 1 initial QA caught 2 P0 defects (`StarfieldCanvas` negative `ctx.arc` radius crash on `1920x1080` when `rAF` timestamp preceded `setTimeout` `performance.now()`; 2.5D HoloCard ghosting atop 3D stage) + 5 P1 typography/thumbnail nitpicks. All fixed in `48b6312` & `b825f63` and verified fixed across all 3 viewports!
- **Automated Checks**: `npx oxlint` (0 warnings, 0 errors), `npx vite build` (844ms, 0 errors).
- **Verification**: **ROUND 1 QA PASS** (`1440x900`, `1920x1080`, `390x844` — 0 console/page/network/image errors, 0 overflows, 0 orphans).

---

## Round 2 — Bespoke Interactive Observatory & Atmospheric Depth

- **Commits**:
  - `74e515f` — `feat(core): add velocity comet trails, periastron shimmer, 1/2/3/Enter shortcuts, and 3D camera reset`
  - `bb9c55c` — `feat(visual): add interactive chronicles modal, live radio equalizer, 2.5D filigree, and Viikly telemetry dossier`
  - `8a6f2c0` — `docs: record Round 2 rollout in MORNING_REPORT`
  - `f76c284` — `fix(visual): fix Viikly mobile filter label, balance project/modal copy, and add radio Play/Pause a11y`
  - `8294b43` — `fix(core): route 1/3->Enter warp focus to locked CTA and fix 3D reset button accessible name`
- **Core Evolutions**:
  - **Engineering (`@engineer`)**:
    - Added galactic core nebula haze, Keplerian reference ellipse hairline, velocity-responsive comet tails with white-hot core filaments, and periastron gravitational flux arc/shimmer in `StarfieldCanvas.jsx`.
    - Added power-user keyboard navigation (`1` = Aster, `2` = Barycenter, `3` = Viikly, `Enter` = warp into locked core) with desktop `<kbd>` keycap hints and harmonized top observatory `<nav>` with coordinate bar in `App.jsx`.
    - Added smooth damped 3D camera reset (micro-button + canvas double-click) and bespoke concentric astrolabe 3D loader in `GeminiModelStage.jsx` & `InteractiveGeminiStage.jsx`.
  - **Visual & Interactive (`@visual`)**:
    - Built clickable Chronicles reading modal (`Esc`/backdrop/`ArrowLeft`/`ArrowRight`), Now Resonating radio bar with animated 4-bar CSS equalizer & Play/Pause toggle, compact `grid-cols-2` mobile profile grid, and observatory footer in `AsterPage.jsx`.
    - Elevated `GeminiHoloCard.jsx` with 4-corner celestial filigree ticks, 45° astrolabe markings, richer prismatic foil shimmer, and crisp form-switch transitions.
    - Redesigned `ViiklyPage.jsx` with asymmetric 2-column desktop hero + Lab Telemetry readout (`52.03°N · 8.53°E`), interactive domain filter pills (`ALL / ROBOTICS & SIM / GRAPHICS & WEB`), 3-column engineering spec metrics, hover sheen, and Maker-Lab footer.
- **QA Critiques & Fixes**:
  - Round 2 initial QA caught `/` `1`/`3` -> `Enter` focus hijack by stale frame pill, `重置视角` `aria-label` mismatch, mobile 3rd filter pill `WEB & SIM` mislabeling, and 3 minor CJK orphan wraps. All fixed in `f76c284` & `8294b43` and verified passing across all 3 viewports!
- **Automated Checks**: `npx oxlint` (0 warnings, 0 errors), `npx vite build` (805ms, 0 errors).
- **Verification**: **ROUND 2 QA PASS** (`1440x900`, `1920x1080`, `390x844` — 0 console/page/network/image errors, 0 overflows, all new interactive flows verified).

---

## Round 3 — Live Physics Telemetry, 3D Turntable & Interactive Deep-Dive

- **Commits**:
  - `93cf152` — `feat(core): add 5Hz live Keplerian telemetry, tap gravity ripples, 3D auto-turntable, and affection milestones`
  - `3cd8886` — `feat(visual): add expandable Viikly blueprint drawers, radio prev/next+commentary, modal scroll lock, and FORM 02 radar`
  - `2dc5f8d` — `docs: record Round 3 rollout in MORNING_REPORT`
  - `1ac04af` — `fix(core): split 3D auto-orbit and reset-view pills to opposite corners to clear cat ears`
- **Core Evolutions**:
  - **Engineering (`@engineer`)**:
    - Added 5 Hz zero-rerender DOM-ref Keplerian telemetry (`ν` true anomaly, exact vis-viva `v/v₀` velocity ratio, `✦ PERIASTRON` close-approach glow badge) on `/` in `StarfieldCanvas.jsx` + `App.jsx`.
    - Added violet-gold tap gravity ripples perturbing nearby stardust on `/` empty-space clicks.
    - Added 3D `自动巡航` (auto-turntable) toggle respecting `prefers-reduced-motion` and pausing cleanly on drag, affection `90%+`/`100% MAX` milestone shimmer badges, and concise touch-native mobile hints (zero orphans) in `GeminiModelStage.jsx` + `InteractiveGeminiStage.jsx`.
  - **Visual & Interactive (`@visual`)**:
    - Added expandable Engineering Blueprint Drawers (`01 ARCHITECTURE` / `02 CHALLENGES` / `03 OUTCOMES`, `aria-expanded`, `aria-controls`) on `PROJ-01/02/03` in `ViiklyPage.jsx`.
    - Upgraded `/aster` Now Resonating Radio Console with Prev/Next track controls, 1-line Aster commentary per track, and animated resonance sweep bar; added clean modal body scroll lock (`overflow: hidden` + cleanup) and compact single-row mobile gallery pills in `AsterPage.jsx`.
    - Added concentric astrolabe radar pulse on `FORM 02` standby emblem in `GeminiHoloCard.jsx` and top-edge specular card gleams in `src/index.css`.
- **QA Critiques & Fixes**:
  - Round 3 initial QA caught 1 P1 visual overlap where `自动巡航` + `重置视角` placed side-by-side at top-right encroached on Gemini-chan's glowing cat ear on `390x844`. Fixed cleanly in `1ac04af` by splitting `自动巡航` (top-left) and `重置视角` (top-right) to opposite corners — verified clear on all 3 viewports!
- **Automated Checks**: `npx oxlint` (0 warnings, 0 errors), `npx vite build` (734ms, 0 errors).
- **Verification**: **ROUND 3 QA PASS** (`1440x900`, `1920x1080`, `390x844` — 0 console/page/network/image errors, 0 overflows, 0 CJK orphans across all 8 states).

---

## Round 4 — Signature Craft, Mobile Live Telemetry & Deep Cohesion

- **Commits**:
  - `dba3884` — `feat(core): add mobile live Keplerian telemetry strip, WebGL context-loss fallback, dynamic titles, and affection shimmer`
  - `0f99d36` — `feat(visual): add LandingHero eyepiece reticle, Chronicle read-state, metallic filigree, and Viikly milestone timeline`
  - `6158db1` — `docs: record Round 4 rollout in MORNING_REPORT`
- **Core Evolutions**:
  - **Engineering (`@engineer`)**:
    - Added zero-rerender mobile single-line Keplerian readout (`ν · v/v₀` + `PERIASTRON` pulse) in `/` Barycenter free view (`StarfieldCanvas.jsx` + `App.jsx`).
    - Upgraded dynamic per-route `document.title` (`aster.viikly.com · 双子星轨总枢纽`, `Aster · 星空猫娘的灵感观测台`, `Viikly · 极客造物局与工程实验室`), `index.html` title alignment, and clean route-transition focus reset.
    - Hardened `GeminiModelStage.jsx` with 3s GPU `webglcontextlost` auto-fallback to 2.5D and immediate `webglcontextrestored` render.
    - Enhanced `InteractiveGeminiStage.jsx` `90%+ ✦ 共鸣` & `100% MAX` affection milestone shimmer badges with `aria-live="polite"`.
  - **Visual & Interactive (`@visual`)**:
    - Added bespoke observatory eyepiece SVG reticle watermark + `.obs-egg-swap` cross-glide transition in `LandingHero.jsx`.
    - Added Chronicle session read-state (`已阅 ✓`, `N / 3 READ` counter, `再次阅读`, desktop `← / → 切换` modal hint) in `AsterPage.jsx`.
    - Upgraded `GeminiHoloCard.jsx` `CornerFiligree` to reflect active form metallic accents & smooth radial mood aura transitions.
    - Added interactive 3-node Engineering Milestone Timeline strip + `全部展开 / 全部收起` power-reader toggle in `ViiklyPage.jsx`.
- **QA Critiques & Fixes**:
  - Passed on first pass with 0 console/page/network/image errors, 0 overflows, and 0 CJK orphans; `@qa` noted 3 final micro-optical polish items for Round 5 (mobile telemetry centering, mobile `/viikly` `全部展开` alignment, `FORM 03` `开普勒` line break).
- **Automated Checks**: `npx oxlint` (0 warnings, 0 errors), `npx vite build` (734ms, 0 errors).
- **Verification**: **ROUND 4 QA PASS** (`1440x900`, `1920x1080`, `390x844` — all interactive flows verified).

---

## Round 5 — Final Luxury Craft & Optical Perfection Pass

- **Commits**:
  - `4803d8a` — `polish(core): center mobile live telemetry pill, keep 390px stage header single-row at 90%/100%, and align production meta`
  - `d5b23b3` — `polish(visual): align mobile Viikly expand-all header, prevent FORM 03 compound split, and unify tactile focus states`
  - `ae5b146` — `docs: record Round 5 rollout in MORNING_REPORT`
- **Core Evolutions**:
  - **Engineering (`@engineer`)**:
    - Collapsed inactive `PERIASTRON` badge with `hidden data-[active=true]:inline-flex` inside a centered obsidian telemetry pill so mobile `/` Barycenter live telemetry (`ν · v/v₀`) sits dead-center above `重返沉睡星壳`.
    - Tightened `<sm` padding/sizing on `InteractiveGeminiStage.jsx` top bar (`flex-nowrap`) so mode toggle + `90%+ ✦ 共鸣` / `100% MAX` affection milestone badge stay razor-crisp on 1 single row at `390px`.
    - Aligned `index.html` `theme-color` (`#05040d` matching `--obs-void`), OG/Twitter titles & observatory descriptions.
  - **Visual & Optical (`@visual`)**:
    - Paired right-aligned `全部展开 / 全部收起` cleanly with `SELECTED WORKS` header on `<md` mobile in `ViiklyPage.jsx` (eliminating lone wrapped pill below filter bar).
    - Tightened `FORM 02` & `FORM 03` descriptions in `characterForms.js` to uniform single-line desktop cadence (zero `开\n普勒` compound splits or form-switch height jumps).
    - Unified `focus-visible` rings & damped `active:scale-[0.98]` tactile states across `/aster` & `/viikly` footers and modal controls.
- **QA Critiques & Fixes**:
  - Verified clean on first pass across all 3 viewports (`1440x900`, `1920x1080`, `390x844`): dead-center mobile live telemetry, single-row `390px` `/aster` `92% | ✦ 共鸣` stage top bar, aligned mobile `/viikly` `全部展开`, uniform single-line desktop `FORM 01/02/03` descriptions.
- **Automated Checks**: `npx oxlint` (0 warnings, 0 errors), `npx vite build` (753ms, 0 errors).
- **Verification**: **FINAL ROUND 5 QA PASS — FULL SIGN-OFF ACHIEVED** (`0` console/page/network/image errors, `0` overflows, `0` clipped text, `0` CJK orphan wraps across `/`, `/aster`, `/viikly` on `1440x900`, `1920x1080`, `390x844`).

---

## Final Summary & Verification Matrix

| Round | Scope | Key QA Catches Resolved | Verdict |
| :--- | :--- | :--- | :--- |
| **Round 0** | Pre-swarm baseline snapshot (`1a24776`) | Cataloged `HEAD` GLB abort, mobile label clipping, sluggish HUD fade, mobile headers & CJK orphans | Baseline |
| **Round 1** | Obsidian design system, GLB single-flight cache, mobile orbital clamping | Fixed `rAF` negative `ctx.arc` crash (`1920x1080`), 2.5D/3D ghosting, mobile middots & thumbnail loading | **PASS** |
| **Round 2** | Velocity comet tails, `1/2/3/Enter` shortcuts, 3D reset, Chronicles modal, live EQ radio, Viikly telemetry hero | Fixed `1/3 -> Enter` focus hijack, `重置视角` accessible name, mobile `WEB & 3D` label, modal/project wraps | **PASS** |
| **Round 3** | 5Hz live Keplerian `ν` & `v/v₀` telemetry, tap gravity ripples, 3D auto-turntable, Viikly blueprint drawers, modal scroll lock | Split `自动巡航` (top-left) & `重置视角` (top-right) to clear cat ears on `390x844` | **PASS** |
| **Round 4** | Mobile live telemetry strip, dynamic titles, WebGL context-loss fallback, eyepiece reticle, Chronicle read-state, Viikly milestone timeline | Zero P0/P1 defects; logged 3 optical perfection targets for Round 5 | **PASS** |
| **Round 5** | Optical centering, single-row `390px` `90%+` stage bar, mobile `全部展开` header alignment, `FORM 03` single-line cadence, production meta | All 4 optical targets verified pixel-perfect across `1440x900`, `1920x1080`, `390x844` | **FINAL PASS** |

---

## Future Ideas & Post-Swarm Notes

1. **`FORM 02` Full Illustration Drop-In**: `characterForms.js` and `GeminiHoloCard.jsx` already feature a dedicated radar standby slot for `FORM 02` (`比勒费尔德雨夜 · 宅家卫衣`); drop `public/images/gemini-form-02.webp` and wire its `image` path to unlock the full 3-form collection.
2. **Optional Web Audio Soundscape**: Wire the `/aster` Resonance Radio Play/Pause toggle and `/` periastron slingshot to subtle synthesized Web Audio chimes/ambient pads (opt-in muted by default).
3. **Three.js Chunk Splitting**: Configure `build.rolldownOptions.output.codeSplitting` in `vite.config.js` to separate `three` core from `GLTFLoader`/`OrbitControls` if further initial `/aster` bundle optimization is desired.
4. **Branch Ready for Review**: All work sits cleanly on local branch `auto/overnight-swarm` (not pushed to remote). Inspect `git log main..auto/overnight-swarm` and merge to `main` when ready!

---

## QA 21 项专项清零清单

针对外部 QA 在 `auto/overnight-swarm`（`9564cab`）复测提出的 21 项问题，已完成逐条定位、分批修复、真实浏览器多端复测（内置浏览器代理 `1440×900` / `1920×1080` / `390×844` + 本机 Chrome CDP `--disable-webgl2` / `Fetch` 拦截 / `Emulation.setEmulatedMedia` / `Runtime.consoleAPICalled`）与全量构建校验，全部 **21 项清零通过**。

| 编号 | 级别 | 修复措施与改动位置 | 实机复测结果 |
| :--- | :--- | :--- | :--- |
| **01** | P1 | `src/utils/deviceCapability.js` 收紧为严格 `getContext('webgl2')`；`src/components/gemini/GeminiModelStage.jsx` 对 `WebGLRenderer`/`PMREMGenerator` 初始化加 `try/catch` 降级；`src/components/InteractiveGeminiStage.jsx` 外套 `Stage3DErrorBoundary`。 | **PASS**：真实 Chrome 启动参数 `--disable-webgl2`（保留 WebGL1）直访 `/aster` 1440×900，零报错自动进入 `2.5D 灵动看板` 渲染完整页面（25 个按钮，FORM 01 正常显示）。 |
| **02** | P1 | 新增 `src/components/RouteErrorBoundary.jsx`；`src/App.jsx` 包裹 `/aster`/`/viikly` 懒加载路由，静默捕获预加载异常，记录失败路由并在重试或返回再进时重建 `React.lazy`（若 V8 模块表已缓存失败则安全重载）。 | **PASS**：CDP 拦截 `ViiklyPage` 返回 HTTP 503 后点击「跃迁至造物局」，渲染熔断恢复卡（无白屏）；恢复 200 后浏览器后退正常回到 `/`，再进入 `/viikly` 正常加载。 |
| **03** | P2 | `src/components/gemini/GeminiModelStage.jsx` 引入模块级 `AbortController` 与 `resetModelFetch()`，在 15s `LOAD_TIMEOUT` 触发时中止挂起请求并清空失败的缓存 Promise；正常切换卸载不中止请求。 | **PASS**：CDP 挂起首次 `gemini-chan.glb` 请求 >15.5s 后页面平滑降级为 2.5D 并显示「未就位」；放行后点击「3D 星核立体」立即发出第 2 次 GLB 请求（总请求数 2）并成功渲染 3D。 |
| **04** | P2 | `src/pages/AsterPage.jsx` 在手记弹窗开启期间对背景 `<header>`/`<main>` 施加 `inert`，开启时聚焦关闭按钮、弹窗内锁定 `Tab`/`Shift+Tab` 焦点环、关闭时焦距归还原触发卡片按钮。 | **PASS**：三视口（1440×900 / 1920×1080 / 390×844）连续按 7~8 次 `Tab` 焦点始终留在 `role="dialog"` 内部，`Enter` 仅操作弹窗内按钮，关闭后归还焦点。 |
| **05** | P2 | `src/App.jsx` 在核心态 `Enter` 键监听中放行所有原生聚焦按钮/链接（移除对参考系胶囊的例外覆盖）；数字键 `1`/`3` 已将焦点切至锁定面板主跃迁 CTA。 | **PASS**：`1440×900` 与 `1920×1080` 下点击「ASTER 参考系」后 `Tab` 移至「质心共舞」按 `Enter`，页面留守 `/` 并切换至 `BARYCENTER FREE`；`1/3 + Enter` 仍正常跃迁。 |
| **06** | P2 | `src/App.jsx` 解析 URL `#hash` 与 `?domain=` 传入 `AsterPage`/`ViiklyPage`（含递增 `entrySeq`），子入口直达 `/aster#chronicles`、`/aster#radio`、`/viikly?domain=robotics#projects`、`/viikly?domain=web#projects`；两子页分别滚动锚定对应区块与筛选。 | **PASS**：桌面与移动端点击「二次元美学歌单」直达 `/aster#radio` 电台区（`Radio` 标题入屏）；点击「全栈 AI 造物工具」直达 `/viikly?domain=web#projects`，激活 `GRAPHICS & WEB`（仅显示 `PROJ-03`，01/03）。 |
| **07** | P2 | `src/components/gemini/characterForms.js` 与 `GeminiHoloCard.jsx` 为 `FORM 01`/`02`/`03` 分别配置贴合人体比例的独立 `hitZones`（其中 `FORM 03` `head` 6%–21%、`face` 21%–34%、`tail` 34%–92%）。 | **PASS**：`390×844` 与 `1440×900` 下切换到 `FORM 03`/`FORM 01` 点击面部中央精确触发 `戳戳脸颊`（`MOOD · BLUSH`），点击猫耳触发 `摸摸猫耳`（`MOOD · HAPPY`），点击下摆触发 `ANGRY`。 |
| **08** | P2 | `src/components/StarfieldCanvas.jsx` 改为使用实时焦点偏移系数 `factorA`/`factorB` 分别绘制 Aster（`±factorA`）与 Viikly（`±factorB`）的真实开普勒参考椭圆，替换原先固定 `0.5` 倍偏移的单椭圆。 | **PASS**：`1440×900` 「质心共舞」多帧实测（近星点与远星点），紫星与金星中心均精准贴合各自颜色的开普勒参考椭圆（0px 偏移）。 |
| **09** | P2 | `src/index.css` 新增受 `@media (prefers-reduced-motion: reduce)` 控制的 `.obs-hero-collapse`；`LandingHero.jsx` 与 `App.jsx` 在减弱动态偏好生效时跳过 750ms 缩放旋转闪光过场，改为 150ms 克制透明淡出并禁用容器缩放。 | **PASS**：Chrome CDP 启用 `prefers-reduced-motion: reduce` 点击「踏入星穹」，全过程 `animationName/transform/filter` 均为 `none`，约 150ms 平滑进入双星视图。 |
| **10** | P2 | `src/App.jsx` 的 `onWheel` 监听首行拦截 `e.ctrlKey || e.metaKey || e.altKey`，清零累计位移并直接返回。 | **PASS**：`1440×900` 欢迎页按住 `Control` 向下滚轮（`deltaY=120`），等待 600ms 后仍停留在欢迎首屏，未误触发唤醒。 |
| **11** | P2 | `src/pages/AsterPage.jsx` 打开手记弹窗时同时锁定 `document.documentElement` 与 `document.body` 的 `overflow: hidden`，面板增加 `overscroll-contain`，并在遮罩层拦截非消费范围内的 `wheel`/`touchmove` 事件。 | **PASS**：三视口下指针置于弹窗中央及遮罩多次向下滚动（`mouse.wheel(0, 400)`），关闭后背景页面纵向位移严格为 `0px`。 |
| **12** | P3 | `src/index.css` 将 `html, body` 从 `overflow-x: hidden; overflow-y: auto` 改为 `overflow-x: clip`；`AsterPage.jsx` 与 `ViiklyPage.jsx` 根容器同步改为 `overflow-x-clip`，消除非视口滚动容器对 `sticky` 的吞没。 | **PASS**：三视口下 `/aster` 与 `/viikly` 向下滚动 `660px` 后，顶栏 `header` `y` 坐标实测严格为 `0px`（桌面高 `64.67px`，移动高 `56.67px`）。 |
| **13** | P3 | `src/pages/AsterPage.jsx` 为左侧舞台容器绑定 `stageSectionRef` 与 `scroll-mt-20 sm:scroll-mt-24`，点击图鉴形态切换按钮且舞台位于视口上方或被裁出时，自动平滑滚回视口顶部对齐顶栏下方。 | **PASS**：`390×844` 滚至底部图鉴（舞台已滚出至 `y = -677.6px`）后点选 `FORM 03`，页面自动滚动使立绘卡完整呈现在 `y = 149.5px ~ 436.4px` 视口内。 |
| **14** | P3 | `src/pages/ViiklyPage.jsx` `jumpToMilestone` 使用双 `rAF` 等待抽屉展开后改为 `block: 'start'` 配合项目卡 `scroll-mt-20 sm:scroll-mt-24` 滚动定位。 | **PASS**：`390×844` 点击时间轴「灵犀 X1 硬件装调」展开后，`#project-PROJ-01` 顶部位于 `y = 94.2px`，`PROJ-01` 徽章（`114.9px`）与完整 `h3` 标题（`208.2px`）均完整处于 `56.67px` 吸顶栏下方。 |
| **15** | P3 | `src/components/StarfieldCanvas.jsx` 渲染双星标签前先构建双方矩形框并做 AABB 碰撞检测，冲突时优先上翻上方标签至星体顶部，极端贴近时沿垂直方向对称推开并钳制边界。 | **PASS**：`390×844` 「质心共舞」近星点擦肩等多组截图验证，`✦ ASTER` 与 `✦ VIIKLY` 标签碰撞面积严格为 `0×0 px`。 |
| **16** | P3 | `src/pages/AsterPage.jsx` 将电台模块显式重构为无声视觉氛围歌单：`CURATED PLAYLIST · 氛围律动歌单（音源待接入）`、`VISUAL VIBE · 氛围律动 / 律动静置`、`无声氛围模式 · 待接入音源`、按钮改为「暂停律动 / 开启律动」、卡片状态改为「氛围律动中 / 律动已静置 / 切换歌单推荐」。 | **PASS**：三端核验所有文本、状态切换与 0 音频请求一致，彻底消除“看似在播放却无声”的误导。 |
| **17** | P3 | `src/components/gemini/GeminiModelStage.jsx` 对单击射线交互加入 `240ms` 延迟判定，捕获 `e.detail >= 2`、280ms 内二次触摸以及 `dblclick` 时立即取消待执行的单击回调，仅触发视角归位。 | **PASS**：`1440×900` 与 `390×844` 双击 3D 模型胸口后，视角平滑归位，好感度、`MOOD` 与台词均未发生误触发修改；后续单击依然正常触发部位互动。 |
| **18** | P3 | `src/components/gemini/characterForms.js` 为未接图形态新增一致的 `standbySwitchLine` 与 `待接入立绘 · 预留槽位`；`InteractiveGeminiStage.jsx` 仅在 `activeForm.src` 存在时播报换装台词，否则播报待机占位提示；`GeminiHoloCard.jsx` 标签改为 `待接入立绘 · STANDBY SLOT`。 | **PASS**：`1440×900` 点选 `FORM 02`，卡片展示 `待接入立绘 · STANDBY SLOT`，下方语音准确提示“立绘还在筹备中，当前展示星轨待机占位卡，接入图片后即可换装喵～”。 |
| **19** | P3 | `src/pages/AsterPage.jsx` 将手记已读集合 `readIds` 同步读写至 `sessionStorage['aster-chronicles-read']`（并附带模块内存兜底）。 | **PASS**：阅读第 1 篇手记后显示 `已阅`、`再次阅读` 与 `CHRONICLES · 1 / 3 READ`；同标签页跃迁至 `/viikly` 再返回 `/aster`，全部已读状态完整保留。 |
| **20** | P3 | `src/components/gemini/GeminiModelStage.jsx` 移除已弃用的 `new THREE.Clock()`，改由原生 `performance.now()` 计算钳制帧间隔 `dt` 并在唤醒时重置基准时间戳。 | **PASS**：Chrome CDP 监听 `Runtime.consoleAPICalled` 与 `Log.entryAdded` 直访 `/aster` 3D 舞台，`THREE.Clock` 弃用警告数为 **0**，控制台总错误/警告均为 **0**。 |
| **21** | P3 | 更新 `README.md` 项目架构目录树：移除已删除的 `GeminiSvgAvatar.jsx`，补充 `GeminiHoloCard.jsx`、`characterForms.js`、`RouteErrorBoundary.jsx`、`public/images/` 与 `public/models/gemini-chan.glb`。 | **PASS**：核对目录树列出的 23 项路径全部真实存在（`Test-Path` 100% 为 `True`）。 |

