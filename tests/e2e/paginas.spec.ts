import { test, expect } from '@playwright/test';

const SITE = 'https://www.lenisezanatoadvocacia.com.br';
const slugs = ['previdenciario', 'consumidor', 'familia', 'trabalhista'];
const rotas = ['/areas', ...slugs.map((s) => `/areas/${s}`), '/sobre', '/contato', '/politica-de-privacidade'];

for (const rota of rotas) {
  test(`${rota}: um h1, trilha começando em Início e canonical`, async ({ page }) => {
    await page.goto(rota);
    await expect(page.locator('h1')).toHaveCount(1);
    const trilha = page.locator('nav[aria-label="Trilha"]');
    await expect(trilha.locator('li').first()).toContainText('Início');
    await expect(trilha.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${SITE}${rota}`);
  });
}

test('/areas/familia: links para as outras áreas e para o formulário', async ({ page }) => {
  await page.goto('/areas/familia');
  for (const s of slugs.filter((s) => s !== 'familia')) {
    await expect(page.locator(`main a[href="/areas/${s}"]`).first()).toBeVisible();
  }
  await expect(page.locator('main a[href="/contato#formulario"]').first()).toBeVisible();
  await expect(page.locator('main details')).toHaveCount(3);
});

test('/areas lista as 4 áreas em ordem', async ({ page }) => {
  await page.goto('/areas');
  const links = await page.locator('main .lista-areas a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(links).toEqual(slugs.map((s) => `/areas/${s}`));
});

test('/sobre traz a frase do texto e a OAB', async ({ page }) => {
  await page.goto('/sobre');
  await expect(page.locator('main')).toContainText('Com 14 anos de experiência na área jurídica');
  await expect(page.locator('main')).toContainText('OAB/RS 96.533');
});

test('/contato mostra o aviso de prazo, o relógio e Como chegar', async ({ page }) => {
  await page.goto('/contato');
  await expect(page.locator('main')).toContainText('Respondo no mesmo dia útil.');
  const como = page.locator('main a[data-evento="clique_como_chegar"]');
  await expect(como).toHaveAttribute('target', '_blank');
  await expect(page.locator('main [data-relogio]')).toHaveCount(1);
});

test('/obrigado tem noindex e o WhatsApp', async ({ page }) => {
  await page.goto('/obrigado');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('main a[data-evento="clique_whatsapp"]')).toBeVisible();
  await expect(page.locator('h1')).toHaveCount(1);
});

test('rota inexistente mostra a página 404', async ({ page }) => {
  await page.goto('/nao-existe');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
});

test('transições: nomes únicos por página', async ({ page }) => {
  for (const rota of ['/', '/areas/familia', '/areas', '/contato']) {
    await page.goto(rota);
    const nomes = await page.evaluate(() =>
      [...document.querySelectorAll('main *, header *')]
        .map((e) => getComputedStyle(e).viewTransitionName)
        .filter((n) => n && n !== 'none'),
    );
    expect(new Set(nomes).size, rota).toBe(nomes.length);
  }
  await page.goto('/areas/familia');
  expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).viewTransitionName)).toBe('area-familia');
});
