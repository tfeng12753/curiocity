# Curio-City

An explorable learning world for elementary schoolers. Most educational software
hands a kid a video or a wall of text and calls that a lesson — passive education,
where the concept washes over a student rather than sinking in. Curio-City is
built on the opposite bet: young kids grasp abstract ideas like fractions faster,
and remember them longer, when they act the idea out themselves rather than watch
someone else explain it. So instead of a course catalogue, students fly into a
world of subject cities, travel a game map, land on a destination, and **learn by
doing** — cutting a pizza into halves with their own index finger in front of the
webcam. The goal is to make concepts that are normally taught abstractly
accessible to young kids through hands-on engagement, not to cover more ground
faster.

The complete journey is playable:

```
LANDING WORLD → MATH CITY MAP → FRACTION WORKSHOP → INTERACTIVE LESSON → COMPLETION
```

Six levels are playable: four in Math City (**Fraction Workshop**, **Thirds & Sixths**,
**Fraction Challenge**, **Alien Landing Site**), **Motion Ramps** in Physics City and
**Atoms & Elements** in Chemistry City. The remaining levels are on the map, marked
*coming soon*.

Students can play on one device with just a name, or sign in with Google and a class
code. Signed-in progress syncs to their account, where their teacher can see it on the
**teacher dashboard**.

**Curio** is the student's learning buddy and the face of the product — she says
hello on the welcome screen, guides every lesson, and is animated the whole time
(she breathes, tilts, waves, blinks, and lip-syncs to her own narration).

Students also have **their own character**, customised from a wardrobe they part
earn and part just pick. Skin tone, eye colour, hair style and hair colour are
always free — a student should be able to build a character that looks like them
before earning a single coin — while shirts, hats, accessories and pets are
bought with coins earned from finishing levels. Shirts and pets are the
expensive end of the shop; an accessory or a hat is reachable early.

## Running it

```bash
npm install
npm run dev
```

Then open the printed URL in Chrome or Edge. The lesson asks for camera access
when the first hands-on activity starts; declining is fine — everything works
with a mouse or trackpad.

```bash
npm run build     # typecheck + production build
npm run preview   # serve the production build
```

First load of hand tracking fetches MediaPipe's hand-landmark model from Google's
model CDN (a few MB, cached afterwards). The WebAssembly runtime is copied out of
`node_modules` into `public/mediapipe/wasm` on install, so it is served from your
own origin, with the jsDelivr copy as a runtime fallback. Inference always runs
locally on the device — video never leaves the browser. A small optional server adds
voice, AI and accounts (see below); everything else works without it.

## The fraction lesson

The lesson follows one loop over and over: **ask → student acts → feedback →
explain**. There are no lecture paragraphs and no video.

1. **Meet the whole** — is this pizza whole, or in pieces?
2. **Share it** — cut the pizza into 2 equal parts.
3. **1/2** — the same pizza next to the written fraction, with each number labelled.
4. **Build 1/2** — cut a circle, then colour one of the two parts.
5. **Fourths** — three cuts across a chocolate bar for four friends.
6. **1/4** — the notation again, on the bar.
7. **Divide a square** — one cut each way; unequal attempts are handed back, not corrected.
8. **Show 2/4** — colour two of four equal parts.
9. **Spot the fraction** — pick the picture that shows 1/2, then 2/4.
10. **Summary** — whole → equal parts → fraction, and why the parts must be equal.
11. **Final challenge** — make 1/2, then 1/4, then 3/4.
12. **Completion** — recap, ⭐ Fraction Explorer badge, back to Math City (now marked complete).

## How the interaction works

Everything a student touches goes through one component, `InteractiveSurface`,
which accepts either input and behaves the same way:

