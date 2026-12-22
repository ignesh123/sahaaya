# 🌿 Sahaaya — Elderly-Care Voice Companion

Sahaaya (सहाय — "help/support") is a friendly voice companion concept for elderly users, with
medication reminders, a simulated SOS, and a caregiver dashboard for family members.

> **Honest scope:** this is a front-end demo. The assistant's replies come from simple
> **rule-based local logic** in [`logic.js`](logic.js) — no AI/LLM service is called, no data
> leaves the browser, and the SOS button only writes to a simulated on-page alert log.
> It is **not** a medical device and does not contact emergency services.

Built by **Ignesh Sri Vacchav** — B.Tech CSE (AI), SRM Ramapuram, Chennai.

<!-- Screenshot placeholder:
     1. Open index.html in a browser.
     2. Take a screenshot (desktop + mobile widths look good).
     3. Save it as docs/screenshot.png in this repo.
     4. Uncomment the line below.
![Sahaaya screenshot](docs/screenshot.png)
-->

## Features

- **Chat companion** — rule-based local assistant (`getIntentReply` in `logic.js`) covering
  greetings, medication questions, feeling unwell/lonely, time/date, hydration, and more.
  Replies are clearly labelled "local demo", and medical questions are deflected to a
  doctor/caregiver instead of giving advice.
- **Voice input & output** — Web Speech API (`SpeechRecognition` + `speechSynthesis`) where the
  browser supports it, with a clear text fallback message where it doesn't. Try Chrome/Edge
  for voice input; typing always works.
- **Medication reminders** — add/list/delete reminders, mark doses taken, see
  taken/due/upcoming status. Saved in `localStorage`, so they survive a refresh.
- **SOS button (simulated)** — logs a timestamped entry to a simulated alert log.
  It does **not** call anyone; the UI says so plainly.
- **Caregiver dashboard** — medication adherence %, doses taken, next dose, simulated alert
  count, and a recent-activity feed (chats, dose updates, alerts).
- **Accessible & responsive** — large base text, big tap targets, keyboard focus styles,
  ARIA live regions, skip link, `prefers-reduced-motion` support, mobile-friendly layout.

## Tech

- Plain **HTML / CSS / JavaScript** — zero dependencies, no build step, no external requests.
- `logic.js` is pure, DOM-free logic shared by the UI and the tests (UMD-style export:
  `window.SahaayaLogic` in the browser, `module.exports` in Node).
- Tests use Node's built-in test runner (`node:test`) — nothing to install.

## Project structure

```
sahaaya/
├── index.html          # page structure
├── styles.css          # styling (responsive, accessible)
├── app.js              # UI wiring, Web Speech API, localStorage
├── logic.js            # pure logic: intent replies, medication schedule/adherence
└── tests/
    └── logic.test.js   # node:test suite for logic.js
```

## Run the demo

No installation needed. Either:

```bash
# Option 1: just open the file
open index.html        # macOS (or double-click it)

# Option 2: serve it locally (recommended for voice features)
npx serve .            # or: python3 -m http.server 8000
# then visit http://localhost:8000
```

Things to try:

1. Tap a quick-message chip, or type *"Did I take my medicine?"*
2. Tap **🎙️ Speak** (Chrome/Edge) and say *"Hello"* — replies can be read aloud.
3. Add a medication reminder for a time that has already passed today → it shows as **due**.
4. Mark doses **Taken** and watch adherence on the caregiver dashboard update.
5. Press **SOS** and see the simulated alert appear in the log and dashboard.

## Run the tests

Requires Node.js 18+ (for `node:test`). No `npm install` needed:

```bash
node --test
```

## Possible next steps

- Connect a real LLM API (with a backend proxy so keys stay secret) behind the same
  `getIntentReply` interface, keeping the local rules as an offline fallback.
- Real caregiver notifications (e.g. Web Push / SMS via a backend) instead of the simulated log.
- Scheduled reminder notifications, multiple user profiles, and regional-language support.

## License

[MIT](LICENSE) © 2026 Ignesh Sri Vacchav
