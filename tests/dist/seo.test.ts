import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { describe, expect, test } from 'vitest';

const dist = join(__dirname, '..', '..', 'dist');
const SITE = 'https://www.lenisezanatoadvocacia.com.br';

function arquivosHtml(pasta = dist): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    const caminho = join(pasta, e.name);
    if (e.isDirectory()) return e.name === '_astro' ? [] : arquivosHtml(caminho);
    return e.name.endsWith('.html') ? [caminho] : [];
  });
}

const paginas = arquivosHtml().map((arquivo) => {
  const nome = arquivo.slice(dist.length + 1).split(String.fromCharCode(92)).join('/');
  const { document } = parseHTML(readFileSync(arquivo, 'utf8'));
  return { nome, document };
});
const indexaveis = paginas.filter((p) => !document404ouObrigado(p.nome) && !p.document.querySelector('meta[name="robots"]'));

function document404ouObrigado(nome: string) {
  return nome === '404.html' || nome === 'obrigado.html';
}

function jsonLd(document: any): any[] {
  return [...document.querySelectorAll('script[type="application/ld+json"]')].map((s: any) => JSON.parse(s.textContent));
}

describe('SEO sobre o dist', () => {
  test('há 9 páginas indexáveis', () => {
    expect(indexaveis).toHaveLength(9);
  });

  test('todos os title são diferentes entre si', () => {
    const titulos = paginas.map((p) => p.document.querySelector('title')!.textContent);
    expect(new Set(titulos).size).toBe(titulos.length);
  });

  test.each(indexaveis.map((p) => [p.nome, p] as const))('%s: description, canonical e og:image', (_nome, p) => {
    const desc = p.document.querySelector('meta[name="description"]')!.getAttribute('content')!;
    expect(desc.length).toBeGreaterThanOrEqual(70);
    expect(desc.length).toBeLessThanOrEqual(160);
    const canon = p.document.querySelectorAll('link[rel="canonical"]');
    expect(canon).toHaveLength(1);
    expect(canon[0].getAttribute('href')!.startsWith(SITE)).toBe(true);
    const og = p.document.querySelector('meta[property="og:image"]')!.getAttribute('content')!;
    expect(og).toMatch(/^https:\/\//);
    const tw = p.document.querySelector('meta[name="twitter:image"]')!.getAttribute('content')!;
    expect(tw).toBe(og);
  });

  test('cada página principal tem a própria imagem og e as demais usam a da página inicial', () => {
    const og = (nome: string) => paginas.find((p) => p.nome === nome)!.document.querySelector('meta[property="og:image"]')!.getAttribute('content');
    expect(og('index.html')).toBe(`${SITE}/og/inicio.png`);
    expect(og('areas.html')).toBe(`${SITE}/og/areas.png`);
    for (const a of ['previdenciario', 'consumidor', 'familia', 'trabalhista']) {
      expect(og(`areas/${a}.html`)).toBe(`${SITE}/og/${a}.png`);
      expect(existsSync(join(dist, 'og', `${a}.png`))).toBe(true);
    }
    expect(og('sobre.html')).toBe(`${SITE}/og/sobre.png`);
    expect(og('contato.html')).toBe(`${SITE}/og/contato.png`);
    for (const outra of ['politica-de-privacidade.html', 'obrigado.html', '404.html']) expect(og(outra)).toBe(`${SITE}/og/inicio.png`);
  });

  test('o head tem favicon, apple-touch-icon, manifest e theme-color', () => {
    const d = paginas.find((p) => p.nome === 'index.html')!.document;
    expect(d.querySelector('link[rel="icon"][href="/favicon.svg"]')).toBeTruthy();
    expect(d.querySelector('link[rel="icon"][href="/favicon.ico"]')).toBeTruthy();
    expect(d.querySelector('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')).toBeTruthy();
    expect(d.querySelector('link[rel="manifest"][href="/site.webmanifest"]')).toBeTruthy();
    expect(d.querySelector('meta[name="theme-color"]')!.getAttribute('content')).toBe('#1e3a2f');
  });

  test('o sitemap lista exatamente 9 URLs, sem obrigado nem 404', () => {
    const indice = readFileSync(join(dist, 'sitemap-index.xml'), 'utf8');
    const arquivo = indice.match(/<loc>([^<]+)<\/loc>/)![1].replace(SITE, '');
    const mapa = readFileSync(join(dist, arquivo), 'utf8');
    const urls = [...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toHaveLength(9);
    expect(urls.some((u) => u.includes('obrigado') || u.includes('404'))).toBe(false);
    expect(urls).toContain(`${SITE}/`);
    expect(urls).toContain(`${SITE}/areas`);
    expect(urls).toContain(`${SITE}/politica-de-privacidade`);
  });

  test('o robots.txt aponta o sitemap e bloqueia /obrigado', () => {
    const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(robots).toContain('Disallow: /obrigado');
  });

  test('todo JSON-LD é JSON válido e a página inicial tem WebSite', () => {
    for (const p of paginas) expect(() => jsonLd(p.document)).not.toThrow();
    const tipos = jsonLd(paginas.find((p) => p.nome === 'index.html')!.document).map((b) => b['@type']);
    expect(tipos).toContainEqual('WebSite');
    expect(tipos).toContainEqual('FAQPage');
  });

  test.each(paginas.map((p) => [p.nome, p] as const))('%s: um único h1 e nenhum h3 antes de um h2', (_nome, p) => {
    expect(p.document.querySelectorAll('h1')).toHaveLength(1);
    const titulos = [...p.document.querySelectorAll('h1, h2, h3, h4')].map((h: any) => h.tagName);
    const primeiroH3 = titulos.indexOf('H3');
    if (primeiroH3 >= 0) expect(titulos.slice(0, primeiroH3)).toContain('H2');
  });

  test('/areas tem ItemList com 4 itens na ordem oficial', () => {
    const lista = jsonLd(paginas.find((p) => p.nome === 'areas.html')!.document).find((b) => b['@type'] === 'ItemList');
    expect(lista.itemListElement).toHaveLength(4);
    expect(lista.itemListElement.map((i: any) => i.name)).toEqual([
      'Direito Previdenciário',
      'Direito do Consumidor',
      'Direito de Família',
      'Direito Trabalhista',
    ]);
  });
});
