import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROTAS = [
  '/',
  '/areas',
  '/areas/previdenciario',
  '/areas/consumidor',
  '/areas/familia',
  '/areas/trabalhista',
  '/sobre',
  '/contato',
  '/obrigado',
  '/politica-de-privacidade',
  '/pagina-inexistente', // o preview serve dist/404.html
];

// Exceção registrada por decisão da cliente (3/12/2026): texto branco de 19 px e peso 600 sobre o laranja
// #ff5614 (3,18:1) fica como está. O axe só considera "grande" o texto a partir de 18,66 px com peso 700.
// A cliente viu as alternativas (peso 700; laranja mais escuro #D4400A) e manteve o visual aprovado.
// Está registrada em docs/boas-praticas.md (item 27) e em docs/lighthouse.md.
const LARANJA_COM_BRANCO = /foreground color: #ffffff, background color: #ff5614/;

async function violacoesGraves(page: Page) {
  const resultado = await new AxeBuilder({ page }).analyze();
  return resultado.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({
      id: v.id,
      impacto: v.impact,
      alvos: v.nodes
        .filter((n) => !(v.id === 'color-contrast' && LARANJA_COM_BRANCO.test(n.failureSummary ?? '')))
        .map((n) => ({ alvo: n.target, resumo: n.failureSummary })),
    }))
    .filter((v) => v.alvos.length > 0);
}

for (const rota of ROTAS) {
  test.describe(`rota ${rota}`, () => {
    test('axe sem violações graves, com o banner de cookies visível', async ({ page }) => {
      await page.goto(rota);
      await expect(page.locator('[data-banner-cookies]').first()).toBeVisible();
      expect(await violacoesGraves(page)).toEqual([]);
    });

    test('axe sem violações graves, com o banner dispensado', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('lz-consentimento', 'recusado'));
      await page.goto(rota);
      await expect(page.locator('[data-banner-cookies]').first()).toBeHidden();
      expect(await violacoesGraves(page)).toEqual([]);
    });

    test('em 360 px não há rolagem lateral', async ({ browser, baseURL }) => {
      const contexto = await browser.newContext({ viewport: { width: 360, height: 740 }, baseURL });
      const page = await contexto.newPage();
      await page.goto(rota);
      const largura = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(largura).toBeLessThanOrEqual(360);
      await contexto.close();
    });

    test('com movimento reduzido, nenhum elemento tem animação', async ({ browser, baseURL }) => {
      const contexto = await browser.newContext({ reducedMotion: 'reduce', baseURL });
      const page = await contexto.newPage();
      await page.goto(rota);
      const animados = await page.evaluate(() =>
        [...document.querySelectorAll('*')]
          .filter((el) => getComputedStyle(el).animationName !== 'none')
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
      );
      expect(animados).toEqual([]);
      await contexto.close();
    });

    test('o primeiro Tab leva a "Pular para o conteúdo"', async ({ page, browserName }) => {
      await page.goto(rota);
      if (browserName === 'webkit') {
        // O WebKit do Playwright não inclui links na ordem do Tab (preferência do Safari: só com Option+Tab).
        // Aqui se confere o que o site controla: o link é o primeiro item focável do documento, aparece
        // ao receber o foco e o Enter leva ao <main>.
        const primeiro = await page.evaluate(
          () => document.querySelector<HTMLElement>('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')?.textContent?.trim(),
        );
        expect(primeiro).toBe('Pular para o conteúdo');
        await page.getByRole('link', { name: 'Pular para o conteúdo' }).focus();
        await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeInViewport();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/#conteudo$/);
        return;
      }
      await page.keyboard.press('Tab');
      const foco = await page.evaluate(() => document.activeElement?.textContent?.trim());
      expect(foco).toBe('Pular para o conteúdo');
    });
  });
}

test('o <main> focado por programa não ganha contorno, mas os links ganham', async ({ page }) => {
  await page.goto('/contato');
  await page.locator('main').evaluate((m) => m.setAttribute('tabindex', '-1'));
  await page.locator('main').focus();
  await expect(page.locator('main')).toHaveCSS('outline-style', 'none');
  await page.getByRole('link', { name: 'Pular para o conteúdo' }).focus();
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveCSS('outline-style', 'solid');
});

test('início: o mapa tem 40 px de ar abaixo do relógio e o fio em Dry Grass', async ({ page }) => {
  await page.goto('/');
  const bloco = page.locator('.contato .mapa-bloco');
  await bloco.scrollIntoViewIfNeeded();
  const folga = await page.evaluate(() => {
    const r = document.querySelector('.contato .relogio-bloco')!.getBoundingClientRect();
    const m = document.querySelector('.contato .mapa-bloco')!.getBoundingClientRect();
    return Math.round(m.top - r.bottom);
  });
  expect(folga).toBe(40);
  await expect(bloco.locator('.quadro')).toHaveCSS('border-top-color', 'rgb(170, 167, 122)');
  await expect(bloco.locator('.quadro')).toHaveCSS('border-top-width', '1px');
});
