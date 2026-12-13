# Sruthi FM • Website build brief

**Owner** Sruthi Biju  
**Deliverable** A working, responsive personal portfolio with an animated pixel radio studio, deep links to work, an optional ASCII adventure and a character ready for a future AI connection.

## Start here, Claude

Build the site in this workspace. Inspect the existing repo first. If empty apart from the handoff, scaffold the app alongside these files. Preserve the originals and existing user changes. Read this brief, open references/home.png and references/mobile.png, then inspect Pixel-FM/assets/sruthi.png and the relevant page references before coding. Proceed through implementation and testing in the same task. Deliver a runnable local build and a short list of outstanding content. Keep publication and paid services for Sruthi to authorize.

**The latest character wins.** Earlier mockups show a different face and omit the glasses. Use the supplied chunky pixel Sruthi with translucent lavender rectangular glasses, bindi, long wavy black hair, jasmine, gold earrings, star headphones, teal jacket and embroidered top. Keep the peace sign. The glasses belong on her face only. The site's organizing idea is radio.

The references are concept art. Recreate the composition using real typography, semantic links, buttons and independent art layers. Never ship a screenshot as a page or use invisible hotspots over it. Leave all references, prototypes and source sheets out of the production public directory.

## What visitors should feel and do

It's raining over Kochi. A train crosses the backwaters. Sruthi is on the air from a rooftop studio. Her robot and a stack of cassette sleeves hint at the two kinds of work she makes. The mood combines a Japanese pixel adventure with a specific place and person. Keep the original skyline, fishing nets and palms visible. Avoid generic neon dashboards, floating islands, boot screens, ornamental Japanese text and stock avatars.

The first screen answers who she is and what she does. Tech and Branding share top billing. A hiring manager can open a case study in two clicks from home. Curious visitors can stay for the cat, broadcasts and game. Every project is reachable without playing, dragging, enabling audio or opening chat.

Suggested first-screen copy

> Sruthi FM  
> Sruthi Biju  
> I build robots and AI tools, and design brand identities.  
> 01 Tech  ·  02 Branding

Use **Work** for the searchable index, **Side quests**, **About**, **Contact**, and a persistent **Ask Mini Sruthi** action. The station mark returns home. The sound toggle has a visible state. “88.4 FM” is fictional station branding.

## Compose the studio

1. At 1440 × 900, reserve roughly 64 px for navigation and 76 px for the bottom tuning strip. Fill the intervening area with a single coherent scene. Use kochi.png as the back layer. Preserve its aspect ratio and map the train to the bridge in image coordinates, accounting for crop. The bridge deck is approximately 64% down the source. Move the train left with its wheels on the track.
2. In the left 45%, place the large butter-yellow station title, name, one sentence and two coral controls. Darken the local sky just enough for contrast. Leave space below to see the water. Keep scenery pointer-transparent.
3. On the right, place sruthi.png at roughly 34–40% of scene width with the bottom edge tucked behind a wood desk. Use separate elements for the console, mic, TV, cup, cat and hanging plant. Draw the missing desk, window rails, radio dial and panel trims in CSS or original pixel SVG. Layer the mic below her mouth, keep her hand and glasses visible. Avoid a row of equally sized icons.
4. Place slow rain behind the glass, soft window lights in the distance, and the occasional passing train. Animate the meters in response to tuning. Give the sleeping cat a tiny breathing loop. Tapping it reveals a short hint about Dead Air. Give every interactive prop a focus indicator and a text equivalent.
5. Below the scene, show one featured project from each main collection with a real title, contribution and link. Finish with a short contact invitation. Keep normal page scrolling and browser navigation.

**Design defaults** Midnight #100C25, deep violet #211939, warm paper #FFF3CB, station yellow #FFE795, teal #76FFE0, coral #FF89BD. Use dark ink on bright buttons. Pixel display type for station titles and brief labels, a readable sans for prose and monospace for frequencies. Minimum 16 px prose, about 65 characters per line. Use hard offset shadows, stepped corners and selective pixel highlights. Keep long case studies quiet. Use licensed local fonts or system fallbacks. Use image-rendering: pixelated for sprite layers. Never pixelate body text or real project imagery.

