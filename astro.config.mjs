// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.lenisezanatoadvocacia.com.br',
  trailingSlash: 'never',
  build: { format: 'file' },
  compressHTML: true,
  // Sem script inline: a política de segurança de conteúdo (CSP) não precisa de 'unsafe-inline' em script-src.
  vite: { build: { assetsInlineLimit: 0 } },
});
