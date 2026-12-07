import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.jugendfreunde-münzgraben.at',
  build: { format: 'file' }, // /verein -> verein.html, keeps the old Joomla URLs
  trailingSlash: 'never',
});