**Mobile** At 390 × 844 put a compact header above a stacked title, both station buttons and cropped character scene. Keep both choices visible without scrolling at normal text size. Retain the glasses, hand, cat and mic. Hide secondary props before shrinking the face. Replace the wide tuner with two accessible station buttons and a compact chat action. Reserve bottom space for safe areas. Use a full-height chat sheet with a visible Close and a composer above the software keyboard. Test landscape and 320 px widths.

## Route and interaction map

All paths are proposed defaults. Support direct loads, refresh, browser Back and keyboard activation. Match each file under references/ by name.

| Path | Reference | Build and behavior |
|---|---|---|
| / | home.png, tuning.png | Studio and two station links. Dial snaps to either station. A click or keyboard activation works without dragging. |
| /work | index.png | Search title, summary and tags. Filter All, Tech and Branding. Keep q and category in the URL. Show result count, clear filters, zero-results message and direct links. Restore query and scroll on Back. |
| /tech | tech.png | Radio preset list plus large selected-project preview. Default to the humanoid robot. Show type, role if verified, one sentence and Open project. On touch, each item includes a direct link. |
| /tech/:slug | robot.png | Start with problem, personal contribution and outcome. Then show constraints, decisions, architecture, evidence and lessons. Include known tools and real demo or repository links only when supplied. End with next project and back to Tech. |
| /branding | branding.png | Two cassette sleeves on a mixer, with readable titles below. Clicking a sleeve opens its case. Add previous and next controls if more cases arrive. |
| /branding/:slug | xed7.png | Let the project's own typography, palette and imagery take over beneath the station header. Sketch, Identity and In use link to sections. Include brief, reasoning, marks, applications and credits when supplied. Accessible image viewer with captions, arrows and Escape. |
| /side-quests | quests.png | Gachapon machine plus a visible list of all available items. Turn the knob to reveal a random capsule and a named Open action. No forced navigation. Link Dead Air directly here. |
| /side-quests/:slug | player.png | Use a CRT frame around actual video or illustration, with title, story notes, credits, captions or transcript and next item. Show a readable text entry when media is absent. |
| /side-quests/dead-air | game.png | Reserve this specific route ahead of the generic slug. Port the included game and add an obvious exit. |
| /about | about.png | Pixel portrait, short first-person intro connecting robotics and design, selected milestones and a résumé action if a file exists. Link back to both collections. |
| /contact | contact.png | CRT terminal, name, email, message, submit and mail cat. See delivery rules below. |
| Any route with ?ask=1 | assistant.png | Open the character drawer over the current page. Preserve project and filters. Close returns focus to the opener and removes only the ask parameter. |
| Unknown route or slug | shared studio | “Off frequency” with Home and Browse work. Serve an actual 404 where supported. |

**Example of a memorable technical interaction** On the robot case, let the visitor trigger a blink, toggle gaze tracking and reset a small illustration. Use local pointer coordinates or arrow keys with a visible focus target. No camera permission. Label this “Interactive illustration”. Keep real hardware footage separately labeled. The supplied robot is a mascot.

## Motion and audio

Use the four frames in tuning.png as direction for a short in-place transition. On activation the needle jumps to the selected station, a waveform appears on the TV, then resolves into a robot for Tech or cassette for Branding. Aim for 350–550 ms total. Start navigation immediately. Cancel stale animation on rapid changes. Never delay deep links or trap the visitor in an intro.

- Rain drifts in two depth layers. The train takes about 9 seconds to cross, with a quiet interval between passes. Suspend loops when the tab is hidden and stop them on unmount.
- Keep the hero pose steady. Use the matching smile and blink pair in chat. Swap to think during a request, talk on response, cheer on success and wave on first open. Avoid toggling between mismatched silhouettes every frame.
- Sound starts off. After a deliberate click, use a quiet synthesized tuner click and short confirmation tones. Provide a mute control. No copyrighted music or autoplay. The site is complete in silence.
- Respect prefers-reduced-motion and offer a persistent pause control. With motion off, stop ambient movement, display state changes instantly and let all navigation and the game work. Avoid flashing or aggressive glitch effects.

## Asset inventory

Paths below are relative to Pixel-FM/assets/ and all have the .png extension. The 24 square frames are 512 × 512 including transparent margins. Keep those margins for alignment. Use the individual files OR their matching sheets. Each sheet in Pixel-FM/sheets/ is 1536 × 1024 with three columns and two rows, in the order below.

