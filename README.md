# Portfolio

Personal site for **Aditya Sharma**, New York. Python pipelines, SQL Server reporting and internal data tools.

**Live:** https://adityaaay.github.io/portfolio/

## About the build

A single static page with no framework, no build step, and no dependencies to
install — just HTML, CSS, and a small vanilla JS file served straight from
GitHub Pages. The only external request is the Google Fonts stylesheet.

Large quiet type on alternating black and light sections, with motion tied to
scroll: loose records settle into a grid in the hero, and the featured project's
match rate climbs as you move through it.

- **Type:** the system font on Apple devices (San Francisco), Inter elsewhere
- **JS:** canvas hero, pinned scroll scenes, count-ups, a case-study carousel, scroll-spy navigation and a mobile menu
- **Illustrations:** the dot grids and bars are drawings, not plotted data
- **Accessibility:** skip link, visible focus rings, `prefers-reduced-motion` honored, and a mobile nav whose closed state is gated on `pointer-events` so it can never intercept taps while hidden

## Structure

```
.
├── index.html                 # the whole page
├── css/styles.css             # design tokens + all styling
├── js/main.js                 # nav, hero canvas, scroll scenes, carousel
├── og-image.png               # 1200x630 social preview card
├── Aditya_Sharma_Resume.pdf   # linked from the header and hero
└── favicon.ico
```

## Running it locally

No install step — any static file server works:

```bash
python -m http.server 8899
```

Then open http://localhost:8899.

Opening `index.html` directly from disk also works, since every asset path is
relative.

## Deployment

GitHub Pages serves `main` from the repository root. Pushing to `main`
publishes. Asset paths are relative so the site works correctly from the
`/portfolio/` subpath.

## License

[MIT](LICENSE.md)
