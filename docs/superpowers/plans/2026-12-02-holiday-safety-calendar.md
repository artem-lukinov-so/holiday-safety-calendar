# 25 Days of Safer Holidays Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a date-driven, single-file advent calendar of 25 safety messages with a polished UI and a door-opening animation.

**Architecture:** Static ES modules (`data`, `logic`, `app`) plus CSS, inlined by a build script into one `dist/index.html`. All state is derived from the Pacific-time date; only "I opened today's door" lives in `localStorage`.

**Tech Stack:** Vanilla HTML/CSS/JS (ES modules), Node 22 (`node:test`, build script), Playwright (pre-installed) for UI checks.

**Spec:** `docs/superpowers/specs/2026-12-02-holiday-safety-calendar-design.md`

## Global Constraints
- Palette: `#020617 #071B33 #0F172A #064E3B` backgrounds; red `#991B1B #7F1D1D`; green `#047857 #065F46`; blue `#1D4ED8 #1E3A8A`; gold `#FDE68A #F59E0B`; accent `#6EE7B7`; text `#FFFFFF`, secondary `#DBEAFE`.
- Time zone `America/Los_Angeles`; `?date=YYYY-MM-DD` override.
- Message content copied verbatim from the PRD section 9 (25 rows: day, title, icon, message, question).
- Footer text exactly `❄ Everyone and everything is always safe. ❄`; loading text `❄ Preparing today's holiday safety calendar...`.
- No external requests (fonts, CDNs, scripts); output is one self-contained file. No developer or AI branding.
- Desktop 5 columns; mobile 2 columns; no horizontal scroll at 375, 768, 1024, 1440 px.
- WCAG 2.1 AA; `prefers-reduced-motion` disables snow, swing and wiggle (instant state change).
- Door aria-labels: `December 4. Available. Not yet opened. Open safety message.` / `December 14. Not available until December 14.` / `December 2. Door open, gift inside: Buckle Up, Every Trip. Open to reread.`

## Review Focus
- Before December (e.g. `?date=2026-11-20`): all doors closed and not openable; progress 0 of 25.
- After Dec 25 / Dec 26–31: all 25 opened; progress 25 of 25.
- Malformed `?date=` (`abc`, `2026-13-40`): ignored, falls back to the real date.
- `localStorage` throwing (private mode): page still works; today's door opens for the session.
- Midnight rollover while the tab stays open: next refresh tick unlocks the new day without reload.
- Rapid repeated clicks on a door mid-animation: opens once, modal appears once.

---

### Task 1: Content and date logic

**Files:**
- Create: `src/data.js`, `src/logic.js`, `tests/logic.test.mjs`

**Interfaces:**
- Produces: `data.js` exports `CARDS: {day:number,title:string,icon:string,message:string,question:string}[]` (length 25, in day order). `logic.js` exports `getToday(now?: Date, search?: string): {month:number, day:number}` (Pacific date; honors `?date=`), `doorState(day:number, today:{month:number,day:number}, openedToday:boolean): 'locked'|'available'|'opened'`, `unlockedCount(today): number` (0–25).

- [ ] **Step 1: Write failing tests** in `tests/logic.test.mjs`: CARDS has 25 entries with unique days 1..25; day 2 title is `Buckle Up, Every Trip` and question `Is every passenger buckled before you move?`; `getToday(new Date('2026-12-02T07:59:00Z'))` is Dec 1 (Pacific is behind UTC) and `…T08:01:00Z` is Dec 2; `getToday(x,'?date=2026-12-18')` is 18; `'?date=2026-13-40'` and `'?date=abc'` fall back to the clock; `doorState` for today Dec 2: day 1 `opened`, day 2 `available`, day 2 with `openedToday=true` `opened`, day 3 `locked`; today Nov 20: all `locked`, `unlockedCount` 0; today Dec 28: all `opened`, count 25; Dec 25: count 25.
- [ ] **Step 2: Run** `node --test tests/` — expect FAIL (modules missing).
- [ ] **Step 3: Implement** `data.js` with the 25 PRD rows verbatim (use the PRD in `/root/.claude/uploads/059692be-92b7-5e08-9748-b46f02c101cf/eded1426-Download_the_Holiday_Safety_Calendar_PRD.md` section 9 as the source) and `logic.js` using `Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles'})` parts; validate `?date=` by round-tripping through `Date.UTC`.
- [ ] **Step 4: Run** `node --test tests/` — expect all PASS.
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: card content and date logic"`

