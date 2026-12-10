/**
 * As colunas do "Como funciona" sobem uma vez, quando entram na tela, como na demonstração.
 * O CSS só as deixa abaixadas no desktop, com JavaScript e sem "reduzir movimento".
 */

const passos = document.querySelector('[data-passos]');

if (passos) {
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada?.isIntersecting) return;
      passos.setAttribute('data-visto', '');
      observador.disconnect();
    },
    { threshold: 0.35 },
  );
  observador.observe(passos);
}

/** Indicador de progresso da fileira horizontal (celular e tablet): ponto ativo e barra acompanham a rolagem. */
const fileira = document.querySelector<HTMLElement>('[data-passos]');
const pontos = Array.from(document.querySelectorAll<HTMLElement>('[data-indicador] .ponto'));
const barra = document.querySelector<HTMLElement>('[data-progresso]');

if (fileira && pontos.length && barra) {
  const cartoes = Array.from(fileira.children) as HTMLElement[];
  const atualizar = () => {
    const max = fileira.scrollWidth - fileira.clientWidth;
    const frac = max > 0 ? Math.min(1, Math.max(0, fileira.scrollLeft / max)) : 0;
    const total = cartoes.length;
    const visivel = Math.min(1, fileira.clientWidth / fileira.scrollWidth);
    barra.style.width = `${visivel * 100}%`;
    barra.style.transform = `translateX(${(frac * (1 - visivel)) / visivel * 100}%)`;
    const ativo = Math.round(frac * (total - 1));
    pontos.forEach((p, i) => p.toggleAttribute('data-ativo', i === ativo));
  };
  // Quem usa só o teclado precisa focar a fileira para rolá-la com as setas: só quando ela de fato rola.
  const foco = () => {
    if (fileira.scrollWidth > fileira.clientWidth) {
      fileira.setAttribute('tabindex', '0');
      fileira.setAttribute('aria-label', 'Passos do atendimento, role para o lado para ver todos');
    } else {
      fileira.removeAttribute('tabindex');
      fileira.removeAttribute('aria-label');
    }
  };
  fileira.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('resize', () => {
    atualizar();
    foco();
  });
  atualizar();
  foco();
}
