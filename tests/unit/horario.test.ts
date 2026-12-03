import { describe, expect, it } from 'vitest';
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
