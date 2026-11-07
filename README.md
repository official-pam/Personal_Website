# official_pam — Beyond the Interface

An English and German editorial portfolio concept for John Pam Emmanuel, built around the creative direction “The Mind Behind the Machines.” The supplied portrait is used as the identity anchor. The experience combines a portrait-led introduction, engineering and AI, selected work, a documentary-style journey, creative interests, a disclosed AI Twin interface, and a closing contact scene.

## Run locally

Install dependencies with `npm install`, then start the preview with `npm run dev`. Open `/en` for English or `/de` for German.

## AI Twin setup

The Twin uses the OpenAI Responses API through a server route, so the API key is never sent to a visitor's browser. Each reply also has an optional Listen control that reads the existing answer aloud through OpenAI Realtime over WebRTC; it does not request microphone access. Copy `.env.example` to `.env.local`, set `OPENAI_API_KEY` to a key from your OpenAI API project, and restart the local server. `OPENAI_MODEL` can be changed to another model enabled for that project. Add the verified public app URLs to `NEXT_PUBLIC_META_MARKET_ASSISTANT_URL` and `NEXT_PUBLIC_ACADEMIC_SUCCESS_URL` to show project links on the site. Do not commit `.env.local` or put the API key in any `NEXT_PUBLIC_` variable.

For deployment, set the same values in the hosting provider's server environment settings. The Twin answers in English or German, streams replies, retains no conversation history on the server, and refuses to guess personal or project details that are not in its profile. The text and voice endpoints have basic request-size and rate limits; production hosting should also apply its own edge-level abuse protection.

## Asset library

`public/asset-manifest.json` lists the downloaded stock assets, source pages, creators and stated licenses. Optimized industrial photographs and 1K mechanical models are served from `public/`. Full-resolution originals and stock videos are kept locally under `assets/library/` and excluded from version control. Check each source license again before publishing or distributing assets.

The portfolio now uses a pure black base, brighter editorial typography, a scroll-revealed CC BY half-cyborg 3D study over the supplied portrait, and lazy-loaded humanoid robot, two drone, and BMW iX3 3D studies. Eight industrial/robotics photographs are in the visual research gallery. The photo and 3D model credits and license labels are recorded in the manifest. The supplied portrait remains the identity anchor.

## Content still needed

Project evidence and links, verified role and education dates, confirmed responsibilities, contact links, and any additional personal media should come from the owner before the portfolio is treated as complete. The AI Twin connects to the model after a valid server-side API key is configured.
