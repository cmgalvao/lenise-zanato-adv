/** Telefone com 10 ou 11 dígitos. Um `0` inicial é retirado; o `55` do país também, quando sobram 12 ou 13. */
export function telefoneValido(valor: string): boolean {
  let digitos = valor.replace(/\D/g, '').replace(/^0/, '');
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) digitos = digitos.slice(2);
  return digitos.length === 10 || digitos.length === 11;
}

export type DadosFormulario = {
  nome: string;
  telefone: string;
  area: string;
  mensagem: string;
  aceite: boolean;
};

export const mensagensErro = {
  nome: 'Escreva seu nome.',
  telefone: 'Informe um telefone com DDD.',
  aceite: 'Marque que leu a política de privacidade.',
} as const;

/** Campo → mensagem de erro; vazio quando está tudo certo. */
export function validarFormulario(dados: DadosFormulario): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!dados.nome.trim()) erros.nome = mensagensErro.nome;
  if (!telefoneValido(dados.telefone)) erros.telefone = mensagensErro.telefone;
  if (!dados.aceite) erros.aceite = mensagensErro.aceite;
  return erros;
}
