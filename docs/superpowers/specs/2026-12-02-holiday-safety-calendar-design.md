# 25 Days of Safer Holidays: Design

## Intent
A festive digital Advent calendar of 25 workplace/holiday safety messages, shared by URL with coworkers at other organizations. The owner chose a **date-driven static page**: no backend, no login, no shared "opened" state. UI quality is the priority.

## Why this shape
The PRD's shared-state requirement needs a backend and a hosting account. The owner has no new accounts and the audience is external, so Claude Artifacts, Power Apps and Slalom GitHub are ruled out. Calendar state derived from the date needs no storage.

## Goals
- Looks like a real advent calendar: 31 numbered doors (every day of December), all bright and festive.
- Opening a door plays a 3D door-swing animation, then reveals the message.
- Days 1–25 exactly as in the PRD (section 9); days 26–31 are new messages written for the extended month.
- Responsive (7 columns on desktop, last row centered, 2 on phones), no horizontal scroll.
- One self-contained `dist/index.html`, hostable anywhere static (Claude Artifact, GitHub Pages, any host).

## Non-goals
Backend, database, API, authentication, shared opened state, admin reset, server-enforced unlocking, analytics.

## Anti-goals
A dashboard, a plain list of buttons, a generic calendar, dimmed/greyed-out future doors.

## Behavior (owner-approved)
- Today is computed in `America/Los_Angeles`. `?date=YYYY-MM-DD` overrides it for previews.
- Every door hides a gift box. Door states: `opened` (door swung open, the gift box sits inside, always visible) and `closed`.
- **Past days (day < today):** door is open with the gift box visible inside. Clicking the gift replays the gift ceremony below so people can reread past messages.
- **Today's day:** closed door with an "open me" glow. Clicking it swings the door open; the gift box flies out in a whimsical arc, trailing stars, to the middle of the screen, then its lid opens to reveal the safety message (modal). Afterwards the door stays open with the gift back inside the box. The visitor's opened state is remembered in their own browser (`localStorage`, non-authoritative, try/catch) so reloading keeps it open.
- **Future days:** closed doors, fully bright and numbered. Clicking or pressing one shows an animation in front of the door: a white cartoon glove (thick dark outline, puffy cuff, red sleeve) with a raised index finger wagging side to side, with the words "Not yet". The door does not open.
- Before December: all doors closed, none openable. After December 25: all opened.
- Progress bar: "N of 25 days unlocked" plus the percentage. Footer: "❄ Everyone and everything is always safe. ❄".
- Modal: icon, "DECEMBER N", title, message, team question, "Safe choice made ✓" button (closes), visible close control, focus trap, ESC, backdrop click closes.
- The date refreshes on window focus and every 60 seconds so midnight rollover works without a reload.

## Approaches considered
1. **Hand-written static page (chosen).** HTML, CSS and modules, inlined into one file by a tiny build script. No framework runtime, fast load, trivially hostable, and the 3D door animation is plain CSS.
2. React + Vite + Tailwind, single-file build. More tooling for no benefit with this little state.
3. Keep the PRD's backend. Rejected: needs a hosting account.

## Design direction (builder's call)
Deep night-sky winter scene (navy to pine gradient), gentle CSS snowfall, small gold sparkles, a few tree accents. Doors are rotating red/green/blue panels with a gold numeral and a brass knob. Each swings on a left hinge (`rotateY`) to reveal the gold interior with the icon behind it. One orchestrated memorable moment: the door swing plus a glow, then the modal. Typography is a warm serif display for the numerals and title, with a readable sans for body (self-hosting is not needed; use system serif/sans stacks so the file stays self-contained). Palette follows the PRD's hexes.

## Left to the builder
Exact easing and timings, snowflake count (about 40), sparkle placement, knob and hinge detail.


## Revision (owner direction)
- The calendar covers all 31 days of December; progress reads "N of 31 days unlocked".
- Holiday-neutral framing: header icon is a snowman, no Christmas naming in code or copy. Door colors unchanged.
- The wagging finger follows the owner's reference image (white glove, dark outline, red sleeve).
