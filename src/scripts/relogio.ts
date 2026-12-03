/**
 * Relógio de atendimento: preenche a hora de Brasília, a mensagem e o marcador da régua, e se atualiza a cada 30 s.
 * Sem este script, o componente mostra só o horário por extenso.
 */
import { estadoAtendimento } from '../lib/horario';

const relogios = [...document.querySelectorAll<HTMLElement>('[data-relogio]')];

function atualizar(): void {
  const estado = estadoAtendimento(new Date());
  for (const relogio of relogios) {
    relogio.dataset.estado = estado.tipo;
    relogio.dataset.ativo = '';
    const hora = relogio.querySelector<HTMLElement>('[data-hora]');
    const mensagem = relogio.querySelector<HTMLElement>('[data-mensagem]');
    const marcador = relogio.querySelector<HTMLElement>('[data-marcador]');
    if (hora && hora.textContent !== estado.hora) hora.textContent = estado.hora;
    // Só troca o texto quando ele muda, para o leitor de tela não repetir a mesma frase a cada 30 s.
    if (mensagem && mensagem.textContent !== estado.mensagem) mensagem.textContent = estado.mensagem;
    if (marcador) {
      if (estado.posicao === null) {
        marcador.hidden = true;
      } else {
        marcador.style.left = `${(estado.posicao * 100).toFixed(3)}%`;
        marcador.hidden = false;
      }
    }
  }
}

if (relogios.length > 0) {
  atualizar();
  setInterval(atualizar, 30_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) atualizar();
  });
}
