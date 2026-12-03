import { escritorio } from './escritorio';

export type ItemMenu = { rotulo: string; href: string };

export const hrefAgendar = '/contato#formulario';

/** Itens numerados do menu do celular, na ordem de 01 a 08. */
export const itensMenu: ItemMenu[] = [
  { rotulo: 'Início', href: '/' },
  ...escritorio.areas.map((a) => ({ rotulo: a.nome, href: `/areas/${a.slug}` })),
  { rotulo: 'Sobre', href: '/sobre' },
  { rotulo: 'Dúvidas', href: '/#duvidas' },
  { rotulo: 'Contato', href: '/contato' },
];

/** Links da barra de cima no desktop: o logotipo já leva ao início e o botão leva ao contato. */
export const itensBarra: ItemMenu[] = itensMenu.filter((i) => i.href !== '/' && i.href !== '/#duvidas');
