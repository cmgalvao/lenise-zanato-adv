// Adapta a build para a homologação no GitHub Pages: o site fica em uma subpasta
// (por exemplo /lenise-zanato-adv), sem indexação e sem o formulário da Netlify.

const ATRIBUTOS = /\b(href|src|action|srcset|poster)="\/(?!\/)/g;

export function prefixarCaminhos(html, base) {
  return html.replace(ATRIBUTOS, (inteiro, atributo, deslocamento, texto) => {
    const resto = texto.slice(deslocamento + inteiro.length);
    if (resto.startsWith(base.slice(1) + '/') || resto === base.slice(1)) return inteiro;
    return `${atributo}="${base}/`;
  });
}

export function marcarNoindex(html) {
  if (/<meta name="robots"/.test(html)) return html;
  return html.replace('</head>', '<meta name="robots" content="noindex, nofollow"></head>');
}

const AVISO =
  '<p class="aviso-homologacao" role="note" style="margin:0 0 1.25rem;padding:.75rem 1rem;border:1px solid currentColor;border-radius:4px;font-size:1rem;line-height:1.5"><strong>Versão de homologação.</strong> O envio do formulário só funciona no site oficial. Aqui, use o WhatsApp, o telefone ou o e-mail.</p>';

export function avisarFormulario(html) {
  return html.replace(/(<form\b[^>]*data-formulario[^>]*>)/, `$1${AVISO}`);
}

export function prefixarManifesto(texto, base) {
  return texto.replace(/"(start_url|src)":\s*"\/(?!\/)/g, (_, chave) => `"${chave}": "${base}/`);
}

export const ROBOTS_HOMOLOGACAO = 'User-agent: *\nDisallow: /\n';
