# ayushmanrocks

Personal site — plain HTML/CSS/JS, no build step.

## Run locally
    cd site && python3 -m http.server 5173
Open http://localhost:5173

## Pages
- `index.html` + `js/home.js`: the homepage. The name fills the screen; every letter is a piece of a drum kit and opens into a section. Text and styles are in `index.html`, behaviour in `js/home.js`.
- `fun/index.html`: the F1-themed site, linked as "Fun mode".

## Edit the homepage
- **Content**: the `<section class="room">` blocks, one per letter. Headings are redrawn in the site's own letters (A–Z, 0–9, `' " & ! . / +`).
- **Drums**: `assets/audio/kit.flac`, from Virtuosity Drums (CC0).
- **After changing `js/home.js`**, bump `?v=` on its `<script>` tag so returning visitors get the new file.
- **Visitor names**: `/?name=priya` opens the page with that name (letters A to Z, up to 12).

## Edit content of the fun site (all in fun/index.html)
- **Projects** — the `<article class="proj">` cards in the WORK section. What each card's popup shows lives in the matching `<template id="pm-…">` right after that section (gallery images, text, links). Preview images are in `assets/img/work/`.
- **Skills** — the `<article class="skill">` blocks.
- **Beyond** — the `<li>` items in `#beyondList`.
- **Stats** — the `data-count` numbers in the About section.
- **Links** — search for `https://github.com` and `https://linkedin.com` and swap in your profile URLs.
- **Photo** — the hero uses `assets/img/ayushman-cutout.webp` (background removed). `ayushman-md.jpg` is only the link-preview image.
- **Colours** — `--papaya` at the top of `css/style.css`. (The landing page has its own tokens in its `<style>` block.)

## Contact form
By default it opens the visitor's mail app with the message pre-filled.
To receive messages directly: create a free form at formspree.io, then set
`FORM_ENDPOINT` in `js/main.js` to the URL it gives you.

## Deploy
Drag the `site` folder onto app.netlify.com/drop, or push it to GitHub and enable GitHub Pages / Vercel.

## GitHub contributions (Pit Wall section)
`data/contributions.json` is refreshed daily by `.github/workflows/contributions.yml`,
which runs `scripts/fetch-contributions.mjs` with the token GitHub Actions makes for
each run, so there is no token to renew. To refresh manually: Actions tab →
"Update GitHub contributions" → Run workflow.
