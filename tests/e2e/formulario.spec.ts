import { test, expect } from '@playwright/test';

test.describe('formulário de contato', () => {
  test('enviar vazio não navega, mostra as 3 mensagens e foca o nome', async ({ page }) => {
    await page.goto('/contato');
    await page.locator('#formulario button[type=submit]').click();
    await expect(page.locator('#formulario [data-erro]:not([hidden])')).toHaveCount(3);
    await expect(page.getByText('Escreva seu nome.')).toBeVisible();
    await expect(page.getByText('Informe um telefone com DDD.')).toBeVisible();
    await expect(page.getByText('Marque que leu a política de privacidade.')).toBeVisible();
    await expect(page.locator('#nome')).toBeFocused();
    await expect(page.locator('#nome')).toHaveAttribute('aria-invalid', 'true');
    expect(await page.locator('#nome').getAttribute('aria-describedby')).toContain('erro-nome');
    expect(new URL(page.url()).pathname).toBe('/contato');
  });

  test('atributos do form para a Netlify', async ({ page }) => {
    await page.goto('/contato');
    const form = page.locator('form#formulario');
    await expect(form).toHaveAttribute('action', '/obrigado');
    await expect(form).toHaveAttribute('data-netlify', 'true');
    await expect(form).toHaveAttribute('netlify-honeypot', 'campo-extra');
    expect((await form.getAttribute('method'))?.toLowerCase()).toBe('post');
    await expect(form.locator('input[name=form-name]')).toHaveValue('contato');
    await expect(form.locator('select[name=area] option')).toHaveCount(6);
  });

  test('telefone ganha máscara leve e mensagem conta caracteres', async ({ page }) => {
    await page.goto('/contato');
    await page.locator('#telefone').fill('55991888782');
    await expect(page.locator('#telefone')).toHaveValue('(55) 99188-8782');
    await page.locator('#mensagem').fill('Olá');
    await expect(page.locator('[data-contador]')).toContainText('3');
  });

  test('select e caixa de aceite no visual do site', async ({ page }) => {
    await page.goto('/contato');
    const css = (sel: string, prop: string) =>
      page.locator(sel).evaluate((e, p) => (getComputedStyle(e) as any)[p] as string, prop);
    expect(await css('#area', 'backgroundColor')).toBe(await css('#nome', 'backgroundColor'));
    expect(await css('#area', 'appearance')).toBe('none');
    expect(await css('#aceite', 'appearance')).toBe('none');
    expect(await css('#aceite', 'borderTopLeftRadius')).toBe('0px');
    expect(await css('#aceite', 'backgroundColor')).toBe(await css('#nome', 'backgroundColor'));
    const caixa = await page.locator('#aceite').boundingBox();
    expect(caixa!.width).toBeGreaterThanOrEqual(24);
    await page.locator('#aceite').check();
    await expect(page.locator('#aceite')).toBeChecked();
    expect(await page.locator('#aceite').evaluate((e) => e.matches(':checked'))).toBe(true);
  });

  test('a barra de agendar some quando o formulário está na tela', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await page.goto('/contato');
    await page.locator('#formulario').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-barra-agendar]')).toHaveAttribute('data-escondida', '');
  });

  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('o form continua com method post e campos obrigatórios', async ({ page }) => {
      await page.goto('/contato');
      const form = page.locator('form#formulario');
      expect((await form.getAttribute('method'))?.toLowerCase()).toBe('post');
      await expect(page.locator('#nome')).toHaveAttribute('required', '');
      await expect(page.locator('#telefone')).toHaveAttribute('required', '');
      await expect(page.locator('#aceite')).toHaveAttribute('required', '');
    });
  });
});
