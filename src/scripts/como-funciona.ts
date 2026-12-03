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