- **Finger** — MediaPipe's `HandLandmarker` runs on the webcam feed in `VIDEO`
  mode. Landmark 8 (the index fingertip) is mirrored to match the mirrored
  preview and smoothed with a One Euro filter, so a held-still finger stops
  shaking without a fast swipe lagging behind. Holding still over a target for
  ~0.9s commits the action (a pinch works too); the ring around the cursor fills
  to show the hold. Dwell beats pinch detection as the primary gesture at typical
  laptop-webcam distance, especially for smaller hands.
- **Pointer** — mouse, trackpad or touch, with click to commit. This is a first
  class path, not a degraded one: if the camera is missing, blocked or slow, the
  lesson plays identically.

## The fraction geometry

`fractionGeometry.ts` holds the entire model, and every activity is a
configuration of it:

- A shape is a **whole plus a list of cuts**. A cut is either radial (through the
  centre, for the pizza) or a straight line across the shape at a normalised
  position (for bars and squares).
- **Regions** — the actual pieces — are derived from the cuts on every render,
  as circle sectors or grid cells, each with its own path, area and hit box.
- **"Equal parts"** is then just: do all the derived regions have the same area?
  That single rule validates the pizza, the chocolate bar and the square.
- Cuts **snap** to sensible positions (halves, thirds, quarters; 45° steps) when
  the student is close, because children aim rather than measure. A cut that
  lands far off still produces unequal parts, which fails the check — the shape
  gives a gentle wobble, Curio points out that the parts must match, and the cut
  is taken back so they can try again. The answer is never shown for them.
- On shapes needing one cut each way, the second cut is locked to the missing
  axis, so a roughly-centred aim always succeeds.

## Project structure

```
src/
  data/cities.ts            cities, destinations, map positions
  state/progress.tsx        completion + badges, persisted to localStorage
  audio/sound.ts            synthesised cues (no audio files), with a mute toggle
  tracker/                  hand tracking, cursor, dwell, camera onboarding
    trackerStore.ts         MediaPipe + pointer fused into one cursor stream
    InteractiveSurface.tsx  hover/commit surface shared by every activity
    DwellTarget.tsx         any button, also activatable by holding the finger
  data/cosmetics.ts         the wardrobe catalogue: slots, prices, colours
  components/
    curio/Curio.tsx         Curio herself - one character, CSS-animated
    player/                 the student's own character, wearing the wardrobe
    world/                  landing world + illustrated city islands
    city/                   city maps, destination nodes, landmark art
    layout/                 top nav + the progress / achievements / wardrobe drawer
    level/                  level entrance
    lesson/                 fraction workshop, geometry, scenes
scripts/
  playthrough.mjs           clicks through the entire lesson and asserts it completes
  camera-check.mjs          boots hand tracking against a synthetic camera
  voice-audition.mjs        reads one line in every candidate voice, to choose by ear
  sync-mediapipe-wasm.mjs   vendors the wasm runtime *and* the 7.8MB hand model
                            into public/ (runs on install)
server/
  index.mjs                 optional TTS proxy - see "Voice" below
```

All the illustration is hand-written SVG and CSS — no image assets, no icon font.

## Checking it works

With `npm run dev` running:

```bash
node scripts/playthrough.mjs   # full mouse playthrough, screenshots to /tmp/shots/play
node scripts/camera-check.mjs  # verifies hand tracking initialises end to end
npm run test:server            # account server tests (no dev server needed)
```

The first two need a browser: run `npx playwright install chromium` once, or set `CHROME_PATH`.

## Voice and AI (both optional)

Curio reads her dialogue aloud with ElevenLabs, and speaks for herself via
IFM in three places, all behind `POST /api/curio` with an `intent`:

| Intent   | Where it shows up                                                    |
| -------- | -------------------------------------------------------------------- |
| `hint`   | A contextual nudge when a student is stuck, instead of the same static retry line |
| `ask`    | **Ask me anything** in the dialogue box — a child's own question, answered in Curio's voice and read aloud |
| `recap`  | The completion screen, describing what *this* run actually covered instead of a fixed blurb |
| `praise` | Available and prompted, not yet wired to a surface (see the note below) |

