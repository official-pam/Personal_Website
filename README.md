# official_pam — Beyond the Interface

An English and German editorial portfolio concept for John Pam Emmanuel, built around the creative direction “The Mind Behind the Machines.” The supplied portrait is used as the identity anchor. The experience combines a portrait-led introduction, engineering and AI, selected work, a documentary-style journey, creative interests, a disclosed AI Twin interface, and a closing contact scene.

## Run locally

Install dependencies with `npm install`, then start the preview with `npm run dev`. Open `/en` for English or `/de` for German.

## AI Twin setup

The Twin uses the Gemini API through server routes, so the API key is never sent to a visitor's browser. Replies stream from Gemini Flash-Lite, and each reply has an optional Listen control that reads the same answer aloud through Gemini TTS without requesting microphone access. Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` to a key from Google AI Studio, and restart the local server. `GEMINI_MODEL` and `GEMINI_TTS_MODEL` can be changed to models enabled for that project. Add the verified public app URLs to `NEXT_PUBLIC_META_MARKET_ASSISTANT_URL` and `NEXT_PUBLIC_ACADEMIC_SUCCESS_URL` to show project links on the site. Do not commit `.env.local` or put the API key in any `NEXT_PUBLIC_` variable.

For deployment, set `GEMINI_API_KEY` in the hosting provider's server environment settings. The Twin answers in English or German, streams replies, retains no conversation history on the server, and refuses to guess personal or project details that are not in its profile. The text and voice endpoints have basic request-size and rate limits; production hosting should also apply its own edge-level abuse protection. Google's free tier has model-specific quotas and may use prompts and replies to improve its products; see the current Gemini pricing and data terms before publishing.

## Asset library

`public/asset-manifest.json` lists the downloaded stock assets, source pages, creators and stated licenses. Optimized industrial photographs and 1K mechanical models are served from `public/`. Full-resolution originals and stock videos are kept locally under `assets/library/` and excluded from version control. Check each source license again before publishing or distributing assets.

The portfolio now uses a pure black base, brighter editorial typography, a scroll-revealed CC BY half-cyborg 3D study over the supplied portrait, and lazy-loaded humanoid robot, two drone, and BMW iX3 3D studies. Eight industrial/robotics photographs are in the visual research gallery. The photo and 3D model credits and license labels are recorded in the manifest. The supplied portrait remains the identity anchor.

## Content still needed

Project evidence and links, verified role and education dates, confirmed responsibilities, contact links, and any additional personal media should come from the owner before the portfolio is treated as complete. The AI Twin connects to the model after a valid server-side API key is configured.
