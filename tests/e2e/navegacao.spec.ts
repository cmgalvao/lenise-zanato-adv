import { test, expect, type Page } from '@playwright/test';

/** Na página inicial a barra de cima só aparece depois do nome gigante: rola até lá. */
async function mostrarBarraTopo(page: Page) {
  await page.evaluate(() => {
    const gigante = document.querySelector('[data-topo-gigante]');
    if (gigante) window.scrollTo(0, gigante.getBoundingClientRect().bottom + window.scrollY + 40);
  });
  await expect(page.locator('[data-barra-topo]')).toBeVisible();
}

test.describe('navegação', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('menu do celular: abre, move o foco, fecha com Esc e devolve o foco', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await mostrarBarraTopo(page);
    const botao = page.locator('[data-barra-topo] [data-abre-menu]');
    const menu = page.locator('dialog#menu');
    await expect(botao).toHaveAttribute('aria-expanded', 'false');

    await botao.click();
    await expect(menu).toBeVisible();
    await expect(botao).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.getByRole('link').first()).toBeFocused();

    // O foco fica preso dentro do menu.
    for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog#menu'))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(botao).toHaveAttribute('aria-expanded', 'false');
    await expect(botao).toBeFocused();
  });

  test('menu do celular: itens numerados e página atual marcada', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await mostrarBarraTopo(page);
    await page.locator('[data-barra-topo] [data-abre-menu]').click();
    const itens = page.locator('dialog#menu ol > li');
    await expect(itens).toHaveCount(8);
    await expect(itens.first()).toContainText('01');
    await expect(itens.last()).toContainText('08');
    await expect(page.locator('dialog#menu [aria-current="page"]')).toHaveText(/Início/);
    await page.locator('dialog#menu button', { hasText: 'Fechar' }).click();
    await expect(page.locator('dialog#menu')).toBeHidden();
  });

  test('celular: não há barra fixa embaixo e o WhatsApp fica na barra de cima, entre o logo e o Menu', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await expect(page.locator('[data-barra-agendar]')).toHaveCount(0);
    await page.goto('/sobre');
    const zap = page.locator('[data-barra-topo]').getByRole('link', { name: 'Falar pelo WhatsApp' });
    await expect(zap).toBeVisible();
    await expect(zap).toHaveAttribute('href', 'https://wa.me/5555991888782?text=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.');
    const caixa = (await zap.boundingBox())!;
    const logo = (await page.locator('[data-barra-topo] .id').boundingBox())!;
    const menu = (await page.locator('[data-barra-topo] button[data-abre-menu]').boundingBox())!;
    expect(caixa.x).toBeGreaterThan(logo.x + logo.width);
    expect(caixa.x + caixa.width).toBeLessThanOrEqual(menu.x);
    expect(caixa.width).toBeGreaterThanOrEqual(44);
  });

  test('desktop: sem barra fixa e sem o botão de WhatsApp na barra de cima', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'só no desktop');
    await expect(page.locator('[data-barra-agendar]')).toHaveCount(0);
    await mostrarBarraTopo(page);
    await expect(page.locator('[data-barra-topo]').getByRole('link', { name: 'Falar pelo WhatsApp' })).toBeHidden();
    await expect(page.locator('[data-barra-topo]').getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
      'href',
      '/contato#formulario',
    );
  });

  test('Contatos: 5 links na ordem, com área de toque de 44 px', async ({ page }) => {
    const links = page.locator('#contatos-rodape [data-evento]');
    await expect(links).toHaveCount(5);
    await expect(links.nth(0)).toHaveAttribute('data-evento', 'clique_whatsapp');
    await expect(links.nth(1)).toHaveAttribute('data-evento', 'clique_telefone');
    await expect(links.nth(2)).toHaveAttribute('data-evento', 'clique_email');
    await expect(links.nth(3)).toHaveAttribute('data-evento', 'clique_instagram');
    await expect(links.nth(4)).toHaveAttribute('data-evento', 'clique_como_chegar');
    for (let i = 0; i < 5; i++) {
      await links.nth(i).scrollIntoViewIfNeeded();
      const caixa = await links.nth(i).boundingBox();
      expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test('WhatsApp e rodapé com os dados oficiais', async ({ page }) => {
    await expect(page.locator('#contatos-rodape [data-evento="clique_whatsapp"]')).toHaveAttribute(
      'href',
      'https://wa.me/5555991888782?text=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.',
    );
    await expect(page.locator('footer')).toContainText('OAB/RS 96.533');
    await expect(page.locator('footer')).toContainText('Lenise Zanato Advocacia');
  });
});

test.describe('menu do celular: foco depois de um link da própria página', () => {
  test('um link # leva o foco para a seção de destino, e não para o botão Menu', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await page.goto('/');
    await page.locator('[data-secao="topo"] [data-abre-menu]').click();
    const menu = page.locator('dialog#menu');
    await expect(menu).toBeVisible();
    await menu.locator('a[href="/#duvidas"], a[href="#duvidas"]').click();
    await expect(menu).toBeHidden();
    // No WebKit o Tab não chega aos links: confere o elemento ativo, e não uma tecla.
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('duvidas');
    expect(await page.evaluate(() => document.activeElement?.hasAttribute('data-abre-menu'))).toBe(false);
  });

  test('Esc continua devolvendo o foco ao botão que abriu o menu', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await page.goto('/');
    const botao = page.locator('[data-secao="topo"] [data-abre-menu]');
    await botao.click();
    await page.keyboard.press('Escape');
    await expect(botao).toBeFocused();
  });
});
