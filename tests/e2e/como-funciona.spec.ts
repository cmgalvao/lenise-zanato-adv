import { test, expect, type Page } from '@playwright/test';

type Medidas = {
  card: number;
  largura: number;
  topoCard: number;
  esquerda: number;
  desenhoTopo: number;
  desenhoBase: number;
  tituloTopo: number;
  textoBase: number;
};

/** Posição de cada cartão do "Como funciona" e das peças dentro dele, relativa à página. */
async function medir(page: Page): Promise<Medidas[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('.passo')].map((c) => {
      const caixa = (e: Element) => e.getBoundingClientRect();
      const cartao = caixa(c);
      const desenho = caixa(c.querySelector('.desenho')!);
      return {
        card: cartao.height,
        largura: cartao.width,
        topoCard: cartao.top + scrollY,
        esquerda: cartao.left + scrollX,
        desenhoTopo: desenho.top - cartao.top,
        desenhoBase: desenho.bottom - cartao.top,
        tituloTopo: caixa(c.querySelector('h3')!).top - cartao.top,
        textoBase: caixa(c.querySelector('p')!).bottom - cartao.top,
      };
    }),
  );
}

test.describe('Como funciona: fileira horizontal no celular e no tablet', () => {
  test('os quatro cartões ficam lado a lado, baixos, e a fileira rola na horizontal', async ({ page }) => {
    for (const largura of [360, 800]) {
      await page.setViewportSize({ width: largura, height: 800 });
      await page.goto('/');
      const medidas = await medir(page);
      expect(medidas).toHaveLength(4);
      for (const m of medidas) {
        expect(m.topoCard, `${largura}px: cartões na mesma linha`).toBeCloseTo(medidas[0]!.topoCard, 0);
        expect(m.card, `${largura}px: altura do cartão`).toBeLessThanOrEqual(300);
        // O texto fica encostado embaixo: termina 16 px acima da base.
        expect(m.card - m.textoBase).toBeCloseTo(16, 0);
      }
      const rola = await page.locator('[data-passos]').evaluate((e) => e.scrollWidth > e.clientWidth);
      expect(rola, `${largura}px: a fileira rola`).toBe(true);
    }
  });

  test('o indicador de progresso acompanha a rolagem', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const pontos = page.locator('[data-indicador] .ponto');
    await expect(pontos).toHaveCount(4);
    await expect(pontos.nth(0)).toHaveAttribute('data-ativo', '');
    await page.locator('[data-passos]').evaluate((e) => e.scrollTo({ left: e.scrollWidth }));
    await expect(pontos.nth(3)).toHaveAttribute('data-ativo', '');
    await expect(pontos.nth(0)).not.toHaveAttribute('data-ativo', '');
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
      if (proximo) expect(proximo.esquerda, `cartão ${i + 1} invade o seguinte`).toBeGreaterThanOrEqual(m.esquerda + m.largura);
    }
    expect(medidas[0]!.card).toBeGreaterThan(300);
  });
});

test.describe('Como funciona: quatro colunas no desktop', () => {
  test('colunas baixas, sem texto fora do cartão e sem indicador', async ({ page }) => {
    for (const [largura, altura] of [
      [1100, 372],
      [1280, 360],
      [1920, 360],
    ] as const) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto('/');
      await page.locator('[data-passos]').scrollIntoViewIfNeeded();
      // A animação de subida termina um segundo depois de a seção entrar na tela.
      await page.waitForTimeout(1600);
      const medidas = await medir(page);
      expect(medidas).toHaveLength(4);
      for (const [i, m] of medidas.entries()) {
        expect(m.topoCard, `${largura}px: colunas lado a lado`).toBeCloseTo(medidas[0]!.topoCard, 0);
        expect(m.card, `${largura}px: altura`).toBeCloseTo(altura, 0);
        expect(m.textoBase, `${largura}px, cartão ${i + 1}: texto passa da base`).toBeLessThanOrEqual(m.card);
        expect(m.tituloTopo, `${largura}px, cartão ${i + 1}: título invade o desenho`).toBeGreaterThanOrEqual(m.desenhoBase - 2);
      }
      await expect(page.locator('[data-indicador]')).toBeHidden();
    }
  });
});
