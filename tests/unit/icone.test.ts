import { describe, expect, it } from 'vitest';
import { svgComAtributos, svgComCorAtual } from '../../src/lib/svg';

describe('svgComCorAtual', () => {
  it('troca a cor do traço por currentColor', () => {
    const saida = svgComCorAtual('<svg stroke="#4a3428"><path/></svg>');
    expect(saida).toContain('stroke="currentColor"');
    expect(saida).not.toContain('#4a3428');
  });

  it('devolve a entrada igual quando não há stroke', () => {
    const entrada = '<svg fill="#33421f"><path/></svg>';
    expect(svgComCorAtual(entrada)).toBe(entrada);
  });
});

describe('svgComAtributos', () => {
  it('substitui atributos existentes em vez de duplicá-los', () => {
    const saida = svgComAtributos('<svg width="24" height="24"><path/></svg>', { width: 32, class: 'x' });
    expect(saida).toBe('<svg height="24" width="32" class="x"><path/></svg>');
  });
});
