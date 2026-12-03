// Uso: node scripts/homologacao.mjs /lenise-zanato-adv [pasta]   (depois do `astro build`; a pasta padrão é dist)
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  prefixarCaminhos, marcarNoindex, avisarFormulario, prefixarManifesto, ROBOTS_HOMOLOGACAO,
} from './homologacao-lib.mjs';

const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!/^\/[\w-]+$/.test(base)) throw new Error('Informe a subpasta, por exemplo /lenise-zanato-adv');

const saida = process.argv[3] ?? 'dist';

function arquivos(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

let paginas = 0;
for (const arquivo of arquivos(saida)) {
  if (arquivo.endsWith('.html')) {
    let html = readFileSync(arquivo, 'utf8');
    html = marcarNoindex(avisarFormulario(prefixarCaminhos(html, base)));
    writeFileSync(arquivo, html);
    paginas++;
  } else if (arquivo.endsWith('.webmanifest')) {
    writeFileSync(arquivo, prefixarManifesto(readFileSync(arquivo, 'utf8'), base));
  }
}
writeFileSync(join(saida, 'robots.txt'), ROBOTS_HOMOLOGACAO);
console.log(`Homologação: ${paginas} páginas ajustadas para ${base}`);
