/** Menu do celular, barra de cima e barra de agendar. Sem JavaScript, o conteúdo continua acessível. */

const menu = document.querySelector<HTMLDialogElement>('dialog#menu');
let abridor: HTMLElement | null = null;
let destinoDaPagina: HTMLElement | null = null; // seção alcançada por um link # da própria página

function abrirMenu(botao: HTMLElement): void {
  if (!menu || menu.open) return;
  abridor = botao;
  botao.setAttribute('aria-expanded', 'true');
  menu.showModal();
  menu.querySelector<HTMLElement>('ol a')?.focus();
}

if (menu) {
  document.addEventListener('click', (evento) => {
    const botao = (evento.target as Element).closest<HTMLElement>('[data-abre-menu]');
    if (!botao) return;
    evento.preventDefault();
    abrirMenu(botao);
  });

  // Esc e o botão Fechar disparam `close`; os links de âncora da própria página também fecham o menu.
  menu.addEventListener('close', () => {
    document.querySelectorAll('[data-abre-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (destinoDaPagina) {
      // O link já rolou até a seção: o foco vai junto, e não volta para o botão Menu lá em cima.
      if (!destinoDaPagina.hasAttribute('tabindex')) destinoDaPagina.setAttribute('tabindex', '-1');
      destinoDaPagina.focus({ preventScroll: true });
    } else {
      abridor?.focus();
    }
    destinoDaPagina = null;
    abridor = null;
  });
  menu.querySelector('[data-fecha-menu]')?.addEventListener('click', () => menu.close());
  menu.addEventListener('click', (evento) => {
    const link = (evento.target as Element).closest('a');
    if (!link) return;
    const mesmaPagina = link.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
    destinoDaPagina = mesmaPagina && link.hash.length > 1 ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null;
    menu.close();
  });

  // O foco dá a volta dentro do menu.
  menu.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Tab') return;
    const focaveis = [...menu.querySelectorAll<HTMLElement>('a[href], button')];
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) return;
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  });
}

// Páginas com o nome gigante: a barra de cima, escondida pelo CSS, aparece quando ele sai da tela.
const topo = document.querySelector<HTMLElement>('[data-barra-topo]');
const gigante = document.querySelector('[data-topo-gigante]');
if (topo && gigante) {
  new IntersectionObserver(([entrada]) => {
    if (entrada) topo.toggleAttribute('data-visivel', !entrada.isIntersecting);
  }).observe(gigante);
}

// A barra de agendar some enquanto a lista de Contatos ou o formulário estão na tela.
const barra = document.querySelector<HTMLElement>('[data-barra-agendar]');
if (barra) {
  const visiveis = new Set<Element>();
  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) visiveis.add(e.target);
      else visiveis.delete(e.target);
    }
    barra.toggleAttribute('data-escondida', visiveis.size > 0);
  });
  document.querySelectorAll('[data-esconde-barra]').forEach((el) => observador.observe(el));

  // O corpo da página reserva exatamente a altura da barra (zero quando ela não é exibida).
  new ResizeObserver(([entrada]) => {
    if (!entrada) return;
    document.documentElement.style.setProperty('--altura-barra', `${entrada.target.getBoundingClientRect().height}px`);
  }).observe(barra);
}
