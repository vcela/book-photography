# Photography of Great Moments

Promotional one-page website for the photography monograph **_Photography of Great Moments_** by Clara Stone — a 280-page hardcover book of portrait photography from the Middle East.

**Live preview locally:** open `index.html` in your browser. No build step.

## Stack

Plain HTML / CSS / JS. No framework, no build pipeline.

```
index.html      → single-page site, all sections, JSON-LD, SEO meta
styles.css      → all styles (editorial b&w, orange accent)
app.js          → reveal-on-scroll, flipbook, mobile dock, parallax
assets/         → book cover, author photo, 9 gallery photos
robots.txt
sitemap.xml
```

## Sections

1. Hero with floating book cover + giant outlined-stroke marquee
2. About the author — Clara Stone, with animated stat counters
3. About the book — four numbered editorial cards
4. **Flipbook preview** — real CSS 3D page-turn (5 spreads, ← / → keys)
5. Gallery — 9 photos in editorial scatter grid with parallax
6. Press / testimonials — six cards + star aggregate
7. Buy / editions — Standard / Collector / Library + press-kit signup
8. Footer with giant wordmark + Czech Th!s credit

## Features

- Editorial b&w typography (Archivo Black + Instrument Serif italic)
- Burnt-orange accent (#ff4d1a) used sparingly
- Word-by-word reveal animations on every heading
- Magical 3D flipbook with `transform: rotateY()` page-turn
- App-style bottom dock on mobile (Home / Author / Book / Gallery / Buy)
- Full SEO: meta tags, OG, Twitter card, JSON-LD `Book` + `Person` + `Reviews`, robots.txt, sitemap.xml
- Accessibility: ARIA labels, semantic HTML, focus-visible, prefers-reduced-motion
- Works in hidden tabs / paused animation contexts

## Credits

Site designed & built by **Ondrej Andy Huk — Czech Th!s**.

Photographs and book © Clara Stone.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — Photography of Great Moments site"
git branch -M main
git remote add origin https://github.com/vcela/book-photography.git
git push -u origin main
```
