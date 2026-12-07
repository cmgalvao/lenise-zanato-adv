import { describe, expect, it } from 'vitest';
import {
  schemaEscritorio,
  schemaFaq,
  schemaListaAreas,
  schemaPaginaContato,
  schemaPessoa,
  schemaServico,
  schemaWebSite,
  schemaTrilha,
  ID_PESSOA,
} from '../../src/lib/schema';
import { escritorio } from '../../src/data/escritorio';

describe('schemaEscritorio', () => {
  const s: any = schemaEscritorio();

  it('a advogada é uma Person com @id, citada por founder e employee sem repetir o objeto', () => {
    const p: any = schemaPessoa();
    expect(p['@type']).toBe('Person');
    expect(p['@id']).toBe(ID_PESSOA);
    expect(s.founder).toEqual({ '@id': ID_PESSOA });
    expect(s.employee).toEqual({ '@id': ID_PESSOA });
  });

  it('tem os tipos LegalService e Attorney', () => {
    expect(s['@type']).toEqual(['LegalService', 'Attorney']);
  });

  it('traz o endereço postal', () => {
    expect(s.address.postalCode).toBe('98400-000');
    expect(s.address.addressLocality).toBe('Frederico Westphalen');
  });

  it('traz os dois turnos de segunda a sexta', () => {
    const h = s.openingHoursSpecification;
    expect(h).toHaveLength(2);
    for (const item of h) {
      expect(item.dayOfWeek).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    }
    expect([h[0].opens, h[0].closes]).toEqual(['08:00', '12:00']);
    expect([h[1].opens, h[1].closes]).toEqual(['13:30', '17:30']);
  });

  it('traz telefone, sameAs, geo e hasMap', () => {
    expect(s.telephone).toBe('+55-55-99188-8782');
    expect(s.sameAs).toContain('https://www.instagram.com/lenise_adv/');
    expect(s.geo['@type']).toBe('GeoCoordinates');
    expect(s.geo.latitude).toBe(escritorio.geo!.lat);
    expect(s.hasMap).toBe(escritorio.perfilGoogle);
  });

  it('liga a advogada por founder e employee, pelo @id', () => {
    expect(s.founder['@id']).toBe(s.employee['@id']);
    expect(Object.keys(s.founder)).toEqual(['@id']);
  });
});

describe('schemaPessoa', () => {
  it('traz cargo, OAB e formação', () => {
    const p: any = schemaPessoa();
    expect(p.jobTitle).toBe('Advogada');
    expect(p.identifier).toBe(escritorio.oab);
    expect(p.alumniOf.map((a: any) => a.name)).toEqual(['URI', 'IMED']);
  });
});

describe('schemaTrilha', () => {
  it('monta URLs absolutas', () => {
    const t: any = schemaTrilha([
      { nome: 'Início', caminho: '/' },
      { nome: 'Áreas', caminho: '/areas' },
    ]);
    expect(t.itemListElement[1].item).toBe('https://www.lenisezanatoadvocacia.com.br/areas');
    expect(t.itemListElement[0].item).toBe('https://www.lenisezanatoadvocacia.com.br/');
  });
});

describe('schemaFaq', () => {
  it('gera Question e Answer', () => {
    const f: any = schemaFaq([{ pergunta: 'P?', resposta: 'R.' }]);
    expect(f.mainEntity[0]['@type']).toBe('Question');
    expect(f.mainEntity[0].acceptedAnswer.text).toBe('R.');
  });
});

describe('schemaServico e schemaListaAreas', () => {
  it('serviço aponta para o escritório e para a página da área', () => {
    const s: any = schemaServico(escritorio.areas[0], 'Descrição.');
    expect(s['@type']).toBe('Service');
    expect(s.name).toBe('Direito Previdenciário');
    expect(s.provider['@id']).toBe('https://www.lenisezanatoadvocacia.com.br/#escritorio');
    expect(s.url).toBe('https://www.lenisezanatoadvocacia.com.br/areas/previdenciario');
  });

  it('lista as quatro áreas em ordem', () => {
    const l: any = schemaListaAreas();
    expect(l.itemListElement.map((i: any) => i.position)).toEqual([1, 2, 3, 4]);
    expect(l.itemListElement[3].url).toBe('https://www.lenisezanatoadvocacia.com.br/areas/trabalhista');
  });
});

describe('schemaPaginaContato', () => {
  it('é uma ContactPage ligada ao escritório', () => {
    const s: any = schemaPaginaContato();
    expect(s['@type']).toBe('ContactPage');
    expect(s.url).toBe('https://www.lenisezanatoadvocacia.com.br/contato');
    expect(s.mainEntity).toEqual({ '@id': 'https://www.lenisezanatoadvocacia.com.br/#escritorio' });
  });
});

describe('schemaWebSite', () => {
  const s: any = schemaWebSite();

  it('descreve o site com nome, endereço da raiz e idioma', () => {
    expect(s['@context']).toBe('https://schema.org');
    expect(s['@type']).toBe('WebSite');
    expect(s.name).toBe('Lenise Zanato Advocacia');
    expect(s.url).toBe('https://www.lenisezanatoadvocacia.com.br/');
    expect(s.inLanguage).toBe('pt-BR');
  });
});
