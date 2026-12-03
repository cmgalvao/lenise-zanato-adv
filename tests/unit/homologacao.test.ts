import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sem tipos
import { prefixarCaminhos, marcarNoindex, avisarFormulario, prefixarManifesto } from '../../scripts/homologacao-lib.mjs';

const B = '/lenise-zanato-adv';

describe('homologação no GitHub Pages', () => {
  it('põe a subpasta nos caminhos que começam com /', () => {
    const html = '<a href="/contato#formulario">x</a><img src="/og/a.png"><form action="/obrigado">';
    expect(prefixarCaminhos(html, B)).toBe(
      `<a href="${B}/contato#formulario">x</a><img src="${B}/og/a.png"><form action="${B}/obrigado">`,
    );
  });
  it('não mexe em links externos, âncoras, // nem caminhos que já têm a subpasta', () => {
    const html = `<a href="https://a.com/x">1</a><a href="#topo">2</a><a href="//cdn.com/x">3</a><link href="${B}/_astro/a.css">`;
    expect(prefixarCaminhos(html, B)).toBe(html);
  });
  it('prefixa o início do site', () => {
    expect(prefixarCaminhos('<a href="/">Início</a>', B)).toBe(`<a href="${B}/">Início</a>`);
  });
  it('acrescenta noindex uma vez só', () => {
    const uma = marcarNoindex('<head></head>');
    expect(uma).toContain('noindex, nofollow');
    expect(marcarNoindex(uma)).toBe(uma);
  });
  it('avisa no formulário que o envio não funciona na homologação', () => {
    expect(avisarFormulario('<form id="formulario" data-formulario><input></form>')).toContain('Versão de homologação');
  });
  it('ajusta o manifesto', () => {
    expect(prefixarManifesto('{"start_url": "/", "icons":[{"src": "/icon-192.png"}]}', B)).toBe(
      `{"start_url": "${B}/", "icons":[{"src": "${B}/icon-192.png"}]}`,
    );
  });
});