### Task 2: Page, styles and door grid

**Files:**
- Create: `src/index.html`, `src/styles.css`, `src/app.js`, `scripts/build.mjs`
- Test: `tests/e2e.mjs`

**Interfaces:**
- Consumes: `CARDS`, `getToday`, `doorState`, `unlockedCount`.
- Produces: `app.js` renders into `#calendar` (25 `<button class="door" data-day data-state>` elements with the aria-labels from Global Constraints), `#progress` (text + `role="progressbar"` with `aria-valuenow`), `#snow` (`aria-hidden`), footer. `scripts/build.mjs` writes `dist/index.html` with CSS and JS inlined (modules bundled by concatenating with imports stripped, or via `esbuild` if installed — builder's call) and no external URLs.

- [ ] **Step 1: Write failing Playwright checks** in `tests/e2e.mjs` (script run with `node tests/e2e.mjs`, serves `dist/index.html` via `file://`): with `?date=2026-12-02` there are 25 `.door` buttons, 5 columns at 1440 px (first five share one `y`), 2 columns at 375 px, `document.documentElement.scrollWidth <= innerWidth` at 375/768/1024/1440; day 1 `data-state=opened`, day 2 `available`, day 3 `locked`; day 3's aria-label is `December 3. Not available until December 3.`; progress text is `2 of 25 days unlocked`.
- [ ] **Step 2: Run** `node scripts/build.mjs && node tests/e2e.mjs` — expect FAIL.
- [ ] **Step 3: Build the UI** per the spec's design direction: night-sky scene, doors rotating red/green/blue with gold numerals and a brass knob; opened (past) doors are swung open showing a wrapped gift box in a warm gold interior with the day's icon on the box; today's door has a soft glow; all closed doors fully bright. Include the loading line shown until first render, hero (`🎄 ✨ 🛡️`, `25 DAYS OF SAFER HOLIDAYS`, `Holiday Safety Calendar`, PRD intro sentence), progress panel, footer. Snowfall: about 40 `span`s with CSS keyframes, `pointer-events:none`, `aria-hidden`, disabled under reduced motion.
- [ ] **Step 4: Run** `node scripts/build.mjs && node tests/e2e.mjs` — expect PASS. Take screenshots at 1440 and 375 px and review them visually; fix anything cramped or clipped.
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: advent calendar page and door grid"`

### Task 3: Gift ceremony, door swing, modal and Santa's "Not yet"

**Files:**
- Modify: `src/app.js`, `src/styles.css`, `tests/e2e.mjs`

**Interfaces:**
- Consumes: Task 2 DOM. Produces: `openDoor(day)` (closed available door: swing open, then gift ceremony), `replayGift(day)` (opened door: gift ceremony only), `showNotYet(day)`, `closeModal()`; `#modal` (`role="dialog" aria-modal="true" aria-labelledby`), `.door` states `locked|available|opened` (opened = door swung open with a gift box `.gift` visible inside), `#stage` overlay for the flying gift and star trail, `.santa` finger overlay, live region `#status` (`role="status"`).

- [ ] **Step 1: Add failing checks** to `tests/e2e.mjs` (`?date=2026-12-02`): every `.door[data-state=opened]` (day 1) contains a visible `.gift`; clicking today's closed door (day 2) swings it open (`data-state` becomes `opened`, `.gift` visible), a `.gift-flight` element travels to the viewport center, star particles (`.star-trail`) are emitted, then `#modal` opens with `DECEMBER 2`, the title, the message and `Is every passenger buckled before you move?`; after the modal closes the day 2 door stays open with its gift back in the box; clicking day 1's gift replays the ceremony and shows its message; double-clicking opens once (one modal); ESC closes and returns focus to the door; Tab stays inside the modal; backdrop click and `Safe choice made ✓` close; after reload day 2 is still open; with `localStorage` blocked via an init script day 2 still opens; clicking a future door (day 3) shows `.santa` (an SVG glove with a raised index finger) with the text `Not yet`, `#status` says `Opens December 3`, no modal, the door stays `locked`, and `.santa` is gone within 2.5 s; with reduced motion emulated the modal appears within 300 ms and the `Not yet` text still shows.
- [ ] **Step 2: Run** `node scripts/build.mjs && node tests/e2e.mjs` — expect FAIL.
- [ ] **Step 3: Implement.** Door swings on a left hinge (`perspective`, `rotateY(-105deg)`, ~600 ms) to reveal the gift box. Gift ceremony: clone the gift into `#stage`, animate it along a looping arc (Web Animations API keyframes with a rotation wobble and a small overshoot) to the screen center (~1100 ms) while emitting small gold star particles every ~40 ms that fade and fall; then the box lid pops off (~500 ms) and the modal reveals the message. Santa's finger: inline SVG of a white-furred red cuff with a white-gloved hand and a raised index finger, positioned over the clicked door, rotating about the wrist ±18° three times (~1.6 s) with a speech bubble `Not yet`; one at a time, removed afterwards. Focus trap on Tab and Shift+Tab; restore focus on close; body scroll lock without layout shift (`scrollbar-gutter: stable`). Persist today's opened state under `hsc-opened-<yyyy-mm-dd>` in try/catch. Refresh the date on `visibilitychange`/`focus` and every 60 s, re-rendering without closing an open modal. Ignore clicks while a ceremony is running.
- [ ] **Step 4: Run** `node scripts/build.mjs && node tests/e2e.mjs` — expect PASS. Capture a screenshot sequence of the door swing, mid-flight gift with star trail, the opened lid and Santa's finger at 1440 and 375 px, and review them visually; fix clipping, overlap or jank.
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: gift ceremony, door swing, modal, Santa not-yet"`

### Task 4: Accessibility pass, polish and README

**Files:**
- Modify: `src/styles.css`, `src/app.js`, `tests/e2e.mjs`
- Create: `README.md`

- [ ] **Step 1: Add failing checks**: all `.door` buttons are keyboard-reachable with a visible focus ring (computed `outline-style` not `none`); Enter and Space open an available door; touch targets at 375 px at least 44×44; reduced-motion emulation shows no `.snowflake` animation; text contrast of door numerals, secondary text and the progress label is at least 4.5:1 (compute from computed colors against the background, or run `axe-core` if installable from npm); `?date=2026-11-20` shows 0 of 25 and every door `locked`; `?date=2026-12-28` shows 25 of 25 all `opened`.
- [ ] **Step 2: Run** — expect FAIL where unmet. **Step 3:** fix until PASS, then do a visual critique at 375, 768, 1024, 1440 px and remove one decoration that doesn't earn its place.
- [ ] **Step 4: README** covers local preview (`node scripts/build.mjs`, open `dist/index.html`), tests (`node --test tests/ && node tests/e2e.mjs`), the `?date=` preview parameter, and hosting `dist/index.html` on any static host (GitHub Pages, Netlify drop, SharePoint is not suitable), and the known limits (client clock, source visible).
- [ ] **Step 5: Run** the full test suite and build; expect PASS. **Commit** `git add -A && git commit -m "feat: accessibility, polish, README"`

### Task 5: Publish

- [ ] **Step 1:** Build, then publish `dist/index.html` as a Claude Artifact (title `Holiday Safety Calendar`) with no capabilities. Open the published page and confirm it renders with today's real date (Dec 2: days 1 and 2).
- [ ] **Step 2:** Tell the owner to set Share to public and test in a private window; report the artifact URL and the `dist/index.html` file path as the portable copy.
