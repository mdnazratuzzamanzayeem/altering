# Alter

Independent dispatches and essays on education, society, policy, and culture in Bangladesh and South Asia.

**Live site:** https://altering.ai.studio

## Features

- Long-form essays in three categories: Society & Rights, Policy & Tech, and Education & Reform
- Bone, Sepia and Darkroom reading tones, with adjustable font size
- Search with `/` or `Ctrl`/`Cmd` + `K`
- Section navigation, reading progress and sharing on essay pages
- Seasonal editions for December and New Year
- Per-page link previews, generated at build time, and a sitemap

## Tech stack

React 19, TypeScript, Vite 8 and Tailwind CSS 4. The contact form sends messages through [Web3Forms](https://web3forms.com).

## Getting started

You need [Node.js](https://nodejs.org) 20.19+ or 22.12+ and [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

The dev server runs at http://localhost:3000.

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Build the site into `dist/` |
| `bun run preview` | Serve the built site locally |
| `bun run lint` | Type-check with TypeScript |
| `bun run clean` | Delete `dist/` |

## Project structure

```
public/                  Icons, share images (og/) and robots.txt
src/
  pages/                 One component per page
  components/articles/   Essay body text
  components/b3/         Shared interface components
  data/essays.ts         Essay details, statistics and sources
  data/routeMeta.ts      Page titles, descriptions and the site URL
  seasonal/              Seasonal editions
  assets/images/         Essay artwork
```

## Adding an essay

1. Add an entry to `ESSAYS` in `src/data/essays.ts`.
2. Create the body component in `src/components/articles/`.
3. Register it in `renderArticleBody` in `src/pages/ArticlePage.tsx`, using the entry's `id`.
4. Add a 1200×630 share image at `public/og/<slug>.jpg`.

## Deployment

The site is published from Google AI Studio. `bun run build` writes an HTML file for each page (for example `dist/essays/<slug>.html`) and `dist/sitemap.xml`. The host needs to serve `/essays/<slug>` from `<slug>.html` for essay previews to work.

If the domain changes, update it in `src/data/routeMeta.ts`, `index.html` and `public/robots.txt`.
