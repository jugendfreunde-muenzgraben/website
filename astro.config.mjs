import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// V2=1 builds a test copy for https?://<domain>/v2/ on the old server (see scripts/build-v2.mjs).
const v2 = process.env.V2 === '1';

export default defineConfig({
  site: 'https://www.jugendfreunde-münzgraben.at',
  base: v2 ? '/v2' : undefined,
  outDir: v2 ? './dist-v2' : './dist',

  // Production: /verein -> verein.html (keeps old Joomla URLs). V2 on Apache: folders with index.html.
  build: { format: v2 ? 'directory' : 'file' },

  trailingSlash: v2 ? 'ignore' : 'never',
  integrations: [sitemap()],
});