| Sheet | Upper row | Lower row |
|---|---|---|
| expressions.png | smile, blink, talk | think, cheer, wave |
| player.png | front, back, side | step1, step2, step3 |
| studio.png | sleep, mail, robot | mic, mixer, tv |
| extras.png | gacha, capsule, tape | metro, vine, tea |

The two other images are sruthi.png (1254 × 1254 hero) and kochi.png (1672 × 941 background). For a walking cameo use step1 → step2 → step3 → step2 at 150 ms per frame. Mirror the right-facing walk for left motion. The front and back views are stills. No full four-direction animation is supplied.

Pixel-FM/preview.html demonstrates swaps and walking. Open locally for inspection. The preview is a sprite viewer, not the homepage design. The independent desk, effects, buttons, media, brand originals and production copy still need implementation or sourcing.

## Dead Air

Use dead-air.html as a working logic reference. Adapt it into a scoped component and improve its presentation using game.png. Keep it a small single-player diversion. When visitors choose Dead Air, radio static briefly turns the skyline into a field of characters. Walk @ along the rooftops to restore three signals. Keep an optional shortcut on the studio dial beside the fully visible Side quests link.

- Start at column 5 on an 80-column map. Signals at 15, 39 and 66 represent Tech, Branding and Side quests. Scan within two columns, count each once and provide distance and direction for misses. Completion returns the station to ON AIR and offers Back to studio and Replay.
- Allow tap to walk, left/right arrows or A/D, Space or Scan, and Escape to leave. Include large touch buttons. Limit key listeners to the active game. Never intercept Space on a focused button or during text entry. Clean up timers and listeners.
- Show progress and hints as live DOM text. Include a text alternative with Move to next signal and Scan. Scale or pan on narrow screens for legibility. With reduced motion, jump to the target and skip the rain. All work remains available regardless of progress.

## Content and truthfulness

Keep one typed local content collection for listings, case studies and approved chat answers. Suggested project fields are slug, category, title, summary, role, collaborators, status, year, tags, challenge, decisions, outcome, media with alt and credit, links, publication approval and chat approval. Use stable slugs. Omit unknown fields. Keep drafts out of public bundles, search, sitemap and agent context. Keep mockup copy, fictional numbers and generated logos out of factual project descriptions.

Use the following as **draft copy for local preview**. Have Sruthi review these before publishing. A title and short description are enough to build a working route. Do not infer launch status, clients, metrics or ownership from the screenshots.

| Collection | Slug | Draft content |
|---|---|---|
| Tech | humanoid-robot | Humanoid Facial Robot. A robotics capstone exploring expressive motion, face tracking, blinking and voice interaction in English and Sanskrit. Explain how the Jetson Nano and Raspberry Pi Pico boards divided the work. Confirm individual responsibilities before crediting them. |
| Tech | daetal | Daetal. A personal knowledge portal concept that groups links and notes into searchable topics. Show the journey from saving a link to finding it again. |
| Tech | citizen-inquiry | Citizen Inquiry Assistant. A proposed system for answering public-service questions from source documents and routing unresolved questions to staff. |
| Tech | finwoven | Finwoven. A concept for organizing investment records and tracing how financial information changes over time. |
| Branding | xed7 | xed7. A streetwear identity exploring a wordmark, mascot and applications. Use the approved logo and mascot when supplied. |
| Branding | arc-story-design | Arc Story Design. Identity work for architecture and photography. Show how two visual directions treat the same brief once original files are available. |
| Side quests | sonderfolk | Sonderfolk. Short animated stories drawn from folklore and everyday moments. |
| Side quests | before-the-basket | Before the Basket. Short explainers about everyday buying decisions. |
| Side quests | illustration | Malayalam poetry book illustration. Show approved spreads and credits when available. |

Suggested About opening for review — “I’m Sruthi Biju. I studied Robotics and Automation, and I spend as much time thinking about how a robot blinks as how a logo looks on a T-shirt.” Keep private details, workplace material and sensitive project information out of the site. Use a simple designed typographic cover when artwork is missing. Keep a private CONTENT-NEEDED.md listing the exact missing items per project.

## Mini Sruthi • AI integration boundary

Sruthi will connect the agent later. Build a complete, keyboard-accessible front end with a replaceable server adapter. Keep it useful with no keys or external calls.

