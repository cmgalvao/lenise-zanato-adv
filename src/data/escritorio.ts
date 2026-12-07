export type AreaResumo = {
  slug: string;
  nome: string;
  titulo: string;
  icone: string;
};

export type Escritorio = {
  nome: string;
  advogada: string;
  oab: string;
  endereco: {
    rua: string;
    numero: string;
    sala: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
  };
  telefoneExibicao: string;
  linkWhatsApp: string;
  linkTelefone: string;
  email: string;
  linkEmail: string;
  mensagemPadrao: string;
  assuntoPadrao: string;
  instagram: { usuario: string; url: string };
  perfilGoogle: string | null;
  geo: { lat: number; lng: number } | null;
  cidadeTopo: string;
  prazoResposta: string;
  atendimento: {
    dias: number[];
    turnos: { inicio: string; fim: string }[];
  };
  online: true;
  areas: AreaResumo[];
};

// Texto aprovado em 2026-12-07 para WhatsApp, e-mail e formulário.
const mensagemPadrao = 'Olá, Lenise. Vim pelo site e gostaria de agendar uma consulta.';
const assuntoPadrao = 'Contato pelo site';
const email = 'lenisezanatoadvocacia@gmail.com';
const corpoEmail = [mensagemPadrao, '', 'Meu nome:', 'Telefone:', 'Sobre o que preciso de orientação:'].join(String.fromCharCode(13, 10));

export const escritorio: Escritorio = {
  nome: 'Lenise Zanato Advocacia',
  advogada: 'Lenise da Silva Zanato',
  oab: 'OAB/RS 96.533',
  endereco: {
    rua: 'Rua Presidente Kennedy',
    numero: '909',
    sala: 'Sala 403',
    bairro: 'Centro',
    cidade: 'Frederico Westphalen',
    uf: 'RS',
    cep: '98400-000',
  },
  telefoneExibicao: '(55) 99188-8782',
  linkWhatsApp: `https://wa.me/5555991888782?text=${encodeURIComponent(mensagemPadrao)}`,
  linkTelefone: 'tel:+5555991888782',
  email,
  linkEmail: `mailto:${email}?subject=${encodeURIComponent(assuntoPadrao)}&body=${encodeURIComponent(corpoEmail)}`,
  mensagemPadrao,
  assuntoPadrao,
  instagram: {
    usuario: '@lenise_adv',
    url: 'https://www.instagram.com/lenise_adv/',
  },
  perfilGoogle: 'https://g.page/r/CboTydFBXcg3EBM',
  geo: { lat: -27.3566655, lng: -53.3964979 },
  cidadeTopo: 'Advocacia em Frederico Westphalen/RS',
  prazoResposta: 'Respondo no mesmo dia útil.',
  atendimento: {
    dias: [1, 2, 3, 4, 5],
    turnos: [
      { inicio: '08:00', fim: '12:00' },
      { inicio: '13:30', fim: '17:30' },
    ],
  },
  online: true,
  areas: [
    { slug: 'previdenciario', nome: 'Previdenciário', titulo: 'Direito Previdenciário', icone: 'previdencia' },
    { slug: 'consumidor', nome: 'Consumidor', titulo: 'Direito do Consumidor', icone: 'balanca' },
    { slug: 'familia', nome: 'Família', titulo: 'Direito de Família', icone: 'familia' },
    { slug: 'trabalhista', nome: 'Trabalhista', titulo: 'Direito Trabalhista', icone: 'maleta' },
  ],
};

/** Único endereço de "Como chegar" do site: o perfil do Google, ou a rota até as coordenadas. */
export const linkComoChegar: string =
  escritorio.perfilGoogle ??
  (escritorio.geo
    ? `https://www.google.com/maps/dir/?api=1&destination=${escritorio.geo.lat},${escritorio.geo.lng}`
    : 'https://www.google.com/maps');
