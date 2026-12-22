# Tachyon Intelligence Private Limited — website

Live: https://tachyonintelligence.si/

React, Vite, Tailwind CSS and Motion. Requires Node 20.19 or newer.

```bash
npm install
npm run dev       # local development
npm run build     # production output in dist/
npm run preview   # serve the production build
npm run brand     # regenerate logo variants, favicon and share image
```

## Deployment

GitHub Pages serves the **`gh-pages`** branch, which holds the contents of `dist/`.
Pushing to `main` alone does not update the live site: build, then publish `dist/`
to `gh-pages`.

## To finish

| Item | Where |
|---|---|
| Domain | Set to https://tachyonintelligence.si/ in `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `public/CNAME` |
| Contact form backend (optional) | `VITE_CONTACT_ENDPOINT`, a URL accepting a JSON POST. Without it the form hands the enquiry to WhatsApp |
| Native-speaker review of Kannada, Hindi and Tamil lines | `src/data/voiceScripts.js`, `src/lib/intents.js`, `src/sections/Voice.jsx` |
| Confirm product claims match what is offered today | `src/sections/` |
| Vector (SVG) logo, if available | current assets are extracted from the supplied JPEG |

## What is simulated

Nothing on the site calls an AI, speech or NFC service. The SAANVI section plays original
recordings of scripted demonstrations (the customer's side is text), and the SRA and NFC
screens show sample data.

Taken off the page but kept in `src/`, unused: `sections/Lab.jsx`, `sections/Inventory.jsx`
and their components.

## Connecting real voice AI

Implement the contract in `src/lib/voice/index.js` against your own backend
(streaming STT → LLM → TTS), export it there and set `isLive: true`. Keep API keys
on the server, and update the simulation wording in `VoiceConsole.jsx` and `Footer.jsx`.

## Hero, SAANVI, SRA, footer and loader

These live in `src/brand/` plus `src/sections/Hero.jsx`, `src/sections/Sra.jsx` and `src/components/Footer.jsx`.
Their styles are nested in `.tx` in `src/brand/brand.css`, so they do not affect other sections.

- `public/face.bin` is the hero head mesh, made from MakeHuman data (CC0). It depicts nobody.
- `src/brand/fonts/` holds Fraunces (SIL OFL 1.1) cut down to the letters of "Intelligence" and "SAANVI".
  Changing either word needs new font files, using `scripts/build-fonts.py` in the `tachyon-website` project.
- SAANVI transcripts: `src/brand/demos.js`. Never add recordings of real customers.
- Pixel stars, space objects and shooting stars: `src/brand/Space.jsx`. Shown on dark sections only, white with a thin pink and blue sparkle around the outline; colours are at the top of `src/brand/space.css`.
- Full-screen scroll scenes (hero flight, portal, tunnel, orbit, camera ride, passing text, warp): `src/brand/Scene.jsx`, lengths in `src/brand/scenes.css`.
- Phones show a shorter page: look for `max-md:hidden` in `src/sections/` and the phone block in `src/brand/brand.css`.
