import { escritorio, type AreaResumo } from '../data/escritorio';

export type Trilha = { nome: string; caminho: string };

export const SITE = 'https://www.lenisezanatoadvocacia.com.br';
export const ID_ESCRITORIO = `${SITE}/#escritorio`;
export const ID_PESSOA = `${SITE}/#advogada`;

const DIAS_SEMANA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function urlAbsoluta(caminho: string): string {
  return caminho === '/' ? `${SITE}/` : `${SITE}${caminho}`;
}

function telefoneInternacional(link: string): string {
  const d = link.replace(/\D/g, '');
  return `+${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 9)}-${d.slice(9)}`;
}

function areaAtendida() {
  return [
    { '@type': 'City', name: escritorio.endereco.cidade },
    { '@type': 'AdministrativeArea', name: 'Região do Médio Alto Uruguai' },
    { '@type': 'Country', name: 'Brasil' },
  ];
}

export function schemaPessoa(): object {
  return {
    '@type': 'Person',
    '@id': ID_PESSOA,
    name: escritorio.advogada,
    jobTitle: 'Advogada',
    identifier: escritorio.oab,
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'URI' },
      { '@type': 'CollegeOrUniversity', name: 'IMED' },
    ],
  };
}

export function schemaEscritorio(): object {
  const e = escritorio;
  const mapa = e.geo
    ? `https://www.google.com/maps/search/?api=1&query=${e.geo.lat},${e.geo.lng}`
    : undefined;
  const sameAs = [e.instagram.url, ...(e.perfilGoogle ? [e.perfilGoogle] : [])];

  return {
    '@context': 'https://schema.org',
    '@type': ['LegalService', 'Attorney'],
    '@id': ID_ESCRITORIO,
    name: e.nome,
    url: `${SITE}/`,
    telephone: telefoneInternacional(e.linkTelefone),
    email: e.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${e.endereco.rua}, ${e.endereco.numero}, ${e.endereco.sala}`,
      addressLocality: e.endereco.cidade,
      addressRegion: e.endereco.uf,
      postalCode: e.endereco.cep,
      addressCountry: 'BR',
    },
    openingHoursSpecification: e.atendimento.turnos.map((t) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: e.atendimento.dias.map((d) => DIAS_SEMANA[d]),
      opens: t.inicio,
      closes: t.fim,
    })),
    areaServed: areaAtendida(),
    ...(e.geo
      ? { geo: { '@type': 'GeoCoordinates', latitude: e.geo.lat, longitude: e.geo.lng } }
      : {}),
    hasMap: e.perfilGoogle ?? mapa,
    sameAs,
    founder: { '@id': ID_PESSOA },
    employee: { '@id': ID_PESSOA },
  };
}

export function schemaFaq(itens: { pergunta: string; resposta: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: itens.map((i) => ({
      '@type': 'Question',
      name: i.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: i.resposta },
    })),
  };
}

export function schemaTrilha(trilha: Trilha[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trilha.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.nome,
      item: urlAbsoluta(t.caminho),
    })),
  };
}

export function schemaServico(area: AreaResumo, descricao: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: area.titulo,
    serviceType: area.nome,
    description: descricao,
    provider: { '@id': ID_ESCRITORIO },
    areaServed: areaAtendida(),
    url: urlAbsoluta(`/areas/${area.slug}`),
  };
}

export function schemaListaAreas(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: escritorio.areas.map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: a.titulo,
      url: urlAbsoluta(`/areas/${a.slug}`),
    })),
  };
}

export function schemaPaginaContato(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contato e agendamento',
    url: urlAbsoluta('/contato'),
    mainEntity: { '@id': ID_ESCRITORIO },
  };
}

export function schemaWebSite(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: escritorio.nome,
    url: `${SITE}/`,
    inLanguage: 'pt-BR',
  };
}