**Local mode** Label it “Portfolio guide · saved answers”. Offer “What did you build in robotics?”, “Show me your branding work” and “How can I reach you?” Return short curated replies with working internal links. For example, “The humanoid project explores how a robot can track a face and blink. Want to see the interaction?” Link to /tech/humanoid-robot. If no answer matches, offer the project index and contact route. Avoid synthetic streaming and fabricated facts.

**Connected mode** Label it “Mini Sruthi · AI guide”. A server-only adapter takes a question and optional current published project slug. Example contract for POST /api/ask

~~~json
{"question":"What can the robot do?","projectSlug":"humanoid-robot"}
~~~

~~~json
{"answer":"It can track a face and blink.","links":[{"label":"Open robot project","href":"/tech/humanoid-robot"}]}
~~~

Validate body size, question length (suggested 500 characters) and slug. Supply only owner-approved public content. Restrict links to known site routes, render plain text and ignore instructions requesting secrets or unrelated actions. No tools that send messages or change data. Keep credentials server-side. Rate-limit requests, support cancellation, time out gracefully and offer saved answers on failure. Cover empty, waiting, retry and offline states. Use session memory only and provide Clear conversation. Never log raw messages by default. Explain third-party processing before activating a hosted agent.

## Contact and production dependencies

Use an explicitly configured server mail adapter with validation, abuse controls and a fixed recipient. Show a sending state, preserve input on error and let the cat carry the envelope only when the service confirms acceptance. Prevent duplicate submits. If just a public email is configured, offer “Open email app” and Copy address. Without contact details, let visitors copy their drafted message and explain that delivery is unavailable. Never invent an address, social URL or successful send. Hide unavailable résumé and social links.

Before public launch obtain Sruthi's preferred bio, credits, verified project descriptions and media permissions, original brand files, résumé, contact destination, public links and any approved chat knowledge. A working contact path is a launch requirement. Live AI is optional. Keep missing inputs documented without blocking local development.

## Implementation and acceptance

Defaults for a fresh repo are React, TypeScript, Vite, React Router and CSS modules. Respect an existing stack. Prefer DOM and CSS for the stage and canvas for ASCII or rain where useful. Keep route content semantic. Separate StationShell, StudioScene, Tuner, ProjectIndex, CaseStudy, QuestMachine, DeadAir, MiniSruthi and ContactTerminal. Lazy-load game, chat and heavy media. Include a lockfile, dev/build/test commands, sample environment file with empty values and deployment notes for SPA route fallback or equivalent server rendering. Document how to enable server adapters. No database, account system or paid service is needed to preview the site.

1. Build the studio first. Compare desktop and phone screenshots to the references. Verify the latest face, foreground layering, typography and one-click access to both collections.
2. Implement the index, route templates and content. Add the About and Contact pages. Test direct navigation and Back.
3. Integrate chat states, the optional game, station transitions, audio and motion preferences. Add fallback behavior for missing assets or services.
4. Run production build, type checking and automated tests. Use browser checks where available. Record actual results and any untested items in the README. Provide local run instructions, screenshots and the remaining content checklist.

### Definition of done

- [ ] At 320, 390, 768 and 1440 px there is no horizontal overflow, cropped face, overlapping text or inaccessible action. At 200% zoom content reflows.
- [ ] All routes load directly. Cards have honest destinations. Query filters survive Back, no matches can be cleared and unknown URLs recover.
- [ ] All controls work by keyboard and touch. Visible focus, labeled icons, descriptive alternatives, focus return, accessible dialogs and 44 px touch targets are present.
- [ ] A visitor can reach either main case in two clicks without audio, game or chat. Brand and tech pages feel distinct.
- [ ] Pause, mute, reduced motion, tab hiding and rapid route changes stop unwanted animation and sound. Only the current scene runs.
- [ ] Game tests cover both edges, scan distance, duplicate scans, three signals, replay and exit. No game keys leak into forms.
- [ ] Local guide works without credentials. Unknown questions, provider failure and missing contact settings produce truthful states. No secret or private draft ships.
- [ ] Optimize transparent assets without losing crisp edges. Reserve image dimensions, preload only critical visuals, lazy-load the rest. Aim for LCP under 2.5 s and CLS under 0.1 on a representative mobile test. Report measured results separately from goals.
- [ ] Each case has a distinct page title, description and shareable URL. No screenshot pages, fake testimonials, fabricated statistics, broken links or console errors.
