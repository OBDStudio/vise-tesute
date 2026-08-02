import { defineConfig } from 'astro/config';

// GitHub Pages serves a project repo from /<repo>/; Cloudflare Pages and the
// real domain serve from the root. Both are driven from env so the same code
// deploys to either without edits.
const BASE = process.env.BASE_PATH || undefined;
const SITE = process.env.SITE_URL || 'https://visetesute.md';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  // Romanian at the root, Russian prefixed. The toggle preserves the current
  // page, so every RO route must have a RU counterpart at the same slug.
  i18n: {
    defaultLocale: 'ro',
    locales: ['ro', 'ru'],
    routing: { prefixDefaultLocale: false },
  },
  build: { inlineStylesheets: 'never' },
  // No image CDN: the works are pre-rendered at three widths by the pipeline
  // in scratch/imgpipe.py and served straight from /img.
  devToolbar: { enabled: false },
});
