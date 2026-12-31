import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // En GitHub Pages la dirección se rellena sola (SITE). En local da igual cuál sea.
  site: process.env.SITE || 'http://localhost:4321',
  integrations: [sitemap()],
  // CSS en archivos y resaltado con clases: así la CSP no necesita 'unsafe-inline'.
  build: { inlineStylesheets: 'never' },
  markdown: { syntaxHighlight: 'prism' },
  devToolbar: { enabled: false }
});
