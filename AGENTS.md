# Agent notes

Small Astro + Bun personal site. Full map: `.cursor/rules/project.mdc`.

## Commands

```bash
bun install
bun run dev          # or: astro dev --background
bun run build
bun run preview
```

Background server: `astro dev stop` | `status` | `logs`.

## Edit map

| Change | File |
| --- | --- |
| Bio / projects | `src/data/projects.ts` (+ sync `public/index.md` + `public/llms.txt` featured/recent) |
| Jobs / education | `src/data/employment.ts` (+ sync `public/index.md` if copy changes) |
| Meta / icons links | `src/layouts/BaseLayout.astro` |
| Page composition | `src/pages/index.astro` |
| Discovery files | `public/llms.txt`, `robots.txt`, `humans.txt`, `sitemap.xml` |
| Deploy | `.github/workflows/deploy.yml` |

## Do not

- Index or paste `node_modules/`, `dist/`, lockfiles, fonts, PDFs, textures
- Pull Astro docs for patterns already present in `src/`
- Expand scope, add frameworks, or commit unless asked
