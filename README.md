# martinshaw.github.io

Dark, minimal Astro site for [Martin Shaw](https://github.com/martinshaw)’s public GitHub work. Laravel Go / Rust projects first, then recent tools, then everything else.

## Stack

- [Astro](https://astro.build) static site generation
- Custom CSS (no UI framework)
- GitHub Actions → GitHub Pages

## Local development

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Deployment

Pushes to `master` run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the Astro site and deploys the `dist/` artifact to GitHub Pages.

In the repo settings, set **Pages → Source** to **GitHub Actions** (not the classic branch / `docs` source).

## Content

Featured and archive project copy lives in [`src/data/projects.ts`](src/data/projects.ts). Edit that file to add or reorder repos.
