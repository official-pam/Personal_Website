# official_pam — Beyond the Interface

An English and German editorial portfolio concept for John Pam Emmanuel, built around the creative direction “The Mind Behind the Machines.” The supplied portrait is used as the identity anchor. The experience combines a portrait-led introduction, engineering and AI, selected work, a documentary-style journey, creative interests, a disclosed AI Twin interface, and a closing contact scene.

## Run locally

Install dependencies with `npm install`, then start the preview with `npm run dev`. Open `/en` for English or `/de` for German.

## AI Twin setup

The Twin uses the Gemini API through server routes, so the API key is never sent to a visitor's browser. Replies stream from Gemini Flash-Lite, and each reply has an optional Listen control that reads the same answer aloud through Gemini TTS without requesting microphone access. Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` to a key from Google AI Studio, and restart the local server. `GEMINI_MODEL` and `GEMINI_TTS_MODEL` can be changed to models enabled for that project. Add the verified public app URLs to `NEXT_PUBLIC_META_MARKET_ASSISTANT_URL` and `NEXT_PUBLIC_ACADEMIC_SUCCESS_URL` to show project links on the site. Do not commit `.env.local` or put the API key in any `NEXT_PUBLIC_` variable.

For deployment, set `GEMINI_API_KEY` in the hosting provider's server environment settings. The Twin answers in English or German, streams replies, retains no conversation history on the server, and refuses to guess personal or project details that are not in its profile. The text and voice endpoints have basic request-size and rate limits; production hosting should also apply its own edge-level abuse protection. Google's free tier has model-specific quotas and may use prompts and replies to improve its products; see the current Gemini pricing and data terms before publishing.

## Asset library

`public/asset-manifest.json` lists the downloaded stock assets, source pages, creators and stated licenses. Optimized industrial photographs and 1K mechanical models are served from `public/`. Full-resolution originals and stock videos are kept locally under `assets/library/` and excluded from version control. Check each source license again before publishing or distributing assets.

The portfolio now uses a pure black base, brighter editorial typography, a scroll-revealed half-cyborg art layer over the supplied portrait, and five native 3D studies built procedurally in code from the owner's reference images (carbon quadcopter drone, sports coupe clay/wireframe study, camera-eye wheeled rover, solar tracked rover, tracked gripper arm) that preload on idle and are already active when scrolled to; no model files are downloaded and the reference images themselves are not embedded. Scrolling is a flight through eight stops: sections bank, pitch and settle like a plane landing at each stop (reverse on scroll-up), and a plane marker travels the dashed route rail naming the current stop. Eight industrial/robotics photographs are in the visual research gallery. Photo credits and license labels are recorded in the manifest. The supplied portrait remains the identity anchor.

## Content still needed

Project evidence and links, verified role and education dates, confirmed responsibilities, contact links, and any additional personal media should come from the owner before the portfolio is treated as complete. The AI Twin connects to the model after a valid server-side API key is configured.

## World-class upgrade (December 2026)

- **Typography actually loads now.** DM Sans, Playfair Display and DM Mono are
  self-hosted via `next/font` (subset, `display: swap`, mono not preloaded).
  Before this, the CSS named the families but nothing loaded them, so visitors
  saw Arial/Georgia fallbacks.
- **Palette:** black / purple / white / grey with a restrained violet accent
  replacing the earlier blue/amber. No neon grid, per the creative direction.
- **Motion:** staggered hero entrance, blur-and-rise scroll reveals, fixed
  glass top bar that shrinks on scroll, scroll progress bar, active-section
  nav underline, EN↔DE view-transition crossfade, hover micro-interactions on
  rows/cards/frames/buttons, AI Twin typing indicator and suggestion chips.
  Everything is transform/opacity only and disabled under
  `prefers-reduced-motion`.
- **Speed:** GSAP + ScrollTrigger load as a lazy chunk after first paint
  instead of in the initial bundle; the five 3D studies are procedural
  three.js models built in code from the owner's references (one shared
  lazy chunk, zero model downloads, preloaded on idle, mounted a screen
  early, poster + controls live from first paint, tap-to-load on
  data-saver/reduced-motion);
  AVIF/WebP image optimisation with a 30-day optimizer cache; immutable
  year-long caching for `/images`, `/models`, `/textures`; security headers.
  Initial JS+CSS dropped from ~786 KB raw / ~249 KB gzip to ~702 KB raw /
  ~214 KB gzip (fonts are additional preloaded woff2, ~114 KB raw).
- **Removed:** the unused Three.js globe (`src/components/globe/`) and its
  dependencies (`@react-three/fiber`, `@react-three/drei`) — the roadmap
  already said "no globe". `three` later returned only as the lazy native
  3D-study renderer, never in the initial bundle.
- **SEO/sharing:** metadata base, Open Graph + Twitter cards, canonical and
  hreflang alternates per locale, `robots.txt`, `sitemap.xml`, web manifest,
  SVG favicon and a branded 404 page.
- **Accessibility/responsive:** skip link, 44px+ tap targets, 16px chat input
  (stops iOS focus zoom), Escape closes the mobile menu, stronger focus rings
  and muted-text contrast, `overflow-x: clip` guard.
- The AI Twin routes and environment variables are unchanged.
