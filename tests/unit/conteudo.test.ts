import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { escritorio } from '../../src/data/escritorio';

const RAIZ = join(__dirname, '..', '..', 'src', 'content');
// A fixture espelha, byte a byte, Textos/Textos_Areas_Atuacao.txt do Drive do projeto.
// Para atualizar: copie o arquivo do Drive por cima de tests/fixtures/textos-areas-oficiais.txt.
const OFICIAL = join(__dirname, '..', 'fixtures', 'textos-areas-oficiais.txt');

function ler(arquivo: string): { dados: any; corpo: string; bruto: string } {
  const bruto = readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n');
  const m = bruto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`sem frontmatter: ${arquivo}`);
  return { dados: parse(m[1]), corpo: m[2].trim(), bruto };
}

function paragrafoOficial(titulo: string): string {
  const texto = readFileSync(OFICIAL, 'utf8').replace(/\r\n/g, '\n');
  const m = texto.match(new RegExp(`### ${titulo}\n\n([^\n]+)`));
  if (!m) throw new Error(`parágrafo não encontrado: ${titulo}`);
  return m[1].trim();
}

const slugs = escritorio.areas.map((a) => a.slug);
const areas = slugs.map((slug) => ({ slug, ...ler(join(RAIZ, 'areas', `${slug}.md`)) }));

describe('coleção areas', () => {
  test('há exatamente os 4 arquivos, na ordem oficial', () => {
    expect(readdirSync(join(RAIZ, 'areas')).sort()).toEqual(slugs.map((s) => `${s}.md`).sort());
    expect(areas.map((a) => a.dados.ordem)).toEqual([1, 2, 3, 4]);
  });

  test.each(areas)('$slug: campos, 3 dúvidas e descricaoBusca de 120 a 160 caracteres', ({ dados }) => {
    expect(dados.duvidas).toHaveLength(3);
    for (const d of dados.duvidas) {
      expect(d.pergunta).toBeTruthy();
      expect(d.resposta).toBeTruthy();
    }
    expect(dados.situacoes.length).toBeGreaterThanOrEqual(3);
    expect(dados.situacoes.length).toBeLessThanOrEqual(5);
    expect(dados.documentos.length).toBeGreaterThanOrEqual(4);
    expect(dados.documentos.length).toBeLessThanOrEqual(6);
    expect(dados.descricaoBusca.length).toBeGreaterThanOrEqual(120);
    expect(dados.descricaoBusca.length).toBeLessThanOrEqual(160);
    expect(dados.resumo).toBeTruthy();
    expect(dados.rotulo).toBeTruthy();
    expect(dados.revisar).toBe(true);
  });

  test('o corpo de cada área é o texto oficial, sem mudança', () => {
    const titulos: Record<string, string> = {
      previdenciario: 'Direito Previdenciário',
      consumidor: 'Direito do Consumidor',
      familia: 'Direito de Família',
      trabalhista: 'Direito Trabalhista',
    };
    for (const a of areas) expect(a.corpo).toBe(paragrafoOficial(titulos[a.slug]));
  });
});

describe('coleção duvidas', () => {
  test('inicio tem 5 itens', () => {
    const { dados } = ler(join(RAIZ, 'duvidas', 'inicio.md'));
    expect(dados.itens).toHaveLength(5);
    expect(dados.revisar).toBe(false);
  });
});

describe('coleção paginas', () => {
  test('a política de privacidade tem titulo, descricaoBusca e revisar', () => {
    const { dados, corpo } = ler(join(RAIZ, 'paginas', 'politica-de-privacidade.md'));
    expect(dados.titulo).toBeTruthy();
    expect(dados.descricaoBusca).toBeTruthy();
    expect(dados.revisar).toBe(true);
    expect(corpo).toContain(escritorio.email);
  });
});

describe('regras de redação', () => {
  const arquivos: string[] = [];
  for (const pasta of readdirSync(RAIZ)) {
    for (const f of readdirSync(join(RAIZ, pasta))) arquivos.push(join(pasta, f));
  }
  const PASSAGEM_OFICIAL = 'garantia dos direitos previdenciários';

  test.each(arquivos)('%s: sem exclamação, garantia, R$, emoji ou sigla LZ', (arquivo) => {
    const { bruto } = ler(join(RAIZ, arquivo));
    expect(bruto).not.toContain('!');
    expect(bruto.replace(PASSAGEM_OFICIAL, '').toLowerCase()).not.toContain('garant');
    expect(bruto).not.toContain('R$');
    expect(bruto).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(bruto).not.toMatch(/\bLZ\b/);
  });
});
