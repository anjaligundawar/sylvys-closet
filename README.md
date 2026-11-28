# SYLVY'S CLOSET

A personal wardrobe app in a Shibuya punk sticker style. Store every piece by category (tops, bottoms, jackets, accessories, shoes, bags), build layered outfits, favorite things, and plan one outfit per day on a calendar that also logs every date an outfit was worn.

It is a PWA: open the GitHub Pages link in Safari on iPhone, then Share → Add to Home Screen. Data is saved on the phone (IndexedDB).

## Develop

```
npm install
npm run dev
npm run build          # GitHub Pages build in dist/
npm run build:preview  # single-file preview in dist-preview/ (no background removal)
```

Deploys to GitHub Pages on every push to `main` (see `.github/workflows/deploy.yml`).

## Smart photos

- Background removal runs on the phone with [@imgly/background-removal](https://github.com/imgly/background-removal-js) (AGPL-3.0; this repo is public, which keeps that licence's source-sharing terms). The model downloads once from IMG.LY's CDN and is cached.
- Auto-tagging calls Gemini directly from the phone. The API key is pasted into the app's Settings and stored only in that phone's local storage.
- Cloud backup uses Supabase Storage. Setup steps and SQL are in [SUPABASE.md](SUPABASE.md).

## Roadmap

- Phase 1 (done): closet, outfit maker, favorites, outfits, calendar with wear log, installable PWA.
- Phase 2 (done): background removal, Gemini auto-tagging, multi-photo add, Supabase cloud backup.