One endpoint rather than one per feature: the intents share a persona, a
cache and a failure mode, so a new place for Curio to speak is a prompt plus
a call site. The persona lives in `CURIO_PERSONA` in `server/index.mjs` —
that single string is where her whimsy is tuned.

Everything is optional and degrades quietly. With no key configured, or the
proxy offline, `src/ai/curio.ts` returns `null` and every caller falls back
to written copy; narration falls back to the browser's own speech synthesis.
AI only ever *upgrades* what a child sees — it never gates it.

**The ⚙️ in the top bar is where a session gets fixed.** It opens on the camera,
because that's what goes wrong:

- A **live self-view** — the only real proof the camera works. A green "ready"
  label is equally true of a lens pointing at a closed lid, of the wrong camera,
  and of a stream that stalled a minute ago.
- A **camera picker**, shown when there's more than one. `facingMode: 'user'`
  regularly picks the wrong one on a machine with an external webcam, OBS's
  virtual camera, or a Mac handing over to an iPhone via Continuity — and the
  choice is remembered, because a fix you repeat every visit isn't a fix.
- **Restart camera**, the usual cure for a stalled feed.
- A **pipeline report**, read in the order things run, so the first ✗ is the
  fault: model loaded → seeing video frames → detection running → hand found.
  Between a live camera and a moving cursor those four can each fail while
  looking identical from outside — a lit camera light and a cursor that doesn't
  move — which is why "the camera is on but nothing happens" used to be
  unanswerable.
- The same **diagnostics** as the first-run gate (secure context, browser
  support, permission state with the exact fix, cameras detected) — they matter
  more here, since this is where you go *after* the camera has let you down.

**And the paid parts can be switched off** from the same panel — no redeploy,
and nothing is lost but the polish. `src/state/settings.ts` holds two choices,
saved per device:

- **Curio's voice** — her real voice (credits), the device's own speech
  synthesis (free, robotic), or no talking at all (her lines stay on screen)
- **Curio's answers** — off means written hints, no personalised recap, and the
  "Ask me anything" box is hidden rather than offered and then apologising

It's a plain module, not React state, because `voice.ts` and `ai/curio.ts` read
it synchronously and aren't components; `useSettings()` subscribes the UI to the
same single source of truth. Verified: with the voice off a lesson makes zero
narration requests, and with answers off the question box does not appear.

**Two budgets also protect the keys**, because they're a fixed monthly allowance
shared by every child on the site and one bored student holding down "Ask"
could spend it all:

- `CALL_BUDGET` in `src/ai/curio.ts` — AI replies per page visit (15)
- `SYNTH_BUDGET` in `src/audio/voice.ts` — *new* narration lines per visit (40); repeats come from cache and cost nothing

Past either, the product behaves exactly as it does with no key at all.

**Narration is cached in the browser.** Curio says the same few dozen lines to
every child forever, and each one is a paid request. `src/audio/audioCache.ts`
keeps the MP3s in IndexedDB, so a line is paid for once per browser rather than
once per visit — it survives reloads, and it survives the proxy's own in-memory
cache being wiped every time a free Render instance spins down. Cache hits are
served before the budget check, so replaying a lesson costs nothing at all.
Measured: one request on a first visit, zero for the same line after a reload.

> **Bump `DB_VERSION` in `audioCache.ts` whenever the voice changes** — the
> voice ID, the delivery settings, or the speed/pitch pair below. The cache key
> can't see any of them (they live in the server's environment), so without a
> bump children keep hearing lines in the old voice until they age out.

**Pick her voice by ear, not by adjective:**

```bash
node --env-file=server/.env scripts/voice-audition.mjs
```

That writes one MP3 per candidate voice, all reading the same line with the
exact settings the proxy uses, then you set `ELEVENLABS_VOICE_ID` to whichever
you liked. Six short lines costs about 350 characters of quota.

