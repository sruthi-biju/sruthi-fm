# Sruthi FM

Personal portfolio for Sruthi Biju: a pixel radio studio over rainy Kochi, with Tech and Branding stations, a searchable project index, side quests, the Dead Air ASCII game and Mini Sruthi, a guide that works with saved answers now and can connect to an AI service later.

Stack: React 18, TypeScript, Vite 5, React Router 6, CSS modules. No database, accounts or paid services needed to run it.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check + production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
npm test           # unit tests (game rules, search, guide, server adapters, draft filter)
npm run e2e        # browser checks; needs `npm run preview` running and Chrome (CHROME_PATH)
node e2e/check.mjs --shots   # same, plus screenshots into e2e/shots/
node e2e/perf.mjs  # rough mobile LCP/CLS on a throttled profile
```

## Where things live

| Path | What |
|---|---|
| `src/content/projects/*.json` | One file per project. Edit copy here. `approved` controls publication, `chatApproved` controls whether a hosted AI may see it. |
| `src/content/index.ts` | Site-wide copy (tagline, About intro) and env-driven settings. |
| `src/components/StudioScene.tsx` | Home studio: Kochi plate, train, rain, desk props, cat hint, TV preview. |
| `src/components/Tuner.tsx` | Bottom tuning strip: draggable/keyboard dial, presets, meters, Kochi clock, radio text. |
| `src/components/StationShell.tsx` | Header, sound and motion toggles, Ask Mini Sruthi, footer, tuning flash. |
| `src/components/MiniSruthi.tsx` + `src/lib/askClient.ts` | Chat drawer and the replaceable adapter. |
| `src/components/DeadAir.tsx` + `src/lib/deadAir*.ts` | The game (rules are pure and unit tested). |
| `src/components/ContactTerminal.tsx` | Contact form with three delivery modes. |
| `api/ask.ts`, `api/contact.ts` | Vercel edge functions. Logic in `api/_lib/`. |
| `public/art/` | Optimized WebP sprites made from `design/Pixel-FM/assets` by `npm run assets`. |
| `design/` | Original handoff: brief, references, sprite sheets, prototypes. Not served. |
| `CONTENT-NEEDED.md` | Everything waiting on Sruthi. |

## Settings (`.env.example`)

Browser-visible values start with `VITE_`. Server secrets never do.

* `VITE_INCLUDE_DRAFTS` — `true` shows draft project copy (current state; a "Draft preview" tag appears in the header). Set to `false` for launch, and set `"approved": true` on each project Sruthi signs off. Unapproved files are then removed from the bundle at build time.
* `VITE_CONTACT_MODE` — `none` (visitors can copy their drafted message; nothing pretends to send), `email` (needs `VITE_PUBLIC_EMAIL`; shows Open email app and Copy address) or `api` (posts to `/api/contact`).
* `VITE_ASK_MODE` — `local` (saved answers, no network) or `connected` (calls `/api/ask`, shows a third-party processing notice first and falls back to saved answers on failure).

### Enabling the server adapters

Contact (`/api/contact`): set `VITE_CONTACT_MODE=api`, `CONTACT_PROVIDER_URL`, `CONTACT_PROVIDER_KEY` and the fixed `CONTACT_RECIPIENT`. The handler validates input, has a honeypot and a per-IP limit, sends `{to, reply_to, subject, text}` with a Bearer key, and reports success only when the provider answers 2xx. Adapt the body in `api/_lib/contact-core.ts` to your mail provider's format.

Ask (`/api/ask`): set `VITE_ASK_MODE=connected`, `ASK_PROVIDER_URL` and `ASK_PROVIDER_KEY`. The handler checks body size, a 500-character question limit and the project slug, refuses secret-probing questions, sends only approved and chat-approved project notes, strips HTML from replies and drops links that aren't site routes. It times out after 12 s. To call a model SDK directly, replace the `fetchImpl(...)` call in `api/_lib/ask-core.ts` and keep the checks around it. Raw messages are never logged.

The in-memory rate limiter is best effort on serverless. Add Vercel's firewall rate limiting for production.

## Deploying on Vercel

1. Import `sruthi-biju/sruthi-fm` in Vercel. The framework preset is Vite. `vercel.json` already sets the build, output and SPA fallback.
2. Add environment variables from `.env.example` in Project Settings → Environment Variables.
3. Deploy. Every route, including `/tech/humanoid-robot` and `/side-quests/dead-air`, loads directly.

Unknown URLs show the "Off frequency" page, but with an SPA fallback the server still answers 200. A true 404 status would need prerendering or a server-rendered catch-all.

## Accessibility and motion

* Sound starts off; the header toggle shows its state. All sound is synthesized with Web Audio.
* Pause motion in the header stops rain, train, lights, meters and idle animation, and is remembered. `prefers-reduced-motion` starts paused and skips the tuning flash and game intro.
* Ambient loops stop when the tab is hidden and on unmount.
* Every interactive prop (cat, robot, cassettes, mic) is a real link or button with a text label.

## Test results (2026-12-13, this build)

* `npm test`: 26 of 26 passing.
* `tsc --noEmit`: clean.
* `e2e/check.mjs`: all routes at 1440×900, 768×1024, 390×844, 320×568 and 844×390 load with no console errors and no horizontal overflow. Flow checks pass: two clicks from home to either case, keyboard tuning, search and filter in the URL surviving Back, zero results and clearing, Mini Sruthi answering and returning focus while keeping other params, the full game (move, scan, three signals, replay, Escape) and form typing unaffected by game keys.
* `e2e/perf.mjs` (390×844, 4× CPU slowdown, ~1.6 Mbps, 150 ms latency, local preview server): LCP about 1.9 to 2.1 s, CLS 0.029. That is a local approximation, not a field measurement.

Not tested: real phones and iOS Safari, 200% zoom by hand, screen readers, the connected AI and mail providers (only covered by unit tests with mocked providers), and Vercel deployment itself.

## Postcard delivery

`VITE_CONTACT_MODE=email` opens the visitor's own email app. For real sending, set
`VITE_CONTACT_MODE=web3forms` and `VITE_WEB3FORMS_KEY` in Vercel (Settings > Environment Variables),
then redeploy. The page only says "Postcard sent!" after Web3Forms confirms delivery.

## 3D scenes (Tech, Branding, Side quests)

The foregrounds come from Sruthi's Three.js asset kit. Models live in `public/3d/*.glb` (textures recompressed to WebP with gltf-transform), backdrops in `public/3d/{lab,studio,station}.webp`, and still posters in `public/3d/poster-*.webp` for loading and for browsers without WebGL 2. `src/three/stage.ts` builds each scene and is lazy-loaded, so `three` only downloads on these pages.

- Tech: the head separates as you scroll (sticky stage in a taller wrapper). The slider and "Take it apart" button drive the same progress. With reduced motion the page does not scroll-scrub; use the slider.
- Branding: clicking a book opens XED7 or Arc Story Design. Text links sit under the desk.
- Side quests: a claw grabber inside the gacha glass (`src/three/claw.ts`). Capsules are 2D physics bodies piled on the floor; the claw swings on its cable, drops, closes, can slip on off-centre grabs, and carries a capsule to the chute on the left. It pops out of the machine door and the page shows its quest. Every capsule maps to Sonderfolk, Pixel garden or Dead Air. Arrow buttons/keys steer, tap the glass to aim and drop. Without WebGL the Drop button draws a quest directly.
- The head is a stylised illustration, not an engineering model of the capstone robot.
