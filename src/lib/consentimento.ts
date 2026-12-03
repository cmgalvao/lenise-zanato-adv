/** Escolha de cookies do visitante, guardada no navegador (localStorage). */
export type Consentimento = 'aceito' | 'recusado' | null;

export const CHAVE_CONSENTIMENTO = 'lz-consentimento';

export function lerConsentimento(armazem: Storage): Consentimento {
  const valor = armazem.getItem(CHAVE_CONSENTIMENTO);
  return valor === 'aceito' || valor === 'recusado' ? valor : null;
}

export function salvarConsentimento(armazem: Storage, valor: 'aceito' | 'recusado'): void {
  armazem.setItem(CHAVE_CONSENTIMENTO, valor);
}
