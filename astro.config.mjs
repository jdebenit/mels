// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.mutantesenlasombra.es',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/historia/tunguska': '/historia/era-m/',
    '/operaciones/lluvia-negra': '/operaciones/legado/',
  },
  integrations: [react()]
});
