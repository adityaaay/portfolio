# Portfolio

Personal site for **Aditya Sharma** — data engineer in New York.

**Live:** https://adityaaay.github.io/portfolio/

## About the build

A single static page with no framework, no build step, and no dependencies to
install — just HTML, CSS, and a small vanilla JS file served straight from
GitHub Pages. The only external request is the Google Fonts stylesheet.

The layout pairs an asymmetric bento grid (identity, metrics, current role,
stack) with editorial display typography on a warm dark palette.

- **Type:** Instrument Serif for display, IBM Plex Sans for body, IBM Plex Mono for labels and data
- **JS:** scroll-spy navigation, smooth in-page scrolling offset for the fixed header, a mobile menu, and staggered scroll reveals via `IntersectionObserver`
- **Accessibility:** skip link, visible focus rings, `prefers-reduced-motion` honored, and a mobile nav whose closed state is gated on `pointer-events` so it can never intercept taps while hidden

## Structure

```
.
├── index.html                 # the whole page
├── css/styles.css             # design tokens + all styling
├── js/main.js                 # nav, scroll-spy, reveals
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
