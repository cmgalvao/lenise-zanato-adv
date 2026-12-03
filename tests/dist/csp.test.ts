import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { describe, expect, test } from 'vitest';

const dist = join(__dirname, '..', '..', 'dist');

function arquivosHtml(pasta = dist): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    const caminho = join(pasta, e.name);
    if (e.isDirectory()) return e.name === '_astro' ? [] : arquivosHtml(caminho);
    return e.name.endsWith('.html') ? [caminho] : [];
  });
}

const paginas = arquivosHtml().map((arquivo) => ({
  nome: arquivo.slice(dist.length + 1).split(String.fromCharCode(92)).join('/'),
  document: parseHTML(readFileSync(arquivo, 'utf8')).document,
}));

describe('scripts compatíveis com a CSP (script-src sem unsafe-inline)', () => {
  test('há páginas para conferir', () => {
    expect(paginas.length).toBeGreaterThan(5);
  });

  test.each(paginas.map((p) => [p.nome, p.document] as const))('%s: sem script executável em linha', (_nome, document) => {
    const emLinha = [...document.querySelectorAll('script:not([src])')].filter(
      (s: any) => s.getAttribute('type') !== 'application/ld+json',
    );
    expect(emLinha.map((s: any) => s.textContent.slice(0, 60))).toEqual([]);
  });

  test.each(paginas.map((p) => [p.nome, p.document] as const))('%s: todo script externo é do próprio site', (_nome, document) => {
    const externos = [...document.querySelectorAll('script[src]')].map((s: any) => s.getAttribute('src'));
    for (const src of externos) {
      expect(src.startsWith('/') && !src.startsWith('//'), src).toBe(true);
    }
  });
});
