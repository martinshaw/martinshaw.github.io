export type Project = {
  name: string;
  tagline: string;
  description: string;
  url: string;
  homepage?: string;
  language: string;
  stars?: number;
};

export const profile = {
  name: 'Martin Shaw',
  handle: 'martinshaw',
  title: 'Full-stack web and software engineer',
  location: 'Manchester',
  tagline: 'Senior full-stack developer in Manchester.',
  blurb:
    'I build websites, apps and internal tools at Wealth at Work, and publish open source in Go, Rust, TypeScript and PHP. Recent public work focuses on Laravel for Go, Laravel for Rust and Coolify packaging.',
  github: 'https://github.com/martinshaw',
  portfolio: 'https://martinshaw.co',
  email: 'hello@martinshaw.co',
  phone: '+44 7564 979 107',
  phoneHref: 'tel:+447564979107',
  whatsapp: 'https://wa.me/00447564979107',
  cv: '/Martin Shaw - Curriculum Vitae.pdf',
};

/** Top priority: Laravel Go / Rust + Coolify. */
export const featured: Project[] = [
  {
    name: 'laravel-go-tenancy',
    tagline: 'Multi-tenancy for Laravel Go',
    description:
      'Identify the tenant from the request, keep context request-scoped, and isolate each tenant’s database.',
    url: 'https://github.com/martinshaw/laravel-go-tenancy',
    homepage: 'https://martinshaw.github.io/laravel-go-tenancy/',
    language: 'Go',
    stars: 1,
  },
  {
    name: 'coolify-laravel-go',
    tagline: 'Deploy Laravel for Go on Coolify',
    description:
      'A reusable Docker Compose and supervisord setup you drop into an app repo, with a demo app that proves the path.',
    url: 'https://github.com/martinshaw/coolify-laravel-go',
    language: 'TypeScript',
  },
  {
    name: 'coolify-laravel-rust',
    tagline: 'Deploy Laravel for Rust on Coolify',
    description:
      'The same Coolify packaging pattern for Laravel for Rust, including a demo app to validate deploys.',
    url: 'https://github.com/martinshaw/coolify-laravel-rust',
    language: 'TypeScript',
  },
];

/** Second priority: other recent AI-enabled projects. */
export const recent: Project[] = [
  {
    name: 'pull-request-mapper',
    tagline: 'Stacked PRs as a Mermaid chart',
    description:
      'A VS Code and Cursor extension that turns stacked pull request inheritance into a readable flowchart.',
    url: 'https://github.com/martinshaw/pull-request-mapper',
    language: 'TypeScript',
  },
  {
    name: 'stray',
    tagline: 'Broken import finder',
    description:
      'A Go CLI that finds JavaScript, TypeScript and Vue imports that do not resolve.',
    url: 'https://github.com/martinshaw/stray',
    language: 'Go',
  },
  {
    name: 'outline',
    tagline: 'Day-by-day outline editor',
    description:
      'A local-first Chrome outline editor in the LogSeq vein. Keyboard driven, offline capable, and kept on disk.',
    url: 'https://github.com/martinshaw/outline',
    language: 'TypeScript',
  },
  {
    name: 'environment-manager',
    tagline: 'Versioned .env files',
    description:
      'Keep named, versioned environment files for local projects without losing track of variants.',
    url: 'https://github.com/martinshaw/environment-manager',
    language: 'Go',
  },
  {
    name: 'marchive-two',
    tagline: 'Personal web and podcast archive',
    description:
      'Save pages, articles and podcasts into a local archive you control.',
    url: 'https://github.com/martinshaw/marchive-two',
    language: 'Go',
  },
];

/** Complete projects people can use today. */
export const usable: Project[] = [
  {
    name: 'react-document-picture-in-picture',
    tagline: 'Document PiP for React',
    description:
      'A small React wrapper around Chrome’s Document Picture-in-Picture API, with no dependencies.',
    url: 'https://github.com/martinshaw/react-document-picture-in-picture',
    homepage:
      'https://martinshaw.github.io/react-document-picture-in-picture/packages/examples/dist/',
    language: 'TypeScript',
    stars: 47,
  },
  {
    name: 'decomposer',
    tagline: 'Composer vendor cleanup',
    description:
      'Find Composer vendor directories by size and delete the ones eating your disk.',
    url: 'https://github.com/martinshaw/decomposer',
    language: 'PHP',
    stars: 6,
  },
  {
    name: 'series-word-freq',
    tagline: 'Dialogue frequency charts',
    description:
      'Pull subtitles for a TV series, count the words, and render interactive frequency charts.',
    url: 'https://github.com/martinshaw/series-word-freq',
    language: 'JavaScript',
    stars: 3,
  },
];

/** Incomplete work, experiments and university assignments. */
export const archive: Project[] = [
  {
    name: 'chrome-bar',
    tagline: 'Keyboard command bar for Chrome',
    description:
      'Open a command bar, type to jump to links on the page, and run common tab actions without leaving the keyboard.',
    url: 'https://github.com/martinshaw/chrome-bar',
    language: 'TypeScript',
    stars: 1,
  },
  {
    name: 'emoji-to-appicon',
    tagline: 'Emoji into app icons',
    description:
      'A quick browser tool for turning emoji into usable project icons.',
    url: 'https://github.com/martinshaw/emoji-to-appicon',
    language: 'JavaScript',
  },
  {
    name: 'mardoku',
    tagline: 'Sudoku in the browser',
    description:
      'A small HTML, CSS and JS Sudoku game you can clone and play locally.',
    url: 'https://github.com/martinshaw/mardoku',
    homepage: 'https://martinshaw.github.io/mardoku/',
    language: 'JavaScript',
  },
  {
    name: 'pricetracker',
    tagline: 'OCLIF CLI example',
    description:
      'A Node CLI built to show OCLIF, SQLite and a clean project layout.',
    url: 'https://github.com/martinshaw/pricetracker',
    language: 'JavaScript',
  },
  {
    name: 'PopUpOFF-headless',
    tagline: 'Popup blocker for Puppeteer',
    description:
      'A headless fork of PopUpOFF for stripping overlays during browser automation.',
    url: 'https://github.com/martinshaw/PopUpOFF-headless',
    language: 'JavaScript',
  },
  {
    name: 'store-concept-ui',
    tagline: 'Commented storefront demos',
    description:
      'Basic HTML, CSS and JS storefront examples with line-by-line comments for beginners.',
    url: 'https://github.com/martinshaw/store-concept-ui',
    language: 'CSS',
    stars: 1,
  },
];
