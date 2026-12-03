/**
 * Ajusta o nome gigante à largura exata do bloco onde ele está, como a função fit() da demonstração.
 * Roda de novo quando a janela muda de tamanho e quando as fontes terminam de carregar.
 * Sem JavaScript, vale o tamanho do CSS, que já acompanha a largura e nunca passa dela.
 */

const nomes = [...document.querySelectorAll<HTMLElement>('[data-nome-gigante]')];

function larguraDoBloco(nome: HTMLElement): number {
  const bloco = nome.parentElement;
  if (!bloco) return 0;
  const estilo = getComputedStyle(bloco);
  return bloco.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
}

function ajustar(): void {
  for (const nome of nomes) {
    nome.style.fontSize = '100px';
    const largura = nome.scrollWidth;
    const bloco = larguraDoBloco(nome);
    if (largura > 0 && bloco > 0) nome.style.fontSize = `${((100 * bloco) / largura) * 0.995}px`;
  }
}

if (nomes.length > 0) {
  ajustar();
  let quadro = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(ajustar);
  });
  document.fonts?.ready.then(ajustar);
}
