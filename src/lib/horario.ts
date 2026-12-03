import { escritorio, type Escritorio } from '../data/escritorio';

export type EstadoAtendimento = {
  tipo: 'aberto' | 'almoco' | 'antes' | 'fechado';
  hora: string;
  mensagem: string;
  posicao: number | null;
};

const FUSO = 'America/Sao_Paulo';

const formatador = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function minutos(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

// '12:00' -> '12h'; '13:30' -> '13h30'
function falado(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function listaDeDias(dias: number[]): string {
  const nomes = dias.map((d) => NOMES_DIAS[d]);
  const seguidos = dias.length > 2 && dias.every((d, i) => i === 0 || d === dias[i - 1] + 1);
  if (seguidos) return `${nomes[0]} a ${nomes[nomes.length - 1]}`;
  return nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : nomes[0];
}

/** Horário por extenso, por exemplo "Segunda a sexta, das 8h às 12h e das 13h30 às 17h30". */
export function textoAtendimento(atendimento: Escritorio['atendimento'] = escritorio.atendimento): string {
  const dias = listaDeDias(atendimento.dias);
  const turnos = atendimento.turnos.map((t) => `das ${falado(t.inicio)} às ${falado(t.fim)}`).join(' e ');
  return `${dias.charAt(0).toUpperCase()}${dias.slice(1)}, ${turnos}`;
}

export function estadoAtendimento(agora: Date): EstadoAtendimento {
  const partes = Object.fromEntries(formatador.formatToParts(agora).map((p) => [p.type, p.value]));
  // O dia da semana vem da data de Brasília (ano, mês e dia), não do nome do dia, que depende do idioma do aparelho.
  const dia = new Date(Date.UTC(Number(partes.year), Number(partes.month) - 1, Number(partes.day))).getUTCDay();
  const hora = `${partes.hour}:${partes.minute}`;
  const agoraMin = minutos(hora);

  const { dias, turnos } = escritorio.atendimento;
  const abre = minutos(turnos[0].inicio);
  const fecha = minutos(turnos[turnos.length - 1].fim);

  const fechado: EstadoAtendimento = {
    tipo: 'fechado',
    hora,
    mensagem: 'Fora do horário. Deixe sua mensagem e retorno no próximo dia útil.',
    posicao: null,
  };

  if (!dias.includes(dia)) return fechado;
  if (agoraMin < abre) {
    return {
      tipo: 'antes',
      hora,
      mensagem: `O atendimento começa às ${falado(turnos[0].inicio)}.`,
      posicao: null,
    };
  }
  if (agoraMin >= fecha) return fechado;

  const posicao = (agoraMin - abre) / (fecha - abre);
  const turno = turnos.find((t) => agoraMin >= minutos(t.inicio) && agoraMin < minutos(t.fim));
  if (turno) {
    return {
      tipo: 'aberto',
      hora,
      mensagem: `Atendimento aberto agora, até as ${falado(turno.fim)}.`,
      posicao,
    };
  }
  const proximo = turnos.find((t) => minutos(t.inicio) > agoraMin)!;
  return {
    tipo: 'almoco',
    hora,
    mensagem: `Intervalo do almoço. O atendimento volta às ${falado(proximo.inicio)}.`,
    posicao,
  };
}
