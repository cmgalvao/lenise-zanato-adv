import { describe, expect, it } from 'vitest';
import { LABIRINTO, caminhoLabirinto } from '../../src/lib/labirinto';

describe('caminhoLabirinto', () => {
  it('em t=0 devolve o labirinto desenhado', () => {
    expect(caminhoLabirinto(0)).toBe(LABIRINTO);
  });

  it('em t=1 é uma reta: todo V é V60 e o H60 vira H90', () => {
    const reta = caminhoLabirinto(1);
    const verticais = [...reta.matchAll(/V(\S+)/g)].map((m) => m[1]);
    expect(verticais.length).toBeGreaterThan(0);
    expect(verticais.every((v) => v === '60')).toBe(true);
    expect(reta).not.toMatch(/H60(?![0-9])/);
    expect(reta).toBe('M0 60 H40 V60 H90 V60 H90 V60 H130 V60 H170 V60 H210 V60 H600');
  });

  it('limita t a 0..1', () => {
    expect(caminhoLabirinto(2)).toBe(caminhoLabirinto(1));
    expect(caminhoLabirinto(-1)).toBe(LABIRINTO);
    expect(caminhoLabirinto(Number.NaN)).toBe(LABIRINTO);
  });

  it('em t=0,5 o V20 já está em V40', () => {
    expect(caminhoLabirinto(0.5)).toContain('V40');
  });
});
