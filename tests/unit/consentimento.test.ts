import { describe, it, expect } from 'vitest';
import { lerConsentimento, salvarConsentimento } from '../../src/lib/consentimento';

function armazemFalso(inicial: Record<string, string> = {}): Storage {
  const dados = new Map(Object.entries(inicial));
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: (k: string) => (dados.has(k) ? (dados.get(k) as string) : null),
    key: (i: number) => [...dados.keys()][i] ?? null,
    removeItem: (k: string) => void dados.delete(k),
    setItem: (k: string, v: string) => void dados.set(k, String(v)),
  };
}

describe('consentimento', () => {
  it('dá null quando está vazio', () => {
    expect(lerConsentimento(armazemFalso())).toBeNull();
  });
  it("dá 'aceito' depois de salvar", () => {
    const a = armazemFalso();
    salvarConsentimento(a, 'aceito');
    expect(lerConsentimento(a)).toBe('aceito');
  });
  it("dá 'recusado' depois de salvar", () => {
    const a = armazemFalso();
    salvarConsentimento(a, 'recusado');
    expect(lerConsentimento(a)).toBe('recusado');
  });
  it('dá null quando há um valor inválido', () => {
    expect(lerConsentimento(armazemFalso({ 'lz-consentimento': 'talvez' }))).toBeNull();
  });
  it('usa a chave lz-consentimento', () => {
    const a = armazemFalso();
    salvarConsentimento(a, 'aceito');
    expect(a.getItem('lz-consentimento')).toBe('aceito');
  });
});
