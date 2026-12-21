// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Public address of the site. Keep in sync with `url` in src/config/site.ts.
  site: 'https://skyvox-digital.dvas7337.workers.dev',
  trailingSlash: 'ignore',
});
