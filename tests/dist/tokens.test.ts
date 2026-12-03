import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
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
  html: readFileSync(arquivo, 'utf8'),
}));

describe('tokens de cor e tipografia no CSS embutido', () => {
  test('há páginas para conferir', () => {
    expect(paginas.length).toBeGreaterThan(5);
  });

  test.each(paginas.map((p) => [p.nome, p.html] as const))('%s declara as variáveis uma vez só, antes do primeiro uso', (_nome, html) => {
    for (const variavel of ['--verde-floresta', '--soil-brown', '--font-sans']) {
      const declaracoes = [...html.matchAll(new RegExp(`${variavel}\s*:`, 'g'))];
      expect(declaracoes, variavel).toHaveLength(1);
      const uso = html.indexOf(`var(${variavel})`);
      if (uso !== -1) expect(declaracoes[0]!.index!, `${variavel} usada antes de declarada`).toBeLessThan(uso);
    }
  });
});
