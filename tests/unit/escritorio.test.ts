import { describe, expect, it } from 'vitest';
import { escritorio } from '../../src/data/escritorio';

describe('escritorio', () => {
  it('traz os dados fixos do escritório', () => {
    expect(escritorio.nome).toBe('Lenise Zanato Advocacia');
    expect(escritorio.advogada).toBe('Lenise da Silva Zanato');
    expect(escritorio.oab).toBe('OAB/RS 96.533');
    expect(escritorio.linkWhatsApp).toBe('https://wa.me/5555991888782?text=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.');
    expect(escritorio.linkTelefone).toBe('tel:+5555991888782');
    expect(escritorio.telefoneExibicao).toBe('(55) 99188-8782');
    expect(escritorio.endereco.cep).toBe('98400-000');
    expect(escritorio.email).toBe('lenisezanatoadvocacia@gmail.com');
    expect(escritorio.instagram).toEqual({
      usuario: '@lenise_adv',
      url: 'https://www.instagram.com/lenise_adv/',
    });
    expect(escritorio.cidadeTopo).toBe('Advocacia em Frederico Westphalen/RS');
    expect(escritorio.prazoResposta).toBe('Respondo no mesmo dia útil.');
    expect(escritorio.perfilGoogle).toBe('https://g.page/r/CboTydFBXcg3EBM');
    expect(escritorio.geo).toEqual({ lat: -27.3566655, lng: -53.3964979 });
    expect(escritorio.online).toBe(true);
    expect(escritorio.atendimento).toEqual({
      dias: [1, 2, 3, 4, 5],
      turnos: [
        { inicio: '08:00', fim: '12:00' },
        { inicio: '13:30', fim: '17:30' },
      ],
    });
  });

  it('lista as áreas na ordem combinada, com os ícones certos', () => {
    expect(escritorio.areas.map((a) => a.slug)).toEqual([
      'previdenciario',
      'consumidor',
      'familia',
      'trabalhista',
    ]);
    expect(escritorio.areas.map((a) => a.nome)).toEqual([
      'Previdenciário',
      'Consumidor',
      'Família',
      'Trabalhista',
    ]);
    expect(escritorio.areas.map((a) => a.titulo)).toEqual([
      'Direito Previdenciário',
      'Direito do Consumidor',
      'Direito de Família',
      'Direito Trabalhista',
    ]);
    expect(escritorio.areas.map((a) => a.icone)).toEqual([
      'previdencia',
      'balanca',
      'familia',
      'maleta',
    ]);
  });
});
