// Gera as imagens de compartilhamento (1200 x 630) em public/og/{slug}.png.
// O título vira caminhos SVG com opentype.js (o renderizador do sharp ignora @font-face).
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// Os títulos vêm das mesmas fontes que o site usa para o h1, para não ficarem copiados à mão.
const ler = (rel) => readFileSync(join(raiz, rel), 'utf8');
const h1Literal = (rel) => ler(rel).match(/<CabecaPagina trilha=\{trilha\} titulo="([^"]+)"/)[1];
const areasOficiais = [...ler('src/data/escritorio.ts').matchAll(/slug: '([a-z]+)', nome: '[^']+', titulo: '([^']+)'/g)].map(
  (m) => ({ slug: m[1], titulo: m[2] }),
);
const subtituloSobre = ler('src/content/paginas/sobre.md').match(/^subtitulo: "([^"]+)"/m)[1];
const h1Inicio = ler('src/components/inicio/Abertura.astro')
  .match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]
  .replace(/<[^>]+>/g, '')
  .replace(/\s+/g, ' ')
  .trim();

// O h1 de /sobre é o nome ("Lenise Zanato"), que repetiria o logotipo: a OG usa o subtítulo da página.
export const PAGINAS = [
  { slug: 'inicio', titulo: h1Inicio },
  { slug: 'areas', titulo: h1Literal('src/pages/areas/index.astro') },
  ...areasOficiais,
  { slug: 'sobre', titulo: subtituloSobre },
  { slug: 'contato', titulo: h1Literal('src/pages/contato.astro') },
];

const LARGURA = 1200;
const ALTURA = 630;
const SEGURA_X0 = 285; // área segura: quadrado central de 630 x 630
const SEGURA_X1 = 915;
const LARGURA_TEXTO = 570; // 30 px de folga dentro da área segura
const TAMANHO = 54;
const ENTRELINHA = 1.22;
const LOGO_LARGURA = 200;
const ESPACO_LOGO_TITULO = 64;

const fonte = opentype.parse(
  (() => {
    const b = readFileSync(join(raiz, 'node_modules/@fontsource/gelasio/files/gelasio-latin-400-normal.woff'));
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  })(),
);
const escalaFonte = TAMANHO / fonte.unitsPerEm;

// Layout manual (glifo a glifo, com kerning): o GSUB do Gelasio não é suportado pelo opentype.js.
function glifos(t) {
  const lista = [...t].map((c) => fonte.charToGlyph(c));
  let x = 0;
  const itens = lista.map((g, i) => {
    const item = { g, x };
    x += g.advanceWidth * escalaFonte;
    if (i < lista.length - 1) x += fonte.getKerningValue(g, lista[i + 1]) * escalaFonte;
    return item;
  });
  return { itens, largura: x };
}
const largura = (t) => glifos(t).largura;
function caminho(t, x0, y0) {
  return glifos(t).itens.map(({ g, x }) => g.getPath(x0 + x, y0, TAMANHO).toPathData(2)).join('');
}

function quebrar(texto, max) {
  const linhas = [];
  let atual = '';
  for (const p of texto.split(' ')) {
    const tent = atual ? `${atual} ${p}` : p;
    if (atual && largura(tent) > max) { linhas.push(atual); atual = p; } else atual = tent;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

// Menor número de linhas na largura máxima, depois estreita para equilibrar as linhas.
function linhasEquilibradas(texto) {
  const n = quebrar(texto, LARGURA_TEXTO).length;
  let melhor = quebrar(texto, LARGURA_TEXTO);
  for (let w = LARGURA_TEXTO; w > 200; w -= 4) {
    const l = quebrar(texto, w);
    if (l.length !== n) break;
    melhor = l;
  }
  return melhor;
}

function logoInterno() {
  const svg = readFileSync(join(raiz, 'src/assets/logos/Lenise_Zanato_Negativo_Oliva.svg'), 'utf8');
  const m = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  return { dentro: m[1], vb: svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number) };
}

export function montarSvg(titulo) {
  const linhas = linhasEquilibradas(titulo);
  const { dentro, vb } = logoInterno();
  const escala = LOGO_LARGURA / vb[0];
  const logoAltura = vb[1] * escala;
  const entrelinha = TAMANHO * ENTRELINHA;
  const capAltura = TAMANHO * 0.7;
  const blocoTitulo = capAltura + (linhas.length - 1) * entrelinha;
  const total = logoAltura + ESPACO_LOGO_TITULO + blocoTitulo;
  const topo = (ALTURA - total) / 2;
  const x = SEGURA_X0 + (SEGURA_X1 - SEGURA_X0 - LARGURA_TEXTO) / 2;
  const base0 = topo + logoAltura + ESPACO_LOGO_TITULO + capAltura;
  const caminhos = linhas
    .map((l, i) => `<path d="${caminho(l, x, base0 + i * entrelinha)}"/>`)
    .join('');
  const modelo = readFileSync(join(raiz, 'src/assets/og/modelo.svg'), 'utf8');
  return {
    linhas,
    svg: modelo
      .replace('{{LOGO_X}}', x.toFixed(2))
      .replace('{{LOGO_Y}}', topo.toFixed(2))
      .replace('{{LOGO_ESCALA}}', escala.toFixed(5))
      .replace('{{LOGO}}', dentro)
      .replace('{{TITULO}}', caminhos),
  };
}

export async function gerarOg(paginas = PAGINAS) {
  mkdirSync(join(raiz, 'public/og'), { recursive: true });
  for (const { slug, titulo } of paginas) {
    const { svg, linhas } = montarSvg(titulo);
    await sharp(Buffer.from(svg), { density: 72 }).resize(LARGURA, ALTURA).png({ compressionLevel: 9 }).toFile(join(raiz, `public/og/${slug}.png`));
    console.log(`og/${slug}.png`, JSON.stringify(linhas));
  }
}

if (process.argv[1]?.endsWith('gerar-og.mjs')) {
  await gerarOg();
}
