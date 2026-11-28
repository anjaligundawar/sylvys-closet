# SYLVY'S CLOSET

A personal wardrobe app in a Shibuya punk sticker style. Store every piece by category (tops, bottoms, jackets, accessories, shoes, bags), build layered outfits, favorite things, and plan one outfit per day on a calendar that also logs every date an outfit was worn.

It is a PWA: open the GitHub Pages link in Safari on iPhone, then Share → Add to Home Screen. Data is saved on the phone (IndexedDB).

## Develop

```
npm install
npm run dev
npm run build   # single-file build in dist/
```

Deploys to GitHub Pages on every push to `main` (see `.github/workflows/deploy.yml`).

## Roadmap

- Phase 1 (done): closet, outfit maker, favorites, outfits, calendar with wear log, installable PWA.
- Phase 2: photo upload with background removal, Gemini auto-tagging (category, colour, pattern, season), cloud backup with Supabase.
