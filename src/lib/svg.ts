/** Troca a cor de todo `stroke` do SVG por `currentColor`, para o ícone herdar a cor do texto. */
export function svgComCorAtual(svg: string): string {
  return svg.replace(/stroke="(?!none|currentColor)[^"]*"/g, 'stroke="currentColor"');
}

type Atributos = Record<string, string | number | undefined>;

/** Define atributos na tag `<svg>` de abertura, trocando os que já existem. */
export function svgComAtributos(svg: string, atributos: Atributos): string {
  return svg.replace(/<svg\b([^>]*)>/, (_, existentes: string) => {
    let resto = existentes;
    let novos = '';
    for (const [nome, valor] of Object.entries(atributos)) {
      if (valor === undefined) continue;
      resto = resto.replace(new RegExp(String.raw`\s${nome}="[^"]*"`), '');
      novos += ` ${nome}="${String(valor).replace(/"/g, '&quot;')}"`;
    }
    return `<svg${resto}${novos}>`;
  });
}
