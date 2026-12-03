/** O fio do labirinto da Declaração: cantos retos, da "Situação" à "Solução". */
export const LABIRINTO = 'M0 60 H40 V20 H90 V100 H60 V75 H130 V30 H170 V90 H210 V60 H600';

type Comando = { letra: string; valores: number[] };

function ler(d: string): Comando[] {
  return [...d.matchAll(/([A-Z])([^A-Z]*)/g)].map(([, letra, resto]) => ({
    letra,
    valores: resto.trim().split(/\s+/).filter(Boolean).map(Number),
  }));
}

// A reta tem os mesmos comandos: todo V vai para 60 e o único H60 (que volta atrás) vira H90.
const RETA: Comando[] = ler(LABIRINTO).map(({ letra, valores }) => ({
  letra,
  valores: letra === 'V' ? [60] : letra === 'H' && valores[0] === 60 ? [90] : valores,
}));
const PONTO_DE_PARTIDA = ler(LABIRINTO);

function numero(n: number): string {
  return String(Math.round(n * 100) / 100);
}

/** `t` de 0 (labirinto) a 1 (reta); fora desse intervalo, vale o extremo mais próximo. */
export function caminhoLabirinto(t: number): string {
  const k = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0;
  return PONTO_DE_PARTIDA.map(({ letra, valores }, i) => {
    const fim = RETA[i].valores;
    return letra + valores.map((v, j) => numero(v + (fim[j] - v) * k)).join(' ');
  }).join(' ');
}
