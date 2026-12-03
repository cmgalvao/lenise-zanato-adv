import { describe, expect, it, vi } from 'vitest';
import { estadoAtendimento, textoAtendimento } from '../../src/lib/horario';

const d = (s: string) => new Date(s);

describe('estadoAtendimento', () => {
  it('antes das 8h', () => {
    const e = estadoAtendimento(d('2026-12-07T10:59:00Z'));
    expect(e.tipo).toBe('antes');
    expect(e.mensagem).toBe('O atendimento começa às 8h.');
    expect(e.hora).toBe('07:59');
    expect(e.posicao).toBeNull();
  });

  it('abre às 8h', () => {
    const e = estadoAtendimento(d('2026-12-07T11:00:00Z'));
    expect(e.tipo).toBe('aberto');
    expect(e.mensagem).toBe('Atendimento aberto agora, até as 12h.');
    expect(e.posicao).toBe(0);
    expect(e.hora).toBe('08:00');
  });

  it('aberto às 11h de Brasília, qualquer que seja o fuso do aparelho', () => {
    const e = estadoAtendimento(d('2026-12-07T14:00:00Z'));
    expect(e.tipo).toBe('aberto');
    expect(e.hora).toBe('11:00');
  });

  it('almoço às 12h e às 13h29', () => {
    const a = estadoAtendimento(d('2026-12-07T15:00:00Z'));
    expect(a.tipo).toBe('almoco');
    expect(a.mensagem).toBe('Intervalo do almoço. O atendimento volta às 13h30.');
    expect(estadoAtendimento(d('2026-12-07T16:29:00Z')).tipo).toBe('almoco');
  });

  it('volta às 13h30', () => {
    const e = estadoAtendimento(d('2026-12-07T16:30:00Z'));
    expect(e.tipo).toBe('aberto');
    expect(e.mensagem).toBe('Atendimento aberto agora, até as 17h30.');
  });

  it('fecha às 17h30', () => {
    const e = estadoAtendimento(d('2026-12-07T20:30:00Z'));
    expect(e.tipo).toBe('fechado');
    expect(e.mensagem).toBe('Fora do horário. Deixe sua mensagem e retorno no próximo dia útil.');
    expect(e.posicao).toBeNull();
  });

  it('sábado e domingo ficam fechados', () => {
    expect(estadoAtendimento(d('2026-12-12T14:00:00Z')).tipo).toBe('fechado');
    expect(estadoAtendimento(d('2026-12-13T14:00:00Z')).tipo).toBe('fechado');
  });

  it('usa o dia de Brasília, não o dia UTC', () => {
    // sexta 23h em Brasília já é sábado em UTC
    expect(estadoAtendimento(d('2026-12-12T02:00:00Z')).tipo).toBe('fechado');
    // 02:30 UTC de segunda ainda é domingo 23h30 em Brasília
    expect(estadoAtendimento(d('2026-12-07T02:30:00Z')).tipo).toBe('fechado');
  });

  it('posição na régua das 8h às 17h30, com o almoço incluído', () => {
    expect(estadoAtendimento(d('2026-12-07T15:45:00Z')).posicao).toBe(0.5); // 12:45
    expect(estadoAtendimento(d('2026-12-07T20:29:00Z')).posicao).toBeCloseTo(569 / 570);
  });
});

describe('textoAtendimento', () => {
  it('monta o horário a partir dos dados do escritório', () => {
    expect(textoAtendimento()).toBe('Segunda a sexta, das 8h às 12h e das 13h30 às 17h30');
  });

  it('serve para outros dias e turnos', () => {
    expect(textoAtendimento({ dias: [2, 3, 4], turnos: [{ inicio: '09:00', fim: '18:00' }] })).toBe(
      'Terça a quinta, das 9h às 18h',
    );
    expect(textoAtendimento({ dias: [1, 3, 5], turnos: [{ inicio: '08:30', fim: '12:00' }] })).toBe(
      'Segunda, quarta e sexta, das 8h30 às 12h',
    );
  });
});

describe('dia da semana sem depender de texto de idioma', () => {
  it('domingo à noite em Brasília ainda é domingo, mesmo já sendo segunda em UTC', () => {
    // 2026-12-07T02:59Z = domingo 6 de dezembro, 23:59 em Brasília
    expect(estadoAtendimento(d('2026-12-07T02:59:00Z')).tipo).toBe('fechado');
    // 2026-12-07T03:00Z = segunda, 00:00 em Brasília
    expect(estadoAtendimento(d('2026-12-07T03:00:00Z')).tipo).toBe('antes');
  });

  it('sexta à noite fecha e o sábado e o domingo ficam fechados o dia todo', () => {
    expect(estadoAtendimento(d('2026-12-11T20:30:00Z')).tipo).toBe('fechado'); // sexta 17:30
    expect(estadoAtendimento(d('2026-12-12T14:00:00Z')).tipo).toBe('fechado'); // sábado 11:00
    expect(estadoAtendimento(d('2026-12-13T14:00:00Z')).tipo).toBe('fechado'); // domingo 11:00
  });

  it('funciona na virada do ano', () => {
    expect(estadoAtendimento(d('2027-01-01T14:00:00Z')).tipo).toBe('aberto'); // sexta 11:00
    expect(estadoAtendimento(d('2027-01-01T02:00:00Z')).tipo).toBe('fechado'); // quinta 23:00
  });

  it('não lê o nome do dia: abreviação ilegível não muda o resultado', () => {
    const original = Intl.DateTimeFormat.prototype.formatToParts;
    const espia = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(function (
      this: Intl.DateTimeFormat,
      data?: Date | number,
    ) {
      return original.call(this, data).map((p) => (p.type === 'weekday' ? { ...p, value: '???' } : p));
    });
    try {
      expect(estadoAtendimento(d('2026-12-07T14:00:00Z')).tipo).toBe('aberto');
      expect(estadoAtendimento(d('2026-12-12T14:00:00Z')).tipo).toBe('fechado');
    } finally {
      espia.mockRestore();
    }
  });
});
