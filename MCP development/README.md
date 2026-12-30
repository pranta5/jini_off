# DedicatedVA MCP landing page

Responsive implementation of the supplied Figma landing page using HTML, CSS, and a small vanilla JavaScript file. No framework, animation library, build step, or runtime dependencies. Images and Onest fonts are served locally.

## Preview

Open `index.html` directly, or run:

```sh
npm run dev
```

Then open http://127.0.0.1:4173.

## Interactions

- **What We Build:** the connection diagram slides left as you scroll. On small screens it scrolls horizontally by touch or trackpad.
- **Where Companies Usually Start:** six workflow cards rise one after another inside a pinned desktop stage. Mobile and reduced-motion layouts show all cards in normal page flow.
- **Data Safety & Governance:** arrow buttons move the safeguards, updating the slide counter and progress line. Keyboard arrows, Home/End, and horizontal touch swipes also work.
- **How We Work:** cards expand on mouse hover, keyboard focus, or tap.
- **FAQ:** click or press Enter/Space on a question to reveal the answer. One answer is open at a time.

Scroll animations also use normal flow on short windows so content remains readable. The page remains usable without JavaScript.

## Files

- `index.html` — all page content and accessible controls
- `styles.css` — design styling, responsive layouts, and CSS transitions
- `script.js` — scroll positions and interactive controls
- `assets/` — downloaded Figma assets and local fonts
- `server.cjs` — optional local preview server
- `tests/` — browser interaction checks

## Integration notes

The proposal form validates required fields, then opens an email draft addressed to `hi@dedicatedva.com`. It does not store or automatically submit leads. Replace its `action`, method, and encoding when a form endpoint is available.

The calendar is the original design image, with a working email link to arrange a call. Replace it with the actual booking embed when its URL is available. Footer legal labels are plain text pending the real policy URLs.

The Figma connector reached its Starter plan call limit before all detailed section reads completed. Available original assets are included. The sales, scheduling, and legacy-system workflow illustrations, governance icons, and decorative backgrounds in sections without a detailed read are approximations. Four FAQ answers that were collapsed in the design were written from the supplied service copy; review them before publication. The implementation should not be treated as a pixel-exact sign-off on those details.

## Browser checks

```sh
npm install
npm test
```

The Playwright configuration uses the installed Chrome executable on this Windows workspace. Change `launchOptions.executablePath` in `playwright.config.cjs` for another environment, or remove it and install Playwright Chromium.
