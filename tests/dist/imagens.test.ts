import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { parseHTML } from 'linkedom';
import { expect, test } from 'vitest';

const dist = join(__dirname, '..', '..', 'dist');

function paginas(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return nome === '_astro' ? [] : paginas(caminho);
    return nome.endsWith('.html') ? [caminho] : [];
  });
}

const arquivos = existsSync(dist) ? paginas(dist) : [];
const imagens = arquivos.flatMap((arquivo) => {
  const { document } = parseHTML(readFileSync(arquivo, 'utf8'));
  return [...document.querySelectorAll('img')].map((img: any) => ({ arquivo: arquivo.replace(dist, '').split(sep).join('/'), img }));
});

const escondida = (img: any) => !!img.closest('[aria-hidden="true"]');
const descreve = ({ arquivo, img }: any) => `${arquivo} ${img.getAttribute('src')}`;

test('há páginas e imagens em dist', () => {
  expect(arquivos.length).toBeGreaterThan(0);
  expect(imagens.length).toBeGreaterThan(0);
});

test('toda img tem alt não vazio, ou alt vazio com aria-hidden', () => {
  const ruins = imagens.filter((i) => {
    const alt = i.img.getAttribute('alt');
    if (alt === null) return true;
    return alt.trim() === '' && !escondida(i.img);
  });
  expect(ruins.map(descreve)).toEqual([]);
});

test('toda img tem width e height', () => {
  const ruins = imagens.filter((i) => !i.img.getAttribute('width') || !i.img.getAttribute('height'));
  expect(ruins.map(descreve)).toEqual([]);
});

// Só a foto de abertura das páginas de área e da página Sobre é eager (e tem fetchpriority):
// é o maior elemento da primeira tela do celular. Na página inicial a abertura é a animação das áreas, sem foto;
// nas demais páginas o maior elemento é texto.
const COM_PRIORIDADE = ['/areas/previdenciario.html', '/areas/consumidor.html', '/areas/familia.html', '/areas/trabalhista.html', '/sobre.html'];

test('só a foto de abertura das áreas e do Sobre é eager; as outras são lazy', () => {
  const eager = imagens.filter((i) => i.img.getAttribute('loading') !== 'lazy');
  expect(eager.map((i) => i.arquivo).sort()).toEqual([...COM_PRIORIDADE].sort());
  for (const i of eager) expect(i.img.getAttribute('fetchpriority'), descreve(i)).toBe('high');
  const lazyComPrioridade = imagens.filter((i) => i.img.getAttribute('loading') === 'lazy' && i.img.hasAttribute('fetchpriority'));
  expect(lazyComPrioridade.map(descreve)).toEqual([]);
});

test('a faixa da página inicial existe e não é eager', () => {
  const faixa = imagens.filter((i) => i.arquivo === '/index.html' && /faixa-inicio/.test(i.img.getAttribute('src') ?? ''));
  expect(faixa).toHaveLength(1);
  expect(faixa[0].img.getAttribute('loading')).toBe('lazy');
});

test('dist/_astro tem arquivos .avif e .webp', () => {
  const nomes = readdirSync(join(dist, '_astro'));
  expect(nomes.some((n) => n.endsWith('.avif'))).toBe(true);
  expect(nomes.some((n) => n.endsWith('.webp'))).toBe(true);
});
