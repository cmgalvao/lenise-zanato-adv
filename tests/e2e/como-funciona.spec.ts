import { test, expect, type Page } from '@playwright/test';

type Medidas = { card: number; topoCard: number; desenhoTopo: number; desenhoBase: number; tituloTopo: number; textoBase: number };

/** Posição de cada cartão do "Como funciona" e das peças dentro dele, relativa à página. */
async function medir(page: Page): Promise<Medidas[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('.passo')].map((c) => {
      const caixa = (e: Element) => e.getBoundingClientRect();
      const cartao = caixa(c);
      const desenho = caixa(c.querySelector('.desenho')!);
      return {
        card: cartao.height,
        topoCard: cartao.top + scrollY,
        desenhoTopo: desenho.top - cartao.top,
        desenhoBase: desenho.bottom - cartao.top,
        tituloTopo: caixa(c.querySelector('h3')!).top - cartao.top,
        textoBase: caixa(c.querySelector('p')!).bottom - cartao.top,
      };
    }),
  );
}

test.describe('Como funciona: cartões no celular e no tablet', () => {
  test('no tamanho padrão o desenho é o aprovado (380 px no celular, 460 px no tablet)', async ({ page }) => {
    for (const [largura, altura, desenhoTopo, desenhoAltura] of [
      [360, 380, 83.6, 136.8],
      [800, 460, 101.2, 165.6],
    ] as const) {
      await page.setViewportSize({ width: largura, height: 800 });
      await page.goto('/');
      const medidas = await medir(page);
      expect(medidas).toHaveLength(4);
      for (const m of medidas) {
        expect(m.card, `${largura}px`).toBeCloseTo(altura, 0);
        expect(m.desenhoTopo).toBeCloseTo(desenhoTopo, 0);
        expect(m.desenhoBase - m.desenhoTopo).toBeCloseTo(desenhoAltura, 0);
      }
      // O texto fica encostado embaixo: o texto de cada cartão termina 20 px acima da base.
      for (const m of medidas) expect(m.card - m.textoBase).toBeCloseTo(20, 0);
    }
  });

  test('com texto em 200% a 360 px, nenhum cartão transborda e o título não invade o desenho', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    // Tamanhos do site são em px: dobra-os à mão, como faz quem usa "texto grande" no sistema.
    await page.addStyleTag({
      content: `html { font-size: 200% }
        .passo .n { font-size: 28px !important; line-height: 52px !important }
        .passo h3 { font-size: 52px !important; line-height: 60px !important }
        .passo h3 em { font-size: 56px !important }
        .passo p { font-size: 30px !important; line-height: 46px !important }`,
    });
    const medidas = await medir(page);
    for (const [i, m] of medidas.entries()) {
      expect(m.textoBase, `cartão ${i + 1}: texto passa da base`).toBeLessThanOrEqual(m.card);
      expect(m.tituloTopo, `cartão ${i + 1}: título invade o desenho`).toBeGreaterThanOrEqual(m.desenhoBase - 4);
      const proximo = medidas[i + 1];
      if (proximo) expect(proximo.topoCard, `cartão ${i + 1} invade o seguinte`).toBeGreaterThanOrEqual(m.topoCard + m.card);
    }
    expect(medidas[0]!.card).toBeGreaterThan(380);
  });
});
