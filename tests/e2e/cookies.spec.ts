import { test, expect, type Page } from '@playwright/test';

/**
 * Intercepta tudo que iria ao Google e registra o pedido. Para afirmar que "nenhum pedido sai",
 * espera um tempo fixo curto depois do carregamento (não há evento que prove a ausência).
 */
async function interceptar(page: Page): Promise<string[]> {
  const pedidos: string[] = [];
  const corpoVazio = { status: 200, contentType: 'application/javascript', body: '' };
  // Expressões regulares: o glob `**/*googletagmanager*` não casa com o caminho depois do domínio (`/gtag/js`).
  for (const padrao of [/googletagmanager\.com/, /google-analytics\.com/]) {
    await page.route(padrao, (rota) => {
      pedidos.push(rota.request().url());
      return rota.fulfill(corpoVazio);
    });
  }
  return pedidos;
}

const ESPERA_SEM_PEDIDO_MS = 500;

test('sem resposta, nenhum pedido sai e o banner aparece', async ({ page }) => {
  const pedidos = await interceptar(page);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeVisible();
  await page.waitForTimeout(ESPERA_SEM_PEDIDO_MS);
  expect(pedidos).toEqual([]);
});

test('depois de Recusar e de recarregar, nenhum pedido sai e o banner não volta', async ({ page }) => {
  const pedidos = await interceptar(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Recusar' }).click();
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeHidden();
  await page.reload();
  await page.waitForTimeout(ESPERA_SEM_PEDIDO_MS);
  expect(pedidos).toEqual([]);
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeHidden();
});

test('depois de Aceitar, sai um pedido para o gtag.js com o ID', async ({ page }) => {
  const pedidos = await interceptar(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect.poll(() => pedidos.some((u) => u.includes('googletagmanager.com/gtag/js?id=G-TESTE000'))).toBe(true);
});

test('Aceitar e recarregar carrega o GA sem mostrar o banner', async ({ page }) => {
  const pedidos = await interceptar(page);
  await page.addInitScript(() => localStorage.setItem('lz-consentimento', 'aceito'));
  await page.goto('/');
  await expect.poll(() => pedidos.length).toBeGreaterThan(0);
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeHidden();
});

test('os botões têm a mesma largura e pelo menos 44 px de altura', async ({ page }) => {
  await interceptar(page);
  await page.goto('/');
  const a = await page.getByRole('button', { name: 'Aceitar' }).boundingBox();
  const r = await page.getByRole('button', { name: 'Recusar' }).boundingBox();
  expect(a && r).toBeTruthy();
  expect(Math.abs(a!.width - r!.width)).toBeLessThanOrEqual(1);
  expect(a!.height).toBeGreaterThanOrEqual(44);
  expect(r!.height).toBeGreaterThanOrEqual(44);
});

test('"Preferências de cookies" no rodapé reabre o banner', async ({ page }) => {
  await interceptar(page);
  await page.addInitScript(() => localStorage.setItem('lz-consentimento', 'recusado'));
  await page.goto('/');
  const banner = page.getByRole('region', { name: 'Cookies' });
  await expect(banner).toBeHidden();
  await page.getByRole('button', { name: 'Preferências de cookies' }).click();
  await expect(banner).toBeVisible();
});

test('o banner tem link para a política', async ({ page }) => {
  await interceptar(page);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Cookies' }).getByRole('link')).toHaveAttribute(
    'href',
    '/politica-de-privacidade',
  );
});

test('Aceitar, Recusar e Aceitar de novo na mesma página: um só gtag.js e cookies _ga apagados', async ({ page }) => {
  const pedidos = await interceptar(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect.poll(() => pedidos.length).toBe(1);
  await page.evaluate(() => {
    document.cookie = '_ga=GA1.1.1.1; path=/';
    document.cookie = '_ga_TESTE=GS1.1.1.1; path=/';
  });
  await page.getByRole('button', { name: 'Preferências de cookies' }).click();
  await page.getByRole('button', { name: 'Recusar' }).click();
  expect(await page.evaluate(() => document.cookie)).not.toMatch(/_ga/);
  await page.getByRole('button', { name: 'Preferências de cookies' }).click();
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await page.waitForTimeout(ESPERA_SEM_PEDIDO_MS);
  expect(pedidos.filter((u) => u.includes('/gtag/js'))).toHaveLength(1);
  expect(await page.evaluate(() => document.querySelectorAll('script[src*="googletagmanager"]').length)).toBe(1);
});

test('Aceitar pelo teclado no banner inicial não deixa o foco no body', async ({ page }) => {
  await interceptar(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Aceitar' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
});
