// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.lenisezanatoadvocacia.com.br',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (pagina) => !/\/(obrigado|404)\/?$/.test(pagina),
    }),
  ],
  compressHTML: true,
  // Sem script inline: a política de segurança de conteúdo (CSP) não precisa de 'unsafe-inline' em script-src.
  vite: { build: { assetsInlineLimit: 0 } },
});
