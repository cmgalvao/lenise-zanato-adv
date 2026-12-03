// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.lenisezanatoadvocacia.com.br',
  trailingSlash: 'never',
  build: { format: 'file' },
  compressHTML: true,
});
