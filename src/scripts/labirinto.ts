/**
 * Fio do labirinto: enquanto a seção cruza a janela, o traçado vai se endireitando até virar uma linha reta.
 * Com "reduzir movimento" o fio é reto desde o início e não se mexe. Sem JavaScript, fica como foi desenhado.
 */
import { caminhoLabirinto } from '../lib/labirinto';

const caminho = document.querySelector<SVGPathElement>('[data-labirinto] path');
const secao = caminho?.closest<HTMLElement>('[data-secao]');

// A reta já se completa um pouco antes de a seção sair por cima, para o visitante ver o fio pronto.
const FIM = 0.85;

/** Quanto da seção já atravessou a janela: 0 quando ela começa a entrar por baixo, 1 quando termina de sair por cima. */
function progresso(el: HTMLElement): number {
  const caixa = el.getBoundingClientRect();
  const janela = window.innerHeight;
  return Math.min(1, Math.max(0, (janela - caixa.top) / (janela + caixa.height)));
}

if (caminho && secao) {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  let quadro = 0;
  let ultimo = '';

  const desenhar = () => {
    quadro = 0;
    const d = caminhoLabirinto(reduzir.matches ? 1 : Math.min(1, progresso(secao) / FIM));
    if (d !== ultimo) {
      ultimo = d;
      caminho.setAttribute('d', d);
    }
  };
  const agendar = () => {
    if (!quadro) quadro = requestAnimationFrame(desenhar);
  };

  desenhar();
  if (!reduzir.matches) {
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar, { passive: true });
  }
  reduzir.addEventListener('change', () => {
    if (reduzir.matches) {
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
    } else {
      window.addEventListener('scroll', agendar, { passive: true });
      window.addEventListener('resize', agendar, { passive: true });
    }
    agendar();
  });
}
