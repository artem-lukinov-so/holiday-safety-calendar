# 31 Days of Safer Holidays

A festive holiday countdown calendar of 31 workplace and holiday safety messages. Each door hides a gift box; open today's door, watch the gift fly out, and read the safety message and team question inside.

It is one self-contained static page. There is no server, database or login.

## How it behaves
- Dates use `America/Los_Angeles`. Past days show open doors with the gift inside, and anyone can reopen a gift to reread it.
- Today's door is closed and glowing. Clicking it opens the door and the gift flies to the middle of the screen and unwraps.
- Future doors are closed. Clicking one shows a gloved finger wagging: "Not yet".
- Before December every door is closed. Every day of December has a door, from 1 through 31.
- The only thing remembered is whether *you* opened today's door, stored in your own browser.

## Preview any day
Add `?date=YYYY-MM-DD`, for example `dist/index.html?date=2026-12-18`.

## Secret reset buttons
Tap the small ❄ at the end of the footer line 5 times (within 2 seconds between taps) to reveal **Reset today** (re-closes the date being shown) and **Reset all** (clears every remembered date on this device, after a confirmation). They are hidden, not protected.

## Develop
```bash
npm run build       # writes dist/index.html (CSS and JS inlined)
npm run test:unit   # date logic and content
npm install         # once: installs Playwright
npx playwright install chromium   # once: downloads the test browser
npm run test:e2e    # builds, then drives the page in Chromium
```
Source lives in `src/`: `data.js` (the 31 messages), `logic.js` (date rules), `app.js` (UI), `styles.css`, `index.html`.

## Host it
Upload `dist/index.html` to any static host (GitHub Pages, Netlify, Cloudflare Pages, an intranet web server). No configuration is needed. SharePoint document libraries are not suitable because they download HTML instead of showing it.

## Known limits
The date comes from the visitor's clock, and all messages are in the page source, so someone determined can peek ahead. Nobody sees a shared count of who opened what.
