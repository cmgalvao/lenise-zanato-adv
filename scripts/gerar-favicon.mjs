// Gera favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png e site.webmanifest em public/.
// "Lenise" e o fio vêm do arquivo oficial do logotipo (Lenise_Zanato_Negativo_Oliva.svg): o primeiro caminho
// é a palavra "Lenise" (retângulo 0 0 323,1 x 92,4 depois da translação) e o fio é o <rect> da linha ADVOCACIA.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERDE = '#1e3a2f';
const CREME = '#f5ecd8';
const DESTAQUE = '#d9b26f';

const logo = readFileSync(join(raiz, 'src/assets/logos/Lenise_Zanato_Negativo_Oliva.svg'), 'utf8');
const m = logo.match(/<g transform="translate\(([-\d.]+) ([-\d.]+)\)"><path d="([^"]+)"/);
const [, tx, ty, lenise] = m;
const LENISE_L = 323.1; // largura de "Lenise" nas unidades do logotipo
const LENISE_A = 92.4;

// Desenho pequeno (16 a 32 px): só o fio, com o quadrado de destaque na ponta. Grade de 32.
export const svgPequeno = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><rect width="32" height="32" fill="${VERDE}"/><rect x="4" y="18" width="16" height="4" fill="${CREME}"/><rect x="20" y="16" width="8" height="8" fill="${DESTAQUE}"/></svg>\n`;

// Desenho grande (48 px em diante): "Lenise" acima do fio. Grade de 512.
const larguraNome = 380;
const esc = larguraNome / LENISE_L;
const nomeA = LENISE_A * esc;
const xNome = 48;
const yFio = 348; // o fio fica na parte baixa, como a linha ADVOCACIA no logotipo
const espessura = 12;
const yNome = yFio - 96 - nomeA; // folga entre o nome e o fio
export const svgGrande = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="${VERDE}"/><g transform="translate(${xNome} ${yNome.toFixed(2)}) scale(${esc.toFixed(5)}) translate(${tx} ${ty})"><path fill="${CREME}" d="${lenise}"/></g><rect x="${xNome}" y="${yFio - espessura / 2}" width="${512 - 2 * xNome - 40}" height="${espessura}" fill="${CREME}"/><rect x="${512 - xNome - 40}" y="${yFio - 20}" width="40" height="40" fill="${DESTAQUE}"/></svg>\n`;

function ico(png32) {
  const cab = Buffer.alloc(22);
  cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(1, 4);
  cab[6] = 32; cab[7] = 32; cab[8] = 0; cab[9] = 0;
  cab.writeUInt16LE(1, 10); cab.writeUInt16LE(32, 12);
  cab.writeUInt32LE(png32.length, 14); cab.writeUInt32LE(22, 18);
  return Buffer.concat([cab, png32]);
}

const pub = (n) => join(raiz, 'public', n);
const png = (svg, tam) => sharp(Buffer.from(svg), { density: 384 }).resize(tam, tam).png({ compressionLevel: 9 }).toBuffer();

writeFileSync(pub('favicon.svg'), svgPequeno);
writeFileSync(pub('favicon.ico'), ico(await png(svgPequeno, 32)));
writeFileSync(pub('apple-touch-icon.png'), await png(svgGrande, 180));
writeFileSync(pub('icon-192.png'), await png(svgGrande, 192));
writeFileSync(pub('icon-512.png'), await png(svgGrande, 512));
// Tamanhos intermediários só para a prévia do cliente (não vão para public/).
if (process.argv[2]) {
  for (const t of [16, 48, 64]) writeFileSync(join(process.argv[2], `fav-${t}.png`), await png(t < 48 ? svgPequeno : svgGrande, t));
  writeFileSync(join(process.argv[2], 'fav-32.png'), await png(svgPequeno, 32));
  writeFileSync(join(process.argv[2], 'fav-grande.svg'), svgGrande);
}
writeFileSync(
  pub('site.webmanifest'),
  JSON.stringify({
    name: 'Lenise Zanato Advocacia',
    short_name: 'Lenise Zanato',
    start_url: '/',
    display: 'browser',
    theme_color: VERDE,
    background_color: VERDE,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }, null, 2) + '\n',
);
console.log('favicon gerado');