> **Don't fake the pitch.** Resampling playback to raise it (`playbackRate`
> with `preservesPitch` off) drags the formants up too — the "munchkin" effect,
> which reads as a processed adult rather than a child. `EXCITEMENT_RATE` in
> `src/audio/voice.ts` is the knob and it is set to 1 on purpose; past about
> 1.05 the artefacts show. Youth comes from picking a genuinely young voice and
> from how her lines are written.

Both APIs need a secret key that can't live in client-side code, so this is
the one deliberate exception to "no server" below: `server/` is a small,
dependency-free Node proxy whose only job is to hold those keys and forward
requests.

**Picking a voice is a trap on the free plan.** ElevenLabs rejects Voice
Library voices over the API with `402 Free users cannot use library voices`,
and that covers most of the famous IDs — Rachel, Aria, Domi, Charlotte, Elli.
Only the account's own default voices work. Six that are verified working are
listed above `DEFAULT_VOICE_ID` in `server/index.mjs`; set `ELEVENLABS_VOICE_ID`
to switch. If that override turns out to be unusable, the proxy logs the real
reason and falls back to a known-good voice rather than going silent.

To run it locally:

```bash
cp server/.env.example server/.env   # fill in ELEVENLABS_API_KEY and/or IFM_API_KEY
npm run dev:server                   # starts the proxy on :8787
npm run dev                          # the Vite dev server proxies /api to it
```

In production the two halves are separate Render services (see
`render.yaml`): the static site gets a build-time `VITE_API_ENDPOINT`
pointing at the proxy's URL, and the proxy gets `ELEVENLABS_API_KEY`,
`IFM_API_KEY` (and optionally `ELEVENLABS_VOICE_ID` / `IFM_MODEL`) set as
secrets in the Render dashboard.

**Important:** `render.yaml`'s `headers`, `envVars`, and the second service
only take effect if Render deployed this repo via **New → Blueprint**. If the
static site was instead created by hand (**New → Static Site**), Render still
auto-deploys on every push but silently ignores everything else in
`render.yaml` — in that case set `VITE_API_ENDPOINT` and the
`Permissions-Policy` header directly in that service's dashboard, and create
the proxy as its own **New → Web Service** pointed at the `server/` directory
(root directory `server`, build command `npm ci`, start command `npm start`),
copying `ELEVENLABS_API_KEY` / `ELEVENLABS_VOICE_ID` / `IFM_API_KEY` /
`ALLOWED_ORIGIN` into its Environment tab.

## Deploying

This is a static build, so any static host works. `render.yaml` at the repo root
is a Render blueprint — deploy it via **New → Blueprint** (not **New → Static
Site**) and Render picks every setting below up automatically, including the
optional voice proxy above. To configure a static site by hand instead:

| Setting           | Value                    |
| ----------------- | ------------------------ |
| Build command     | `npm ci && npm run build` |
| Publish directory | `dist`                   |
| Rewrite rule      | `/*` → `/index.html`     |

A hand-configured site also needs its `Permissions-Policy: camera=(self)`
header (Settings → Headers) added manually — `render.yaml` won't set it for you.

The app keeps every scene on a single page, so the rewrite is a safety net rather
than a requirement today — it keeps unknown paths landing on the app instead of a
404. The camera only works over HTTPS, which Render terminates for you.

## Notes and limitations

- Optimised for desktop and laptop, where the camera interaction makes sense; the
  layout adapts down to tablets and narrow screens, keeping the learning object
  and the controls visible.
- One hand, one fingertip. No multi-hand or gesture vocabulary.
- Without signing in, progress lives in `localStorage` — per browser, not synced.
- Accounts are one JSON file on the server. **Render's free plan wipes it on every
  restart**, so before real classes use it, add a persistent disk and set `DATA_DIR` to
  its mount path.
- The server allows each address 600 voice and AI requests per 10 minutes (`RATE_LIMIT`).

The previous single-file prototype is preserved at
`legacy/curio-city-prototype.html`.
