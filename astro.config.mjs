import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Replace `site` with your final production domain before deploying.
export default defineConfig({
  site: 'https://santohasibbup-lab.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
});
