import { test, expect, type Page } from '@playwright/test';

/** Troca os endereços do Google por respostas vazias e deixa o clique nos links sem navegar. */
async function preparar(page: Page) {
  const corpoVazio = { status: 200, contentType: 'application/javascript', body: '' };
  for (const padrao of [/googletagmanager\.com/, /google-analytics\.com/]) {
    await page.route(padrao, (rota) => rota.fulfill(corpoVazio));
  }
  await page.addInitScript(() => {
    localStorage.setItem('lz-consentimento', 'aceito');
    document.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a[data-evento]')) e.preventDefault();
    });
  });
  // O servidor de pré-visualização não aceita POST: o envio do formulário recebe a própria página /obrigado.
  await page.route('**/obrigado', async (rota) => {
    if (rota.request().method() !== 'POST') return rota.fallback();
    const resposta = await rota.fetch({ method: 'GET' });
    return rota.fulfill({ response: resposta });
  });
}

/** Eventos `event` gravados no dataLayer, só os nomes. */
async function eventos(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((item) => Array.from(item as ArrayLike<unknown>))
      .filter((a) => a[0] === 'event')
      .map((a) => String(a[1])),
  );
}

async function enviarFormulario(page: Page) {
  await page.goto('/contato');
  await page.locator('#nome').fill('Ana Teste');
  await page.locator('#telefone').fill('55991888782');
  await page.locator('#aceite').check({ force: true });
  await page.locator('#formulario button[type=submit]').click();
  await expect(page).toHaveURL(/\/obrigado$/);
}

test.describe('eventos do Google Analytics (dataLayer)', () => {
  test('com consentimento, os cliques nos contatos viram eventos clique_*', async ({ page }) => {
    await preparar(page);
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => typeof window.gtag)).toBe('function');
    for (const nome of ['clique_whatsapp', 'clique_email']) {
      await page.locator(`a[data-evento="${nome}"]`).first().dispatchEvent('click');
    }
    expect(await eventos(page)).toEqual(['clique_whatsapp', 'clique_email']);
  });

  test('um envio válido gera um generate_lead só, e recarregar não gera outro', async ({ page }) => {
    await preparar(page);
    await enviarFormulario(page);
    await expect.poll(async () => (await eventos(page)).filter((e) => e === 'generate_lead').length).toBe(1);
    await page.reload();
    await expect.poll(() => page.evaluate(() => typeof window.gtag)).toBe('function');
    await page.waitForTimeout(500);
    expect(await eventos(page)).not.toContain('generate_lead');
  });

  test('abrir /obrigado direto não gera generate_lead', async ({ page }) => {
    await preparar(page);
    await page.goto('/obrigado');
    await expect.poll(() => page.evaluate(() => typeof window.gtag)).toBe('function');
    await page.waitForTimeout(500);
    expect(await eventos(page)).not.toContain('generate_lead');
  });
});
