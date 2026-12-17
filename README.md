# Monsters in the Making

ENGL 182 portfolio for Alexis Ma, University of Washington, Autumn 2026.

Static React site. The writing lives in Markdown files so it can be replaced without touching the layout.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The static site is written to `dist/`. `base` is `/engl182-portfolio/`, which matches the GitHub Pages project URL. Pushes to `main` deploy through `.github/workflows/deploy.yml`.

## Writing

Replace each placeholder in `content/` with the finished prose. Delete the `PLACEHOLDER` comment at the top of a file once the real text is in place. While that comment remains, the page marks the section as reserved.

- `content/introduction.md`
- `content/mp2-revised.md`
- `content/revision-history.md`
- `content/showcase-reflection.md`
- `content/final-reflection.md`
- `content/letter-to-rory.md`
- `content/release.md`

## Originals

Submitted PDFs stay in `materials/`. Copies served by the site are in `public/pdfs/`. The comic images in `public/artwork/` were extracted from page 3 of the original PDFs. `mp2-colored.jpg` and `sa3-uncolored.jpg` are the embedded images, unmodified. `sleeve-colored.jpg` is a crop of the colored strip used only as the cup texture.
