// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.lenisezanatoadvocacia.com.br',
  // Só a homologação no GitHub Pages usa subpasta (HOMOLOGACAO_BASE=/lenise-zanato-adv). No site oficial fica vazio.
  base: process.env.HOMOLOGACAO_BASE || undefined,
  trailingSlash: 'never',
  // Estilos dentro do HTML: sem pedido de CSS que bloqueie a primeira pintura (a CSP já aceita style em linha).
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (pagina) => !/\/(obrigado|404)\/?$/.test(pagina),
    }),
  ],
  compressHTML: true,
  // Sem script inline: a política de segurança de conteúdo (CSP) não precisa de 'unsafe-inline' em script-src.
  vite: { build: { assetsInlineLimit: 0 } },
});
