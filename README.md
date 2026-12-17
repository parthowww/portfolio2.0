# Portfolio: Parthasarathi Adhikary

Dark, scroll-driven portfolio. Plain HTML, CSS and JavaScript; no build step.

## Run it

```
node server.js
```

Open the address it prints (usually http://localhost:3003). Any static server also works
(`python -m http.server 3003`). Nothing to install: GSAP, ScrollTrigger and Lenis are in `vendor/`.

## Pages

- `index.html` home: preloader, hero, statement, stacking project cards, ticker, pinned sideways method, "now" list
- `about.html` profile, education, experience, toolkit, learning
- `project.html?p=leaklens` (also `nudgevest`, `aerarium`, `zentropy`) case study built from `projects.js`:
  summary, why it matters, screenshots, sequence diagram, stack, next project
- Orange curtain transition between pages. The counting preloader plays once per browser session.

## Edit content

- Project text, stack and diagrams: `projects.js`. Screenshots: `assets/shots/`.
- Home project cards: the `.card` blocks in `index.html`.
- Résumé: replace `resume.pdf`. Email and links: footer block in each HTML file (same in all three).
- Colours and fonts: CSS variables at the top of `style.css`.

## Add a project

1. Add an entry in `projects.js` (copy an existing one) and put screenshots in `assets/shots/`.
2. Copy a `<article class="card">` in `index.html` and point its button to `project.html?p=<key>`.

## Files

`common.js` shared behaviour (smooth scroll, transitions, menu, cursor, footer) ·
`home.js` · `inner.js` (about and project pages) · `project.js` (fills the case-study template)

## Notes

- Reduced motion: all animation is switched off and content shows as a plain scrolling page.
- Deploy: upload the folder to any static host (Vercel, Netlify, GitHub Pages). Page URLs use `.html`.
